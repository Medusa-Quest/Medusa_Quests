"use strict";
function worldEngine(){
 const places={
 valley:{name:"Долина Тихого Истока",type:"Уединённая долина",desc:"Среди сосен пробивается холодный родник. Вода течёт по камням, покрытым серебристым мхом. В воздухе едва различим слабый поток ци.",links:["forest","village"],qi:3},
 forest:{name:"Лес Семи Сосен",type:"Дикая местность",desc:"Свет тонкими полосами ложится на корни старых деревьев. Под кустами растут лекарственные травы; дальше слышится шорох незнакомого зверя.",links:["valley","shrine"],qi:2},
 village:{name:"Деревня Белого Камня",type:"Поселение",desc:"Дым над черепичными крышами растворяется в тумане. Торговка раскладывает травы, а пожилой лекарь следит за приходящими путниками.",links:["valley","shrine"],qi:1},
 shrine:{name:"Заброшенный храм",type:"Древние руины",desc:"Каменные ступени ведут к треснувшей плите. На ней выбиты линии, напоминающие путь циркуляции духовной энергии.",links:["forest","village"],qi:4}
 };
 const stages=["Смертный","Собирание ци I","Собирание ци II","Собирание ци III"];
 const costs=[12,24,40];
 const initial=()=>({schema:1,turn:0,minutes:360,place:"valley",hp:100,stamina:100,qi:0,stage:0,coins:12,herbs:0,tech:false,met:false,shrine:false,logs:["Ты очнулся у горного родника. Имени твоего пока не знает никто."]});
 function valid(s){return !!s&&s.schema===1&&Object.hasOwn(places,s.place)&&["turn","minutes","hp","stamina","qi","stage","coins","herbs"].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.hp<=100&&s.stamina<=100&&s.stage<stages.length&&s.qi<=100&&["tech","met","shrine"].every(k=>typeof s[k]==="boolean")&&Array.isArray(s.logs)&&s.logs.length<=40&&s.logs.every(x=>typeof x==="string"&&x.length<=1200)}
 function available(s){
 const a=[{id:"observe",name:"Осмотреться",detail:"Изучить местность · 15 мин"},{id:"meditate",name:"Циркуляция ци",detail:"Поглощение энергии · 60 мин",disabled:s.stamina<10||s.qi>=100},{id:"rest",name:"Отдохнуть",detail:"Восстановление · 60 мин"}];
 if(s.stage<3)a.push({id:"break",name:"Совершить прорыв",detail:"Требуется "+costs[s.stage]+" ци и 20 сил",disabled:s.qi<costs[s.stage]||s.stamina<20});
 if(s.place==="forest")a.push({id:"gather",name:"Собрать духовные травы",detail:"30 мин · 12 сил",disabled:s.stamina<12});
 if(s.place==="village"){a.push({id:"talk",name:"Поговорить с лекарем",detail:"Знакомство · 20 мин"},{id:"sell",name:"Продать траву",detail:"+4 монеты",disabled:s.herbs<1},{id:"buy",name:"Купить лечебный настой",detail:"6 монет · +25 здоровья",disabled:s.coins<6||s.hp>=100})}
 if(s.place==="shrine")a.push({id:"study",name:"Изучить древнюю плиту",detail:"45 мин · 15 сил",disabled:s.tech||s.stamina<15});
 return a.concat(places[s.place].links.map(p=>({id:"go:"+p,name:places[p].name,detail:"Перейти · 30 мин · 8 сил",disabled:s.stamina<8})));
 }
 function act(s,id){if(!valid(s))throw Error("Invalid state");const option=available(s).find(a=>a.id===id);if(!option||option.disabled)return {ok:false,state:s,message:"Это действие сейчас недоступно."};let n={...s,logs:[...s.logs],turn:s.turn+1},msg="",time=0;
 switch(id){
 case "observe":time=15;msg=({valley:"В журчании родника слышится ровный ритм. Здесь легче различить течение ци.",forest:"Ты замечаешь бледные листья лекарственных трав между корнями сосен.",village:"Лекарь у лавки внимательно наблюдает за тобой. Возможно, он знает путь в секту.",shrine:"На плите сохранился рисунок дыхания. Его можно изучить, если сосредоточиться."})[s.place];break;
 case "meditate":time=60;n.stamina-=10;{const gain=Math.min(100-s.qi,places[s.place].qi*2+(s.tech?4:0)+s.stage);n.qi+=gain;msg="Ты выравниваешь дыхание. В даньтяне собирается "+gain+" единиц ци."}break;
 case "rest":time=60;n.stamina=Math.min(100,s.stamina+30);n.hp=Math.min(100,s.hp+5);msg="Ты даёшь телу отдохнуть. Дыхание успокаивается, силы возвращаются.";break;
 case "break":time=120;n.qi-=costs[s.stage];n.stamina-=20;n.stage++;msg="Поток ци проходит через прежде закрытые каналы. Ты достиг ступени «"+stages[n.stage]+"».";break;
 case "gather":time=30;n.stamina-=12;n.herbs+=1;msg="Ты осторожно собираешь одну духовную траву, сохраняя её корень.";break;
 case "talk":time=20;msg=s.met?"Лекарь советует не спешить с прорывами: «Путь длинен, если беречь тело».":"«Странник, ищешь путь бессмертных?» Лекарь рассказывает о заброшенном храме, где остались следы древнего наставления.";n.met=true;break;
 case "sell":time=10;n.herbs--;n.coins+=4;msg="Торговка принимает траву и отсчитывает четыре медные монеты.";break;
 case "buy":time=10;n.coins-=6;n.hp=Math.min(100,s.hp+25);msg="Горький настой согревает тело.";break;
 case "study":time=45;n.stamina-=15;n.tech=true;n.shrine=true;msg="Ты понимаешь ритм древней схемы. Освоена техника «Дыхание Тихого Истока» — поглощение ци усилено.";break;
 default:if(id.startsWith("go:")){n.place=id.slice(3);n.stamina-=8;time=30;msg="Ты отправляешься в место: "+places[n.place].name+"."}else return {ok:false,state:s,message:"Неизвестное действие."}
 }
 n.minutes+=time;n.logs=[msg,...n.logs].slice(0,40);if(!valid(n))throw Error("State invariant");return {ok:true,state:n,message:msg};
 }
 return {places,stages,costs,initial,valid,available,act};
}
function browserApp(E){
 const key="xianxia.silent-source.save.v1";const $=id=>document.getElementById(id);let state=E.initial();let storageOk=true;
 try{const saved=localStorage.getItem(key);if(saved){const parsed=JSON.parse(saved);if(E.valid(parsed))state=parsed;else storageOk=false}}catch{storageOk=false}
 const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
 function save(){try{localStorage.setItem(key,JSON.stringify(state));$("saveStatus").textContent="Сохранено на устройстве";storageOk=true}catch{$("saveStatus").textContent="Сохранение недоступно — экспортируй вручную";storageOk=false}}
 function bar(id,value,max){$(id+"Value").textContent=value+" / "+max;$(id+"Bar").style.width=Math.min(100,value/max*100)+"%"}
 function render(){const p=E.places[state.place];$("location").textContent=p.name;$("type").textContent=p.type;$("description").textContent=p.desc;$("stage").textContent=E.stages[state.stage];$("turn").textContent="Ход "+state.turn;const h=Math.floor(state.minutes%1440/60),m=state.minutes%60;$("time").textContent="День "+(Math.floor(state.minutes/1440)+1)+" · "+String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
 bar("hp",state.hp,100);bar("stamina",state.stamina,100);bar("qi",state.qi,100);$("coins").textContent=state.coins;$("herbs").textContent=state.herbs;$("tech").textContent=state.tech?"Дыхание Тихого Истока":"Не изучено";$("progress").textContent=state.stage<3?state.qi+" / "+E.costs[state.stage]+" ци до прорыва":"Предел первой главы";
 $("latest").textContent=state.logs[0];$("actions").replaceChildren();$("travel").replaceChildren();for(const a of E.available(state)){const b=el("button","action");b.disabled=!!a.disabled;b.append(el("span","action-name",a.name),el("span","action-detail",a.detail));b.addEventListener("click",()=>{const r=E.act(state,a.id);if(r.ok){state=r.state;save();render()}else $("latest").textContent=r.message});$(a.id.startsWith("go:")?"travel":"actions").append(b)}
 for(const node of document.querySelectorAll("[data-place]"))node.classList.toggle("current",node.dataset.place===state.place);
 $("history").replaceChildren(...state.logs.map((v,i)=>el("li",i===0?"newest":"",v)));
 if(!storageOk)$("saveStatus").textContent="Проверь локальное сохранение; доступен экспорт";
 }
 function show(tab){for(const node of document.querySelectorAll("[data-panel]"))node.hidden=node.dataset.panel!==tab;for(const node of document.querySelectorAll("[data-tab]"))node.setAttribute("aria-selected",String(node.dataset.tab===tab))}
 for(const b of document.querySelectorAll("[data-tab]"))b.addEventListener("click",()=>show(b.dataset.tab));
 $("export").addEventListener("click",()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));const a=el("a");a.href=u;a.download="silent-source-save.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 $("import").addEventListener("change",async e=>{try{const file=e.target.files[0];if(!file||file.size>200000)throw Error();const x=JSON.parse(await file.text());if(!E.valid(x))throw Error();state=x;save();render();$("saveStatus").textContent=storageOk?"Сохранение загружено":"Загружено без локального сохранения"}catch{$("saveStatus").textContent="Файл сохранения повреждён или несовместим"}finally{e.target.value=""}});
 $("reset").addEventListener("click",()=>{if(confirm("Начать новую историю? Текущее локальное сохранение будет заменено.")){state=E.initial();save();render();show("journey")}});
 render();show("journey");
}
browserApp(worldEngine());
