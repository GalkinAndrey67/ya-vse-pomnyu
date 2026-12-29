'use strict';
function incoming(s,id,modal,button,done,saveNote){
 const cold=s.leraEnd===0||s.lera<35;
 let plans=promises.map((v,i)=>[v,i===s.promise?6:-9,i===s.promise?'Именно! Значит, я правильно записала.':'Ясно. У меня в календаре совсем другое.']);
 if(s.promise!=null)plans.push(['Честно сказать, что вылетело из головы.',-2,'Ладно. Договорились вот о чём — '+promises[s.promise].toLowerCase()+'.']);
 const spec={
 wife1:['Жена',calls[0].text,['Запомнил. К воскресенью.',1,'Тогда я сделаю соус.'],['Уже купил. Совершенно точно.',-3,'Зачем так рано? Пришли фото срока годности.'],['Давай позже.',-1,'Опять?']],
 wife2:['Жена','Ты помнишь, что я просила к ужину?',['Грибы',-1,'Нет, Дим.'],['Лосося',2,'Спасибо!'],['Пасту',-1,'С каких пор?']],
 milk:['Жена','Молоко купил?',s.milk==='regular'?['Да, взял три и два. Даже чек есть.',2,'Я в шоке. В хорошем смысле.']:s.milk==='oat'?['Да, овсяное.',-1,'Дим. Блины на нём будешь сам печь.']:['Ещё нет. Куплю по дороге.',1,'Только не овсяное.'],['Уже в холодильнике.',-3,'Я стою у холодильника. Продолжай.'],['А мы разве не бросили пить?',-1,'Ты, похоже, нет.']],
 plans:['Лера',s.promise==null?'Мы вообще увидимся на выходных?':cold?'Хочу вернуть тебе шарф. Куда ты меня тогда звал?':s.leraEnd===2?'Подбираю платье и вспоминаю наше такси. Куда идём на выходных?':'Я тут открыла календарь. Что мы решили на выходные?',
 ...(s.promise==null?promises.map((p,i)=>[p,1,'Тогда запишу.']):plans)],
 roses:['Лера',cold?'Забери свою вазу. Хотя бы помнишь, что в ней стояло?':'Увидела такие красивые пионы. Помнишь, какие цветы я люблю?',
 ['Пионы',-8,'Это кому-то другому.'],['Красные розы',5,'Даже цвет помнишь.'],['Белые астры',-5,'Красиво. Мимо.']],
 office:['Жена','Ты же сказал, что у тебя совещание. Почему я слышу фильм?',
 ['Я в кино. Объясню дома.',1,'Ладно. Жду.'],['Это презентация.',-2,'В титрах тоже ваш отдел?'],['Тебе показалось.',-3,'У меня отличный слух.']],
 ring:['Жена','Дим, ты сейчас можешь говорить?',['Я ужинаю. Перезвоню.',1,'Жду.'],['Сижу один в офисе.',-3,'И кто там спрашивает про десерт?'],['Сейчас неудобно.',-1,'Как обычно.']],
 screen:['Лера',cold?'Нашла твои ключи. Почему шепчешь? С кем ты?':'А что ты такой тихий? Ты сейчас с кем-то?',
 ['На показе с Никой. Позвоню после.',-2,'Хоть сказал прямо.'],['Один, дома.',-8,'А второй голос тоже твой?'],['Не могу говорить. Завтра наберу.',-3,'Тогда завтра сам звони.']]
 }[id];
 const [who,question,...answers]=spec, wife=who==='Жена',live=s.date;
 let ringing=true,finished=false;
 function stopRinging(){
  ringing=false;document.removeEventListener('visibilitychange',visibility)
 }
 function finish(label,delta,reply){
  if(finished)return;finished=true;stopRinging();
  if(id==='plans')s.planConflict=s.promise!=null&&promises.includes(label)&&promises[s.promise]!==label;
  if(id==='plans'&&s.promise==null&&promises.includes(label))s.promise=promises.indexOf(label);
  if(id==='plans')s.remembered=promises[s.promise]===label;
  if(id==='milk')s.milkLie=label===answers[1][0];
  if(id==='office')s.admitted=label===answers[0][0];
  if(wife)s.suspicion=Math.max(0,s.suspicion+(delta<0?-delta:-1));
  else s.lera=Math.max(0,Math.min(100,s.lera+delta));
  const ignored=label==='Игнорировать',cut=label==='Сбросить';
  if(live){
   s.onPhone=!ignored&&!cut&&label!==answers[0][0];
   let change=s.onPhone?-9:ignored?-4:cut?1:4;
   s.score=Math.max(0,Math.min(100,s.score+change));
   s.reaction=s.onPhone?(wife?'Мне тоже отойти, чтобы тебе было удобнее?':'Могу перемотать. Фильм, конечно.'):ignored?'Он так и будет вибрировать?':cut?'Надеюсь, ничего срочного.':'Спасибо, что так быстро.';
   s.emotion=change<0?'disappointment':'interest';s.lastAnswer=label;
   s.history.push(s.name+' · '+s.reaction);
  }
  if(id==='wife2'&&!ignored&&!cut)reply+=' '+calls[1].text;
  if(wife&&s.suspicion>=4)reply+=' И да, Дим. Я стала записывать, что ты говоришь.';
  s.log.push({id,who,question:ignored||cut?'':question,label,reply});persist(s);
  function show(){
   modal('ТЕЛЕФОН',who,reply,null);
   saveNote({id,title:who,text:ignored||cut?reply:question+' '+reply},show);
   button(ui('actions'),'Завершить разговор',done);
  }
  show()
 }
 modal('ВХОДЯЩИЙ ЗВОНОК',who,wife&&s.suspicion>2?'«Ответь. Сейчас».':'Телефон вибрирует…',null);
 tone('ping');
 button(ui('actions'),'Принять',()=>{
  if(!ringing)return;stopRinging();modal('НА ЛИНИИ',who,question,null);
  for(let a of answers)button(ui('actions'),a[0],()=>finish(...a));
  button(ui('actions'),'Завершить разговор',()=>finish('Прервать',-2,'Связь оборвалась. Приходит вопросительный знак.'))
 }).className='accept';
 button(ui('actions'),'Сбросить',()=>finish('Сбросить',wife?-2:-5,'«Я вижу, когда ты сбрасываешь».')).className='reject';
 const skip=()=>finish('Игнорировать',wife?-3:-8,'Пропущенный вызов. «Тогда поговорим лично».');
 button(ui('actions'),'Игнорировать',skip);
 const meter=document.createElement('progress');
 meter.max=meter.value=18;meter.setAttribute('aria-label','Секунд до пропущенного вызова');
 ui('actions').append(meter);
 let left=18000,last=performance.now(),seconds=18;
 function visibility(){last=performance.now()}
 function countdown(){
  if(!ringing)return;
  const now=performance.now();
  if(!document.hidden)left-=now-last;
  last=now;
  if(left<=0){skip();return}
  meter.value=left/1000;
  if(seconds!==Math.ceil(meter.value)){
   seconds=Math.ceil(meter.value);
   if(seconds===12||seconds===5)tone('ping');
  }
  requestAnimationFrame(countdown)
 }
 document.addEventListener('visibilitychange',visibility);
 requestAnimationFrame(countdown);
}
