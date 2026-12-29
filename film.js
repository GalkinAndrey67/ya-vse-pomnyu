'use strict';
const backdrops={};
for(const name of ['desk','living','hallway','couple','two-whistles']){
 const img=new Image();backdrops[name]=img;img.src=name+'.webp'
}
const intro=[
 [3,'',''],[4,'Лера','Обожаю красные розы. Ты ведь запомнил? ❤️','ping'],[2,'','','door'],
 [3,'Дима','С годовщиной, любимая!'],[2,'Жена','Розы?'],[2,'Дима','Твои любимые!'],[1.6,'',''],
 [3,'Жена','Дим, мы семь лет женаты.'],[2,'Дима','Ну да…'],[2.6,'Жена','Я НЕНАВИЖУ РОЗЫ!'],
 [2.8,'Жена','Я люблю пионы! ПИОНЫ!'],[4.4,'Жена','И кому ты вообще покупаешь эти розы уже третий год подряд?!'],
 [2.8,'Дима','Так… дай подумать…'],[2.6,'Жена','ВОТ ТЫ СЕЙЧАС СЕРЬЁЗНО?!'],[1.1,'','','slap'],[2.1,'',''],[1,'','','door'],
 [3.4,'Лера','Завтра в восемь. Ты же помнишь?','ping'],[3.6,'Ника','В пятницу показ. Только попробуй забыть.','ping'],[2.6,'Жена','И молоко купи.','ping'],
 [3.7,'Дима · про себя','В тот вечер я понял одну простую вещь.'],[1.1,'',''],[3,'Дима · про себя','У меня проблемы с памятью.'],[1,'',''],[3.6,'Дима · про себя','А исправлять их придётся очень быстро.'],[3.2,'','']
];
function pixelScene(g,t,index,p=0){
 const dark='#19152b',wood='#633444',gold='#fdad5f',yellow='#ffe699',skin='#ffb178',hair='#342038',red='#bc2440';
 let seed=1203;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 function oval(x,y,w,h,c){
  for(let i=-h;i<=h;i++){let d=Math.round(w*Math.sqrt(1-i*i/h/h));r(x-d,y+i,d*2+1,1,c)}
 }
 function glow(x,y,radius,c){
  let a=g.createRadialGradient(x,y,0,x,y,radius);a.addColorStop(0,c);a.addColorStop(1,'#ff912500');r(x-radius,y-radius,radius*2,radius*2,a)
 }
 function lettering(text,x,y,size,c){
  g.fillStyle=c;g.textAlign='center';g.font='bold '+size+'px monospace';g.fillText(text,x,y)
 }
 function skyline(x,y,w,h){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  for(let i=0;i<16;i++)r(x,y+i*h/16,w,h/16+1,'hsl('+(248+i*6)+',44%,'+(23+i*2)+'%)');
  oval(x+w*.7,y+h*.23,10,10,yellow);glow(x+w*.7,y+h*.23,29,'#fffaae4a');
  for(let i=0;i<120;i++)r(x+rand()*w,y+rand()*h*.56,1,1,'#ffebb0');
  for(let k=0;k<2;k++)for(let u=x;u<x+w;){
   let a=10+Math.floor(rand()*21),b=y+h*(.25+k*.25+rand()*.36);
   r(u,b,a,h,k?dark:'#493257');r(u+6,b-4,a*.4,5,k?dark:'#493257');
   r(u+8,b-8,1,9,dark);r(u+8,b-9,1,1,'#ff7754');
   for(let v=b+4;v<y+h;v+=5)for(let j=2;j<a-2;j+=5)if(rand()<.52)r(u+j,v,2,3,rand()>.42?'#ffc166':'#947da5');
   u+=a+1;
  }
  for(let j=0;j<90;j++)r(x+rand()*w,y+(t*45+rand()*h)%h,1,rand()*4,'#aec7ff49');
  for(let j=1;j<=2;j++)r(x+w*j/3,y,4,h,dark);
  r(x,y+h*.29,w,3,dark);g.restore();r(x-4,y+h,w+8,5,wood);r(x-4,y+h,w+8,1,gold)
 }
 function flowers(x,y){
  for(let j=0;j<17;j++)r(x-j*.4,y+j,2+j*.7,1,j<11?'#548452':'#d68457');
  for(let [a,b] of [[-7,1],[9,0],[1,-5],[1,4],[-5,-4],[6,-4]]){
   oval(x+a,y+b,4,4,'#891d43');oval(x+a,y+b-1,3,3,'#ea3546');r(x+a-2,y+b-3,3,2,'#ff9371');r(x+a,y+b,2,2,'#951438')
  }
 }
 function plant(x,y){
  r(x-8,y,16,15,'#af5244');r(x-10,y,20,4,gold);
  for(let j=-2;j<=2;j++){
   for(let i=1;i<20;i++)r(x+j*i*.36,y-i,2,1,'#326051');
   oval(x+j*7,y-20+Math.abs(j)*2,4,9,j%2?'#427e60':'#264f53');r(x+j*7,y-24,1,9,'#94ad62')
  }
 }
 function lamp(x,y){
  r(x-2,y,4,56,wood);r(x-12,y+54,24,3,dark);
  for(let j=0;j<24;j++)r(x-13-j*.35,y+j,26+j*.7,1,j<21?'#ea7648':yellow);
  glow(x,y+21,77,'#ffae43aa');glow(x,y+25,32,'#ffe89598')
 }
 function photo(x,y){
  r(x,y,34,32,dark);r(x+2,y+2,30,28,gold);r(x+4,y+4,26,24,'#996071');
  for(let j of [-1,1]){oval(x+17+j*5,y+14,5,6,j>0?wood:dark);oval(x+17+j*5,y+15,3,4,skin);r(x+10+j*6,y+20,13,8,j>0?'#fff5ce':dark)}
 }
 function phone(x,y,w,n){
  let h=w*1.6;r(x-2,y-2,w+4,h+4,dark);r(x,y,w,h,'#34325c');r(x+w*.32,y,w*.36,2,dark);
  if(w>24){
   lettering('21:07',x+w*.5,y+17,10,'#fff1c8');
   for(let j=0;j<n;j++){r(x+3,y+22+j*14,w-6,12,'#e1dded');r(x+5,y+25+j*14,6,6,[red,'#387361',wood][j]);lettering(['Лера','Ника','Жена'][j],x+w*.57,y+30+j*14,7,dark)}
  }else r(x+1,y+2,w-2,5,'#c2edf9');
  glow(x+w/2,y+h/2,w,'#91ccff44')
 }
 function actor(x,y,wife,walk,sit,arm){
  const sheet=backdrops.couple;
  if(sheet.naturalWidth){
   const cell=sit?5:wife?(index<9?3:4):index<3?0:index===3?1:2;
   let sw=sheet.width/3,sh=sheet.height/2;
   const h=sit?92:104,w=sw/sh*h;
   let dy=walk?Math.abs(Math.sin(t*9))*3:Math.sin(t*2)*.7;
   if(wife&&index>=9&&index<=14)dy+=Math.sin(t*9)*1.3;
   g.save();
   if(wife&&index===15){g.translate(2*x,0);g.scale(-1,1)}
   g.imageSmoothingEnabled=true;
   g.drawImage(sheet,cell%3*sw,Math.floor(cell/3)*sh,sw,sh,
    Math.round(x-w/2+[0,5,8,2,7,0][cell]),Math.round(y-h-dy+(cell<3?6:3)),Math.round(w),h);
   g.restore();return
  }
  x=Math.round(x);y=Math.round(y+(walk?2*Math.sin(t*12):Math.sin(t*3)));
  g.save();g.translate(x,y);if(wife)g.scale(-1,1);
  let blouse=wife?'#d85c46':'#344762',shade=wife?'#94364a':'#242640',bob=wife?'#732e3d':hair;
  for(let k of [-1,1]){
   let a=walk?Math.floor(Math.sin(t*10)*6)*k:0;
   r(k*6-5,-26,10,17,dark);r(k*6-5+a,-15,10,14,shade);r(k*6-5+a,-3,14,4,dark)
  }
  r(-12,-54,23,34,shade);r(-9,-54,20,30,blouse);r(-5,-56,12,5,skin);
  if(!wife){r(0,-51,7,23,'#f3c798');r(2,-48,3,18,red);r(-9,-52,5,19,'#516385')}
  else {r(-14,-29,28,12,'#8e3452');r(-10,-49,3,18,'#f48653')}
  oval(-1,-66,14,15,dark);oval(-1,-67,13,14,bob);
  if(wife){oval(-12,-63,8,14,bob);oval(-13,-78,9,8,bob);r(-17,-83,9,2,'#bb5a46')}
  r(-7,-72,20,17,skin);r(-4,-56,15,4,skin);r(12,-64,4,4,skin);r(-10,-65,5,6,'#dd7659');
  r(-8,-74,15,4,bob);r(-8,-71,5,5,bob);r(-4,-79,12,2,wife?'#d5654a':'#633244');
  if(!wife)r(3,-76,12,4,hair);
  const front=sit&&index>=20;
  for(let a of front?[-3,8]:[4,11]){
   r(a-1,-65,4,3,'#fff7dd');r(a+(front?0:1),-65,2,3,dark);
   r(a-2,-69,5,2,bob);if(wife&&index>=9)r(a+2,-68,2,2,bob)
  }
  r(front?0:6,-58,6,wife&&index>8?4:2,wood);
  if(index>=14&&!wife)r(-5,-61,7,3,'#e45a43');
  r(-13,-49,7,22,blouse);r(-12,-28,6,6,skin);
  if(arm){
   let dy=wife&&index===14?-17:wife&&index>8?Math.floor(6*Math.sin(t*12)):0;
   r(9,-46+dy,17,7,blouse);r(24,-46+dy,8,6,skin);
   if(wife&&index===14)r(22,-63,21,6,skin)
  }else r(8,-48,6,23,shade);
  if(sit){r(-10,-23,30,9,shade);r(16,-23,8,20,dark);phone(19,-55,10,1)}
  g.restore()
 }
 r(0,0,384,216,'#643448');
 for(let i=0;i<384;i+=8)r(i,0,1,216,'#9b4e5244');
 r(0,122,384,76,wood);r(0,124,384,3,'#be6746');
 for(let i=155;i<216;i+=6)r(0,i,384,5,'#452435');
 function backdrop(name){
  const img=backdrops[name];
  if(!img.naturalWidth)return false;
  g.imageSmoothingEnabled=true;g.drawImage(img,0,0,384,216);
  g.imageSmoothingEnabled=false;return true
 }
 if(index===-1){
  if(backdrop('desk')){
   for(let j=0;j<90;j++)r(159+j*31%151, (t*(17+j%25)+j*57)%87,1,2,'#a8bfff45');
   glow(335,164,26+7*Math.cos(t*3),'#66cdfc4a');
   glow(325,72,48+2*Math.cos(t*5),'#ffbc522a');
   return
  }
  skyline(120,-5,255,140);plant(345,124);photo(122,99);
  r(0,141,384,75,'#773d3c');
  for(let i=0;i<200;i++)r(rand()*384,142+rand()*75,rand()*46,1,'#47243466');
  lamp(164,96);photo(187,116);
  for(let j=0;j<2;j++){let x=179+j*54;r(x,157,53,43,dark);r(x,154,53,43,'#ffc98d');for(let i=0;i<7;i++)r(x+6,161+i*4,32+rand()*12,1,'#b07559')}
  r(227,154,3,48,red);phone(297,146+Math.sin(t*4),34,2);flowers(351,151);r(343,166,19,25,'#265066');r(345,167,3,21,'#89baa4');
  glow(307,153,39,'#9dccff44');return
 }
 const shake=index===14?Math.sin(t*95)*5*(1-p):0;
 g.save();
 // A single bouquet changes hands across the cut from Dima to his wife.
 if(index===3||index===4||index===13||index===14||index===22||index===24){
  const focus=index===3?164:index===4?218:index>=22?135:190;
  const zoom=index===14?1.6:index===13?1.42+.18*p:1.75+.07*p;
  g.translate(192,97);g.scale(zoom,zoom);g.translate(-focus,-86);
 }
 g.translate(Math.round(shake),0);
 if(index<3){
  for(let x of [23,235]){
   r(x,16,84,143,dark);r(x+6,22,72,136,'#a5563e');
   for(let y of [29,90]){r(x+12,y,60,55,wood);r(x+16,y+3,52,48,'#8a4233')}
   lettering(x===23?'41':'42',x+42,52,11,yellow);r(x+64,85,6,4,gold);
   if(index===2&&x===235)r(x+78-p*70,22,p*70,135,'#ffae57')
  }
  lamp(186,41);plant(352,143);
  if(backdrop('hallway')){
   glow(310,26,38,'#ffb03d44');
   if(index===2){
    let opening=Math.min(1,p*1.6);
    r(265,45,54*opening,115,'#ffc177');glow(271,105,66*opening+.01,'#ffb75477')
   }
  }
  let x=index===0?90+p*152:242;
  oval(x,157,24,4,'#27142788');
  actor(x,162,false,index===0,false,true);if(!backdrops.couple.naturalWidth)flowers(x+25,100);
  if(index===1)phone(298,39+Math.max(0,1-p*6)*77,53,1)
 }else{
  skyline(34,12,111,85);photo(166,28);photo(208,22);plant(49,134);
  r(298,12,70,146,dark);r(302,17,61,140,'#93463c');r(308,25,48,118,wood);r(311,85,6,4,gold);
  if(index===15)r(302,17,58,140,dark);
  r(4,117,43,31,dark);r(9,120,33,24,'#3f4162');r(12,122,27,19,'#9f88a0');
  r(72,90,137,61,dark);r(75,92,131,50,'#23505c');
  for(let i=0;i<3;i++){r(78+i*43,95,40,30,'#427077');r(78+i*43,127,40,13,'#5d8880')}
  for(let x of [65,199])r(x,115,16,37,'#31616a');
  lamp(268,71);
  if(backdrop('living')){
   glow(267,83,42+Math.sin(t*5),'#ffad3928');
   if(index===15)r(333,32,38,114,dark);
   if(index===16)glow(351,74,40,'#ffbd4f22');
   if(index<=16){
    oval(165,158,24,4,'#27142788');
    if(index===3)oval(201,158,24,4,'#27142788');
    if(index>3&&index<16)oval(218+(index===15?p*115:0),158,24,4,'#27142788')
   }
  }
  if(index<17){
   if(index===3)actor(201,157,true,false,false,true);
   actor(index===3?158+6*p:165,157,false,false,false,index<6);
   if(index>3&&index<16)actor(218+(index===15?p*121:index===14?-22*Math.sin(p*3.14):0),157,true,index===15,false,index>=4);
   if(!backdrops.couple.naturalWidth&&index<14)flowers(index===3?186+p*12:198,102);
   if(index>=9)flowers(212,index===9?Math.min(144,102+p*180):144);
   if(index===14)for(let i=0;i<9;i++){
    let a=i*.698+t*4,x=165+Math.sin(a)*(20+p*13),y=82+Math.cos(a)*15;
    r(x-3,y,7,1,yellow);r(x,y-3,1,7,yellow)
   }
  }else{
   actor(135,153,false,false,true,true);
   if(index<20)phone(227,44+Math.max(0,1-p*6)*36,55,index-16)
  }
 }
 g.restore()
 if(index===25){
  r(0,0,384,216,'#141025e8');lettering('Я ВСЁ ПОМНЮ',192,115,39,yellow)
 }
}

function menuArt(){
 const g=ui('night').getContext('2d');let last=-100;
 function paint(t){
  if(world)return;
  if(!ui('home').hidden&&!document.hidden&&t-last>66){pixelScene(g,t/1000,-1);last=t}
  requestAnimationFrame(paint)
 }
 paint(0)
}
function playFilm(ch,done,part=0){
 const el=ui('film'),frame=ui('frame'),g=frame.getContext('2d');
 const art=['','finale-lera','finale-nika','two-whistles'][ch];
 if(ch&&!backdrops[art]){
  const img=new Image();img.src=art+'.webp';backdrops[art]=img
 }
 const sheet=backdrops[art];
 const shots=ch===3?[[3.2,'','','whistle'],[2.65,'',''],[2.1,'','','whistle'],[3.5,'','']]:ch?[
  [4.6,ch===1?'Лера':'Ника',ch===1?'Кажется, я пока не хочу домой. По крайней мере, одна.':'Вообще-то у меня дома есть ещё один фильм. Хочешь посмотреть?',ch===2?'click':null],
  [4,'',''],[4,'',''],[3.5,'',''],[4.4,'','','ping']
 ]:intro;
 let i=part===2?2:0,now=0,last=performance.now(),id,printing=false,ended=false;
 ui('home').hidden=true;el.hidden=false;document.body.classList.add('watching');
 g.imageSmoothingEnabled=false;
 function end(){
  if(ended)return;
  ended=true;cancelAnimationFrame(id);document.removeEventListener('keydown',key);el.hidden=true;document.body.classList.remove('watching');done()
 }
 function advance(){
  if(printing){now=shots[i][2].length*.028;printing=false;return}
  if(++i===(part===1?2:shots.length)){end();return}
  now=0;if(shots[i][3])tone(shots[i][3])
 }
 function key(e){
  if(e.repeat)return;
  if(e.code==='Escape')end();
  if(['Space','Enter','ArrowRight'].includes(e.code)){e.preventDefault();advance()}
 }
 function render(t){
  if(ended)return;
  if(!document.hidden)now+=Math.min(.1,(t-last)/1000);
  last=t;
  const [length,name,line]=shots[i],p=Math.min(1,now/length);
  ui('caption').hidden=!line;ui('voice').textContent=name;ui('words').textContent=line.slice(0,Math.floor(now/.028));
  printing=now<line.length*.028;
  if(!ch)pixelScene(g,t/1000,i,p);
  else{
   g.fillStyle='#0c0914';g.fillRect(0,0,384,216);
   if(i===4){
    g.fillStyle='#342846';g.fillRect(70,24,244,188);g.fillStyle='#171329';g.fillRect(73,27,238,186);
    g.textAlign='center';g.fillStyle='#ffe1a0';g.font='bold 17px monospace';g.fillText('02:47',192,60);
    g.fillStyle='#f9ebce';g.font='12px monospace';
    if(ch===1)g.fillText('Жена — 7 пропущенных вызовов',192,113);
    else{g.fillText('Лера   ·   Ты спишь?',192,99);g.fillText('Жена   ·   Я знаю, что ты не на работе.',192,133,224)}
   }else if(sheet.naturalWidth){
    let w=sheet.naturalWidth/2,h=sheet.naturalHeight/2;
    g.drawImage(sheet,i%2*w+2,(i>>1)*h+2,w-4,h-4,0,0,384,216);
    if(ch===2&&i===1){
     g.fillStyle='#c2d8ff75';for(let j=0;j<125;j++)g.fillRect((j*91+now*34)%384|0,(j*51+now*187)%216|0,1,4)
    }
    if(ch===3){
     g.fillStyle='#efeae112';
     for(let j=0;j<90;j++)g.fillRect((j*91+now*34)%384|0,(j*51+now*150)%216|0,1,6);
     if((now*14|0)%3===0)g.fillRect(312,0,1,216);
     if(i===2){g.fillStyle='#dfedff25';for(let j=0;j<5;j++)g.fillRect((j*97+now*540)%485-80|0,65,56,62)}
    }
    if(i===2&&ch!==3){g.fillStyle=ch===1?'#ff8b38':'#91b6ff';g.globalAlpha=.05+.03*Math.sin(now*12);g.fillRect(0,0,384,216);g.globalAlpha=1}
   }
  }
  let alpha=ch?Math.max(0,1-now*4,1-(length-now)*(i===3?.6:3)):Math.max(0,[0,3,17,25].includes(i)?1-now*3:0,[2,16,24,25].includes(i)?1-(length-now)*3:0);
  if(alpha){g.fillStyle='rgba(8,6,16,'+alpha+')';g.fillRect(0,0,384,216)}
  if(now>=length)advance();
  if(!ended)id=requestAnimationFrame(render)
 }
 document.addEventListener('keydown',key);frame.onclick=advance;ui('skip').onclick=end;
 if(shots[i][3])tone(shots[i][3]);render(last)
}
