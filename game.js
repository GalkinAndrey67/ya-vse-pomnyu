'use strict';
const ui = id => document.getElementById(id);
const start = ui('start'), card = document.querySelector('dialog');
if(typeof boot==='function')boot();
else if (!window.THREE) {
  start.textContent = 'Three.js не загрузился. Проверьте интернет и обновите страницу.';
} else {
  start.textContent = 'Не удалось открыть 3D-сцену. Проверьте поддержку WebGL.';
  run(THREE);
}

function run(T) {
  const second=typeof active!=="undefined"&&active?.ch===2;
  const roomAt=second?cinemaRoom:locationName;
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true})}
  catch(error){
    console.error(error);start.hidden=false;
    start.textContent='Не удалось создать WebGL. Включите аппаратное ускорение браузера.';
    return;
  }
  const canvas = renderer.domElement;
  document.body.prepend(canvas);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(65,1,.035,32);
  camera.rotation.order = 'YXZ';
  camera.position.set(0,1.58,3.8);
  function resize(){
    camera.aspect = innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(typeof prefs==="undefined"?1.5:prefs.quality,devicePixelRatio));
    renderer.setSize(document.body.classList.contains('date')?Math.round(innerWidth*.65):innerWidth,innerHeight);
  }
  resize();
  addEventListener('resize',resize);
  let seed = 193;
  const rand = () => (seed = seed*16807%2147483647)/2147483647;
  const pick = arr => arr[Math.floor(rand()*arr.length)];
  const cube = new T.BoxGeometry(), boxes = [], obstacles = [],objects=[],blocks=[];
  function box(x,y,z,w,h,d,color,solid=false) {
    boxes.push({x,y,z,w,h,d,color});
    const b=bounds(x,y,z,w,h,d);
    if(solid)obstacles.push(b);
    if(solid||Math.max(w,d)>.38&&h>.065)blocks.push(b);
  }
  function texture(w,h,draw){
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    const g=c.getContext('2d');
    draw((x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)},g);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    map.magFilter=T.NearestFilter;
    map.minFilter=T.LinearMipMapLinearFilter;
    return map;
  }
  function panel(x,y,z,w,h,map,rotation=0,lit=true){
    const Material=lit?T.MeshLambertMaterial:T.MeshBasicMaterial;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new Material({map}));
    mesh.position.set(x,y,z);
    mesh.rotation.y=rotation;
    scene.add(mesh);
    return mesh;
  }
  function label(x,y,z,w,title){
    return panel(x,y,z,w,w/5,texture(240,48,(r,g)=>{
      r(0,0,240,48,'#203738');r(3,3,234,42,'#e4ad62');r(5,5,230,38,'#203738');
      g.font='bold 23px Georgia';g.textAlign='center';g.fillStyle='#ffe2a1';g.fillText(title,120,32);
    }),0,false);
  }
  const dark='#48272a', oak='#925035', trim='#bc7643', brass='#e9ad53';
  const floor=texture(512,640,(r)=>{
    r(0,0,512,640,dark);
    for(let i=0;i<32;i++) for(let y=-Math.floor(rand()*82);y<640;y+=82){
      r(i*16,y,15,81,pick(['#ab6544','#985337','#bc7950','#99583e']));
      for(let j=0;j<20;j++)r(i*16+rand()*14|0,y+Math.floor(rand()*65),1,rand()*15|0,pick(['#55232138','#ffd38033']));
    }
  });
  function libraryBase(){
  panel(0,0,0,10,12,floor).rotation.x=-Math.PI/2;
  }
  const rug=texture(112,400,(r)=>{
    for(let i=0;i<56;i++){
      const c=({1:'#f5ba6b',4:'#ebb256',5:'#472834',6:'#472834',11:'#e49b55',14:'#6d2532'})[i]||'#9f3541';
      r(i,i,112-2*i,400-2*i,c);
    }
    for(let x=0;x<112;x++)for(let y=0;y<400;y++){
      const a=Math.abs(x-55.5),b=Math.abs(y%80-39.5),s=a+b;
      if(s===31||s===26||s===10||s<5||a===48&&y%6<3)r(x,y,1,1,'#eba558');
      if(s>11&&s<25)r(x,y,1,1,'#722534');
      if(rand()<.15)r(x,y,1,1,'#441d2238');
    }
  });
  function libraryWalls(){
  panel(0,.009,.38,2.52,9,rug).rotation.x=-Math.PI/2;
  box(0,4.24,0,10,.1,12,'#ac7651');
  for(const s of [-1,1]){
    if(s>0)box(0,2.1,s*6.05,10,4.2,.1,'#38706b');
    box(s*5.05,2.1,0,.1,4.2,12,'#36716b');
    box(s*4.96,.6,0,.1,1.2,12,oak);
    if(s>0)box(0,.6,s*5.95,10,1.2,.1,oak);
  }
  }
  const colors=['#b44737','#397579','#e3ad52','#933844','#345369','#679071','#d67c42','#ead198','#583d58'];
  function shelf(x,z,w,rows,side=0,front=1){
    const h=rows*.4+.18;
    function part(u,y,v,a,b,c,color,solid=false){
      if(side) box(x+side*v,y,z+u,c,b,a,color,solid);
      else box(x+u,y,z+front*v,a,b,c,color,solid);
    }
    part(0,h/2,0,w,h,.47,dark,true);
    for(const s of [-1,1])part(s*(w/2-.045),h/2,0,.09,h,.67,oak);
    part(0,h,0,w+.08,.11,.73,trim);
    for(let i=0;i<rows;i++){
      const y=.12+i*.4;
      part(0,y,0,w,.055,.69,oak);
      part(0,y+.024,.348,w,.015,.01,trim);
      for(let u=-w/2+.1;u<w/2-.18;){
        const a=.045+rand()*.07,b=.2+rand()*.15,v=.27+rand()*.045;
        part(u+a/2,y+.03+b/2,v-.065,a,b,.13,pick(colors));
        if(rand()<.68){
          part(u+a/2,y+b-.03,v+.003,a*.8,.012,.008,'#f3c778');
          part(u+a/2,y+.066,v+.003,a*.8,.009,.008,'#ebbc70');
        }
        u+=a+.006+(rand()<.07?.12:0);
      }
    }
  }
  const city=texture(96,128,(r,g)=>{
    const sky=g.createLinearGradient(0,0,0,128);
    sky.addColorStop(0,'#444078');sky.addColorStop(.65,'#fe926b');sky.addColorStop(1,'#ffc980');
    r(0,0,96,128,sky);
    for(let i=0;i<70;i++)r(rand()*96|0,rand()*64|0,1,1,'#ffecb6');
    for(let x=0;x<96;x+=12){
      const y=55+(rand()*45|0);
      r(x,y,12,100,'#38334e');
      for(let j=y+4;j<128;j+=7)for(let k=2;k<12;k+=5)if(rand()<.5)r(x+k,j,3,4,'#ffbb67');
    }
  });
  function plant(x,y,z){
    box(x,y+.21,z,.46,.42,.46,'#aa4631',true);
    box(x,y+.4,z,.52,.11,.52,'#d77143');
    for(let i=0;i<16;i++){
      const a=rand()*6.28,h=.18+rand()*.58;
      for(let j=0;j<4;j++)box(x+j*.1*Math.cos(a),y+.45+j*h/3,z+j*.1*Math.sin(a),.145,h/3+.06,.145,pick(['#357157','#6f963f','#8faf53']));
    }
  }
  let animateRoom;
  if(second){
    animateRoom=cinema({T,scene,box,panel,texture,objects,obstacles,rand,city,rug,plant});
  }else{
  libraryBase();libraryWalls();
  for(const s of [-1,1]){
    for(let i=1;i<3;i++)shelf(s*2.72,-.9+i*1.52,1.5,4,-s);
    for(const z of [-4.6,0,4.6])shelf(s*4.6,z,2.48,7,-s);
    for(const z of [-2.3,2.3])panel(s*4.92,2.48,z,1.95,2.43,city,-s*Math.PI/2,false);
    shelf(s*2.15,-5.51,1.52,7);
    shelf(s*2.45,5.55,2.25,6,0,-1);
    const x=s*3.86;
    panel(x,2.33,-5.82,1.74,2.82,city,0,false);
    for(const dx of [-.88,0,.88])box(x+dx,2.33,-5.77,.07,2.95,.11,dark);
    for(const y of [.91,2.68,3.75])box(x,y,-5.77,1.86,.09,.11,dark);
    plant(s*3.8,0,-5);
    plant(s*2.15,0,-4.34);
    plant(s*2.72,1.84,1.92);
  }
  box(0,1.48,5.86,2,2.96,.25,dark,true);
  panel(0,1.82,5.72,1.62,1.82,city,Math.PI,false);
  box(.74,1,5.67,.09,.28,.1,brass);
  const cover=texture(48,64,(r,g)=>{
    r(0,0,48,64,'#ac2534');r(2,0,2,64,'#691833');
    r(6,2,40,60,'#ffcd68');r(7,3,38,58,'#b52e32');
    for(let i=-10;i<=10;i++){
      let a=Math.floor(Math.sqrt(100-i*i));
      r(26-a,24+i,2*a,1,'#ffdf84');
    }
    r(12,30,27,9,'#301e31');r(20,21,5,13,'#301e31');r(18,23,9,2,'#301e31');
    g.font='bold 8px serif';g.fillStyle='#fff0c1';g.fillText('ТЕНЬ',14,49);
    r(29,0,18,11,'#ffe196');g.font='7px serif';g.fillStyle=dark;g.fillText('Лера',30,8);
  });
  for(const z of [-4,-.5,3]){
    box(0,4.07,z,10,.23,.24,dark);
    for(const x of [-1.6,1.6]){
      box(x,3.8,z,.04,.68,.04,dark);
      box(x,3.53,z,.28,.13,.28,brass);
      box(x,3.4,z,.58,.16,.58,'#275050');
      const bulb=new T.Mesh(cube,new T.MeshBasicMaterial({color:'#fff1ab'}));
      bulb.scale.set(.49,.12,.49);bulb.position.set(x,3.29,z);scene.add(bulb);
      if(x<0)continue;
      const light=new T.PointLight(0xffc583,10,7);
      light.position.set(x,3.13,z);scene.add(light);
    }
  }
  scene.add(new T.HemisphereLight(0xffeddb,0xd4c0dc,1.28));
  const sun=new T.DirectionalLight(0xffe6bf,1.08);
  sun.position.set(3,5,4);scene.add(sun);
  extendLibrary({T,scene,box,panel,texture,shelf,plant,floor,rug,city,label,obstacles,objects,rand,cover});

  for(const x of [-9,-3,3,9]){
    const light=new T.PointLight(x===9?0xff9538:0xffcb89,x===9?4:11,6);
    light.position.set(x,2.7,-14);scene.add(light);
  }
  scene.fog=new T.FogExp2(0x513242,.034);
  decorateShop({T,scene,box,panel,texture,obstacles,rand});
  }
  for(const door of objects.filter(o=>o.door))blocks.push(door);
  // Keep the large instanced batches local to each room for frustum culling.
  const grain=texture(64,64,r=>{
    r(0,0,64,64,'#fff');
    for(let i=0;i<230;i++)r(rand()*64|0,rand()*64|0,2+(rand()*12|0),1,'#eee7df53');
  });
  const shared=new T.MeshLambertMaterial({map:grain});
  const batches=new Map();
  for(const b of boxes){
    const area=roomAt(b.x,b.z)||'edges';
    if(!batches.has(area))batches.set(area,[]);
    batches.get(area).push(b);
  }
  for(const boxes of batches.values()){
  const batch=new T.InstancedMesh(cube,shared,boxes.length);
  boxes.forEach(({x,y,z,w,h,d,color},i)=>{
    batch.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    batch.setColorAt(i,new T.Color(color));
  });
  scene.add(batch);
  }
  // Share one animated rain layer across all windows.
  const rain=texture(128,160,()=>{});
  const drops=Array.from({length:74},()=>[rand()*128,rand()*160,1+rand()*2]);
  const wet=new T.MeshBasicMaterial({map:rain,transparent:true,opacity:.46,depthWrite:false});
  for(const m of [...scene.children])if(m.material?.map===city){
    const overlay=new T.Mesh(m.geometry,wet);
    overlay.position.copy(m.position);overlay.rotation.copy(m.rotation);overlay.translateZ(.008);scene.add(overlay);
  }
  let rainTime=0;
  function weather(now){
    if(now-rainTime<65)return;
    rainTime=now;
    const g=rain.image.getContext('2d');g.clearRect(0,0,128,160);g.fillStyle='#badff4';
    for(const [x,y,v] of drops)g.fillRect(x|0,(y+now*v*.035)%160|0,1,2+v);
    rain.needsUpdate=true;
  }
  const keys=new Set(), pos=camera.position;
  if(typeof active!=="undefined"){
    world={objects,camera,renderer};
    for(const o of objects)if(active.opened.includes(o.id))o.toggle({x:100,z:100});
    if(active.pose){
      let [x,y,z,rx,ry]=active.pose;
      if(free(x,z))pos.set(x,y,z);
      camera.rotation.x=rx;camera.rotation.y=ry;
    }
  }
  const episode=createEpisode({T,renderer,canvas,keys,roomAt});
  let manual=false,drag=false;
  const playing=()=>!document.hidden&&!episode.date&&(manual||document.pointerLockElement===canvas)&&!card.open;
  function fallback(){
    if(episode.date||card.open)return;
    manual=true;start.hidden=false;start.textContent='Обзор — удерживайте кнопку мыши или используйте стрелки. Esc — пауза.';
  }
  document.addEventListener('pointerlockerror',fallback);
  canvas.addEventListener?.('mousedown',()=>{if(manual){drag=true;start.hidden=true}});
  addEventListener('mouseup',()=>{drag=false});
  const clickText=second?'Нажмите, чтобы войти в кинотеатр':'Нажмите, чтобы войти в библиотеку';
  start.textContent=clickText;
  canvas.onclick=()=>{
    if(episode.date||card.open||playing())return;
    if(!canvas.requestPointerLock){fallback();return}
    try{canvas.requestPointerLock()?.catch(fallback)}catch{fallback()}
  };
  document.addEventListener('pointerlockchange',()=>{
    keys.clear();manual=false;drag=false;
    start.hidden=episode.date||playing()||card.open;
    start.textContent='Нажмите, чтобы продолжить';
  });
  addEventListener('blur',()=>{keys.clear();drag=false;if(document.pointerLockElement)document.exitPointerLock()});
  card.addEventListener?.('close',()=>{
    if(!card.open&&!episode.date&&!playing()){start.hidden=false;start.textContent='Нажмите, чтобы продолжить'}
    if(manual&&!episode.date)start.hidden=true;
    if(card.classList.contains('plan')&&!card.open)card.classList.remove('plan')
  });
  document.addEventListener('mousemove',e=>{
    if(!playing()||(manual&&!drag))return;
    const sens=.002*(typeof prefs==='undefined'?1:prefs.sensitivity??1);
    camera.rotation.y-=e.movementX*sens;
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*sens,-1.35,1.35);
  });
  const dir=new T.Vector3();
  function aimed(){
    camera.getWorldDirection(dir);
    return pickTarget(pos,dir,objects,blocks);
  }
  addEventListener('keydown',e=>{
    if(e.repeat||document.body.classList.contains('watching'))return;
    if(e.code==='KeyG'&&typeof showPlan==='function'&&!episode.date){
      if(card.open&&card.classList.contains('plan'))card.close();else showPlan();
      return
    }
    if(card.open)return;
    if(e.code==='Escape'&&manual){manual=false;drag=false;keys.clear();pauseGame();return}
    if(e.code==='Enter'&&!episode.date&&!playing()){canvas.onclick();return}
    if(e.code==='KeyM'&&typeof pauseGame==='function'){keys.clear();drag=false;pauseGame();return}
    if(e.code==='KeyN'){episode.notesPanel();return}
    if(!playing())return;
    if(manual)start.hidden=true;
    keys.add(e.code);
    if(e.code==='KeyE'){
      const target=aimed();
      if(target)episode.inspect(target,pos);
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  function free(x,z){
    if(second)return Math.abs(x)<11.62&&z<5.62&&z> -17.62&&!obstacles.some(o=>overlaps(x,z,o));
    if(z>5.66||z< -18.1||Math.abs(x)>11.6||z>-6&&Math.abs(x)>4.66)return false;
    return !obstacles.some(o=>overlaps(x,z,o));
  }
  function move(dt){
    camera.rotation.y+=dt*1.95*(keys.has('ArrowLeft')-keys.has('ArrowRight'));
    camera.rotation.x=Math.max(-1.35,Math.min(1.35,camera.rotation.x+dt*1.45*(keys.has('ArrowUp')-keys.has('ArrowDown'))));
    const f=keys.has('KeyW')-keys.has('KeyS'), r=keys.has('KeyD')-keys.has('KeyA');
    if(!f&&!r)return;
    const prevX=pos.x,prevZ=pos.z;
    const step=dt*3/Math.hypot(f,r), yaw=camera.rotation.y;
    const x=pos.x+step*(r*Math.cos(yaw)-f*Math.sin(yaw));
    const z=pos.z-step*(f*Math.cos(yaw)+r*Math.sin(yaw));
    if(free(x,pos.z))pos.x=x;
    if(free(pos.x,z))pos.z=z;
    if((pos.x!==prevX||pos.z!==prevZ)&&typeof rustle==='function')rustle('step');
  }
  let last=performance.now();
  function frame(now){
    if(document.body.classList.contains('watching')){requestAnimationFrame(frame);return}
    if(playing()){
      const dt=Math.min(.05,(now-last)/1000);
      move(dt);episode.tick?.(dt);
    }
    last=now;

    if(episode.phase==="end")return;
    if(episode.date){episode.render(now);requestAnimationFrame(frame);return}
    animateRoom?.(now);weather(now);
    const room=roomAt(pos.x,pos.z);
    if(ui('goal').textContent!==room||(episode.rooms&&!episode.rooms.includes(room))){
      ui('goal').textContent=room;
      episode.travel(room);
    }
    if(typeof roomSound==='function')roomSound(room);
    const archive=room==='Архив';
    renderer.domElement.style.filter=archive?'brightness(.67) saturate(.8)':'';
    ui('hint').hidden=!(playing()&&aimed());

    renderer.render(scene,camera);
    requestAnimationFrame(frame);
  }
  if(typeof testRun==='function'){
    testRun({objects,blocks,free,episode,scene,camera,renderer,keys,move});
    return;
  }
  if(typeof dev!=="undefined"&&dev)window.debugGame={objects,blocks,free,episode,scene,camera,renderer,keys,move};
  episode.prologue();
  if(episode.phase!=='end')frame(last);
}
