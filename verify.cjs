// Run with Node and @napi-rs/canvas. Tests gameplay and interaction geometry.
// DOM & WebGL adapters below are test doubles, not a renderer/browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Image}=require('@napi-rs/canvas');
class V{
 constructor(){this.set(0,0,0)}
 set(x,y,z){Object.assign(this,{x,y,z});return this}
 copy(v){return this.set(v.x,v.y,v.z)}
 toArray(){return [this.x,this.y,this.z]}
 setScalar(v){return this.set(v,v,v)}
 setRGB(...v){return this.set(...v)}
}
class Element{
 constructor(){this.children=[];this.value='';this.style={};this.classList={toggle(){},add(){},remove(){},contains(){return false}}}
 append(...c){this.children.push(...c)} prepend(...c){this.children.unshift(...c)}
 replaceChildren(){this.children=[]} showModal(){this.open=true} close(){this.open=false}
 setAttribute(){} focus(){} requestPointerLock(){}
}
class Model{
 constructor(a,b){
  this.position=new V;this.rotation=new V;this.scale=new V;this.color=new V;this.repeat=new V;
  this.geometry=a;this.material=b;this.image=a;this.map=a?.map;this.children=[];this.domElement=new Element;
 }
 add(...c){this.children.push(...c)} clear(){this.children=[]}
 lookAt(){} setSize(){} setPixelRatio(){} setAttribute(){} updateProjectionMatrix(){} render(){}
 setMatrixAt(){} setColorAt(){} makeScale(){return this} setPosition(){return this}
 translateZ(){} load(){return {repeat:new V,offset:new V,image:{width:1122,height:1402}}}
}
const THREE=new Proxy({Vector3:V},{get:(obj,key)=>obj[key]||Model});
const source=fs.readFileSync('index.html','utf8');
const scripts=[...source.matchAll(/<script src="([\w.-]+\.js)"/g)].map(m=>m[1]).filter(x=>x!=='sprites.js' && x!=='three.min.js');
function test(ch,route,stills,conflict=false){
 let nodes={},dialog=new Element,frames=[],clock=0;
 const document={body:new Element,querySelector:()=>dialog,getElementById:id=>nodes[id]??=new Element,
  createElement:tag=>tag==='canvas'?createCanvas(100,100):new Element,addEventListener(){},removeEventListener(){},exitPointerLock(){}};
 for(let id of ['night','frame','photo'])nodes[id]=createCanvas(384,216);
 document.getElementById('tabs').append(new Element,new Element,new Element);
 let storage=new Map,localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 let env={THREE,document,localStorage,sessionStorage:localStorage,URLSearchParams,location:{search:'?dev',protocol:'http:',reload(){}},Image,performance:{now:()=>clock},requestAnimationFrame:f=>frames.push(f),cancelAnimationFrame(){},console,innerWidth:1280,innerHeight:800,devicePixelRatio:1,addEventListener(){},setTimeout(){},clearTimeout(){},assert};
 env.window=env;vm.createContext(env);
 for(let file of scripts)vm.runInContext(fs.readFileSync(file,'utf8'),env,{filename:file});
 let run=code=>vm.runInContext(code,env);
 function click(id,query){
  const children=nodes[id].children;
  let btn=typeof query==='number'?children[query]:children.find(b=>b.textContent===query);
  assert(btn?.onclick&&!btn.disabled,'No button '+id+' / '+query+' in '+children.map(b=>b.textContent));btn.onclick();
 }
 let act=q=>click('actions',q);
 if(ch===1&&route===2){
  run("backdrops")['two-whistles']=stills;
  const old=env.resume({reads:{rose:1},notes:[null,{text:'Моя запись'}],date:true,log:[null],route:['unknown'],step:6});
  assert.equal(old.phase,'date');assert.equal(old.reads.get('rose'),1);
  assert.equal(old.notes.length,1);assert.equal(old.log.length,0);assert(env.sceneLine(old));
  const grid=createCanvas(960,672),g=grid.getContext('2d');
  const ids=run('Object.keys(inserts)');
  assert.equal(ids.length,15);
  for(const [j,id] of ids.entries()){
   const art=env.closeUp(id,false);assert.equal(art.width,640);
   g.drawImage(art,(j%3)*320,Math.floor(j/3)*112,320,112)
  }
  for(const [j,id] of ['schedule','receipt'].entries()){
   const back=env.closeUp(id,true);
   assert(!back.toBuffer('image/png').equals(env.closeUp(id,false).toBuffer('image/png')));
   g.drawImage(back,j*320,560,320,112)
  }
  if(process.env.INSERT_PREVIEW)fs.writeFileSync(process.env.INSERT_PREVIEW,grid.toBuffer('image/png'));
  const mock=run('fresh(2)');let saved;
  const action=document.getElementById('actions');
  env.incoming(mock,'milk',()=>action.replaceChildren(),(el,t,fn)=>{const b=new Element;b.onclick=fn;el.append(b);return b},()=>{},note=>saved=note);
  const tick=()=>frames.pop()(clock),accept=action.children[0].onclick;
  document.hidden=true;clock+=24000;tick();assert.equal(mock.log.length,0);
  document.hidden=false;clock+=17990;tick();assert.equal(mock.log.length,0);
  clock+=15;tick();accept();assert.equal(mock.log.length,1);
  assert.equal(mock.log[0].question,'');assert.equal(saved.text,mock.log[0].reply);
  action.replaceChildren();console.log('Artwork, hidden tab, timeout and missed call OK')
 }
 if(ch===1){
  click('mainButtons','Новая игра');assert.equal(nodes.film.hidden,false);
  nodes.skip.onclick()
 }else run('startSession(fresh(2,{promise:2,leraEnd:2}))');
 act('Начать');
 let {objects,blocks,free,camera,episode:s,keys,move}=env.debugGame;
 const item=id=>objects.find(o=>o.id===id);
 const inspect=id=>s.inspect(item(id),camera.position);
 if(ch===2&&route!==2){
  inspect('bell');act('Забрать десятку');act('Закрыть');assert.equal(s.coin,true);
  inspect('soda');act(route===1?'Молоко 3,2% · 10 ₽':'Овсяное молоко · 10 ₽');act('Закрыть');
  assert(!s.coin);act('Принять');act(0);act('Завершить разговор');
  assert.equal(s.milk,route===1?'regular':'oat');assert.equal(s.suspicion,route===1?0:1);
  assert.equal(run("resume(getData('save')).milk"),s.milk);
  assert(s.log[0].label.includes(route===1?'три и два':'овсяное'));
  inspect('soda');assert(!nodes.actions.children.find(b=>b.textContent.includes('10 ₽')));act('Закрыть')
 }
 if(route===2){
  const doors=objects.filter(o=>o.door);
  for(let o of doors){
   let p={x:o.x,z:o.z};assert(!free(p.x,p.z));assert(o.toggle({x:0,z:0}));assert(free(p.x,p.z));assert(!o.toggle(p))
  }
  let q=[[0,38]],visited=new Set(['0 38']);
  for(let [x,z] of q)for(let [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
   let key=a+' '+b;if(!visited.has(key)&&free(a/10,b/10)){visited.add(key);q.push([a,b])}
  }
  let unreachable=objects.filter(o=>!o.door&&!q.some(([a,b])=>{
   const x=a/10,z=b/10,dx=o.x-x,dy=o.y-1.58,dz=o.z-z,l=Math.hypot(dx,dy,dz);
   return l<1.5&&Math.abs(dy)/l<.97&&env.pickTarget({x,y:1.58,z},{x:dx/l,y:dy/l,z:dz/l},objects,blocks)===o
  })).map(v=>v.id);
  console.log('Chapter',ch,'walkable cells',q.length,'objects',objects.length-doors.length,'unreachable',unreachable);
  assert.equal(unreachable.length,0);
  for(let o of objects)assert(o.door||run('records["'+o.id+'"]'),o.id);
  run("showPlan()");assert(dialog.open&&nodes.photo.width===720);act('Свернуть план');
  keys.add('KeyW');for(let i=0;i<80;i++)move(1/60);keys.clear();assert(camera.position.z<0);
  let take=id=>{inspect(id);act('В заметки');if(nodes.title.textContent==='Что заменить?')act(0);act('Закрыть')};
  if(ch===1){
   take('rose');take('cups');act('Принять');act(0);act('Завершить разговор');take('menu');assert.equal(s.notes.length,2);
   inspect('drawer');act('Взять ключ');act('Оставить открытым');assert(s.key)
  }else{
   take('schedule');assert.equal(nodes.photo.width,640);take('receipt');act('Сбросить');act('Завершить разговор');take('order');assert.equal(s.notes.length,2);
   s.travel('Кинобар');s.travel('Проекторная');act('Принять');act(conflict?0:2);act('Завершить разговор');
   s.tick(66);act('Игнорировать');act('Завершить разговор');
   s.travel('Большой кинозал');act('Принять');act(0);act('Завершить разговор');
   inspect('latte');act('Закрыть');inspect('receipt');act('Сопоставить детали');act(1);act('Назад к предмету');act('Закрыть');
   for(let id of ['stripA','stripB','stripC','fest']){inspect(id);act('Закрыть')}
   inspect('fest');act('Собрать три плана');act(1);act(0);act(0);act('Назад к предмету');act('Закрыть');
   for(let id of ['diary','projector']){
    inspect(id);act('Проверить');nodes.actions.children[0].value=id==='diary'?'0911':'223';act('Проверить');act('Закрыть')
   }
   run('pauseGame()');act('Поставить закладку');act('Назад');act('Продолжить');
   assert.equal(run("getData('bookmark').phase"),'explore');
   assert(s.coffee&&s.assembled&&s.script&&s.festival&&s.frame&&s.unlocked)
  }
 }
 inspect(ch===1?'exit':'show');act(0);
 click('tabs',1);click('tabs',2);click('tabs',0);
 for(let j=0;j<20&&s.phase==='date';j++){
  if(dialog.open){act('Принять');act(0);act('Завершить разговор')}
  else{
   let line=env.sceneLine(s),options=line.slice(3).map(a=>a[1]);
   let idx=route===2?options.indexOf(Math.max(...options)):route===0?options.indexOf(Math.min(...options)):options.map(Math.abs).indexOf(Math.min(...options.map(Math.abs)));
   click('choices',idx)
  }
  s.render(clock+=150);
  let restored=run("resume(getData('save',{}))");assert.equal(restored.step,s.step);assert.equal(restored.reaction,s.reaction);assert.equal(restored.notes.length,s.notes.length);
  click('choices','Продолжить');if(s.phase==='date'&&!nodes.film.hidden)nodes.skip.onclick()
 }
 if(ch===2&&route===2){
  assert.equal(!!s.reconciled,conflict);assert.equal(s.step,conflict?16:15);
  assert.equal(run("resume(getData('bookmark')).date"),false);
  assert.equal(run("resume(getData('bookmark')).reads.size"),s.reads.size);
  dialog.close();run('home()');click('mainButtons','Выбор главы');
  act(2);act('Открыть');
  const pointed=run("resume(getData('save'))");assert.equal(pointed.phase,'explore');
  assert.equal(pointed.planConflict,conflict);assert.equal(pointed.reads.size,s.reads.size)
 }
 assert.equal(s.end,route);if(route===2)nodes.skip.onclick();
 if(ch===1){assert.equal(run("getData('chapter2').promise"),s.promise);act(0);assert.equal(run("getData('save').ch"),2)}
 console.log('Ending',ch,route,'OK',s.score,s.log.length,'calls',s.step,'steps')
}
async function films(){
 const assets={},nodes={frame:createCanvas(384,216)};
 const ui=id=>nodes[id]??=new Element;
 let next,clock=0,sounds=[];
 const env={Image,ui,document:{body:new Element,addEventListener(){},removeEventListener(){}},
  requestAnimationFrame:f=>{next=f},cancelAnimationFrame(){},performance:{now:()=>clock},tone:t=>sounds.push(t)};
 vm.createContext(env);vm.runInContext(fs.readFileSync('film.js','utf8'),env);
 for(const key of ['living','couple','desk','hallway','two-whistles','finale-lera','finale-nika']){
  assets[key]=await require('@napi-rs/canvas').loadImage(key+'.webp');
  assert(assets[key].naturalWidth>0)
 }
 Object.assign(vm.runInContext('backdrops',env),assets);
 for(const [ch,part,min,max] of [[0,0,45,75],[1,0,15,25],[2,0,15,25],[3,1,5,7],[3,2,5,7]]){
  let done=0,start=clock;const pictures=new Set,words=new Set;
  sounds=[];env.playFilm(ch,()=>done++,part);
  while(!done&&clock-start<80000){
   clock+=100;next(clock);words.add(nodes.words.textContent);
   if(clock%500===0)pictures.add(nodes.frame.toBuffer('image/png').length)
  }
  const time=(clock-start)/1000;
  assert.equal(done,1);assert(nodes.film.hidden);assert(time>=min&&time<=max);
  assert(pictures.size>=3);
  if(!ch){assert(words.has('Я НЕНАВИЖУ РОЗЫ!'));assert(sounds.includes('slap')&&sounds.includes('door'))}
  if(ch===1||ch===2)assert(sounds.includes('ping'));
  console.log('Film',ch,'part',part,time,'s',pictures.size,'distinct sample sizes')
 }
 return assets['two-whistles']
}
films().then(stills=>{
 for(let ch of [1,2])for(let route of [2,0,1])test(ch,route,stills);
 test(2,2,stills,true)
}).catch(e=>{console.error(e);process.exitCode=1});
