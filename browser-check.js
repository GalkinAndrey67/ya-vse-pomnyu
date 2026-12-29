'use strict';
// In-browser regression mode. Only runs with ?dev&qa, uses a disposable storage prefix.
if(new URLSearchParams(location.search).has('dev')&&new URLSearchParams(location.search).has('qa')){
 const status=document.createElement('output');
 status.style.cssText='position:fixed;left:1vw;bottom:1vh;color:#fff4bb;background:#181526;z-index:100;padding:10px;font:15px monospace;white-space:pre-wrap';
 document.body.append(status);
 const suite=new URLSearchParams(location.search).get('qa')==='all';
 const tests=['flow','input','1','2'];
 const results=suite?JSON.parse(sessionStorage.getItem(prefix+'suite')||'[]'):[];
 let firstError='';
 const write=t=>{
  if(t.startsWith('FAIL')&&!firstError)firstError=t;
  if(suite&&firstError)sessionStorage.removeItem(prefix+'suite');
  if(suite&&!firstError&&t.startsWith('PASS')){
   results.push(t);
   if(results.length<tests.length){
    sessionStorage.setItem(prefix+'suite',JSON.stringify(results));location.reload();return
   }
   sessionStorage.removeItem(prefix+'suite');
   t='PASS × 4 · '+results.slice(2).map(r=>r.split(' · ')[4]).join(' и ')+'\n'+results.join('\n')
  }
  status.textContent=document.title=firstError||t
 };
 const fail=e=>{let msg='FAIL '+(e.message||e);write(msg);sessionStorage.removeItem(prefix+'flow');console.error(e)};
 addEventListener('error',e=>write('FAIL '+(e.message||e.target.src)),true);
 addEventListener('unhandledrejection',e=>write('FAIL '+e.reason));
 const check=(v,t)=>{if(!v)throw Error(t)};
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const frame=()=>new Promise(requestAnimationFrame);
 const press=(parent,caption)=>{
  let list=[...ui(parent).querySelectorAll('button')];
  let b=typeof caption==='number'?list[caption]:list.find(b=>b.textContent===caption);
  check(b&&!b.disabled,parent+' / '+caption);b.click()
 };
 async function flow(){
  const slot=prefix+'flow',phase=Number(sessionStorage.getItem(slot)||0);
  const mark=n=>{if(firstError)throw Error(firstError);sessionStorage.setItem(slot,n)};
  const a=label=>press('actions',label);
  const inspect=id=>active.inspect(debugGame.objects.find(o=>o.id===id),debugGame.camera.position);
  const next=()=>{press('choices','Продолжить');if(!ui('film').hidden)ui('skip').click()};
  function play(end){
   let s=active;
   for(let i=0;i<20&&s.phase==='date';i++){
    if(card.open){a('Принять');a(0);a('Завершить разговор')}
    else if(!s.reaction){
     let deltas=sceneLine(s).slice(3).map(v=>v[1]);
     if(end===1)deltas=deltas.map(Math.abs);
     press('choices',deltas.indexOf(end===2?Math.max(...deltas):Math.min(...deltas)))
    }
    next()
   }
   check(s.end===end,'wrong ending '+s.ch+' / '+end)
  }
  write('Переход '+phase);
  if(!phase){
   put('gallery',{});startSession(fresh());a('Начать');
   inspect('drawer');a('Взять ключ');a('Оставить открытым');
   inspect('rose');a('В заметки');a('Закрыть');a('Сбросить');a('Завершить разговор');
   mark(1);location.reload();return
  }
  if(phase===1){
   press('mainButtons','Продолжить');await frame();
   check(active.key&&active.notes.length===1&&active.reads.has('rose')&&active.log.length===1,'objects');
   check(debugGame.objects.find(o=>o.id==='drawer').open,'open drawer');
   inspect('exit');a('На свидание');press('choices',0);
   mark(2);location.reload();return
  }
  if(phase===2){
   press('mainButtons','Продолжить');await frame();
   check(active.date&&active.reaction&&active.picks.hello===0,'restored date');play(2);
   mark(3);a('Глава II · Последний сеанс');return
  }
  if(phase===3){
   check(active.ch===2&&active.promise===1&&active.leraEnd===2&&active.notes.length===1&&active.suspicion>0,'chapter transfer');
   a('Начать');active.travel('Фойе');active.travel('Кинобар');active.travel('Билетная касса');a('Принять');
   const old=active.lera;a(0);a('Завершить разговор');check(active.lera<old&&!active.remembered,'wrong plan');
   inspect('bell');a('Забрать десятку');a('Закрыть');
   inspect('soda');a('Молоко 3,2% · 10 ₽');a('Закрыть');a('Принять');a(0);a('Завершить разговор');
   check(active.milk==='regular'&&!active.coin&&active.log.at(-1).label.includes('три и два'),'milk quest');
   inspect('show');a('Начать показ');play(2);check(active.reconciled,'calendar conflict');mark(4);location.reload();return
  }
  if(phase===4){
   press('mainButtons','Продолжить');await frame();check(active.phase==='end','restored end');ui('skip').click();check(card.open,'summary');card.close();
   mark(5);startSession(fresh());return
  }
  if(phase>=5&&phase<=8){
   let ch=phase<7?1:2;
   check(active.ch===ch,'chapter '+phase);
   a('Начать');inspect(ch===1?'exit':'show');a(0);
   play((phase-5)%2);card.close();
   mark(phase+1);
   if(phase===8)location.reload();else startSession(fresh(phase<6?1:2));return
  }
  check(Object.keys(getData('gallery')).length===6,'gallery count');
  press('mainButtons','Галерея концовок');check(ui('actions').children.length===8,'gallery buttons');
  a('Назад');sessionStorage.removeItem(slot);write('PASS · шесть финалов · сохранение · загрузка · обещание · галерея')
 }
 async function inputCheck(){
  const send=(code,type='keydown')=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
  const step=(code,n)=>{
   send(code);
   for(let i=0;i<n;i++)debugGame.move(1/60);
   send(code,'keyup')
  };
  const act=v=>press('actions',v);
  const mark=prefix+'input',ch=sessionStorage.getItem(mark)?2:1;
  write('Проверка управления · '+ch);
  if(!active)startSession(fresh(ch));
  act('Начать');
  const {camera,objects,renderer}=debugGame;
  document.dispatchEvent(new Event('pointerlockerror'));
  send('KeyG');check(card.open&&card.classList.contains('plan')&&!ui('photo').hidden,'plan');
  send('KeyG');check(!card.open,'close plan');
  send('KeyN');check(card.open&&ui('title').textContent==='Мои заметки','notes key');act('Закрыть');
  const p=camera.position;
  step('ArrowLeft',4);check(camera.rotation.y>0,'arrows');camera.rotation.y=0;
  document.dispatchEvent(new MouseEvent('mousemove',{movementX:8,movementY:5}));
  if(ch===1){
   step('KeyW',230);check(Math.abs(p.z+7.7)<.11,'hall');
   step('KeyD',60);step('KeyW',60);check(p.z>-9.5,'closed door');
   step('KeyS',12);send('KeyE');check(objects.find(o=>o.id==='door3').open,'open with E');
   step('KeyW',50);check(p.z<-9.5,'office');
   step('KeyS',100);check(p.z<-6,'wall');
   step('KeyA',60);step('KeyS',224);check(p.z>4.3,'return');
   camera.rotation.y=Math.PI;
   send('KeyE');check(card.open&&ui('title').textContent==='Выход на улицу','exit E');act('Остаться');
   sessionStorage.setItem(mark,'1');startSession(fresh(2))
  }else{
   sessionStorage.removeItem(mark);
   step('KeyW',146);step('KeyA',100);step('KeyW',69);check(p.z<-5,'auditorium');
   step('KeyD',70);check(Math.abs(p.x+1.5)<.2,'aisle');
   const target=objects.find(o=>o.id==='show');
   camera.lookAt(target.x,target.y,target.z);send('KeyE');
   check(card.open&&ui('title').textContent.includes('ПУСК'),'projector key');
   act('Начать показ');await frame();check(active.date,'screening');
   send('KeyM');check(card.open&&ui('status').textContent==='ПАУЗА','pause');
   act('Настройки');act('Чувствительность мыши · 100%');check(prefs.sensitivity===1.3,'sensitivity');
   prefs.sensitivity=1;put('prefs',prefs);
   act('Назад');act('Продолжить');check(!card.open,'resume');
   write('PASS · WASD · G · N · M · E · стрелки · стена · дверь · выход · показ')
  }
 }
 async function go(){
  const qa=suite?tests[results.length]:new URLSearchParams(location.search).get('qa'),ch=qa==='2'?2:1;
  if(qa==="input")return inputCheck();
  if(qa==="flow")return flow();
  for(let img of ['staff','goodbyes','interiors','posters','couple','desk','living','hallway','finale-nika','finale-lera','two-whistles','lera','nika','lera-sad','nika-sad','lera-laugh','nika-laugh']){
   const image=new Image();image.src=img+'.webp';await image.decode();check(image.naturalWidth,img)
  }
  write('Проверка меню');
  press('mainButtons','Настройки');press('actions','Назад');
  press('mainButtons','Галерея концовок');press('actions','Назад');
  if(ch===1){
   press('mainButtons','Новая игра');await wait(400);check(!ui('film').hidden,'intro');
   ui('frame').click();await frame();ui('skip').click()
  }else startSession(fresh(2,{promise:2,leraEnd:2}));
  const {episode:s,renderer,camera,objects,move,keys,scene}=debugGame;
  press('actions','Начать');await frame();
  check(s.phase==='explore','phase');
  const firstFrame=await frame();for(let i=0;i<60;i++)await frame();
  const walkFps=Math.round(60000/(performance.now()-firstFrame));
  const sheet=document.createElement('canvas');sheet.width=1440;sheet.height=756;
  const g=sheet.getContext('2d');
  function snap(i){
   const c=renderer.domElement;
   const scale=Math.min(480/c.width,252/c.height);
   g.drawImage(c,i%3*480+240-c.width*scale/2,Math.floor(i/3)*252+126-c.height*scale/2,c.width*scale,c.height*scale)
  }
  const views=ch===1?[[0,3.8,0],[0,-7.7,1.35],[-9,-10.65,0],[-3,-10.4,0],[3,-10.4,0],[9,-10.4,0]]:
   [[0,3.8,0],[-8,2.7,0],[8,2.7,0],[-5,-7.6,0],[6,-7.7,-2.14],[6,-10,-.75],[6,-15,-.76],[2,-3.5,1.57]];
  for(let o of objects.filter(o=>o.door))o.toggle({x:0,z:0});
  await wait(450);
  views.forEach(([x,z,rot],i)=>{
   camera.position.set(x,1.58,z);camera.rotation.y=rot;renderer.render(scene,camera);snap(i)
  });
  camera.position.set(0,1.58,3.8);camera.rotation.y=0;
  keys.add('KeyW');for(let i=0;i<80;i++)move(1/60);keys.clear();check(camera.position.z<0,'WASD');
  const inspect=id=>s.inspect(objects.find(o=>o.id===id),camera.position);
  const a=label=>press('actions',label);
  const hang=()=>a('Завершить разговор');
  const note=id=>{inspect(id);a('В заметки');if(ui('title').textContent==='Что заменить?')a(0);a('Закрыть')};
  if(ch===1){
   note('rose');note('cups');a('Принять');a(0);hang();note('menu')
  }else{
   note('schedule');check(ui('photo').width===640,'schedule insert');
   note('receipt');check(ui('actions').querySelector('progress')?.max===18,'call timer');
   a('Сбросить');check(s.log.at(-1).question==='','missed call');hang();note('order');
   s.travel('Кинобар');s.travel('Проекторная');a('Принять');a(2);hang();s.tick(66);a('Игнорировать');hang();
   s.travel('Большой кинозал');a('Принять');a(0);hang();
   inspect('latte');a('Закрыть');inspect('receipt');a('Сопоставить детали');a(1);a('Назад к предмету');a('Закрыть');
   for(let id of ['stripA','stripB','stripC','fest']){inspect(id);a('Закрыть')}
   inspect('fest');a('Собрать три плана');a(1);a(0);a(0);a('Назад к предмету');a('Закрыть');
   for(let [id,code] of [['diary','0911'],['projector','223']]){
    inspect(id);ui('actions').querySelector('input').value=code;a('Проверить');a('Закрыть')
   }
   check(s.coffee&&s.assembled&&s.script&&s.festival&&s.frame&&s.unlocked,'evidence')
  }
  check(s.notes.length===2,'notes');
  inspect(ch===1?'exit':'show');a(0);await wait(650);
  press('tabs',1);press('tabs',2);press('tabs',0);
  s.render(performance.now());snap(8);
  let t=await frame();for(let i=0;i<60;i++)await frame();
  let fps=Math.round(60000/(performance.now()-t));
  for(let i=0;i<19&&s.phase==='date';i++){
   if(card.open){a('Принять');a(0);hang()}
   else{
    const options=sceneLine(s).slice(3).map(v=>v[1]);
    press('choices',options.indexOf(Math.max(...options)))
   }
   s.render(performance.now());
   const copy=resume(getData('save'));check(copy.reaction===s.reaction&&copy.step===s.step,'save');
   press('choices','Продолжить');
   if(!ui('film').hidden){await wait(400);ui('skip').click()}
  }
  check(s.end===2&&s.step===(ch===1?12:15),'ending');
  if(ch===1)check(getData('chapter2').promise===s.promise,'promise');
  check(getData('gallery')[ch+'-2'],'gallery');card.close();
  sheet.style.cssText='position:fixed;inset:0;z-index:70;width:100%;height:100%;object-fit:contain;background:#151526';
  document.body.append(sheet);
  write('PASS · '+ch+' · '+s.step+' шагов · '+s.log.length+' тел. · '+walkFps+' / '+fps+' FPS (зал / свидание) · WebGL '+renderer.capabilities.isWebGL2);
 }
 addEventListener('load',()=>go().catch(fail));
}
