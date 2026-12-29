'use strict';
// Fold-out floor plan. No object positions or puzzle states are drawn.
function showPlan(){
 if(!world||card.open||active.date||active.phase!=='explore')return;
 const {camera}=world,{x,z}=camera.position;
 const ch=active.ch,here=(ch===1?locationName:cinemaRoom)(x,z);
 const rooms=ch===1?[
  [-5,-6,10,12,'Главный зал'],
  [-12,-9.5,24,3.5,'Коридор'],
  ...roomNames.map((name,i)=>[-12+i*6,-18.5,6,9,name])
 ]:[
  [-12,-2,7,8,'Билетная касса'],[-5,-2,10,8,'Фойе'],[5,-2,7,8,'Кинобар'],
  [-12,-5,24,3,'Служебный коридор'],[2,-18,3,13,''],
  [-12,-18,14,13,'Большой кинозал'],[5,-9.5,7,4.5,'Проекторная'],[5,-14,7,4.5,'Гримёрная'],[5,-18,7,4,'Кабинет Ники']
 ];
 const doors=ch===1?[[0,-6],...[-9,-3,3,9].map(v=>[v,-9.5])]:
  [[0,-2],[-5,2,1],[5,2,1],[-5,-5],[3.5,-5],[5,-7.25,1],[5,-11.75,1],[5,-16,1]];
 panelMenu('СХЕМА   /   0'+ch,here,'',[['Свернуть план',()=>{}]],null);
 card.classList.add('plan');card.oncancel=e=>{e.preventDefault();card.close()};
 const paper=ui('photo');paper.width=720;paper.height=726;paper.hidden=false;
 const g=paper.getContext('2d');g.translate(360,537);
 const unit=27,border='#593b3b';
 g.lineWidth=4;g.textAlign='center';g.textBaseline='middle';
 for(let [u,v,w,h,name] of rooms){
  g.fillStyle=(name||'Служебный коридор')===here?'#c2d6c3':'#efd9ae';
  g.fillRect(u*unit,v*unit,w*unit,h*unit);
  g.strokeStyle=border;g.strokeRect(u*unit,v*unit,w*unit,h*unit);
  g.fillStyle='#563336';g.font='bold 20px Georgia';
  const lines=name.length>12&&w<9?name.split(' '):[name];
  lines.forEach((s,j)=>g.fillText(s,(u+w/2)*unit,(v+h/2)*unit+22*(j-(lines.length-1)/2),w*unit-10))
 }
 for(let [u,v,side] of doors){
  g.fillStyle='#fffae5';g.fillRect(u*unit-(side?5:26),v*unit-(side?26:5),side?10:52,side?52:10)
 }
 const crucial=ch===1?[0,5.65]:[-1.5,-6.14];
 g.font='bold 16px monospace';g.fillStyle='#773c2d';
 g.fillText(ch===1?'ВЫХОД':'ПУЛЬТ',crucial[0]*unit,crucial[1]*unit-6);
 g.translate(x*unit,z*unit);g.rotate(-camera.rotation.y);
 g.beginPath();g.moveTo(0,-21);g.lineTo(13,13);g.lineTo(0,7);g.lineTo(-13,13);g.closePath();
 g.strokeStyle='#fff9de';g.stroke();g.fillStyle='#a92a35';g.fill()
}
