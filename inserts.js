'use strict';
// Close-ups only appear after an inspection. The same paper can have two sides.
const inserts={
 index:['АБОНЕМЕНТ   /   КАРТОТЕКА','12   Вика Соколова','17   Лера Белова','21   Анна Миронова'],
 till:['КАФЕ   /   СТОЛ 04','Аня         паста','Билет 17    обед № 3','            + пармезан'],
 menu:['ОБЕДЫ   /   ДЕКАБРЬ','01    Паста','02    Лосось на гриле','03    Грибное ризотто'],
 locker:['АБОНЕМЕНТ   /   Л. БЕЛОВА','Неделя 01     Обед № 3','Неделя 02     Обед № 3','Неделя 03     Обед № 3'],
 schedule:['АФИША   /   ЗАЛ 01','12.02    Шум','17.04    Петля','09.11    Два гудка'],
 receipt:['БАР   /   СМЕНА 02','31    Латте + сироп ×2','32    Чёрный кофе','      2 позиции'],
 order:['КОПИЯ   /   БАР','32    Американо','      без сахара','Нике в проекторную'],
 fest:['СЕВЕРНЫЙ СВЕТ   /   01','Фильм   Два гудка','Заявка  Черновик','Слово режиссёра  ___'],
 seat:['ДВА ГУДКА','ЗАЛ   01','РЯД   08'],
 tickets:['НОЧЬ ЭЛЕКТРОГИТАР','ТАНЦПОЛ','У СЦЕНЫ'],
 pass:['РЕТРОСПЕКТИВА','1930-е','Ч/Б   14 из 14'],
 photo2:[],stripA:[],stripB:[],stripC:[]
};
const reverseSide={
 schedule:['09 ноября','Первый показ!','Мама и ещё один.','Ника'],
 receipt:['Ника, спасибо!','Карамельный мне.','Оля','помощник режиссёра']
};
function closeUp(id,back){
 if(!Object.hasOwn(inserts,id))return;
 const c=document.createElement('canvas');c.width=640;c.height=224;
 const g=c.getContext('2d');g.scale(2,2);
 const ink='#272039',cream='#ffedbe',wine='#9e3346',teal='#1c555b';
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const label=(text,x,y,size,color=ink,style='bold',max=216)=>{
  g.fillStyle=color;g.font=style+' '+size+'px monospace';g.fillText(text,x,y,max)
 };
 const line=(x,y,w,color)=>{for(let a=x;a<x+w;a+=5)rect(a,y,3,1,color)};
 rect(0,0,320,112,'#41233a');
 for(let i=0;i<150;i++)rect(i*71%320,i*37%112,8+i%38,1,i%3?'#71344066':'#26183155');
 for(let i=0;i<3;i++){rect(0,i*38,320,1,'#23152c');rect(0,i*38+1,320,1,'#9b565055')}
 const text=inserts[id];
 if(id==='photo2'||id.startsWith('strip')){
  const sheet=backdrops['two-whistles'];
  const contact=id==='photo2',n=contact?8:1;
  rect(0,0,320,112,'#13111c');
  for(let k=0;k<32;k++)for(let y of [2,106])rect(2+k*10,y,6,4,cream);
  for(let j=0;j<n;j++){
   const x=contact?10+j%4*76:8,y=contact?8+(j>>2)*49:10;
   const w=contact?72:164,h=contact?35:92,i=contact?j%4:{stripA:0,stripB:2,stripC:3}[id];
   rect(x,y,w,h,'#4e4954');
   if(sheet.naturalWidth){
    const sw=sheet.naturalWidth/2,sh=sheet.naturalHeight/2,crop=j>=4?40:4;
    g.drawImage(sheet,i%2*sw+crop,(i>>1)*sh+crop,sw-2*crop,sh-2*crop,x,y,w,h)
   }
   if(contact){
    label(218+j,x+1,y+45,10,cream);
    if(j===5){
     g.strokeStyle='#ffae73';g.beginPath();g.ellipse(x+34,y+41,9,4,0,0,Math.PI*2);g.stroke();rect(x+32,y+39,4,4,'#ffae73')
    }
   }else{
    label('ДВА ГУДКА',185,32,14,cream);
    label(records[id][0].split(' • ')[1],185,58,13,'#edac83','bold',125);
    line(185,69,115,cream);label('35 mm   /   Н.',185,89,10,cream)
   }
  }
 }else if(text.length===3){
  if(id==='tickets'){g.translate(160,56);g.rotate(-.05);rect(-126,-43,255,90,'#cd995d');g.rotate(.05);g.translate(-160,-56)}
  rect(34,17,260,89,'#170f2377');rect(30,11,260,89,cream);rect(34,15,186,81,id==='seat'?teal:wine);
  for(let i=0;i<9;i++)rect(225,11+i*11,2,4,ink);
  for(let x=237;x<282;x+=4)rect(x,26,1+x%3,48,ink);
  label(text[0],43,39,16,cream,'bold',168);line(44,49,163,cream);
  label(text[1],44,76,15,cream);label(text[2],126,76,14,cream,'bold',84);
  label('БИЛЕТ',237,89,12)
 }else{
  const side=back&&reverseSide[id],list=side||text;
  rect(42,11,245,99,'#160d2477');rect(37,6,245,99,cream);
  for(let x=37;x<282;x+=6)rect(x,102,3,3,'#593349');
  if(!side)rect(37,6,245,24,['index','locker','order','fest'].includes(id)?teal:wine);
  list.forEach((v,i)=>{
   if(i)line(49,31+i*18,219,'#bf986b80');
   label(v,51,24+i*19,14,side?'#334581':i?ink:cream,side?'italic':'bold')
  });
  if(reverseSide[id]){rect(266,90,16,15,'#cb915f');rect(266,90,10,8,'#e5bf83')}
 }
 return c
}
