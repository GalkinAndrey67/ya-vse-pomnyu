'use strict';
let audioCtx,master;
function audioStart(){
 if(!window.AudioContext)return;
 if(audioCtx){audioCtx.resume();return}
 audioCtx=new AudioContext();master=audioCtx.createGain();master.gain.value=prefs.volume;master.connect(audioCtx.destination);
 const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*3,audioCtx.sampleRate),samples=buffer.getChannelData(0);
 let v=0;
 for(let i=0;i<samples.length;i++){v=v*.92+(Math.random()-.5)*.05;samples[i]=v*.34}
 let rain=audioCtx.createBufferSource();rain.buffer=buffer;rain.loop=true;rain.connect(master);rain.start();
}
function tone(type){
 if(!audioCtx)return;
 const t=audioCtx.currentTime;
 for(let [i,hz] of ({whistle:[311,393],ping:[880,1320],door:[124,67],slap:[191,75],page:[540],click:[290]})[type].entries()){
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),now=t+i*.09,dur=type==='whistle'?1.7:type==='ping'?.45:.125;
  osc.type=type==='slap'?'sawtooth':type==='door'?'triangle':'sine';
  osc.frequency.setValueAtTime(hz,now);if(type==='whistle')osc.frequency.exponentialRampToValueAtTime(hz*.9,now+dur);if(hz<300)osc.frequency.exponentialRampToValueAtTime(38,now+dur);
  gain.gain.setValueAtTime(type==='page'?.035:.14,now);gain.gain.exponentialRampToValueAtTime(.0001,now+dur);
  osc.connect(gain);gain.connect(master);osc.start(now);osc.stop(now+dur);
 }
}
function enableSound(){
 if(!audioCtx)audioStart();
 else if(audioCtx.state==='suspended')audioCtx.resume()
}
document.addEventListener('pointerdown',enableSound);
document.addEventListener('keydown',enableSound);
document.addEventListener('visibilitychange',()=>{if(document.hidden){audioCtx?.suspend();persist()}else audioCtx?.resume()});
addEventListener('pagehide',()=>persist());
function slideDoor(position,axis,target){
 let from=position[axis],time=performance.now();cancelAnimationFrame(position.motion);
 function step(t){let p=Math.min(1,(t-time)/370);position[axis]=from+(target-from)*p*p*(3-2*p);if(p<1)position.motion=requestAnimationFrame(step)}
 position.motion=requestAnimationFrame(step)
}
function menuButton(el,label,fn){
 let b=document.createElement('button');b.textContent=label;b.onclick=()=>{tone('page');fn()};el.append(b);return b
}
function panelMenu(status,title,text,buttons,back){
 card.classList.remove("phone","ringing","plan");document.exitPointerLock?.();card.oncancel=e=>{e.preventDefault();if(back){card.close();back()}};
 ui('status').textContent=status;ui('title').textContent=title;ui('photo').hidden=true;
 ui('quote').textContent=text;ui('quote').hidden=!text;
 const a=ui('actions');a.replaceChildren();
 for(const [label,fn] of buttons)menuButton(a,label,()=>{card.close();fn()});
 if(back)menuButton(a,'Назад',()=>{card.close();back()});
 if(!card.open)card.showModal()
}
function settings(back){
 panelMenu('НАСТРОЙКИ','Звук и графика','Громкость',[],back);
 const slider=document.createElement('input');slider.type='range';slider.value=prefs.volume*100;
 slider.oninput=()=>{prefs.volume=slider.value/100;if(master)master.gain.value=prefs.volume;put('prefs',prefs)};
 slider.onchange=()=>tone('ping');ui('actions').prepend(slider);
 const sens=menuButton(ui('actions'),'',()=>{
  const values=[.55,.8,1,1.3,1.65];
  prefs.sensitivity=values[(values.indexOf(prefs.sensitivity??1)+1)%values.length];put('prefs',prefs);updateSens()
 });
 function updateSens(){sens.textContent='Чувствительность мыши · '+Math.round((prefs.sensitivity??1)*100)+'%'}
 updateSens();
 const level=menuButton(ui('actions'),'',()=>{
  prefs.quality=prefs.quality===1?1.5:1;put('prefs',prefs);dispatchEvent(new Event('resize'));refresh()
 });
 function refresh(){level.textContent='Разрешение · '+(prefs.quality===1?'Экономное':'Высокое')}
 refresh()
}
function bookmarkLabel(data){
 const where=data.date?(data.ch===1?'Ужин':'Показ')+' · '+(data.step+1):data.pose?(data.ch===1?locationName:cinemaRoom)(data.pose[0],data.pose[2]):'Начало';
 return 'Глава '+data.ch+' · '+where+' · '+data.reads.length+' осм.'
}
function markPage(){
 const store=()=>{
  const ok=persist()&&put('bookmark',getData('save'));
  panelMenu('ЗАКЛАДКА',ok?'Страница отмечена':'Не удалось записать',ok?'Вернуться сюда можно из паузы или через «Выбор главы». Автосохранение продолжит работать отдельно.':'Проверь разрешения браузера.',[],pauseGame)
 };
 const old=getData('bookmark');
 if(!old){store();return}
 panelMenu('ЗАКЛАДКА','Заменить закладку?',bookmarkLabel(old),[['Заменить',store]],pauseGame)
}
function bookmarkButtons(back){
 const point=getData('bookmark');
 if(!point)return [];
 return [['К закладке · '+bookmarkLabel(point),()=>panelMenu('ЗАКЛАДКА','Открыть эту страницу?','Текущая точка автосохранения будет заменена.',[
  ['Открыть',()=>startSession(resume(point))]
 ],back)]]
}
function pauseGame(){
 if(card.open||!world||active.phase==='end')return;
 persist();
 panelMenu('ПАУЗА',active.ch===1?'Вечер в библиотеке':'Последний сеанс','',[
 ['Продолжить',()=>{}],['Поставить закладку',markPage],...bookmarkButtons(pauseGame),['Настройки',()=>settings(pauseGame)],
 ['Начать главу заново',()=>startSession(fresh(active.ch,active.base))],['В главное меню',()=>location.reload()] ],()=>{})
}
function gallery(){
 const all=getData('gallery',{}),buttons=[['Пролог · Годовщина',()=>playFilm(0,home)]];
 for(let ch of [1,2])for(let end of [0,1,2])if(all[ch+'-'+end])buttons.push([(ch===1?'Лера':'Ника')+' · '+(ch===1?endings:endings2)[end][0],()=>finishChapter({ch,end},true)]);
 panelMenu('АРХИВ','Галерея концовок','Открыто '+(buttons.length-1)+' из 6',buttons,home)
}
function home(){
 ui('home').hidden=false;ui('start').hidden=true;
 let el=ui('mainButtons');el.replaceChildren();let data=getData('save',null);
 menuButton(el,'Новая игра',()=>playFilm(0,()=>startSession(fresh())));
 menuButton(el,'Продолжить',()=>startSession(resume(data))).disabled=!data;
 menuButton(el,'Выбор главы',()=>panelMenu('С НАЧАЛА ГЛАВЫ','Выбор главы','Текущая точка сохранения будет заменена.',[
 ['I   /   Вечер в библиотеке',()=>startSession(fresh())],
 ['II   /   Последний сеанс',()=>startSession(fresh(2,getData('chapter2',{})))],...bookmarkButtons(home)],home));
 menuButton(el,'Настройки',()=>settings(home));menuButton(el,'Галерея концовок',gallery);
 menuButton(el,'Управление',()=>panelMenu('ПАМЯТКА','Управление','WASD — ходьба. Мышь — обзор. Наведи точку на предмет в пределах полутора метров и нажми E. N — две страницы заметок. G — план помещений. Стрелки тоже поворачивают камеру. Esc освобождает курсор. M — пауза. Пробел или щелчок — следующая реплика.',[],home));
 menuButton(el,'Об игре',()=>panelMenu('ДЛЯ ОДНОГО ИГРОКА','Я всё помню','Дима, семь лет брака и две страницы для заметок. Исследуй комнаты, сверяй чужие версии и следи за своими обещаниями. Игра сохраняется в этом браузере.',[],home));
 if(dev)menuButton(el,'Режим разработчика',()=>panelMenu('DEV   /   ОТДЕЛЬНЫЙ СЛОТ','Переход', '',[
 ...[1,2].flatMap(ch=>[['Глава '+ch,()=>startSession(fresh(ch))],['Свидание '+ch,()=>startSession({...fresh(ch),date:true,phase:'date'})]]),
 ...[0,1,2,3].map(n=>['Фильм '+n,()=>playFilm(n,home)])],home))
}
function boot(){
 let go=false;
 try{go=sessionStorage.getItem(prefix+'go');sessionStorage.removeItem(prefix+'go')}
 catch{ui('warning').hidden=false}
 if(go){startSession(resume(getData('save',{})));return}
 home();menuArt()
}
