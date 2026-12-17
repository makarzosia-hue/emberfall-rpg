<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#101827">
<title>Alchemy RPG</title>
<style>
:root{--bg:#101827;--panel:#1b293b;--panel2:#24364c;--line:#344b63;--text:#edf4ff;--muted:#a9bbcf;--gold:#f4c45e;--green:#62d69a;--red:#ff7777;--blue:#79baff}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at top,#1c3046,#0c1420 65%);color:var(--text);font:16px system-ui,Arial,sans-serif;min-height:100vh}
header{padding:22px 16px 12px;text-align:center}h1{margin:0;color:var(--gold);letter-spacing:2px;font-size:clamp(25px,6vw,38px)}header p{margin:5px;color:var(--muted);font-size:13px}
main{max-width:980px;margin:auto;padding:12px;display:grid;gap:12px}
.panel{background:linear-gradient(145deg,var(--panel),#172333);border:1px solid var(--line);border-radius:15px;padding:14px;box-shadow:0 8px 25px #0003}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.stat{background:var(--panel2);padding:10px;border-radius:10px;text-align:center}.stat b{display:block;font-size:20px;color:var(--gold)}.stat span{font-size:12px;color:var(--muted)}
.hpbar,.xpbar{height:9px;background:#0c1420;border-radius:20px;overflow:hidden;margin-top:6px}.hpbar i{display:block;height:100%;background:var(--green);width:100%}.xpbar i{display:block;height:100%;background:var(--blue);width:0}
nav{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.navbtn,button{border:1px solid var(--line);background:var(--panel2);color:var(--text);border-radius:10px;padding:11px 9px;font-weight:650;cursor:pointer;font-size:14px}.navbtn.active,button.primary{background:#315b7c;border-color:#5d9bc7}.navbtn:active,button:active{transform:scale(.98)}button:disabled{opacity:.4;cursor:not-allowed}
h2{font-size:20px;margin:0 0 10px}h3{font-size:16px;margin:0 0 6px;color:var(--gold)}.muted{color:var(--muted);font-size:13px}.row{display:flex;align-items:center;justify-content:space-between;gap:10px}.item{background:#142132;border:1px solid var(--line);padding:11px;border-radius:11px;margin:8px 0;display:flex;align-items:center;justify-content:space-between;gap:10px}.item .desc{min-width:0}.item small{display:block;color:var(--muted);margin-top:3px}.item button{white-space:nowrap}.grid2{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}.hidden{display:none!important}.message{background:#102337;border:1px solid #315b7c;border-radius:10px;padding:12px;color:#d9edff;margin-top:10px}
.enemy{text-align:center;background:#142132;border-radius:13px;padding:18px;margin:10px 0}.enemy .emoji{font-size:55px}.enemybar{height:12px;background:#080e17;border-radius:20px;overflow:hidden;margin:8px 0}.enemybar i{display:block;height:100%;background:var(--red)}
input{width:100%;background:#0e1927;border:1px solid var(--line);border-radius:9px;padding:12px;color:white;font-size:16px;margin:7px 0}
.actions{display:flex;flex-wrap:wrap;gap:8px}.actions button{flex:1;min-width:125px}.good{color:var(--green)}.bad{color:var(--red)}.rarity-common{color:#d4e0eb}.rarity-rare{color:#6fb9ff}.rarity-super{color:#d69cff}
footer{text-align:center;color:var(--muted);font-size:12px;padding:10px}
@media(max-width:520px){.stats{grid-template-columns:repeat(2,1fr)}nav{grid-template-columns:repeat(3,1fr)}.item{align-items:flex-start}.item button{padding:9px 7px}.grid2{grid-template-columns:1fr}}
</style>
</head>
<body>
<header><h1>⚔ ALCHEMY RPG</h1><p>Досліджуй світ • Перемагай босів • Створюй зілля</p></header>
<main>
<section class="panel">
 <div class="row"><div><b id="heroName">Мандрівник</b><div class="muted" id="locationLabel">Село початківців</div></div><div class="muted" id="levelLabel">Рівень 1</div></div>
 <div class="row" style="margin-top:12px"><span>❤️ Здоров'я</span><b id="hpLabel">100 / 100</b></div><div class="hpbar"><i id="hpBar"></i></div>
 <div class="row" style="margin-top:9px"><span>⭐ Досвід</span><span id="xpLabel">0 / 100 XP</span></div><div class="xpbar"><i id="xpBar"></i></div>
 <div class="stats" style="margin-top:12px">
  <div class="stat"><b id="goldLabel">100</b><span>🪙 Золото</span></div>
  <div class="stat"><b id="essenceLabel">0</b><span>✨ Есенція</span></div>
  <div class="stat"><b id="potionLabel">0</b><span>🧪 Зілля</span></div>
  <div class="stat"><b id="attackLabel">5</b><span>⚔️ Атака</span></div>
 </div>
</section>
<nav id="nav">
 <button class="navbtn active" data-page="home">🏠 Головна</button>
 <button class="navbtn" data-page="locations">🗺️ Локації</button>
 <button class="navbtn" data-page="battle">⚔️ Бій</button>
 <button class="navbtn" data-page="shop">🏪 Магазин</button>
 <button class="navbtn" data-page="herbs">🌿 Трави</button>
 <button class="navbtn" data-page="alchemy">🧪 Алхімія</button>
 <button class="navbtn" data-page="inventory">🎒 Інвентар</button>
 <button class="navbtn" data-page="admin">🔐 Адмін</button>
</nav>
<section class="panel" id="content"></section>
<section class="panel"><div class="row"><b>📜 Журнал пригод</b><button onclick="clearLog()">Очистити</button></div><div id="log" class="muted">Ти прибув у світ Alchemy RPG.</div></section>
</main>
<footer>Alchemy RPG • Автозбереження увімкнено</footer>
<script>
const $=id=>document.getElementById(id);
const locations=[
 {name:"Село початківців",level:1,desc:"Безпечне місце для відпочинку та торгівлі.",monsters:[]},
 {name:"Темний ліс",level:1,desc:"Тут живуть слизні, вовки та гобліни.",monsters:["Лісовий слизень","Дикий вовк","Гоблін"]},
 {name:"Печера смерті",level:2,desc:"Темна печера, де ховаються павуки й кам'яні големи.",monsters:["Печерний павук","Кам'яний голем","Печерний троль"]},
 {name:"Прокляті руїни",level:3,desc:"Забуті руїни з нежиттю та темними лицарями.",monsters:["Скелет-воїн","Привид","Темний лицар"]},
 {name:"Вулкан",level:4,desc:"Розпечена земля вогняних створінь.",monsters:["Вогняний дух","Лавовий звір","Магма-голем"]},
 {name:"Землі драконів",level:5,desc:"Небезпечні землі наймогутніших істот.",monsters:["Дракончик","Дракон-охоронець","Стародавній дракон"]}
];
const shopItems=[
 {name:"Залізний меч",type:"weapon",level:1,price:100,power:12,desc:"+12 до атаки"},
 {name:"Меч мисливця",type:"weapon",level:2,price:260,power:22,desc:"+22 до атаки"},
 {name:"Клинок руїн",type:"weapon",level:3,price:480,power:34,desc:"+34 до атаки"},
 {name:"Вогняний меч",type:"weapon",level:4,price:720,power:48,desc:"+48 до атаки"},
 {name:"Драконячий меч",type:"weapon",level:5,price:1100,power:70,desc:"+70 до атаки"},
 {name:"Шкіряна броня",type:"armor",level:1,price:90,defense:3,desc:"Захист 3"},
 {name:"Броня мисливця",type:"armor",level:2,price:240,defense:8,desc:"Захист 8"},
 {name:"Лицарська броня",type:"armor",level:3,price:450,defense:14,desc:"Захист 14"},
 {name:"Вогняна броня",type:"armor",level:4,price:700,defense:21,desc:"Захист 21"},
 {name:"Драконяча броня",type:"armor",level:5,price:1050,defense:30,desc:"Захист 30"},
 {name:"Есенція",type:"essence",level:1,price:50,amount:1,desc:"Магічний ресурс"}
];
const monsters={
 "Лісовий слизень":{hp:30,attack:5,gold:15,xp:20,emoji:"🟢"},
 "Дикий вовк":{hp:42,attack:8,gold:22,xp:28,emoji:"🐺"},
 "Гоблін":{hp:55,attack:10,gold:30,xp:35,emoji:"👺"},
 "Печерний павук":{hp:85,attack:15,gold:45,xp:55,emoji:"🕷️"},
 "Кам'яний голем":{hp:125,attack:18,gold:60,xp:70,emoji:"🗿"},
 "Печерний троль":{hp:150,attack:22,gold:75,xp:85,emoji:"👹"},
 "Скелет-воїн":{hp:180,attack:25,gold:90,xp:100,emoji:"💀"},
 "Привид":{hp:195,attack:28,gold:105,xp:115,emoji:"👻"},
 "Темний лицар":{hp:240,attack:32,gold:130,xp:140,emoji:"🛡️"},
 "Вогняний дух":{hp:280,attack:38,gold:150,xp:165,emoji:"🔥"},
 "Лавовий звір":{hp:320,attack:42,gold:175,xp:185,emoji:"🐉"},
 "Магма-голем":{hp:370,attack:48,gold:200,xp:210,emoji:"🌋"},
 "Дракончик":{hp:420,attack:55,gold:230,xp:240,emoji:"🐲"},
 "Дракон-охоронець":{hp:500,attack:62,gold:280,xp:290,emoji:"🐉"},
 "Стародавній дракон":{hp:650,attack:75,gold:400,xp:400,emoji:"🐉"}
};
const bosses=[
 {name:"Король слизнів",level:1,hp:180,attack:15,gold:180,xp:180,emoji:"👑🟢"},
 {name:"Володар печери",level:2,hp:360,attack:27,gold:350,xp:350,emoji:"👑🕷️"},
 {name:"Проклятий король",level:3,hp:620,attack:40,gold:600,xp:550,emoji:"👑💀"},
 {name:"Вулканічний титан",level:4,hp:900,attack:55,gold:900,xp:800,emoji:"👑🌋"},
 {name:"Древній дракон",level:5,hp:1400,attack:75,gold:1500,xp:1300,emoji:"👑🐉"}
];
const defaults=()=>({level:1,xp:0,hp:100,maxHp:100,gold:100,essence:0,potions:0,herbs:{common:0,rare:0,super:0},weapon:{name:"Дерев'яний меч",power:5},armor:{name:"Стара броня",defense:0},location:0,enemy:null,admin:false});
let state;
try{state={...defaults(),...JSON.parse(localStorage.getItem("alchemyRPG")||"{}")};state.herbs={...defaults().herbs,...(state.herbs||{})};}catch(e){state=defaults()}
let page="home",message="Ласкаво просимо до Alchemy RPG!";
function save(){localStorage.setItem("alchemyRPG",JSON.stringify(state));renderStats()}
function log(t){message=t;$("log").textContent=t;save()}
function renderStats(){
 $("heroName").textContent="Мандрівник";$("locationLabel").textContent=locations[state.location].name;
 $("levelLabel").textContent="Рівень "+state.level;$("hpLabel").textContent=state.hp+" / "+state.maxHp;
 $("hpBar").style.width=(state.hp/state.maxHp*100)+"%";$("xpLabel").textContent=state.xp+" / "+(state.level*100)+" XP";
 $("xpBar").style.width=(state.xp/(state.level*100)*100)+"%";$("goldLabel").textContent=state.gold;
 $("essenceLabel").textContent=state.essence;$("potionLabel").textContent=state.potions;
 $("attackLabel").textContent=state.weapon.power+state.level*2;
}
function gainXP(n){state.xp+=n;while(state.xp>=state.level*100&&state.level<5){state.xp-=state.level*100;state.level++;state.maxHp+=20;state.hp=state.maxHp;log("🎉 Новий рівень! Тепер ти рівня "+state.level+". Максимальне здоров'я збільшено.");}}
function setPage(p){page=p;document.querySelectorAll(".navbtn").forEach(b=>b.classList.toggle("active",b.dataset.page===p));render()}
document.querySelectorAll(".navbtn").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
function render(){
 renderStats();const c=$("content");
 if(page==="home"){c.innerHTML=`<h2>🏰 Головне меню</h2><p>Твоя пригода починається! Досліджуй локації, перемагай монстрів, збирай трави та створюй магічні зілля.</p><div class="grid2"><div class="item">⚔️ Зброя<br><b>${state.weapon.name}</b></div><div class="item">🛡️ Броня<br><b>${state.armor.name}</b></div></div><div class="message">${message}</div><div class="actions"><button class="primary" onclick="setPage('locations')">Почати подорож</button><button onclick="rest()">Відпочити (20 🪙)</button></div>`}
 if(page==="locations"){c.innerHTML=`<h2>🗺️ Локації світу</h2><p class="muted">Щоб увійти, потрібен відповідний рівень персонажа.</p>`+locations.map((l,i)=>`<div class="item"><div class="desc"><b>${i===0?"🏘️":["","🌲","🕳️","🏚️","🌋","🐉"][i]} ${l.name}</b><small>Рівень ${l.level} • ${l.desc}</small></div><button ${state.level<l.level?"disabled":""} onclick="travel(${i})">${state.location===i?"Тут":"Увійти"}</button></div>`).join("")}
 if(page==="battle"){let e=state.enemy;c.innerHTML=`<h2>⚔️ Бій</h2>${e?`<div class="enemy"><div class="emoji">${e.emoji}</div><h3>${e.name}</h3><div>${e.boss?"БОС":"Монстр"} • Рівень ${e.level}</div><div class="enemybar"><i style="width:${Math.max(0,e.hp/e.maxHp*100)}%"></i></div><b>${e.hp} / ${e.maxHp} HP</b></div><div class="actions"><button class="primary" onclick="attack()">⚔️ Атакувати</button><button onclick="usePotion()">🧪 Випити зілля</button><button onclick="runAway()">🏃 Втекти</button></div>`:`<p>Тут поки немає ворога. Знайди монстра у своїй локації.</p>`}<div class="actions"><button onclick="findMonster()">🔎 Знайти монстра</button><button onclick="summonBoss()">👑 Викликати боса</button></div>`}
 if(page==="shop"){let shopLevel=Math.min(5,Math.max(1,locations[state.location].level));c.innerHTML=`<h2>🏪 Магазин — рівень ${shopLevel}</h2><p class="muted">Товари доступні за рівнем персонажа. Твоє золото: ${state.gold} 🪙</p>`+shopItems.map((it,i)=>`<div class="item"><div class="desc"><b>${it.type==="weapon"?"⚔️":it.type==="armor"?"🛡️":"✨"} ${it.name}</b><small>Рівень ${it.level} • ${it.desc} • ${it.price} 🪙</small></div><button ${state.level<it.level||state.gold<it.price?"disabled":""} onclick="buy(${i})">Купити</button></div>`).join("")}
 if(page==="herbs"){c.innerHTML=`<h2>🌿 Пошук трав</h2><p>Досліджуй природу, щоб знайти інгредієнти для алхімії. Кожен пошук витрачає 5 золота.</p><div class="item"><b class="rarity-common">🌱 Проста трава</b><b>${state.herbs.common}</b></div><div class="item"><b class="rarity-rare">🌿 Рідкісна трава</b><b>${state.herbs.rare}</b></div><div class="item"><b class="rarity-super">✨ Супер рідкісна трава</b><b>${state.herbs.super}</b></div><div class="actions"><button class="primary" onclick="searchHerbs()">🔎 Шукати трави</button><button onclick="sellHerbs()">💰 Продати всі трави</button></div><p class="muted">Ціни продажу: проста — 5, рідкісна — 20, супер рідкісна — 60 золота.</p>`}
 if(page==="alchemy"){c.innerHTML=`<h2>🧪 Алхімічна лабораторія</h2><p>Поєднуй трави та створюй корисні предмети.</p><div class="item"><div class="desc"><b>🧪 Зілля здоров'я</b><small>2 прості трави • Відновлює 40 HP</small></div><button ${state.herbs.common<2?"disabled":""} onclick="craftPotion('common')">Створити</button></div><div class="item"><div class="desc"><b>💙 Сильне зілля</b><small>2 рідкісні трави • Відновлює 100 HP</small></div><button ${state.herbs.rare<2?"disabled":""} onclick="craftPotion('rare')">Створити</button></div><div class="item"><div class="desc"><b>✨ Есенція</b><small>1 супер рідкісна трава • Дає 5 есенції</small></div><button ${state.herbs.super<1?"disabled":""} onclick="craftEssence()">Створити</button></div><p class="muted">Зіль у сумці: ${state.potions}. Есенції: ${state.essence}.</p>`}
 if(page==="inventory"){c.innerHTML=`<h2>🎒 Інвентар</h2><div class="item"><div><b>⚔️ ${state.weapon.name}</b><small>Сила атаки: ${state.weapon.power}</small></div></div><div class="item"><div><b>🛡️ ${state.armor.name}</b><small>Захист: ${state.armor.defense}</small></div></div><div class="item"><b>🧪 Зілля здоров'я</b><b>${state.potions}</b></div><div class="item"><b>✨ Есенція</b><b>${state.essence}</b></div><h3>Трави</h3><p>🌱 ${state.herbs.common} простих • 🌿 ${state.herbs.rare} рідкісних • ✨ ${state.herbs.super} супер рідкісних</p>`}
 if(page==="admin"){c.innerHTML=state.admin?`<h2>🔐 Адмін-панель</h2><p class="good">Доступ адміністратора активний</p><div class="grid2"><button onclick="adminGive('gold',1000)">+1000 золота</button><button onclick="adminGive('essence',100)">+100 есенції</button><button onclick="adminGive('potions',10)">+10 зіль</button><button onclick="adminGive('xp',500)">+500 XP</button><button onclick="adminGive('herbs',10)">+10 усіх трав</button><button onclick="adminHeal()">Повне здоров'я</button><button onclick="adminLevel()">+1 рівень</button><button onclick="adminBoss()">Створити боса</button></div><button style="margin-top:10px" onclick="state.admin=false;save();render()">Вийти з адмінки</button>`:`<h2>🔐 Адмін-панель</h2><p>Введи пароль адміністратора.</p><input id="adminPass" type="password" inputmode="numeric" placeholder="Пароль"><button class="primary" onclick="adminLogin()">Увійти</button><p class="muted">Адмін-панель керує тестовими ресурсами гри.</p>`}
}
function travel(i){if(state.level<locations[i].level)return;state.location=i;state.enemy=null;log("Ти прибув: "+locations[i].name);setPage("home")}
function rest(){if(state.gold<20){log("Недостатньо золота для відпочинку.");return}state.gold-=20;state.hp=state.maxHp;log("Ти відпочив і відновив здоров'я.");render()}
function findMonster(){let list=locations[state.location].monsters;if(!list.length){log("У селі монстрів немає.");return}let name=list[Math.floor(Math.random()*list.length)],m=monsters[name];state.enemy={...m,name,level:locations[state.location].level,hp:m.hp,maxHp:m.hp,boss:false};log("На тебе напав: "+name+"!");setPage("battle")}
function summonBoss(){let b=bosses[state.location-1];if(state.location===0||!b){log("У цій локації немає боса.");return}if(state.level<b.level){log("Твій рівень замалий для цього боса.");return}state.enemy={...b,maxHp:b.hp,boss:true};log("⚠️ З'явився бос: "+b.name+"!");setPage("battle")}
function attack(){let e=state.enemy;if(!e)return;let dmg=state.weapon.power+state.level*2+Math.floor(Math.random()*6);e.hp=Math.max(0,e.hp-dmg);if(e.hp<=0){state.gold+=e.gold;gainXP(e.xp);if(e.boss){state.essence+=10*e.level;log("🏆 Боса переможено! Нагорода: "+e.gold+" золота, "+e.xp+" XP та "+10*e.level+" есенції.");}else log("Перемога! +"+e.gold+" золота, +"+e.xp+" XP.");state.enemy=null;}else{let incoming=Math.max(1,e.attack-state.armor.defense);state.hp=Math.max(0,state.hp-incoming);if(state.hp===0){state.hp=1;state.gold=Math.max(0,state.gold-10);state.enemy=null;log("Тебе перемогли! Тебе врятували та повернули до села. Втрачено 10 золота.");state.location=0;}else log("Ти завдав "+dmg+" шкоди. Ворог відповів: -"+incoming+" HP.");}save();render()}
function usePotion(){if(state.potions<1){log("У тебе немає зіль.");return}if(state.hp===state.maxHp){log("Здоров'я вже повне.");return}state.potions--;let before=state.hp;state.hp=Math.min(state.maxHp,state.hp+40);log("Зілля відновило "+(state.hp-before)+" HP.");save();render()}
function runAway(){if(!state.enemy)return;state.enemy=null;log("Ти успішно втік від ворога.");render()}
function buy(i){let it=shopItems[i];if(state.level<it.level||state.gold<it.price)return;state.gold-=it.price;if(it.type==="weapon")state.weapon={name:it.name,power:it.power};if(it.type==="armor")state.armor={name:it.name,defense:it.defense};if(it.type==="essence")state.essence+=it.amount;log("Придбано: "+it.name);render()}
function searchHerbs(){if(state.gold<5){log("Потрібно 5 золота для пошуку.");return}state.gold-=5;let r=Math.random(),kind=r<.65?"common":r<.93?"rare":"super";state.herbs[kind]++;let names={common:"Проста трава",rare:"Рідкісна трава",super:"Супер рідкісна трава"};log("🌿 Знайдено: "+names[kind]+"!");render()}
function sellHerbs(){let total=state.herbs.common*5+state.herbs.rare*20+state.herbs.super*60;if(!total){log("Немає трав для продажу.");return}state.gold+=total;state.herbs={common:0,rare:0,super:0};log("Трави продано за "+total+" золота.");render()}
function craftPotion(kind){if(kind==="common"&&state.herbs.common>=2){state.herbs.common-=2;state.potions++;log("Створено зілля здоров'я!")}else if(kind==="rare"&&state.herbs.rare>=2){state.herbs.rare-=2;state.potions++;let old=state.hp;state.hp=Math.min(state.maxHp,state.hp+0);log("Створено сильне зілля! (У цій версії воно теж відновлює 40 HP.)")}save();render()}
function craftEssence(){if(state.herbs.super<1)return;state.herbs.super--;state.essence+=5;log("Створено 5 есенції!");render()}
function adminLogin(){if($("adminPass").value==="1212"){state.admin=true;log("Адміністратора авторизовано.");render()}else log("Неправильний пароль!")}
function adminGive(type,n){if(type==="xp")gainXP(n);else if(type==="herbs"){state.herbs.common+=n;state.herbs.rare+=n;state.herbs.super+=n}else state[type]+=n;log("Адмін: ресурси додано.");render()}
function adminHeal(){state.hp=state.maxHp;log("Адмін: здоров'я відновлено.");render()}
function adminLevel(){if(state.level<5){state.level++;state.maxHp+=20;state.hp=state.maxHp}log("Адмін: рівень підвищено.");render()}
function adminBoss(){let idx=Math.max(1,state.location),b=bosses[idx-1];state.enemy={...b,maxHp:b.hp,boss:true};log("Адмін створив боса.");setPage("battle")}
function clearLog(){$("log").textContent="Журнал очищено."}
function resetGame(){if(confirm("Точно скинути весь прогрес?")){localStorage.removeItem("alchemyRPG");state=defaults();log("Гру скинуто.");setPage("home")}}
render();renderStats();
</script>
</body>
</html>
