const defaultState = {
  name:"Мандрівник", level:1, hp:100, maxHp:100, xp:0, xpNext:100, gold:75, essence:0,
  weapon:{name:"Тупий меч",power:5}, armor:{name:"Ганчір’я",def:2},
  herbs:{common:2,rare:0,epic:0}, potions:{health:1,essence:0,attack:0}, attackBuff:0,
  journal:[{title:"Початок шляху",text:"Ти зійшов у руїни Емберфолу.",time:"Щойно"}]
};
let state=load();
let currentEnemy=null, battleLog=[];

function load(){try{return {...defaultState,...JSON.parse(localStorage.getItem("emberfall-save"))}}catch{return JSON.parse(JSON.stringify(defaultState))}}
function save(){localStorage.setItem("emberfall-save",JSON.stringify(state))}
function rand(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function addJournal(title,text){state.journal.unshift({title,text,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}); if(state.journal.length>20)state.journal.pop()}

const locations=[
  {name:"Сірий Провулок",icon:"⌂",desc:"Руїни та блукачі",enemies:["Щур-некромант","Покинутий розбійник","Тіньовий пес"],boss:"Кровавий Смітник"},
  {name:"Залишки Дуба",icon:"♧",desc:"Ліс зі старими прокляттями",enemies:["Лісовик","Отруйний павук","Гнила моль"],boss:"Древній Корінець"},
  {name:"Соляна Глибина",icon:"♜",desc:"Печери під соляним морем",enemies:["Кристальний голем","Печерний скелет","Соляна гідра"],boss:"Господар Криг"},
  {name:"Палац Диму",icon:"♛",desc:"Трон з попелу й кісток",enemies:["Попелястий лицар","Димовий маг","Желірний демон"],boss:"Граф Сажа"},
  {name:"Серце Безодні",icon:"♄",desc:"Джерело стародавнього зла",enemies:["Вартовий розпаду","Темний вельможа","Безодневий жах"],boss:"Вічний Архонт"},
  {name:"Крижані Межі",icon:"❄",desc:"Вічний холод і вовчі зграї",enemies:["Крижаний вовк","Сніговий привид","Льодяний лицар"],boss:"Матір Завірюхи"},
  {name:"Забуті Болота",icon:"♨",desc:"Трясовина, отрути й давні духи",enemies:["Болотний людожер","Отруйна гідра","Трясовинний дух"],boss:"Король Трясовини"},
  {name:"Обсидіановий Хребет",icon:"▲",desc:"Вулканічні гори та лавові потоки",enemies:["Лавовий голем","Драконяче поріддя","Попелястий титан"],boss:"Вогняний Колос"},
  {name:"Трон Порожнечі",icon:"♄",desc:"Останній шлях до темного володаря",enemies:["Страж Порожнечі","Пожирач зірок","Безіменний жнець"],boss:"Володар Безодні"}
].map((location,i)=>({...location,level:1+i*5}));
const herbData=[
  {id:"common",name:"Проста трава",icon:"♧",class:"herb-common",sell:8,desc:"Звичайна цілюща рослина"},
  {id:"rare",name:"Рідкісна трава",icon:"❧",class:"herb-rare",sell:20,desc:"Рідкісний лісовий корінь"},
  {id:"epic",name:"Суперрідкісна",icon:"✣",class:"herb-epic",sell:55,desc:"Сяйлива есенційна квітка"}
];
const villageNames=["Попелястий Городок","Хутір Зеленого Дуба","Соляна Гавань","Димне Підгір’я","Зоряний Перевал","Крижана Застава","Вербова Трясовина","Обсидіановий Брід","Останній Прихисток"];
const villages=locations.map((location,i)=>{
  const level=location.level;
  return {
    name:villageNames[i],level,icon:["♜","♧","⚓","♨","✦","❄","♨","▲","✦"][i],
    desc:["Притулок на краю руїн","Затишний хутір серед лісу","Гавань солеварів","Село біля вулканічних шахт","Торговий пост на зоряній дорозі","Фортеця крижаного кордону","Острівець серед боліт","Гірське селище ковалів","Остання безпечна фортеця"][i],
    shop:[
      {name:"Зілля здоров’я",type:"health",price:20+level*3,desc:"Відновлює 45 HP",icon:"♨"},
      {name:`Зброя ${["Мандрівника","Дуба","Соляного Варту","Попелу","Зорі","Криги","Трясовини","Обсидіану","Архонта"][i]}`,type:"weapon",price:45+level*level*3,power:5+level*2,desc:`+${5+level*2} до атаки`,icon:"⚔"},
      {name:`Броня ${["Мандрівника","Дуба","Соляного Варту","Попелу","Зорі","Криги","Трясовини","Обсидіану","Архонта"][i]}`,type:"armor",price:35+level*level*2,def:2+Math.floor(level*.9),desc:`+${2+Math.floor(level*.9)} до захисту`,icon:"◈"}
    ]
  };
});

function xpRequirement(level){return Math.round(100+(level-1)*35)}
function enemyDamageRange(level){
  const steps=[[1,5,6],[12,10,15],[23,25,45],[40,70,95],[45,70,95]];
  const next=steps.findIndex(step=>step[0]>=level);
  if(next<=0)return steps[0].slice(1);
  const [loLevel,loMin,loMax]=steps[next-1],[hiLevel,hiMin,hiMax]=steps[next];
  const ratio=(level-loLevel)/(hiLevel-loLevel);
  return [Math.round(loMin+(hiMin-loMin)*ratio),Math.round(loMax+(hiMax-loMax)*ratio)];
}
function grantXp(amount){
  if(state.level>=45)return;
  state.xp+=amount;
  while(state.level<45&&state.xp>=state.xpNext){
    state.xp-=state.xpNext;
    state.level++;
    state.maxHp+=12;
    state.hp=state.maxHp;
    state.xpNext=xpRequirement(state.level);
    addJournal("Новий рівень!",`Ти досягнув ${state.level} рівня.`);
  }
  if(state.level>=45){state.level=45;state.xp=0;state.xpNext=xpRequirement(45)}
}

function renderAll(){renderStats();renderJournal();const active=document.querySelector(".tab.active");renderView(active?.dataset.view||"map")}
function renderStats(){
  document.getElementById("levelBadge").textContent=`Рівень ${state.level}`;
  document.getElementById("hpText").textContent=`${Math.max(0,state.hp)} / ${state.maxHp}`;
  document.getElementById("hpBar").style.width=`${Math.max(0,state.hp/state.maxHp*100)}%`;
  document.getElementById("xpText").textContent=`${state.xp} / ${state.xpNext}`;
  document.getElementById("xpBar").style.width=`${state.xp/state.xpNext*100}%`;
  document.getElementById("goldText").textContent=state.gold;document.getElementById("essenceText").textContent=state.essence;
  document.getElementById("weaponText").textContent=state.weapon.name;document.getElementById("armorText").textContent=state.armor.name;
}
function renderJournal(){
  document.getElementById("journal").innerHTML=state.journal.map(e=>`<div class="journal-entry"><b>${e.title}</b>${e.text}<br><small>${e.time}</small></div>`).join("");
}
function renderView(view){
  if(view==="map")renderMap();
  if(view==="shop")renderShop();
  if(view==="villages")renderVillages();
  if(view==="alchemy")renderAlchemy();
  if(view==="inventory")renderInventory();
}
function renderMap(){
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>Карта світу Емберфолл</h1><p>45 рівнів пригод · Обирай провінцію або заходь у село відпочити</p></div><strong>Рівень ${state.level} / 45</strong></div><div class="world-map"><span class="map-title">КОРДОН НАДІЇ · 9 ПРОВІНЦІЙ І 9 СІЛ</span>${locations.map((l,i)=>`<article class="map-region ${state.level<l.level?"locked":""}"><div class="node">${l.icon}</div><h3>${l.name}</h3><p>${l.desc}</p><small>Від рівня ${l.level}</small><div class="map-actions"><button class="map-action" data-location="${i}" ${state.level<l.level?"disabled":""}>ДОСЛІДИТИ</button><button class="map-action village-link" data-village="${i}" ${state.level<l.level?"disabled":""}>СЕЛО: ${villages[i].name}</button></div></article>`).join("")}</div>`;
  document.querySelectorAll("[data-location]").forEach(el=>el.onclick=()=>enterLocation(+el.dataset.location));
  document.querySelectorAll(".village-link").forEach(el=>el.onclick=()=>visitVillage(+el.dataset.village));
}
function enterLocation(i){
  const loc=locations[i];if(state.level<loc.level){toast(`Потрібен рівень ${loc.level}`);return}
  const boss=i===locations.length-1||Math.random()<.18;
  const name=boss?loc.boss:(loc.enemies[rand(0,loc.enemies.length-1)]);
  const mult=boss?1.7:1, [minPower,maxPower]=enemyDamageRange(loc.level);
  const maxHp=Math.round((55+loc.level*11)*mult);
  currentEnemy={name,maxHp,hp:maxHp,power:rand(minPower,maxPower)*(boss?1.15:1),boss,loc:loc.name};
  battleLog=[`Ти зустрів ${name}.`,`Бій почався!`]; renderBattle();
}
function renderBattle(){
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>${currentEnemy.loc}</h1><p>${currentEnemy.boss?"БОС ЛОКАЦІЇ":"Зустріч із ворогом"}</p></div><strong>${currentEnemy.boss?"НЕБЕЗПЕКА":"НЕБЕЗПЕКА"}</strong></div><div class="fight-area"><div><div class="fighter-avatar">♞</div><h3>Ти</h3><div class="bar hp"><div id="battleHp" style="width:${state.hp/state.maxHp*100}%"></div></div></div><div class="versus">VS</div><div class="enemy-info"><div class="enemy-avatar">${currentEnemy.boss?"☠":"☷"}</div><h2>${currentEnemy.name}</h2><p id="enemyHp">${currentEnemy.hp} / ${currentEnemy.maxHp} HP</p></div></div><div class="combat-log" id="combatLog">${battleLog.map(x=>`<div>${x}</div>`).join("")}</div><div class="actions"><button class="action-btn" id="attackBtn">АТАКУВАТИ</button><button class="action-btn" id="potionBtn">ЗІЛЛЯ (${state.potions.health})</button><button class="action-btn danger" id="retreatBtn">ВТЕКТИ</button></div>`;
  document.getElementById("attackBtn").onclick=attack;
  document.getElementById("potionBtn").onclick=useHealth;
  document.getElementById("retreatBtn").onclick=()=>{currentEnemy=null;renderView("map")};
}
function attack(){
  if(!currentEnemy)return;
  let dmg=state.weapon.power+rand(3,8)+Math.floor(state.level*1.5)+(state.attackBuff||0);
  state.attackBuff=0;
  currentEnemy.hp-=dmg;battleLog.push(`Ти наніс ${dmg} шкоди.`);
  if(currentEnemy.hp<=0){winBattle();return}
  let dmgTaken=Math.max(1,Math.round(currentEnemy.power-rand(0,state.armor.def)));
  state.hp-=dmgTaken;battleLog.push(`${currentEnemy.name} наніс тобі ${dmgTaken} шкоди.`);
  if(state.hp<=0){loseBattle();return}
  updateBattle();
}
function updateBattle(){document.getElementById("enemyHp").textContent=`${Math.max(0,currentEnemy.hp)} / ${currentEnemy.maxHp} HP`;document.getElementById("battleHp").style.width=`${Math.max(0,state.hp/state.maxHp*100)}%`;document.getElementById("combatLog").innerHTML=battleLog.slice(-8).map(x=>`<div>${x}</div>`).join("");renderStats()}
function useHealth(){if(state.potions.health<=0){battleLog.push("У тебе немає зілля.");updateBattle();return}state.potions.health--;state.hp=Math.min(state.maxHp,state.hp+45);battleLog.push("Ти випив зілля здоров’я (+45).");updateBattle()}
function winBattle(){
  let gold=rand(12,25)+state.level*4,xp=rand(30,45)+state.level*16;
  if(currentEnemy.boss){gold*=2;xp*=2;state.essence+=rand(2,4)}
  state.gold+=gold;grantXp(xp);
  battleLog.push(`Перемога! +${gold} золота, +${xp} досвіду.`);
  addJournal(currentEnemy.boss?"БОС ПЕРЕМОЖЕНИЙ":"Ворог переможений",`${currentEnemy.name} ${currentEnemy.boss?"пав у":"був переможений у"} ${currentEnemy.loc}.`);
  if(state.level>=45)battleLog.push("Досягнуто максимальний 45 рівень!");
  save();renderStats();updateBattle();currentEnemy=null;
  setTimeout(()=>renderMap(),700);
}
function loseBattle(){state.hp=state.maxHp/2;battleLog.push("Тебе переможено. Ти прокинувся в таборі.");save();renderStats();updateBattle();currentEnemy=null;setTimeout(()=>renderMap(),1000)}

function renderShop(){
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>Мандрівний крамар</h1><p>Зброя та броня для героїв</p></div><strong>${state.gold} золота</strong></div><div class="shop-grid">${getShopItems().map((item,i)=>`<div class="item-card"><div class="item-top"><span class="item-icon">${item.icon}</span><small>РІВЕНЬ ${item.level}</small></div><h3>${item.name}</h3><p>${item.desc}</p><footer><span class="price">${item.price} ◉</span><button class="buy-btn" data-i="${i}">КУПИТИ</button></footer></div>`).join("")}</div>`;
  document.querySelectorAll(".buy-btn").forEach(b=>b.onclick=()=>buyItem(getShopItems()[+b.dataset.i]));
}
function getShopItems(){
  const village=[...villages].reverse().find(item=>state.level>=item.level)||villages[0];
  return village.shop.map(item=>({...item,level:village.level}));
}
function buyItem(item){if(state.level<item.level){toast("Недостатній рівень");return}if(state.gold<item.price){toast("Недостатньо золота");return}state.gold-=item.price;if(item.type==="health")state.potions.health++;else if(item.type==="attack")state.potions.attack++;else if(item.type==="weapon")state.weapon={name:item.name,power:item.power};else if(item.type==="armor")state.armor={name:item.name,def:item.def};addJournal("Покупка",`Придбано: ${item.name}.`);save();renderAll();toast("Предмет придбано")}

function renderVillages(){
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>Села Емберфоллу</h1><p>Відпочивай і поповнюй запаси в безпечних місцях</p></div><strong>${state.gold} золота</strong></div>${villages.map((v,i)=>`<article class="village ${state.level<v.level?"locked":""}"><div class="village-icon">${v.icon}</div><div><h2>${v.name}</h2><p>${v.desc} · Рівень провінції ${v.level}</p></div><div class="village-actions"><button class="action-btn" data-visit="${i}" ${state.level<v.level?'disabled style="opacity:.4"':''}>ВДІТАТИ</button><button class="action-btn" data-rest="${i}" ${state.level<v.level?'disabled style="opacity:.4"':''}>ВІДПОЧИТИ</button></div></article>`).join("")}`;
  document.querySelectorAll("[data-rest]").forEach(b=>b.onclick=()=>restAtVillage(+b.dataset.rest));
  document.querySelectorAll("[data-visit]").forEach(b=>b.onclick=()=>visitVillage(+b.dataset.visit));
}
function restAtVillage(i){
  const v=villages[i];if(state.level<v.level){toast(`Село відкриється на рівні ${v.level}`);return}
  state.hp=state.maxHp;save();renderStats();
  addJournal("Відпочинок",`Здоров’я повністю відновлено в селі «${v.name}».`);
  save();renderJournal();toast("Здоров’я повністю відновлено");
}
function visitVillage(i){
  const v=villages[i];if(state.level<v.level){toast(`Село відкриється на рівні ${v.level}`);return}
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>${v.name}</h1><p>${v.desc}</p></div><button class="action-btn" id="backVillages">УСІ СЕЛА</button></div><div class="village"><div class="village-icon">${v.icon}</div><div><h2>Приют мандрівника</h2><p>Безплатне відновлення здоров’я</p></div><div class="village-actions"><button class="action-btn" id="restHere">ВІДПОЧИТИ · БЕЗКОШТОВНО</button></div></div><h3 class="section-title">Сільська крамниця</h3><div class="shop-grid">${v.shop.map((item,j)=>`<div class="item-card"><div class="item-top"><span class="item-icon">${item.icon}</span><small>СЕЛО · LVL ${v.level}</small></div><h3>${item.name}</h3><p>${item.desc}</p><footer><span class="price">${item.price} ◉</span><button class="buy-btn village-buy" data-item="${j}" data-village="${i}">КУПИТИ</button></footer></div>`).join("")}</div>`;
  document.getElementById("backVillages").onclick=renderVillages;
  document.getElementById("restHere").onclick=()=>restAtVillage(i);
  document.querySelectorAll(".village-buy").forEach(b=>b.onclick=()=>buyVillageItem(+b.dataset.village,+b.dataset.item));
}
function buyVillageItem(villageIndex,itemIndex){
  const v=villages[villageIndex],item=v.shop[itemIndex];
  if(state.gold<item.price){toast("Недостатньо золота");return}
  state.gold-=item.price;
  if(item.type==="health")state.potions.health++;
  else if(item.type==="attack")state.potions.attack++;
  else if(item.type==="rare")state.herbs.rare++;
  else if(item.type==="epic")state.herbs.epic++;
  else if(item.type==="weapon")state.weapon={name:item.name,power:item.power};
  else if(item.type==="armor")state.armor={name:item.name,def:item.def};
  addJournal("Сільська крамниця",`Придбано «${item.name}» у селі «${v.name}».`);
  save();renderAll();visitVillage(villageIndex);toast("Покупку завершено");
}

function renderAlchemy(){
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>Алхімічна майстерня</h1><p>Перетворюй трави на корисні зілля</p></div><strong>Трави: ${state.herbs.common+state.herbs.rare+state.herbs.epic}</strong></div><div class="alchemy-grid">${[
    {name:"Зілля здоров’я",icon:"♨",desc:"Відновлює 45 здоров’я",cost:{common:2},yield:"health"},
    {name:"Зілля атаки",icon:"⚔",desc:"Наступна атака +12",cost:{rare:2},yield:"attack"},
    {name:"Есенційна настоянка",icon:"✦",desc:"Дарує 2 есенції",cost:{common:2,rare:1,epic:1},yield:"essence"}
  ].map((r,i)=>`<div class="item-card"><div class="item-icon">${r.icon}</div><h3>${r.name}</h3><p>${r.desc}</p><p class="herb-common">${r.cost.common?r.cost.common+" проста · ":r.cost.rare?"2 рідкісні · ":""}${r.cost.rare&&!r.cost.common?r.cost.rare+" рідкісна · ":""}${r.cost.epic?`1 суперрідкісна`:""}</p><button class="craft-btn" data-i="${i}">ВАРИТИ</button></div>`).join("")}</div>`;
  document.querySelectorAll(".craft-btn").forEach(b=>b.onclick=()=>craft(+b.dataset.i));
}
function craft(i){
  const recipes=[
    {cost:{common:2},yield:"health"},
    {cost:{rare:2},yield:"attack"},
    {cost:{common:2,rare:1,epic:1},yield:"essence"}
  ],r=recipes[i];
  if(r.cost.common&&state.herbs.common<r.cost.common||r.cost.rare&&state.herbs.rare<r.cost.rare||r.cost.epic&&state.herbs.epic<r.cost.epic){toast("Недостатньо трав");return}
  for(const k in r.cost)state.herbs[k]-=r.cost[k];
  if(r.yield==="essence")state.essence+=2;else state.potions[r.yield]++;
  addJournal("Алхімія","Створено нове зілля.");save();renderAll();toast("Зілля створено");
}
function renderInventory(){
  document.getElementById("view").innerHTML=`<div class="view-header"><div><h1>Інвентар</h1><p>Трави, зілля та трофеї</p></div><button class="action-btn" id="searchBtn">ШУКАТИ ТРАВИ</button></div><div class="inventory-grid">${herbData.map(h=>`<div class="item-card"><div class="item-icon ${h.class}">${h.icon}</div><h3>${h.name}</h3><p>${h.desc}</p><footer><span class="price">${state.herbs[h.id]} шт.</span><button class="buy-btn sell" data-herb="${h.id}">ПРОДАТИ · ${h.sell}</button></footer></div>`).join("")}<div class="item-card"><div class="item-icon">♨</div><h3>Зілля здоров’я</h3><p>Відновлює 45 здоров’я.</p><footer><span class="price">${state.potions.health} шт.</span><button class="buy-btn use" data-potion="health">ВЖИТИ</button></footer></div><div class="item-card"><div class="item-icon">⚔</div><h3>Зілля атаки</h3><p>Наступна атака +12 шкоди.</p><footer><span class="price">${state.potions.attack} шт.</span><button class="buy-btn use" data-potion="attack">ВЖИТИ</button></footer></div></div>`;
  document.getElementById("searchBtn").onclick=searchHerbs;
  document.querySelectorAll(".sell").forEach(b=>b.onclick=()=>sellHerb(b.dataset.herb));
  document.querySelectorAll(".use").forEach(b=>b.onclick=()=>usePotion(b.dataset.potion));
}
function searchHerbs(){
  const roll=Math.random();let id=roll<.62?"common":roll<.92?"rare":"epic";
  let amount=rand(1,id==="common"?3:2);state.herbs[id]+=amount;const name=herbData.find(h=>h.id===id).name;
  addJournal("Збір трав","Знайдено: "+amount+" "+name+".");save();renderAll();toast(`Знайдено ${amount}: ${name}`);
}
function sellHerb(id){if(state.herbs[id]<=0){toast("Немає трав для продажу");return}state.herbs[id]--;const h=herbData.find(x=>x.id===id);state.gold+=h.sell;save();renderAll();toast(`Продано за ${h.sell} золота`)}
function usePotion(id){if(!state.potions[id]){toast("Немає зілля");return}if(id==="health"){state.hp=Math.min(state.maxHp,state.hp+45);toast("Здоров’я відновлено")}else{state.attackBuff=12;toast("Наступна атака посилена")}state.potions[id]--;save();renderStats();renderInventory()}
function toast(msg){const m=document.getElementById("modal"),c=document.getElementById("modalContent");c.innerHTML=`<h2>${msg}</h2>`;m.classList.add("open");setTimeout(()=>m.classList.remove("open"),900)}

document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderView(b.dataset.view)});
document.getElementById("modalClose").onclick=()=>document.getElementById("modal").classList.remove("open");
document.getElementById("adminBtn").onclick=()=>{
  const c=document.getElementById("modalContent");c.innerHTML=`<h2>Адмін-панель</h2><p style="color:var(--muted)">Введи пароль доступу</p><input id="adminPass" type="password" placeholder="Пароль"><button class="action-btn" id="adminLogin" style="width:100%">УВІЙТИ</button>`;
  document.getElementById("modal").classList.add("open");document.getElementById("adminLogin").onclick=()=>{
    if(document.getElementById("adminPass").value!=="1212"){toast("Невірний пароль");return}
    renderAdmin();
  }
};
function renderAdmin(){
  const c=document.getElementById("modalContent");
  c.innerHTML=`<div class="admin-shell"><div class="admin-header"><div><small style="color:var(--muted)">EMBERFALL</small><h2>Панель адміністратора</h2></div><span class="admin-status">● СИСТЕМА АКТИВНА</span></div><div class="admin-columns"><nav class="admin-menu"><button class="active" data-admin-page="player">Герой</button><button data-admin-page="resources">Ресурси</button><button data-admin-page="inventory">Інвентар</button><button data-admin-page="world">Світ і локації</button><button data-admin-page="danger">Сервіс</button></nav><div class="admin-pane" id="adminPane"></div></div></div>`;
  c.querySelectorAll("[data-admin-page]").forEach(b=>b.onclick=()=>{c.querySelectorAll("[data-admin-page]").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderAdminPage(b.dataset.adminPage)});
  renderAdminPage("player");
}
function adminCard(title,desc,action,label,danger=false){
  return `<div class="admin-card"><h3>${title}</h3><p>${desc}</p><button class="${danger?"admin-danger":""}" data-admin="${action}">${label}</button></div>`;
}
function renderAdminPage(page){
  const pane=document.getElementById("adminPane");
  if(page==="player")pane.innerHTML=`<div class="admin-cards">${adminCard("Рівень героя","Підвищити або встановити точне значення.","level","Рівень +1")}${adminCard("Повне здоров’я","Відновити HP до максимуму.","heal","Лікувати")}${adminCard("Досвід","Додати досвід для прокачки персонажа.","xp","Додати 100 XP")}${adminCard("Максимальна сила","Встановити зброю рівня героя.","weapon","Дати легендарну зброю")}</div>`;
  if(page==="resources")pane.innerHTML=`<div class="admin-cards">${adminCard("Золото","Додати золото до гаманця героя.","gold","Додати 500 золота")}${adminCard("Есенція","Додати магічну есенцію.","essence","Додати 10 есенції")}${adminCard("Зілля здоров’я","Поповнити запаси цілющих настоянок.","potionhp","Додати 10 зіль")}${adminCard("Зілля атаки","Поповнити зілля підсилення атаки.","potionatk","Додати 10 зіль")}</div>`;
  if(page==="inventory")pane.innerHTML=`<div class="admin-cards">${adminCard("Прості трави","Додати 10 одиниць звичайних трав.","herbs","Додати прості трави")}${adminCard("Рідкісні трави","Додати 10 одиниць рідкісних трав.","rare","Додати рідкісні трави")}${adminCard("Суперрідкісні","Додати 10 легендарних квітів.","epic","Додати суперрідкісні")}${adminCard("Повний інвентар","Заповнити всі комірки корисними предметами.","allitems","Заповнити інвентар")}</div>`;
  if(page==="world")pane.innerHTML=`<div class="admin-cards">${adminCard("Відкрити карту","Зробити доступними всі дев’ять провінцій і сіл.","unlock","Відкрити всі локації")}${adminCard("Босові нагороди","Отримати есенцію та золото за босів.","bossloot","Додати босові трофеї")}${adminCard("Захисна броня","Одягти епічну броню не залежно від рівня.","armor","Дати броню епохи")}${adminCard("Телепорт до табору","Відновити героя та завершити поточний бій.","teleport","Повернутися в табір")}</div>`;
  if(page==="danger")pane.innerHTML=`<div class="admin-cards">${adminCard("Кишенькове злиття","Скинути протиборчий статус і лікування.","heal","Швидке очищення")}${adminCard("Скинути гру","Повністю видалити локальний прогрес.","reset","СКИНУТИ ВСЕ",true)}<div class="admin-card"><h3>Точне редагування</h3><p>Змінити рівень або золото вручну.</p><div class="admin-inputs"><label>Рівень<input id="setLevel" type="number" min="1" max="45" value="${state.level}"></label><label>Золото<input id="setGold" type="number" min="0" value="${state.gold}"></label></div><button data-admin="setvalues" style="margin-top:8px">Застосувати значення</button></div></div>`;
  pane.querySelectorAll("[data-admin]").forEach(b=>b.onclick=()=>adminAction(b.dataset.admin));
}
function adminAction(a){
  if(a==="gold")state.gold+=500;if(a==="essence")state.essence+=10;if(a==="level"&&state.level<45){state.level++;state.maxHp+=12;state.hp=state.maxHp;state.xpNext=xpRequirement(state.level)}
  if(a==="xp")grantXp(100);
  if(a==="weapon")state.weapon={name:"Легендарний Клинок",power:35};
  if(a==="herbs")state.herbs.common+=10;if(a==="rare")state.herbs.rare+=10;if(a==="epic")state.herbs.epic+=10;
  if(a==="allitems"){state.herbs.common+=20;state.herbs.rare+=10;state.herbs.epic+=5;state.potions.health+=10;state.potions.attack+=5;state.essence+=5}
  if(a==="potionhp")state.potions.health+=10;if(a==="potionatk")state.potions.attack+=10;
  if(a==="unlock"){state.level=45;state.maxHp=100+(state.level-1)*12;state.hp=state.maxHp;state.xp=0;state.xpNext=xpRequirement(state.level)}
  if(a==="bossloot"){state.essence+=10;state.gold+=1000}
  if(a==="armor")state.armor={name:"Ебонітова броня",def:22};
  if(a==="teleport"){currentEnemy=null;state.hp=state.maxHp}
  if(a==="heal"){state.hp=state.maxHp}
  if(a==="setvalues"){const level=Math.min(45,Math.max(1,+document.getElementById("setLevel").value||1)),gold=Math.max(0,+document.getElementById("setGold").value||0);state.level=level;state.gold=gold;state.maxHp=100+(level-1)*12;state.hp=state.maxHp;state.xp=0;state.xpNext=xpRequirement(level)}
  if(a==="reset"){localStorage.removeItem("emberfall-save");state=JSON.parse(JSON.stringify(defaultState))}
  save();renderAll();document.getElementById("modal").classList.remove("open");toast(a==="reset"?"Прогрес скинуто":"Адмін-зміна застосована");
}
renderAll();
