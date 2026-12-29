'use strict';
const roomNames=['Читальный зал','Комната отдыха','Кабинет Леры','Архив'];
function locationName(x,z){
  if(z>-6)return 'Главный зал';
  if(z>-9.5)return 'Коридор';
  return roomNames[Math.floor((x+12)/6)];
}
function extendLibrary({T,scene,box,panel,texture,shelf,plant,floor,rug,city,label,obstacles,objects,rand,cover}){
  const dark='#452431',oak='#965536',edge='#c68049',brass='#edb859',cream='#ffe8b7',green='#215550',red='#aa3b3e';
  const hit=(id,...args)=>{
    const item={id,...bounds(...args)};
    objects.push(item);
    return item;
  };
  const walls=(x,z,w,d,c)=>{
    box(x,2.1,z,w,4.2,d,c,true);
    box(x,.49,z,w+.035,.98,d+.035,dark);
    box(x,.99,z,w+.065,.061,d+.065,edge);
    box(x,3.98,z,w+.1,.17,d+.1,dark);
  };
  const matCache=new Map(),unit=new T.BoxGeometry();
  function movable(x,y,z,w,h,d,color,parent=scene){
    if(!matCache.has(color))matCache.set(color,new T.MeshLambertMaterial({color}));
    const m=new T.Mesh(unit,matCache.get(color));
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  function passage(x,title,color){
    for(const s of [-1,1]){
      walls(x+s*2,-9.5,2,.16,color);
      box(x+s,1.42,-9.5,.13,2.84,.32,dark);
    }
    box(x,3.46,-9.5,2,1.48,.16,color);
    box(x,2.71,-9.5,2.2,.15,.32,dark);
    label(x,3.12,-9.37,2.68,title);
    const group=new T.Group();scene.add(group);group.position.set(x,0,-9.5);
    movable(0,1.34,0,1.99,2.68,.105,dark,group);
    for(const s of [-1,1]){
      for(const y of [.61,1.82])movable(0,y,s*.061,1.69,y<1? .85:1.28,.022,color,group);
      movable(-.78,1.27,s*.107,.063,.49,.09,brass,group);
    }
    const door=hit('door'+x,x,1.34,-9.5,2,2.68,.17);
    door.door=true;door.owner=door.id;obstacles.push(door);
    door.toggle=pos=>{
      const next=door.open?x:x+1.75;
      if(overlaps(pos.x,pos.z,{...door,x:next}))return false;
      door.open=!door.open;door.x=next;if(typeof slideDoor==="function")slideDoor(group.position,"x",next);else group.position.x=next;
      return true;
    };
  }
  function table(x,z,w,d){
    box(x,.84,z,w,.105,d,oak,true);
    box(x,.9,z,w+.04,.03,d+.04,edge);
    for(const s of [-1,1])for(const t of [-1,1])
      box(x+s*(w/2-.09),.4,z+t*(d/2-.09),.104,.8,.104,dark);
  }
  function chair(x,z,c){
    box(x,.46,z,.58,.13,.55,c,true);
    box(x,.8,z+.23,.58,.68,.095,c);
    for(const s of [-1,1])for(const t of [-1,1])box(x+s*.22,.21,z+t*.2,.062,.42,.062,dark);
  }
  function lamp(x,z,y=.92){
    box(x,y+.03,z,.26,.06,.22,brass);
    box(x,y+.29,z,.04,.56,.04,brass);
    box(x,y+.57,z,.47,.12,.27,green);
    box(x,y+.51,z,.53,.06,.31,brass);
    box(x,y+.46,z,.45,.05,.27,'#fffada');
    const light=panel(x,y+.004,z,.94,.87,pool);
    light.rotation.x=-Math.PI/2;light.material.transparent=true;light.material.depthWrite=false;
    light.material.blending=T.AdditiveBlending;
  }
  const pool=texture(64,64,(r,g)=>{
    const a=g.createRadialGradient(32,32,1,32,32,32);a.addColorStop(0,'#ffd57ba6');a.addColorStop(1,'#ffb43800');r(0,0,64,64,a);
  });
  const sheets=['#fce5b2','#ccdbc8','#f7bc81'].map(c=>texture(48,64,r=>{
    r(0,0,48,64,c);r(5,6,26,4,red);
    for(let i=14;i<59;i+=4)r(5,i,14+Math.floor(rand()*25),1,dark);
  }));
  function doc(id,x,z,i=0,y=.924){
    panel(x,y,z,.42,.53,sheets[i]).rotation.x=-Math.PI/2;
    hit(id,x,y,z,.44,.06,.54);
  }
  function book(id,x,z,c,y=.92){
    box(x,y+.045,z,.43,.09,.55,c);
    box(x,y+.051,z+.01,.39,.052,.55,cream);
    box(x,y+.101,z,.43,.019,.55,c);
    box(x,y+.113,z-.09,.27,.005,.065,brass);
    if(id)hit(id,x,y+.06,z,.44,.17,.58);
  }
  function cup(x,z,c,y=.92){
    box(x,y+.118,z,.2,.23,.2,c);box(x,y+.235,z,.165,.009,.165,dark);
    box(x+.13,y+.13,z,.075,.123,.052,c);
  }
  function photograph(id,x,z,y=.92){
    const pic=texture(104,78,(r)=>{
      r(0,0,104,78,cream);r(4,4,96,64,id==='photo'?'#422954':'#558294');
      for(let j=0;j<20;j++)r(rand()*90+6,rand()*25+6,2,3,'#ffcc6c');
      for(let j=0;j<7;j++)r(5+j*13,36+rand()*12,12,17,'#271d33');
      for(const [u,c] of [[24,red],[55,green]]){
        r(u,22,25,38,c===red?'#76332c':'#d99b59');r(u+4,30,17,20,'#ffc397');
        r(u+6,37,3,3,dark);r(u+16,37,3,3,dark);r(u+10,45,5,1,red);
        r(u-2,50,29,18,c);
      }
    });
    box(x,y+.26,z,.74,.56,.09,dark);
    panel(x,y+.26,z+.05,.69,.51,pic);
    hit(id,x,y+.26,z,.75,.58,.12).picture=pic.image;
  }
  function cabinet(id,x,z,w,h,c,drawer=false){
    const y=h/2;
    box(x,y,z,w,h,.7,dark,true);
    const front=z+.37;
    box(x,y,front,w-.065,h-.06,.05,'#422a28');
    for(let j=1;j<=3;j++){
      box(x,j*h/4,front+.04,w-.08,.035,.16,edge);
      for(let i=-1;i<=1;i++)box(x+i*w*.25,j*h/4+h*.079,front+.06,w*.18,h*.13,.09,[cream,red,green][i+1]);
    }
    const door=new T.Group();scene.add(door);door.position.set(x,y,front+.14);
    movable(0,0,0,w,h,.05,c,door);
    movable(.02,.05,.05,w*.32,.043,.075,brass,door);
    const item=hit(id,x,y,front+.12,w,h,.21);
    item.container=true;
    item.toggle=()=>{
      item.open=!item.open;
      if(drawer){
        door.position.z=front+(item.open?.34:.14);
        door.position.y=y-(item.open?.14:0);
        item.z=front+(item.open?.34:.14);
      }else{
        door.rotation.y=item.open?1.38:0;
        door.position.x=x+(item.open?w*.43:0);
        door.position.z=front+.14+(item.open?w*.48:0);
      }
    };
  }
  // Existing hall. The old central shelf now stands in the reading room.
  hit('exit',0,1.46,5.73,2,2.92,.17);
  hit('anna',-2.79,1.57,-1.45,.49,1.04,.81);
  hit('till',-2.44,1.23,-.74,.44,.38,.54);
  hit('returns',-2.44,1.2,-2.16,.39,.26,.51);
  hit('cake',2.38,1.61,-1.45,.09,1.35,1.84);
  hit('memo',2.34,1.39,1.03,.055,.47,.44);
  hit('staff',2.72,1.44,2.96,.6,.73,.08);
  hit('fair',-2.72,1.44,2.96,.6,.73,.08);
  hit('window',-4.9,2.25,2.3,.09,2,1.89);
  const exitSign=label(0,3.21,5.69,1.69,'В Ы Х О Д');exitSign.rotation.y=Math.PI;
  for(const s of [-1,1]){
    walls(s*6.6,-6,10.8,.14,'#35615f');
    walls(s*12,-12.25,.18,12.5,'#4e4b54');
    box(s*1.21,1.61,-6,.16,3.22,.31,dark);
    plant(s*11.32,0,-6.76);
    for(let j=0;j<5;j++)box(s*(j*2.35+1.22),3.94,-7.76,.17,.27,3.46,oak);
  }
  box(0,3.66,-6,2.41,1.08,.14,'#35615f');
  label(0,3.47,-5.88,2.47,'Б И Б Л И О Т Е К А');
  box(0,4.24,-12.25,24,.1,12.5,'#925f46');
  panel(0,.006,-7.75,24,3.52,floor).rotation.x=-Math.PI/2;
  for(let i=0;i<3;i++){
    const runner=panel(-7.9+7.9*i,.012,-7.74,1.62,7.88,rug);
    runner.rotation.set(-Math.PI/2,0,Math.PI/2);
  }
  for(const x of [-6,0,6])walls(x,-14,.16,9,'#674742');
  if(typeof personSprite==='function'){
    // A small exhibition of local landscape prints in the corridor.
    for(let i=0;i<6;i++){
      const x=[-10,-7,-4,4,7,10][i];
      const picture=texture(136,96,(r,g)=>{
        const grad=g.createLinearGradient(0,0,0,96);
        grad.addColorStop(0,['#354869','#541f43','#403773'][i%3]);grad.addColorStop(1,'#ffb457');
        r(0,0,136,96,grad);
        for(let a=-12;a<=12;a++){
          let b=Math.sqrt(144-a*a)|0;r(27+(i*53)%77-b,35+a,b*2+1,1,'#ffdf95')
        }
        for(let j=0;j<3;j++)for(let u=0;u<136;u++){
          let h=54+11*j+Math.sin(u*.086+i+j*4)*9+Math.cos(u*.18+i)*3;
          r(u,h|0,1,96,['#774363','#3b3a5a','#21233e'][j])
        }
        for(let u=0;u<135;u+=9){
          const h=12+Math.sin(i+u)*9;
          for(let a=0;a<h;a++)r(u-(a/4|0),87-h+a,1+2*(a/4|0),1,'#21233e');
          r(u,86,1,10,'#21233e')
        }
      });
      box(x,2.21,-6.12,2.08,1.51,.068,dark);
      box(x,2.21,-6.16,1.99,1.42,.04,brass);
      panel(x,2.21,-6.19,1.89,1.32,picture,Math.PI,false);
      box(x,3.04,-6.29,.88,.084,.22,oak);
      box(x,2.99,-6.31,.79,.026,.13,cream)
    }
  }
  const paints=['#3d6567','#9c664d','#63475a','#303242'];
  for(let i=0;i<4;i++){
    const x=-9+6*i,c=paints[i];
    passage(x,roomNames[i],c);
    walls(x,-18.5,6,.16,c);
    panel(x,0,-14,6,9,floor).rotation.x=-Math.PI/2;
    for(const s of [-1,1])box(x+s*2.88,2.06,-14,.12,4.1,8.82,c,true);
    for(const z of [-11,-14,-17])box(x,4,z,5.84,.23,.18,dark);
    if(i!==3){
      panel(x,2.4,-18.32,3.57,2.65,city,0,false);
      for(const u of [-1.8,-.6,.6,1.8])box(x+u,2.4,-18.27,.065,2.75,.11,dark);
      for(const y of [1.08,2.89,3.74])box(x,y,-18.25,3.7,.1,.18,oak);
      plant(x+2,0,-17.65);
    }
    for(const z of [-7.75,-12,-16]){
      box(x,3.79,z,.04,.66,.04,dark);
      box(x,3.49,z,.64,.19,.59,green);
      box(x,3.37,z,.56,.07,.5,i===3&&z<-10?'#a28259':'#ffe6ad');
    }
  }
  shelf(-9,-17.76,2.44,3);label(-9,2.29,-17.85,1.71,'З А К А З Ы');
  box(-9,1.72,-17.55,.46,.61,.11,red);
  panel(-9,1.72,-17.49,.46,.61,cover,0,false);
  hit('book',-9,1.72,-17.49,.48,.64,.14);
  for(const x of [-11.4,-6.6])for(const z of [-11.6,-14.53,-16.84])shelf(x,z,2.12,6,x<-9?1:-1);
  table(-10,-14.69,1.86,1.04);chair(-10,-13.93,green);lamp(-10.65,-14.67);
  photograph('photo',-10.06,-14.89);doc('group',-9.48,-14.51);
  table(-7.89,-12.69,1.72,1);lamp(-7.26,-12.81);book('kettleBook',-7.9,-12.71,red);
  cabinet('index',-10.38,-11.45,.98,1.27,oak,true);
  hit('shelf',-11.05,1.52,-12,.14,.56,.62);
  if(typeof personSprite==='function'){
    personSprite(T,scene,1,2.04,-7.87,0,-13.48,-.4);
    obstacles.push(bounds(-7.87,1,-13.48,.67,2,.52))
  }else{
  box(-7.87,.77,-13.48,.53,1.53,.39,'#32445b',true);
  box(-7.87,1.73,-13.48,.42,.46,.4,'#e1a47d');
  box(-7.87,1.98,-13.48,.46,.15,.43,dark);
  for(const s of [-1,1]){
    box(-7.87+s*.098,1.76,-13.27,.048,.067,.03,dark);
    box(-7.87+s*.31,1.27,-13.48,.13,.45,.35,'#32445b');
  }
  box(-7.87,1.62,-13.27,.15,.034,.03,dark);
  }
  hit('reader',-7.87,1.58,-13.48,.8,1,.49);
  // Staff room
  cabinet('fridge',-4.79,-17.65,1.17,2.24,'#c7dac9');
  cabinet('locker',-1.1,-15.86,.99,2.05,'#315787');
  cabinet('cupboard',-4.97,-11.98,1.09,1.76,'#92613b');
  table(-3.06,-14.89,2.08,1.18);chair(-3.05,-14,red);
  cup(-3.72,-14.88,green);cup(-3.37,-14.65,cream);
  hit('cups',-3.54,1.05,-14.76,.67,.29,.51);
  doc('menu',-2.61,-14.87,2);
  box(-1.44,.37,-11.94,1.98,.74,.79,'#854248',true);
  box(-1.44,.91,-12.25,1.98,.61,.25,red);
  box(-1.1,.94,-11.82,.64,.42,.4,green);box(-1.1,1.16,-11.82,.22,.07,.09,oak);
  hit('bag',-1.1,.97,-11.82,.69,.51,.46);
  panel(-3.16,1.84,-18.16,.73,.91,sheets[1]);hit('calendar',-3.16,1.84,-18.16,.74,.94,.09);
  if(typeof personSprite==='function'){
    for(let y of [2.08,2.72]){
      box(-5.58,y,-14.73,.41,.068,2.62,oak);
      for(let j=0;j<7;j++){
        const z=-15.82+j*.354;
        box(-5.58,y+.2,z,.24,.31,.25,[green,red,cream,edge][j%4]);
        box(-5.58,y+.381,z,.258,.047,.269,dark);
        box(-5.45,y+.19,z,.015,.11,.14,cream)
      }
    }
    const clock=texture(96,96,(r,g)=>{
      r(0,0,96,96,dark);r(3,3,90,90,brass);r(5,5,86,86,cream);
      for(let a=0;a<12;a++)r(46+Math.sin(a*Math.PI/6)*36,46+Math.cos(a*Math.PI/6)*36,4,4,dark);
      for(let i=0;i<30;i++){r(47-i*.866,46+i*.5,3,3,red);if(i<22)r(47-i*.3,47+i,3,3,dark)}
    });
    panel(-.23,2.56,-13.63,1.03,1.03,clock,-Math.PI/2);
    for(let i=0;i<5;i++){
      box(5.76,2.37,-14.43+i*.71,.05,.93,.56,dark);
      panel(5.72,2.37,-14.43+i*.71,.49,.86,sheets[i%3],-Math.PI/2)
    }
  }
  // Office
  panel(3,.01,-14,2.49,6.48,rug).rotation.x=-Math.PI/2;
  shelf(.64,-13.3,2.6,6,1);shelf(5.36,-16.53,2.48,5,-1);
  table(2.94,-15.36,3.36,1.4);
  cabinet('drawer',2.01,-15.19,.86,.78,oak,true);cabinet('file',4,-15.19,.87,.78,oak,true);
  lamp(1.59,-15.54);
  box(2.44,1.14,-15.66,.15,.44,.16,dark);
  box(2.44,1.57,-15.66,1.14,.73,.14,'#201e29');
  const screen=texture(128,80,r=>{
    r(0,0,128,80,'#3b5f6d');r(12,9,104,63,cream);r(12,9,104,9,red);
    for(let i=0;i<6;i++)r(19,25+i*7,45+rand()*37,2,dark);
  });
  panel(2.44,1.57,-15.58,1.04,.635,screen,0,false);
  hit('pc',2.44,1.56,-15.64,1.15,.75,.19);
  box(2.43,.95,-14.99,.85,.063,.32,'#332e39');
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)box(2.08+i*.078,.99,-15.1+j*.071,.062,.02,.055,'#887568');
  doc('tickets',3.3,-14.99,2);book('journal',4,-15.01,green);
  photograph('portrait',3.64,-15.49);
  box(4.38,1.13,-15.75,.23,.42,.23,green);
  for(let i=0;i<11;i++)box(4.2+rand()*.36,1.38+rand()*.24,-15.9+rand()*.32,.14,.12,.14,i%2?red:"#d82941");
  hit('rose',4.38,1.28,-15.75,.47,.76,.53);
  chair(3,-16.45,green);plant(.99,0,-10.51);
  // Archive
  for(const z of [-11.66,-14.73,-17.03])shelf(11.35,z,2.14,8,-1);
  shelf(6.7,-16.54,2.73,7,1);
  for(let j=0;j<4;j++)for(let i=0;i<=j%3;i++){
    const x=6.86+j*.81,y=.31+i*.62;
    box(x,y,-17.93,.77,.6,.76,'#996b44',true);
    box(x,y+.26,-17.93,.8,.083,.79,edge);
    box(x,y,-17.54,.38,.15,.025,cream);
  }
  table(8.7,-15.25,2.57,1.14);lamp(7.84,-15.24);
  book('ledger',8.55,-15.2,'#633c38');doc('serial',9.36,-15.27,1);
  cabinet('chest',7.08,-12.83,1.15,1.54,'#475353',true);
  table(10.03,-11.79,1.58,1);book('atlas',10.4,-11.75,green);doc('contract',9.71,-11.68);
  hit('box',8.48,.89,-17.56,.75,.57,.13);
}
