'use strict';
function restaurant(T,s){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.02,28);
  const gold=0xc58b46,wood=0x451e24,white=0xfff0d7,red=0x76142a,steel=0xc7bdb7;
  const mats=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,16);
  function group(x,y,z,parent=scene){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function model(p,geo,c,x,y,z,w=1,h=1,d=1){
    if(typeof c==='number'){
      if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===gold||c===steel?.23:.59,metalness:c===gold||c===steel?.47:0}));
      c=mats.get(c);
    }
    const m=new T.Mesh(geo,c);m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;
  }
  const ball=(p,...args)=>model(p,sphere,...args);
  const box=(p,...args)=>model(p,cube,...args);
  const lit=color=>new T.MeshBasicMaterial({color});
  const amber=lit(0xffcd76),flame=lit(0xffffcc);
  function turn(p,c,x,y,z,profile,n=40){
    return model(p,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n),c,x,y,z);
  }
  const animate=createLera(T,scene);
  scene.background=new T.Color(0x261424);scene.fog=new T.FogExp2(0x381725,.122);
  scene.add(new T.HemisphereLight(0xfff1e7,0xf7baba,1.52));
  function light(x,y,z,color,intensity,distance){
    const l=new T.PointLight(color,intensity,distance);l.position.set(x,y,z);scene.add(l);return l;
  }
  light(-.64,1.23,.87,0xffedde,1.26,3);
  light(.56,1.08,-.41,0xffbd66,1.66,2.4);
  light(0,1.8,-2.14,0xffb261,6,6);
  const candle=light(-.33,.463,.55,0xffb94a,.095,1.12);
  const backdrop=document.createElement('canvas');backdrop.width=1600;backdrop.height=640;
  const ctx=backdrop.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,640);
  sky.addColorStop(0,'#100e26');sky.addColorStop(.6,'#423264');sky.addColorStop(1,'#da725f');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1600,640);
  let seed=814;
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  for(let layer=0;layer<3;layer++){
    for(let i=0;i<1600;){
      const w=30+rand()*74,h=60+rand()*260+layer*108;
      ctx.fillStyle=['#302545','#1e213d','#181426'][layer];ctx.fillRect(i,h,w,640);
      for(let x=i+6;x<i+w-6;x+=10)for(let y=h+9;y<640;y+=14)if(rand()>.51){
        ctx.fillStyle=['#ffbe77','#ffdb9a','#899dd2','#ce774a'][rand()*4|0];ctx.fillRect(x,y,4,6);
      }
      i+=w;
    }
  }
  ctx.filter='blur(4px)';ctx.drawImage(backdrop,0,0);ctx.filter='none';
  for(let i=0;i<130;i++){
    const x=rand()*1600,y=rand()*640,r=2+rand()*11;
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'#ffd891ad');glow.addColorStop(1,'#ffb24c00');
    ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  const night=new T.CanvasTexture(backdrop);night.colorSpace=T.SRGBColorSpace;
  box(scene,new T.MeshBasicMaterial({map:night,fog:false}),0,1,-4.88,16,5.6,.03);
  box(scene,0x331922,0,-.55,-1,18,.1,10);
  box(scene,wood,0,.03,-4.6,16,.91,.32);
  for(const y of [.5,1.69])box(scene,gold,0,y,-4.4,16,.028,.05);
  for(let i=-5;i<=5;i++){
    const x=i*1.54+.77;
    box(scene,wood,x,1.6,-4.55,.09,4,.08);
    if(i%2!==0)for(let j=-3;j<=3;j++)ball(scene,j%2?red:0x551125,x+j*.117,1.4,-4.17,.105,3,.17);
  }
  function lamp(x,z,y){
    box(scene,gold,x,y+.92,z,.012,1.8,.012);
    turn(scene,amber,x,y,z,[[.17,0],[.12,.19],[0,.2]]);
    ball(scene,flame,x,y,z,.14,.035,.14);
    for(const dy of [0,.182])turn(scene,gold,x,y+dy,z,[[dy?.126:.175,0],[dy?.126:.175,.014]]);
  }
  for(const x of [-2.7,-1.22,1.22,2.7])lamp(x,-2.84,1.35);
  function person(x,z,shirt,hair,standing=false){
    const p=group(x,0,z),y=standing?1.09:.66;
    if(typeof personSprite==='function'&&(standing||shirt===0x782036)){
      if(standing)personSprite(T,p,2,1.79,0,-.52,0,0,true);
      else personSprite(T,p,3,1.23,0,-.415,0,0,x<Math.round(x/1.42)*1.42);
      return {p}
    }
    const cell=document.createElement('canvas');cell.width=48;cell.height=96;
    const g=cell.getContext('2d'),dark='#181326',skin='#c07b5a',cream='#f8cca0';
    function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    const jacket='#'+shirt.toString(16).padStart(6,'0'),locks='#'+hair.toString(16).padStart(6,'0');
    // Background guests are hand-drawn profiles, lit by the table candles.
    if(!standing&&x<Math.round(x/1.42)*1.42){g.translate(48,0);g.scale(-1,1)}
    px(15,38,18,53,dark);px(22,61,3,33,'#00000000');
    px(11,24,26,34,dark);px(13,25,22,32,jacket);
    px(20,19,8,7,skin);px(16,6,16,15,locks);px(14,9,20,7,locks);
    px(17,11,11,10,skin);px(18,19,7,4,skin);px(15,16,4,2,skin);
    px(19,14,2,2,dark);px(17,19,4,1,'#6f2633');px(27,10,5,6,locks);
    px(16,8,10,4,locks);px(20,6,9,1,'#bb7540');
    px(14,26,3,21,'#bb6a48');px(11,44,12,5,jacket);px(7,44,5,4,skin);
    if(standing){
      px(20,25,9,18,cream);px(22,42,5,4,cream);px(18,26,5,4,dark);px(25,26,5,4,dark);
      px(24,33,1,1,dark);px(24,38,1,1,dark);px(25,14,2,2,dark);
      px(15,10,3,6,locks);px(12,40,9,5,jacket);px(6,39,7,5,cream);
      px(33,28,5,22,'#251935');px(33,49,5,4,cream);
    }else if(shirt===0x782036){px(28,14,7,15,locks);px(30,18,2,3,'#ffb35f')}
    const map=new T.CanvasTexture(cell);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
    model(p,new T.PlaneGeometry(.76,1.52),new T.MeshBasicMaterial({map,alphaTest:.4,side:T.DoubleSide}),0,y-.53,0);
    if(standing)ball(p,steel,-.145,y-.47,.174,.149,.012,.113);
    return {p};
  }
  const guests=[];
  for(const k of [-1,1]){
    const x=k*1.42;
    turn(scene,red,x,.17,-1.95,[[.558,-.32],[.55,.14],[.52,.17],[0,.17]]);
    turn(scene,gold,x,0,-1.95,[[.558,.09],[.56,.102]]);
    for(const j of [-1,1]){
      turn(scene,white,x+j*.25,.342,-1.9,[[0,0],[.14,.015],[0,.02]]);
      ball(scene,0x50202a,x+j*.54,.077,-2.16+j*.16,.11,.44,.28);
    }
    for(const j of [-1,1]){
      const guest=person(x+j*.33,-2.16+j*.16,j===k?0x20202f:0x782036,j===k?0x2a1812:0x9c6131).p;
      guest.rotation.y=-j*.19;guests.push(guest);
    }
    ball(scene,flame,x,.52,-1.86,.023,.059,.022);
    box(scene,gold,x,.424,-1.86,.03,.19,.03);
  }
  const waiter=person(0,-2,0x181729,0x291913,true);
  ball(scene,red,0,.232,-.229,.39,.395,.122);
  // Linen, crockery, silver and two wine glasses.
  const table=.236;
  box(scene,wood,0,table-.066,.803,1.89,.12,1.18);
  box(scene,0x7d1e30,0,table-.006,.803,1.88,.012,1.18);
  box(scene,0xe5bc91,0,table+.001,.803,.55,.005,1.18);
  const glass=new T.MeshPhongMaterial({color:0xf8e4de,transparent:true,opacity:.21,shininess:90,depthWrite:false,side:T.DoubleSide});
  for(const k of [-1,1]){
    const x=k*.31,z=k<0?.334:.56;
    turn(scene,glass,x,table,z,[[0,.003],[.055,.005],[.009,.011],[.004,.106],[.037,.127],[.06,.165],[.049,.239]]);
    turn(scene,0x891832,x,table,z,[[0,.111],[.032,.129],[.053,.161],[0,.162]]);
    model(scene,new T.TorusGeometry(.049,.001,8,36),gold,x,table+.239,z).rotation.x=Math.PI/2;
    box(scene,white,k*.286,table+.01,.854,.126,.013,.21).rotation.y=k*.31;
    box(scene,gold,k*.286,table+.022,.854,.14,.012,.025).rotation.y=k*.31;
  }
  function plate(z){
    ball(scene,0x774230,0,table+.005,z,.165,.003,.164);
    turn(scene,white,0,table,z,[[0,.005],[.11,.005],[.173,.029],[.171,.037],[.115,.019],[0,.019]]);
    model(scene,new T.TorusGeometry(.166,.002,8,56),gold,0,table+.036,z).rotation.x=Math.PI/2;
    for(const k of [-1,1]){
      box(scene,steel,k*.194,table+.014,z,.014,.011,.217);
      if(k===1)ball(scene,steel,k*.193,table+.014,z-.096,.019,.006,.062);
      else for(let j=0;j<4;j++)box(scene,steel,k*.194+j*.006-.009,table+.014,z-.118,.003,.006,.051);
    }
  }
  plate(.559);plate(1.05);
  for(const [x,z,h] of [[-.316,.681,.17],[.438,.38,.095],[-.396,.623,.085]]){
    turn(scene,gold,x,table,z,[[0,0],[.058,.002],[.042,.022],[.044,.033],[0,.034]]);
    turn(scene,white,x,table,z,[[.036,.025],[.036,h],[0,h]]);
    ball(scene,flame,x,table+h+.023,z,.009,.027,.009);
    const halo=document.createElement('canvas');halo.width=halo.height=64;
    const c=halo.getContext('2d'),r=c.createRadialGradient(32,32,1,32,32,32);
    r.addColorStop(0,'#ffec92c9');r.addColorStop(.28,'#ffaf4280');r.addColorStop(1,'#ff852000');
    c.fillStyle=r;c.fillRect(0,0,64,64);
    const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(halo),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
    glow.position.set(x,table+h+.024,z);glow.scale.setScalar(.17);scene.add(glow);
  }
  const phone=box(scene,0x181420,.393,table+.011,.318,.1,.015,.174);phone.rotation.y=.27;
  const food=group(0,table+.022,.559);
  const bites=new T.SphereGeometry(1,10,7);
  function serve(dish){
    food.clear();
    if(dish==='Медовик'||dish==='Чизкейк'){
      const layers=dish==='Медовик'?9:2;
      for(let i=0;i<layers;i++)box(food,i%2?0xffdda1:0xb9682d,0,.087*(i+.5)/layers,0,.147,.087/layers,.114);
      for(let i=0;i<4;i++)ball(food,0xc22439,rand()*.07-.04,.098,rand()*.05-.025,.014,.013,.013);
    }else if(dish==='Эклеры'){
      for(const k of [-1,1]){
        ball(food,0xd78b3f,0,.029,k*.041,.109,.03,.035);
        ball(food,0x61221c,0,.043,k*.041,.105,.019,.032);
      }
    }else{
      const fish=dish==='Лосось',pasta=dish==='Паста';
      ball(food,fish?0xff8050:pasta?0xe6ac46:0xecc285,0,.019,0,.114,.036,fish?.061:.105);
      for(let i=0;i<36;i++){
        const a=i*2.39,r=Math.sqrt(i/36)*.097;
        model(food,bites,i%6===0?0x578535:fish?0xffbc88:pasta?0xd68631:i%4?0xffda93:0x813c1c,Math.cos(a)*r,.059-r*.26,Math.sin(a)*r*(fish?.52:1),.012,.009,.016);
      }
    }
  }
  let drinkShown=false;
  function pour(tea){
    const cup=group(.241,table,.342),c=tea===1?0x2a5752:white;
    turn(cup,c,0,0,0,[[0,.003],[.084,.005],[.095,.015],[0,.016]],24);
    turn(cup,c,0,0,0,[[.036,.016],[.055,.046],[.059,.103],[.052,.103],[.049,.083],[0,.079]],24);
    turn(cup,[0x623029,0xbe793c,0x2b1615][tea],0,.09,0,[[0,0],[.052,0],[.052,.002],[0,.002]],24);
    model(cup,new T.TorusGeometry(.025,.006,8,18),c,.065,.064,0);
    if(tea===1){
      ball(cup,0xebc244,-.022,.094,.016,.027,.005,.021);
      for(let k of [-1,1])ball(cup,0x659c36,.021*k,.099,-.015,.021,.005,.01)
    }
    if(tea===0)for(let k of [-1,1])box(cup,0xffe6d3,k*.018,.098,.005,.024,.019,.02);
    if(tea===2)cup.scale.setScalar(.78)
  }
  let dish='',size='';
  return (renderer,now=performance.now())=>{
    const t=now/1000;
    const w=Math.round(innerWidth*.65),h=innerHeight;
    if(size!==w+'x'+h){
      size=w+'x'+h;renderer.setSize(w,h);camera.aspect=w/h;
      camera.fov=Math.max(42,42/camera.aspect*.83);
      camera.position.set(0,.655,1.54);camera.lookAt(0,.42,.11);camera.updateProjectionMatrix();
    }
    const next=s.answers[1]||s.answers[0];
    if(!drinkShown&&s.picks?.tea!=null){pour(s.picks.tea);drinkShown=true}
    if(next&&dish!==next){dish=next;serve(next)}
    animate(t,s);
    phone.visible=s.emotion!=='disappointment'&&!(s.score<36&&s.emotion==='interest');
    candle.intensity=.102+.006*Math.sin(t*21)+.004*Math.sin(t*34);
    const phase=Math.min(t-s.service,(t-s.arrival+9)%29);
    const progress=Math.max(0,Math.min(1,phase/2,(6-phase)/2));
    waiter.p.visible=progress>0;
    waiter.p.position.set(.718+(1-progress)*1.76,-.138,-1.22+progress*.96);
    waiter.p.rotation.y=-.34;
    // At full approach the tray stays to the right of the seated rig.
    // The projected radius includes both horizontal axes, even during the turn.
    if(typeof printResult==='function'){
      const trayLeft=waiter.p.position.x-.145*Math.cos(.62)-.174*Math.sin(.62)-Math.hypot(.149,.113);
      if(trayLeft<.30)throw Error('Tray clearance');
    }
    if(progress<1)waiter.p.position.y+=.018*Math.sin(9*t);
    guests.forEach((guest,i)=>guest.rotation.z=.055*Math.sin(t+i*1.2));
    renderer.render(scene,camera);
  };
}
