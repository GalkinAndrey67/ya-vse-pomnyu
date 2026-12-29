'use strict';
function cinemaRoom(x,z){
  if(z>-2)return x< -5?'Билетная касса':x>5?'Кинобар':'Фойе';
  if(z> -5 || (x>2&&x<5))return 'Служебный коридор';
  if(x<=2)return 'Большой кинозал';
  return z> -9.5?'Проекторная':z> -14?'Гримёрная':'Кабинет Ники';
}
function cinema({T,scene,box,panel,texture,objects,obstacles,rand,city,rug,plant}){
 const pi=Math.PI,ink='#211b30',wine='#681e37',gold='#d9a054',green='#265054',cream='#ffe0a2';
 const hit=(id,x,y,z,w,h,d)=>{let item={id,...bounds(x,y,z,w,h,d)};objects.push(item);return item};
 const floor=(x,z,w,d,map,y=.01)=>{let m=panel(x,y,z,w,d,map);m.rotation.x=-pi/2;return m};
 const textile=texture(128,128,r=>{
  r(0,0,128,128,'#48233a');
  for(let i=0;i<5000;i++)r(rand()*128|0,rand()*128|0,1,1,'#ab685936');
  for(let i=0;i<128;i++)for(let j of [-3,0,3])r(i,(i+j+128)%128,1,1,'#d7986240');
 });
 textile.wrapS=textile.wrapT=T.RepeatWrapping;textile.repeat.set(28,28);
 floor(0,-6,24,24,textile,0);floor(0,2,2.8,8,rug);floor(-5,-11,2.2,12,rug);
 box(0,4.25,-6,24,.12,24,ink);
 function wall(x,z,w,d,c=green){
  box(x,2.1,z,w,4.2,d,c,true);
  for(let [y,h,col] of [[.46,.92,ink],[.94,.035,gold],[3.75,.11,wine],[3.83,.026,gold]])
    box(x,y,z,w+.035,h,d+.035,col);
 }
 wall(0,-18,24,.14);wall(0,6,24,.14);wall(-12,-6,.14,24);wall(12,-6,.14,24);
 function sign(x,y,z,title,a=0,w=2,c=cream){
  return panel(x,y,z,w,w*.23,texture(384,88,(r,g)=>{
   r(0,0,384,88,ink);r(3,3,378,82,c);r(5,5,374,78,ink);
   g.textAlign='center';g.fillStyle=c;g.shadowColor=c;g.shadowBlur=10;g.font='bold 34px monospace';g.fillText(title,192,56,350)
  }),a,false)
 }
 function gate(x,z,len,side,name,sliding=false){
  const half=(len-2)/2,u=half/2+1;
  for(let s of [-1,1]){
   if(side)wall(x,z+s*u,.14,half);else wall(x+s*u,z,half,.14);
   box(x+(side?0:s),1.4,z+(side?s:0),.21,2.8,.21,gold);
   sign(x+(side?s*.11:0),3.12,z+(side?0:s*.11),name,side?s*pi/2:s<0?pi:0,2.36);
  }
  box(x,3.46,z,side?.15:2,1.48,side?2:.15,wine);
  if(!sliding)return;
  const m=new T.Mesh(new T.BoxGeometry(side?.11:1.88,2.72,side?1.88:.11),new T.MeshLambertMaterial({color:wine}));
  m.position.set(x,1.36,z);scene.add(m);
  const o=hit('gate'+name,x,1.36,z,side?.17:1.91,2.72,side?1.91:.17);
  o.owner=o.id;o.door=true;obstacles.push(o);
  o.toggle=p=>{
   let next={...o,z:z+(o.open?0:1.95)};
   if(overlaps(p.x,p.z,next))return false;
   o.open=!o.open;o.z=next.z;slideDoor(m.position,'z',o.z);return true;
  }
 }
 for(let s of [-1,1])gate(s*5,2,8,true,s<0?'КАССА':'КИНОБАР');
 gate(0,-2,24,false,'К ЗАЛУ');
 gate(-5,-5,14,false,'ЗАЛ 01');
 wall(2,-11.5,.14,13,wine);
 for(let [z,n] of [[-7.25,'ПРОЕКТОРНАЯ'],[-11.75,'ГРИМЁРНАЯ'],[-16,'КАБИНЕТ']])gate(5,z,z===-16?4:4.5,true,n,true);
 for(let z of [-5,-9.5,-14])wall(8.5,z,7,.14);
 sign(1.05,2,-4.88,'СЛУЖЕБНЫЙ →',0,1.82,'#ff8480');
 sign(-4,2,-4.88,'← ЗАЛ',0,1.65);
 sign(0,3.73,-1.85,'К И Н О   •   1 9 6 4',0,2.78,'#ff746f');
 for(let i=0;i<5;i++){
  let x=(i-2)*2;panel(x,2.25,5.87,1.94,2.53,city,pi,false);
  box(x,2.25,5.83,.05,2.54,.055,ink);
 }
 for(let x of [-4.47,4.47])plant(x,0,4.8);
 const glow=texture(64,64,(r,g)=>{let a=g.createRadialGradient(32,32,1,32,32,32);a.addColorStop(0,'#ff9b47ab');a.addColorStop(1,'#ff601000');r(0,0,64,64,a)});
 for(let [x,z] of [[0,2],[-8,2],[8,2],[-4,-3.5],[3.5,-4],[8,-7],[8,-12],[8,-16],[-5,-7]]){
  box(x,3.83,z,2,.15,.55,gold);
  const m=floor(x,z,1.87,.42,glow,3.74);m.rotation.x=pi/2;m.material=new T.MeshBasicMaterial({color:cream});
  let l=new T.PointLight(0xffac71,13,6);l.position.set(x,3.38,z);scene.add(l);
  let p=floor(x,z,4,4,glow,.022);p.material=new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.32,depthWrite:false});
 }
 scene.add(new T.HemisphereLight(0xffe6f4,0x927cbd,1.03));
 scene.fog=new T.FogExp2(0x21162c,.039);
 // Auditorium
 for(let x of [-11.78,1.78])for(let i=0;i<49;i++)box(x,2,-5.24-i*.26,.16+Math.sin(i*2)*.12,4,.26,i%2?wine:'#4b1730');
 for(let z of [-8,-9.55,-11.1,-12.65,-14.2]){
  for(let s of [-1,1])for(let i=0;i<5;i++){
   let x=-5+s*(1.55+i*.96);
   box(x,.49,z,.87,.22,.73,'#ad2642',true);
   box(x,.86,z+.29,.87,1,.21,'#8e173b',true);
   box(x,1.32,z+.29,.75,.16,.19,'#cd394a');
   box(x,.24,z,.46,.48,.42,ink);
   for(let a of [-1,1])box(x+a*.43,.69,z,.087,.17,.72,ink);
  }
 }
 const screen=panel(-5,2.35,-17.8,8.5,3.06,texture(512,184,(r,g)=>{
  r(0,0,512,184,'#b3b7ce');g.textAlign='center';g.fillStyle=ink;g.font='28px Georgia';g.fillText('ДВА ГУДКА',256,94);g.font='12px monospace';g.fillText('закрытый показ   /   22.00',256,125);
 }),0,false);
 let light=new T.PointLight(0x99ccff,27,9);light.position.set(-5,2.8,-16.8);scene.add(light);
 const beam=new T.Mesh(new T.ConeGeometry(2.1,12,32,1,true),new T.MeshBasicMaterial({color:0xbadfff,opacity:.078,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 beam.rotation.x=pi/2;beam.scale.x=1.94;beam.scale.z=.66;beam.position.set(-5,2.7,-11.6);scene.add(beam);
 let dust=new T.BufferGeometry(),pts=[];
 for(let i=0;i<460;i++){let d=rand()*11;pts.push(-5+(rand()-.5)*d*.59,2.63+(rand()-.5)*d*.18,-6-d)}
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 let specks=new T.Points(dust,new T.PointsMaterial({color:0xffe1b5,size:.016,transparent:true,opacity:.62}));scene.add(specks);
 function desk(x,z,w){box(x,.5,z,w,1,.82,ink,true);box(x,1,z,w+.06,.09,.9,'#945135');box(x,.84,z,w,.03,.84,gold)}
 function prop(id,x,z,type='paper',y=1.06){
  let h=.06,w=.39,d=.28,c=cream;
  if(type==='cup'){w=d=.19;h=.29;c='#f4bf83';box(x,y+h,z,.23,.04,.23,ink)}
  if(type==='tin'){w=d=.32;h=.16;c='#8e8f91'}
  if(type==='book'){h=.115;c=wine;box(x,y+.12,z,.23,.013,.086,cream)}
  if(type==='pc'){h=.55;w=.83;d=.14;c=ink;box(x,y+.29,z+.08,.74,.43,.04,'#72b9b1');for(let i=0;i<5;i++)box(x-.1,y+.14+i*.07,z+.103,.43,.012,.01,green)}
  if(type==='paper')for(let i=0;i<4;i++)box(x,y+.062,z-.09+i*.05,.25,.006,.014,ink);
  box(x,y+h/2,z,w,h,d,c);
  hit(id,x,y+h/2,z,w+.12,h+.12,d+.12)
 }
 function row(x,z,items){
  desk(x,z,items.length*1.04);
  items.forEach((v,i)=>prop(v[0],x+i-(items.length-1)/2,z+.11,v[1]));
 }
 row(-3,4,[['flyer'],['umbrella','tin'],['guide','book']]);
 row(3,4,[['zine','book'],['reel','tin'],['bill']]);
 row(-8.6,0,[['schedule'],['till2','pc'],['pass','book'],['stamp','tin'],['note']]);
 row(-8.6,4.76,[['lost','book'],['clip'],['bell','tin']]);
 row(8.6,0,[['latte','cup'],['receipt'],['cocoa','book'],['syrup','cup'],['barlist']]);
 for(let x of [7,9]){
  box(x,1.25,5.26,1.42,2.5,1, wine,true);
  sign(x,2.19,4.73,x===7?'СОДА':'КОФЕ',pi,1.25);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(x-.46+i*.29, .75+j*.35,4.74,.19,.28,.08,[green,cream,'#cf4352',gold][i]);
  hit(x===7?'soda':'machine',x,1.3,4.71,1.4,2.5,.14)
 }
 row(-9,-6.14,[['seat'],['stripA','book'],['lens','tin']]);
 row(-1.5,-6.14,[['show','pc'],['coat','book']]);
 sign(-1.5,2.12,-6.61,'ПУСК',pi,1.55,'#ffb05f');
 row(8.65,-8.69,[['order'],['black','cup'],['stripB','book'],['can','tin'],['log']]);
 desk(10.4,-5.9,1.8);
 box(10.4,1.43,-5.9,1.2,.7,.52,'#434051');
 for(let x of [10.08,10.72]){
  let m=new T.Mesh(new T.TorusGeometry(.29,.048,8,28),new T.MeshLambertMaterial({color:gold}));m.position.set(x,2,-5.9);scene.add(m);
  for(let i=0;i<6;i++)box(x+.264*Math.cos(i*pi/3),2+.264*Math.sin(i*pi/3),-5.9,.064,.064,.08,cream)
 }
 box(9.64,1.5,-5.9,.39,.29,.26,ink);hit('projector',10.4,1.71,-5.9,1.42,1.47,.65);
 row(8.7,-13.21,[['mirror','tin'],['stripC'],['camera','book'],['flowers','cup'],['card']]);
 box(8.7,2.11,-13.86,3.8,1.73,.09,'#79879c');
 for(let i=0;i<10;i++)box(7+i*.37,2.96,-13.78,.14,.14,.13,cream);
 row(8.7,-17.26,[['diary','book'],['fest','pc'],['photo2'],['fax','book'],['mail']]);
 row(10.12,-14.97,[['map','book'],['negative','tin']]);
 for(let x of [-10,-8,8,10]){
  box(x,2,-4.88,1,.61,.06,ink);
  for(let j=0;j<6;j++)box(x,1.78+j*.086,-4.84,.92,.032,.04,'#686073');
 }
 hit('vent',-10,2,-4.8,1,.64,.14);
 // Set dressing is non-interactive, independent of evidence placement.
 const atlases=new Map();
 function print(x,y,z,w,h,atlas,col,row,nx,ny,a=0){
  const map=texture(512,Math.round(512*h/w),r=>r(0,0,512,1024,ink));
  if(!atlases.has(atlas)){
   const image=new Image();
   image.src=location.protocol==='file:'?embeddedSprites[atlas]:atlas+'.webp';
   atlases.set(atlas,image)
  }
  const img=atlases.get(atlas);
  const paint=()=>{
   const sw=img.width/nx,sh=img.height/ny,c=map.image;
   c.getContext('2d').drawImage(img,col*sw+3,row*sh+3,sw-6,sh-6,0,0,c.width,c.height);map.needsUpdate=true;
  };
  if(img.complete&&img.naturalWidth)paint();else img.addEventListener?.('load',paint,{once:true});
  return panel(x,y,z,w,h,map,a,false);
 }
 for(let [i,x,z] of [[0,-8.5,-1.89],[1,8.5,-1.89],[2,8.5,-17.89],[3,8.5,-9.39]]){
  box(x,2.25,z,6.1,2.63,.045,'#57313a');
  print(x,2.25,z+.035,5.9,2.44,'interiors',i%2,i>>1,2,2);
  for(let dx of [-3,3])box(x+dx,2.25,z+.06,.045,2.57,.055,gold);
  for(let y of [1.01,3.49])box(x,y,z+.065,6,.05,.058,gold);
 }
 for(let [i,x] of [[0,-3.45],[1,3.45],[2,-9],[3,-6],[4,-3],[5,9]]){
  const front=i<2,z=front?-1.83:-2.17;
  box(x,2.08,z,1.52,2.21,.06,gold);
  print(x,2.08,z+(front?.04:-.04),1.46,2.15,'posters',i%3,i>>1,3,2,front?0:pi);
  sign(x,.8,z+(front?.05:-.05),['ШУМ','КРАЙ','ПЯТЫЙ СНЕГ','НЕТ МЕСТ','ДВА ГУДКА','ПЕТЛЯ'][i],front?0:pi,1.38);
 }
 // Recessed ticket windows and brass trim.
 for(let k of [-1,0,1]){
  let x=-8.55+k*1.72;
  box(x,2.1,-.38,.075,2.1,.09,'#803f30');
  box(x,2.11,-.33,.02,2.05,.02,gold);
  box(x,1.1,-.34,.14,.12,.17,gold);
 }
 box(-8.55,3.15,-.38,4.14,.28,.14,wine);
 sign(-8.55,3.13,-.29,'БИЛЕТЫ   •   01 – 02',0,3.25);
 for(let x of [-9.41,-7.69]){
  let pane=panel(x,2.4,-.36,1.62,1.13,texture(64,48,(r)=>{
   r(0,0,64,48,'#a2d9fc');for(let j=0;j<48;j++)r(56-j,j,4,1,'#ffffff');
  }));
  pane.material.transparent=true;pane.material.opacity=.13;pane.material.depthWrite=false;
 }
 // Marquee, sconces, velvet rope, footlights.
 function lit(x,y,z,w,h,d,c){
  const a=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));
  a.position.set(x,y,z);scene.add(a)
 }
 function sconce(x,z){
  box(x,2.22,z,.23,.88,.17,ink);lit(x,2.24,z+.11,.126,.68,.12,'#ffb065');
  for(let y of [1.85,2.63])box(x,y,z+.11,.27,.12,.24,gold);
  const a=panel(x,2.2,z+.23,1.7,2.8,glow,0,false);
  Object.assign(a.material,{transparent:true,opacity:.66,depthWrite:false,blending:T.AdditiveBlending})
 }
 for(let x of [-4.6,-2.16,2.16,4.6])sconce(x,-1.83);
 for(let x of [-2.7,-.5,6.88,11.31])sconce(x,-4.78);
 for(let x of [-1.6,1.6]){
  for(let j=0;j<3;j++){
   let z=j*1.4-.7;
   box(x,.48,z,.08,.96,.08,gold,true);box(x,.05,z,.31,.09,.31,ink);
   box(x,.97,z,.16,.13,.16,gold);
   if(j===2)break;
   for(let v=0;v<14;v++)box(x,.86-.135*Math.sin(v*.224),z+.05+.1*v,.065,.064,.11,'#cc2541')
  }
 }
 for(let x of [-6.05,-3.95])for(let i=0;i<5;i++){
  const z=-8-i*1.55;
  lit(x,.18,z,.09,.045,.36,'#ff883e');
  box(x,.125,z,.11,.21,.53,ink)
 }
 for(let x of [-9.55,-.45])for(let j=0;j<11;j++)box(x+j*.02,2.1,-17.57,.11,4.18,.19+Math.sin(j)*.11,wine);
 box(-5,.4,-17.5,10,.75,.66,ink,true);
 box(-5,.78,-17.46,10,.04,.68,gold);
 // Dressing room. A cool silvered mirror, bulbs and garment rack.
 const mirror=texture(192,96,(r)=>{
  for(let i=0;i<96;i++){
   r(0,i,192,1,'hsl(256,20%,'+(40-i*.2)+'%)');
   for(let x of [37,42,128,134])r(x-i*.4,i,x%2?7:2,1,'#e1e2fb28');
  }
  for(let x=0;x<192;x+=12)r(x,84,11,12,'#281e39');
  for(let i=0;i<500;i++)r(rand()*192,rand()*96,1,1,'#ffffff14');
 });
 panel(8.7,2.11,-13.79,3.74,1.65,mirror,0,false);
 for(let x of [6.68,10.72])for(let i=0;i<6;i++)lit(x,1.31+i*.31,-13.71,.105,.115,.1,cream);
 for(let j=0;j<10;j++)lit(7+j*.37,2.96,-13.69,.13,.13,.09,cream);
 box(10.03,1.95,-10,2.74,.06,.055,gold);
 for(let j=0;j<8;j++){
  const x=8.94+j*.3;
  box(x,1.84,-10,.028,.25,.04,gold);
  box(x,1.64,-10,.28,.22,.49,'#985342');
  box(x,1.07,-10,.28,1.19,.47,[wine,'#8c4741','#36273b',green][j%4],true)
 }
 // Shelves of film cans on the east wall.
 for(let j=0;j<3;j++){
  box(11.71,1.2+j*.64,-7.15,.42,.08,2.37,ink);
  for(let i=0;i<5;i++)for(let n=0;n<1+(i+j)%3;n++){
   box(11.7,1.33+j*.64+n*.16,-8+i*.42,.36,.15,.37,'#878481');
   box(11.51,1.33+j*.64+n*.16,-8+i*.42,.02,.052,.23,cream)
  }
 }
 return t=>{specks.position.y=.12*Math.sin(t*.0007);screen.material.color.setScalar(.91+.06*Math.sin(t*.065))};
}
