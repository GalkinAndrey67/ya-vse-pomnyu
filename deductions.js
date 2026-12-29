'use strict';
// Players can inspect the evidence again. Only the two chosen notes travel with them.
function deductions(s,id,count,modal,button,noteButton,back){
 const actions=ui('actions'),read=k=>s.reads.has(k);
 const compare=(title,prompt,answers,correct,flag,insight)=>{
  const note={id:flag,title,text:insight};
  function result(){
   modal('СОПОСТАВЛЕНИЕ',title,insight,back);
   noteButton(note,result);button(actions,'Назад к предмету',back)
  }
  function ask(){
   if(s[flag]){result();return}
   modal('СОПОСТАВЛЕНИЕ',title,prompt,back);
   for(let [i,label] of answers.entries())button(actions,label,()=>{
    if(i===correct){s[flag]=true;persist(s);tone('page');result()}
    else{
     modal('СОПОСТАВЛЕНИЕ',title,'Что-то не сходится. Придётся ещё раз сверить детали.',back);
     button(actions,'Попробовать иначе',ask);button(actions,'Назад к предмету',back)
    }
   });
   button(actions,'Назад к предмету',back)
  }
  button(actions,s[flag]?'Перечитать вывод':'Сопоставить детали',ask)
 };
 if(['receipt','latte','order','black'].includes(id)&&read('order')&&read('latte')&&s.reads.get('receipt')>=2){
  compare('Пятно на чеке','Если сопоставить крышки и подписи, что заказала Ника?',
  ['№ 31 · латте','№ 32 · американо','№ 31 · американо'],1,'coffee','Ника забрала два заказа, а себе оставила № 32. Карамельный латте принадлежит Оле.')
 }
 if(['till','index','menu','locker'].includes(id)&&read('index')&&read('menu')&&(read('till')||read('locker'))){
  compare('Библиотечная арифметика','Какой обед надо положить в контейнер Леры?',
   ['№ 12 · паста','№ 17 · лосось','№ 17 · ризотто'],2,'lunch','Билет 17 принадлежит Лере. Её обычный обед № 3 — ризотто с лесными грибами.')
 }
 if(['stripA','stripB','stripC','fest'].includes(id)&&s.script){
  const frames=['Поезд перекрывает обзор','Билет в руке','Пустая скамья'];
  function splice(order=[]){
   if(s.assembled){
    let note={id:'cut',title:'Монтажный лист',text:'От билета в руке до билета на скамье. Мы видим поезд, но не решение героини.'};
    modal('МОНТАЖ','Склейка готова',note.text,back);noteButton(note,()=>splice());button(actions,'Назад к предмету',back);return
   }
   if(order.length===3&&order.join()==='1,0,2'){s.assembled=true;persist(s);tone('click');splice();return}
   modal('МОНТАЖ','Три плана',order.length===3?'Склейка не совпадает с пометками на полях.':order.length?order.map(i=>frames[i]).join(' → '):'Собери эпизод по пометкам режиссёра. Какой план идёт первым?',back);
   frames.forEach((v,i)=>{if(!order.includes(i))button(actions,v,()=>splice([...order,i]))});
   if(order.length)button(actions,'Снять плёнку',()=>splice());
   button(actions,'Назад к предмету',back)
  }
  button(actions,s.assembled?'Перечитать монтажный лист':'Собрать три плана',()=>splice())
 }
}
