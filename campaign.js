'use strict';
const dev=new URLSearchParams(location.search).has('dev');
const prefix=dev&&new URLSearchParams(location.search).has('qa')?'remember.qa.':dev?'remember.test.':'remember.v2.';
function getData(k,fallback){
 try{return JSON.parse(localStorage.getItem(prefix+k))??fallback}catch{return fallback}
}
function put(k,v){
 try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch{ui('warning').hidden=false;return false}
}
const prefs={volume:.42,quality:1,...getData('prefs',{})};
let active=null,world=null;
function fresh(ch=1,prior={}){
 let carry={lera:prior.lera??50,leraEnd:prior.leraEnd,promise:prior.promise,suspicion:prior.suspicion||0,log:prior.log||[],notes:prior.notes||[],first:prior.first};
 return {...newEpisode(),...carry,base:JSON.parse(JSON.stringify(carry)),ch,name:ch===1?'Лера':'Ника',route:[...(ch===1?leraSteps:nikaSteps)],step:0,history:[],used:[],picks:{},rooms:[],elapsed:0,opened:[],phase:'intro'};
}
function persist(s=active){
 if(!s)return;
 if(s.ch===1)s.lera=s.score;else s.nika=s.score;
 if(world&&!s.date){
  const {camera,objects}=world;
  s.pose=[...camera.position.toArray(),camera.rotation.x,camera.rotation.y];
  s.opened=objects.filter(o=>o.open).map(o=>o.id);
 }
 return put('save',{...s,reads:[...s.reads]});
}
function resume(data){
 if(!data||typeof data!=='object')return fresh();
 const ch=data.ch===2?2:1,base=fresh(ch);
 let s=Object.assign({},base,data,{ch});
 s.reads=new Map(Array.isArray(data.reads)?data.reads.filter(a=>Array.isArray(a)&&a.length===2):Object.entries(data.reads||{}));
 for(const k of ['notes','log','rooms','history','opened','used','answers'])if(!Array.isArray(s[k]))s[k]=[];
 s.notes=s.notes.filter(n=>n&&typeof n.text==='string').slice(0,2);
 s.log=s.log.filter(v=>v&&typeof v.id==='string');
 if(!s.picks||typeof s.picks!=='object')s.picks={};
 if(!s.base||typeof s.base!=='object')s.base=base.base;
 const allowed=new Set(ch===1?leraSteps:[...nikaSteps,'edit','frame','pitch','calendar']);
 if(!Array.isArray(s.route)||!s.route.length||!s.route.every(k=>allowed.has(k)))s.route=base.route;
 if(!Number.isFinite(s.score))s.score=50;
 if(!Number.isFinite(s.elapsed))s.elapsed=0;
 if(s.route[s.step]==='fork'&&!['A','B'].includes(s.branch))s.branch=s.score>=60?'A':'B';
 if(s.phase==='end'&&![0,1,2].includes(s.end)){s.phase='date';s.step=s.route.length-1}
 if(s.phase==='date')s.date=true;
 if(!data.phase&&s.date)s.phase='date';
 if(s.phase!=='end'&&(!Number.isInteger(s.step)||s.step<0||s.step>=s.route.length))s.step=0;
 if(s.pose&&(!Array.isArray(s.pose)||s.pose.length!==5||!s.pose.every(Number.isFinite)))s.pose=null;
 return s;
}
function startSession(s){
 if(world){
  persist();
  try{
   sessionStorage.setItem(prefix+'go','1');
   localStorage.setItem(prefix+'save',JSON.stringify({...s,reads:[...s.reads]}))
  }catch{
   try{sessionStorage.removeItem(prefix+'go')}catch{}
   ui('warning').hidden=false;
   panelMenu('СОХРАНЕНИЕ','Браузер запретил запись','Для перехода между главами разреши локальное хранилище для игры.',[['Повторить',()=>startSession(s)],['В меню',()=>location.reload()]]);
   return
  }
  world=null;active=s;location.reload();return;
 }
 active=s;ui('home').hidden=true;ui('film').hidden=true;
 document.body.classList.toggle('cinema',s.ch===2);
 if(!window.THREE){ui('start').textContent='Для 3D нужен Three.js. Проверьте подключение к интернету.';ui('start').hidden=false;return}
 run(THREE);
}
function wrapBook({s,button,save,edit,ring}){
 const tabs=[...ui('tabs').children], archive=ui('archiveText'),choices=ui('choices');
 tabs[0].textContent=s.ch===1?'Ужин':'Показ';
 s.arrival=performance.now()/1000;s.service=-100;
 function display(tab=0){
  persist(s);roomSound(s.ch===1?'Ресторан':'Кинопоказ');
  tabs.forEach((v,i)=>v.setAttribute('aria-selected',i===tab));
  ui('paper').scrollTop=0;ui('paper').classList.remove('flip');void ui('paper').offsetWidth;ui('paper').classList.add('flip');
  ui('level').style.width=s.score+'%';ui('speaker').textContent=s.name;
  ui('stage').textContent=tab?'БЛОКНОТ   /   0'+s.ch:(s.ch===1?'РЕСТОРАН':'ЗАЛ 01')+'   •   '+(s.step+1)+' / '+s.route.length;
  archive.hidden=!tab;ui('dialogue').hidden=!!tab;archive.replaceChildren();
  if(tab){
   ui('question').textContent=tab===1?'Мои заметки':'История';
   let list=tab===1?s.notes.map(v=>v.title+'\n'+v.text):[...s.history,...s.log.map(v=>'☎ '+v.who+' · '+v.label)];
   if(!list.length)list.push('Здесь пока нет записей.');
   list.forEach((t,i)=>{
    const p=document.createElement('p');p.textContent=t;archive.append(p);
    if(tab===1&&s.notes[i]?.custom)button(archive,'Изменить',()=>edit(s.notes[i]))
   });
   if(tab===1)button(archive,'Записать свой вывод',()=>edit());
   return
  }
  const key=s.route[s.step],phone=key==='ring';
  choices.replaceChildren();ui('sideActions').replaceChildren();ui('extras').open=false;
  ui('extras').hidden=s.ch===2||phone||!!s.reaction||s.used.length===asides.length;
  const line=phone?['Вибрация','На столе загорается телефон.','Будешь брать?']:sceneLine(s);
  ui('question').textContent=line[0];ui('event').textContent=s.reaction?s.lastAnswer:line[1];
  ui('speech').textContent='«'+(s.reaction||line[2])+'»';
  if(s.reaction){
   button(choices,'Продолжить',()=>{
    rustle('page');s.reaction='';s.emotion='interest';
    if(s.aside)s.aside=false;else s.step++;
    if(s.step===s.route.length){finishChapter(s);return}
    if(s.ch===2&&(key==='ring'||key==='genre')){
      s.filmPart=key==='genre'?1:2;
      persist(s);
      playFilm(3,()=>{s.filmPart=0;display()},s.filmPart);return;
    }
    display();
   });return
  }
  if(phone){ring(s.ch===1?'ring':'screen',display);return}
  line.slice(3).forEach(([label],i)=>button(choices,label,()=>{decide(s,i,line);display()}));
  asides.forEach(([label,response,mood],i)=>{
   if(s.used.includes(i))return;
   button(ui('sideActions'),label,()=>{
    s.used.push(i);s.lastAnswer=label;s.aside=true;s.reaction=response;s.emotion=mood;
    s.history.push('Дима · '+label,'Лера · '+response);display()
   })
  })
 }
 tabs.forEach((b,i)=>b.onclick=()=>{rustle('page');display(i)});s.bookNotes=s.refreshNotes=()=>display(1);
 ui('sound').onclick=()=>settings(()=>{});
 if(s.filmPart)playFilm(3,()=>{s.filmPart=0;display()},s.filmPart);
 else display();
}
const endings2=[
 ['Свет в зале','Ника открывает дверь. «Сеанс окончен, Дим. Дальше я сама». Шаги стихают. Автомат возвращает забытые десять рублей.'],
 ['До следующего фильма','У остановки Ника благодарит за разговор и уезжает одна. Через неделю появляется новая версия фильма. На три секунды короче.'],
 ['Частная коллекция','Ника вынимает ключи. «Вообще-то у меня дома есть ещё один фильм. Хочешь посмотреть?»']
];
function finishChapter(s,replay=false){
 let end=s.end??resultFor(s);s.end=end;s.phase='end';
 if(!replay){
  if(s.ch===1){s.leraEnd=end;s.first={answers:s.picks,history:s.history,reads:[...s.reads]}}
  persist(s);let gallery=getData('gallery',{});gallery[s.ch+'-'+end]=true;put('gallery',gallery);
  if(s.ch===1)put('chapter2',{...fresh(2,s),reads:[]})
 }
 function summary(){
  const [title,desc]=(s.ch===1?endings:endings2)[end];
  let epilogue=desc;
  if(end===2)epilogue=s.ch===1?'Утро началось с сообщения от Леры. «Ты забыл у меня шарф. Если это был план, то сработало».':'Ещё через неделю пришла фотография пустой скамейки. На этот раз на ней ждали два билета.';
  if(!replay&&s.ch===2){
    if(s.picks.pitch===1)epilogue+=' Ника отправила заявку. Последняя фраза осталась без изменений.';
    if(s.milk==='regular')epilogue+=' Впервые за семь лет Дима вернулся с правильным молоком.';
    if(s.milk==='oat')epilogue+=' В воскресенье Дима сам печёт овсяные блины. Первый уже прилип.';
    if(s.suspicion>=4)epilogue+=' У подъезда его ждала жена с распечаткой сеансов.';
    if(s.reconciled)epilogue+=' Лера ответила одним словом. «Договорились». На всякий случай Дима сделал скриншот.';
    else if(s.remembered===false)epilogue+=' Лера прислала снимок салфетки с вашим планом на выходные. Без комментариев.';
    else if(s.remembered)epilogue+=' В календаре всё ещё стоит встреча с Лерой.';
  }
  panelMenu('ГЛАВА 0'+s.ch+'   /   '+['ВРОЗЬ','ДОБРОЙ НОЧИ','ПРОДОЛЖЕНИЕ'][end],title,epilogue,[
   ...(!replay&&s.ch===1?[['Глава II · Последний сеанс',()=>startSession(fresh(2,s))]]:[]),
   ...(!replay?[['Повторить главу',()=>startSession(fresh(s.ch,s.base))]]:[]),
   ['В меню',()=>world?location.reload():home()]
  ]);
  if(end!==2){
   const image=new Image(),photo=ui('photo');
   image.onload=()=>{
    if(!card.open||ui('title').textContent!==title)return;
    const w=image.width/2,h=image.height/2;
    photo.width=640;photo.height=360;photo.hidden=false;
    photo.getContext('2d').drawImage(image,end*w+2,(s.ch-1)*h+2,w-4,h-4,0,0,640,360)
   };
   image.src='goodbyes.webp'
  }
 }
 if(end===2)playFilm(s.ch,summary);else summary();
}
