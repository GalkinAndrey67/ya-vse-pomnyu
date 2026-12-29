'use strict';
function decorateShop({T,scene,box,panel,texture,obstacles,rand}){
  const wood='#683330',gold='#e5aa54',teal='#21504e',cream='#ffebb9',ink='#442633',skin='#f2b185';
  // Objects facing the main aisle. Horizontal offsets follow the viewer's right.
  function station(x,z,side){
    return (u,y,v,w,h,d,c,solid=false)=>box(x+side*v,y,z-side*u,d,h,w,c,solid);
  }
  const desk=station(-2.44,-1.45,1);
  desk(0,.51,0,2.1,1.02,.76,wood,true);
  desk(0,.52,.39,2,.81,.04,teal);
  for(const y of [.15,.89])desk(0,y,.42,2,.032,.03,gold);
  for(const u of [-.95,-.47,.47,.95])desk(u,.52,.42,.025,.75,.03,gold);
  desk(0,1.03,0,2.22,.11,.91,'#b16740');
  desk(0,1.08,0,2.24,.024,.92,'#e29a5b');
  desk(-.71,1.16,0,.52,.14,.38,ink);
  desk(-.71,1.33,0,.42,.27,.12,teal);
  desk(-.71,1.34,.07,.35,.15,.035,'#92cbb1');
  for(let i=0;i<3;i++)desk(.71,1.13+i*.074,.04,.47,.07,.34,[teal,cream,'#b63c35'][i]);
  // Bookseller in a green apron with a name badge and square glasses.
  if(typeof personSprite==='function'){
    personSprite(T,scene,0,2.1,-2.91,0,-1.45,Math.PI/2);
    obstacles.push(bounds(-2.91,.94,-1.45,.42,1.88,.75))
  }else{
  const anna=station(-2.89,-1.45,1);
  anna(0,.76,0,.47,1.52,.36,teal,true);
  anna(0,1.36,0,.55,.31,.38,cream);
  anna(0,1.22,.2,.39,.26,.04,teal);
  anna(0,1.53,0,.19,.19,.19,skin);
  anna(0,1.76,-.07,.51,.55,.4,'#592733');
  anna(0,2,-.12,.29,.2,.26,wood);
  anna(0,1.74,.092,.42,.419,.27,skin);
  anna(0,1.94,.13,.47,.12,.23,wood);
  anna(-.13,1.88,.23,.18,.09,.04,wood);
  anna(0,1.65,.23,.085,.023,.013,'#a63e43');
  anna(0,1.777,.238,.09,.017,.02,ink);
  for(const s of [-1,1]){
    anna(s*.17,1.38,.2,.049,.26,.035,teal);
    anna(s*.284,1.32,.035,.118,.3,.28,cream);
    anna(s*.284,1.16,.27,.12,.12,.42,skin);
    anna(s*.223,1.74,.1,.049,.4,.22,wood);
    anna(s*.102,1.77,.237,.148,.118,.016,ink);
    anna(s*.102,1.77,.248,.115,.084,.013,'#ffcb9c');
    anna(s*.093,1.776,.26,.036,.061,.012,ink);
    anna(s*.134,1.696,.232,.059,.025,.014,'#e77e6c');
  }
  anna(.092,1.302,.226,.13,.06,.012,cream);
  }
  const board=station(2.49,-1.45,-1);
  for(const s of [-1,1]){
    board(s*.702,.8,0,.105,1.6,.12,wood);
    board(s*.702,.065,0,.17,.13,.68,wood);
  }
  board(0,1.6,0,1.95,1.45,.17,wood,true);
  board(0,1.6,.09,1.85,1.36,.02,gold);
  const paper=texture(188,136,(r,g)=>{
    r(0,0,188,136,'#a5643e');
    for(let i=0;i<2800;i++)r(rand()*188|0,rand()*136|0,1,1,'#64332552');
    for(const [x,y,c] of [[7,12,cream],[12,73,'#ffd168'],[135,18,'#aedfd1'],[137,85,cream]]){
      r(x+2,y+2,41,43,wood);r(x,y,41,43,c);
      for(let j=12;j<40;j+=6)r(x+5,y+j,18+rand()*14,2,'#765043');
      r(x+18,y-2,5,6,'#ad2731');
    }
    r(57,21,72,98,wood);r(54,18,72,98,'#fffae5');r(59,23,62,70,teal);
    for(let j=0;j<4;j++)r(69,84-j*6,42,4,'#e59742'),r(69,82-j*6,42,2,cream);
    for(let i=0;i<3;i++){r(78+i*11,51,3,13,'#e7625b');r(78+i*11,44,3,5,'#ffce44')}
    r(84,15,9,8,'#ce4535');g.fillStyle=ink;g.font='bold 11px Georgia';g.fillText('Для Леры',62,108);
  });
  panel(2.38,1.61,-1.45,1.83,1.33,paper,-Math.PI/2);
  function print(x,y,z,side,w,h,title,type){
    const map=texture(96,112,(r,g)=>{
      r(0,0,96,112,wood);r(2,2,92,108,gold);r(4,4,88,104,type===2?'#ffde81':cream);
      g.textAlign='center';g.fillStyle=ink;g.font='bold 14px Georgia';g.fillText(title,48,25);
      if(type===0){
        r(12,31,72,44,'#be6351');r(18,46,60,29,teal);
        for(let i=0;i<6;i++)r(18+i*10,41,10,12,i%2?cream:'#e56142');
        for(let i=0;i<14;i++)r(23+i*4,61+Math.floor(rand()*6),3,9,gold);
      }else if(type===1){
        r(23,30,50,45,'#72aca3');r(32,34,32,41,'#8e422f');r(37,43,22,22,skin);
        r(41,49,3,4,ink);r(53,49,3,4,ink);r(46,58,5,2,wood);r(34,66,28,9,'#984053');
      }else{r(45,5,7,7,'#c43c32')}
      for(let j=type===2?36:83;j<103;j+=7)r(15,j,40+rand()*25,2,wood);
    });
    panel(x,y,z,w,h,map,side*Math.PI/2);
  }
  print(-2.72,1.44,2.96,0,.59,.72,'Ярмарка',0);
  print(2.72,1.44,2.96,0,.59,.72,'Лера',1);
  print(2.34,1.39,1.03,-1,.44,.47,'Важно!',2);
  // Trim, window frames, and brass details.
  for(const s of [-1,1]){
    for(const y of [1.19,3.94]){
      box(s*4.92,y,0,.16,.09,12,wood);
      if(s>0)box(0,y,s*5.91,10,.09,.17,wood);
    }
    for(const z of [-2.3,2.3]){
      for(const u of [-.98,0,.98])box(s*4.87,2.48,z+u,.09,2.5,.07,wood);
      for(const y of [1.27,2.89,3.71])box(s*4.87,y,z,.09,.09,2.05,wood);
      box(s*4.81,1.23,z,.32,.11,2.12,'#ba7442');
    }
    for(const y of [.2,1.01,1.84])box(s*2.72,y,2.91,.67,.033,.025,gold);
  }
  // Soft static contact shadows and lamp halos, without dynamic shadow maps.
  const fade=texture(64,64,(r,g)=>{
    const gradient=g.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,'#fff');gradient.addColorStop(.42,'#ffffff74');gradient.addColorStop(1,'#ffffff00');
    r(0,0,64,64,gradient);
  });
  const shade=new T.MeshBasicMaterial({map:fade,color:0x240e20,transparent:true,opacity:.81,depthWrite:false});
  const plane=new T.PlaneGeometry();
  for(const {x,z,a,b,door} of obstacles){
    if(door||a>2||b>2)continue;
    const shadow=new T.Mesh(plane,shade);
    shadow.scale.set(3*a+1.1,3*b+1.1,1);shadow.position.set(x,.015,z);
    shadow.rotation.x=-Math.PI/2;scene.add(shadow);
  }
  const light=new T.SpriteMaterial({map:fade,transparent:true,color:0xffaf52,opacity:.48,depthWrite:false,blending:T.AdditiveBlending});
  for(const x of [-1.6,1.6])for(const z of [-4,-.5,3]){
    box(x,3.327,z,.61,.033,.61,gold);
    const glow=new T.Sprite(light);glow.position.set(x,3.2,z);glow.scale.setScalar(1.7);scene.add(glow);
  }
}
