'use strict';
function newEpisode(){
  return {notes:[],reads:new Map(),key:false,calls:0,answers:[],score:50,branch:null,club:false,reaction:'',date:false};
}
function createEpisode({T,renderer,canvas,keys,roomAt=locationName}){
  const modern=typeof active!=="undefined",s=modern?active:newEpisode(),actions=ui('actions'),photo=ui('photo'),choices=ui('choices');
  let cancel=null,events=0,due=2+Math.floor(Math.random()*4);
  function button(parent,label,fn){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b;
  }
  function modal(status,title,text,back,picture){
    keys.clear();start.hidden=true;cancel=back;card.oncancel=cancelModal;card.scrollTop=0;
    card.classList.remove('plan');
    card.classList.toggle('phone',['ВХОДЯЩИЙ ЗВОНОК','НА ЛИНИИ','ТЕЛЕФОН'].includes(status));
    card.classList.toggle('ringing',status==='ВХОДЯЩИЙ ЗВОНОК');
    if(document.pointerLockElement)document.exitPointerLock();
    ui('status').textContent=status;ui('title').textContent=title;
    ui('quote').textContent=text;ui('quote').hidden=!text;
    photo.hidden=!picture;
    if(picture){
      photo.width=picture.width;photo.height=picture.height;
      photo.getContext('2d').drawImage(picture,0,0);
    }
    actions.replaceChildren();
    if(!card.open)card.showModal();
  }
  function close(){
    if(modern)persist(s);cancel=null;card.close();start.hidden=s.date;
    start.textContent='Нажмите, чтобы продолжить';
  }
  function cancelModal(e){e.preventDefault();if(cancel)cancel()}
  function save(note,back){
    const old=s.notes.findIndex(n=>n.id===note.id);
    if(old!==-1)s.notes[old]=note;
    else if(s.notes.length<2)s.notes.push(note);
    else{
      modal('БЛОКНОТ','Что заменить?',note.text,back);
      s.notes.forEach((v,i)=>button(actions,v.title+' · '+v.text.slice(0,55),()=>{s.notes[i]=note;if(modern)persist(s);back()}));
      button(actions,'Отмена',back);return;
    }
    if(modern)persist(s);back();
  }
  function noteButton(note,back,parent=actions){
    const saved=s.notes.some(n=>n.id===note.id&&n.text===note.text);
    button(parent,saved?'Записано':'В заметки',()=>save(note,back)).disabled=saved;
  }
  function edit(note){
    modal('БЛОКНОТ','Мой вывод','',notes);
    const input=document.createElement('textarea');input.maxLength=280;input.placeholder='Что я хочу запомнить?';
    input.value=note?.text||'';actions.append(input);input.focus();
    button(actions,'Сохранить',()=>{
      if(input.value.trim())save({id:note?.id||'note'+Date.now(),title:'Мой вывод',text:input.value.trim(),custom:true},notes);
    });
    button(actions,'Отмена',notes);
  }
  function notes(){
    if(s.date){close();s.refreshNotes();return}
    modal('БЛОКНОТ','Мои заметки',s.notes.length?'':'Две страницы для цитат и собственных выводов.',close);
    if(s.coin||s.milk||s.key){
      const bag=document.createElement('small');
      bag.textContent='С СОБОЙ   •   '+(s.key?'КЛЮЧ':s.coin?'10 ₽':s.milk==='oat'?'ОВСЯНОЕ МОЛОКО':'МОЛОКО 3,2%');actions.append(bag)
    }
    for(const n of s.notes){
      const p=document.createElement('p');p.textContent=n.title+' — '+n.text;actions.append(p);
      if(n.custom)button(actions,'Изменить',()=>edit(n));
    }
    button(actions,'Записать свой вывод',()=>edit());
    button(actions,'Закрыть',close);
  }
  function ring(id,after=()=>{}){
    incoming(s,id,modal,button,()=>{close();after()},noteButton);
  }
  function checkPhone(){
    if(s.date||card.open)return;
    const n=s.reads.size;
    const triggers=s.ch===1?[['wife1',n>=2],['wife2',n>=6]]:
      [['milk',n>=2],['plans',s.rooms.length>=3],['roses',s.elapsed>=65],['office',s.rooms.includes('Большой кинозал')||n>=12]];
    let next=triggers.find(([id,ready])=>ready&&!s.log.some(v=>v.id===id));
    if(next)ring(next[0]);
  }
  let timer=0;
  if(modern)s.tick=dt=>{
    s.elapsed+=dt;timer+=dt;
    if(timer>2){timer=0;persist(s);checkPhone()}
  };
  function call(){
    const n=calls[s.calls++];
    const show=()=>{
      modal('ВХОДЯЩИЙ ЗВОНОК',n.title,n.text,null);
      noteButton(n,show);button(actions,'Завершить разговор',close);
    };
    if(s.calls===2&&Math.random()<.66){
      modal('ВХОДЯЩИЙ ЗВОНОК','Жена','«Ты помнишь, что я просила купить к ужину в воскресенье?»',null);
      for(const v of ['Грибы','Лосося','Пасту'])button(actions,v,()=>{
        modal('ТЕЛЕФОН','Жена',v==='Лосося'?'«Ты запомнил! Спасибо».':'«Я же просила лосося…»',null);
        button(actions,'Слушать дальше',show);
      });
    }else show();
  }
  function event(){
    if(modern){close();checkPhone();return}
    if(!s.date&&s.calls<2&&++events>=due){
      events=0;due=3+Math.floor(Math.random()*5);call();
    }else if(card.open)close();
  }
  function inspect(item,pos){
    const id=item.id;
    if(item.door){
      if(!item.toggle(pos)){
        modal('ДВЕРЬ','Проход занят','Нужно отойти на шаг.',close);
        button(actions,'Закрыть',close);
      }else if(modern){tone('door');persist(s)}
      return;
    }
    const [title,text,again]=records[id];
    if(id==='exit'||id==='show'){
      modal(id==='show'?'ЗАЛ 01':'БИБЛИОТЕКА',title,text,close);
      button(actions,id==='show'?'Начать показ':'На свидание',beginDate);button(actions,'Остаться',close);return;
    }
    if(id==='locker'&&!s.key){
      modal('КОМНАТА ОТДЫХА',title,'Заперто. На замке маленькая синяя метка.',close);
      button(actions,'Закрыть',close);return;
    }
    if(item.container){
      if(modern)tone("door");item.toggle();
      if(!item.open)return;
    }
    if(modern)rustle("page");
    let count=s.reads.get(id)||0;
    const note={id,title,text:count&&again?again:text};
    s.reads.set(id,count+1);
    if(modern){
      if(id==='fest')s.festival=true;
      s.script=['stripA','stripB','stripC'].every(k=>s.reads.has(k));
      persist(s);
    }
    function show(){
      const lock=id==='diary'?['0911','unlocked','«Боюсь, что меня хвалят из вежливости. Хочу хотя бы одного человека, который скажет, где ему стало скучно. Тогда и подам заявку на Северный свет».']:id==='projector'?['223','frame','В окне поезда отражается Ника с камерой. На склейке подпись «Автопортрет. Оставить за кадром?»']:null;
      if(lock&&s[lock[1]])note.text=lock[2];
      modal(roomAt(item.x,item.z).toUpperCase(),title,note.text,event,item.picture||(modern&&closeUp(id,count)));
      if(lock&&!s[lock[1]]){
        let input=document.createElement('input');input.placeholder='Введите цифры';input.maxLength=lock[0].length;input.inputMode='numeric';actions.append(input);
        const unlock=button(actions,'Проверить',()=>{
          if(input.value.trim()===lock[0]){s[lock[1]]=true;tone('door');persist(s);show()}
          else{input.value='';input.placeholder='Не подходит. Ещё раз?'}
        });
        input.onkeydown=e=>{if(e.code==='Enter'){e.preventDefault();unlock.click()}};input.focus();
      }
      if(again&&!count)button(actions,'Рассмотреть внимательнее',()=>{note.text=again;s.reads.set(id,2);if(modern)persist(s);showAgain()});
      function showAgain(){count=2;show()}
      if(id==='bell'){
        if(!s.coin&&!s.milk)button(actions,'Забрать десятку',()=>{
          s.coin=true;tone('ping');persist(s);show()
        });
        else ui('quote').textContent='Теперь звонок немного качается. Зато молчит совершенно профессионально.'
      }
      if(id==='soda'){
        if(s.milk)ui('quote').textContent='В сумке уже есть молоко. '+(s.milk==='oat'?'Овсяное.':'Обычное, три и два процента.');
        else if(s.coin){
          for(let [type,label] of [['oat','Овсяное молоко'],['regular','Молоко 3,2%']]){
            button(actions,label+' · 10 ₽',()=>{
              s.milk=type;s.coin=false;tone('door');persist(s);show()
            })
          }
        }
      }
      if(id==='bell'||id==='soda')note.text=ui('quote').textContent;
      if(modern)deductions(s,id,count,modal,button,noteButton,show);
      if(id==='drawer'&&!s.key)button(actions,'Взять ключ',()=>{s.key=true;if(modern)persist(s);show()});
      if(id==='drawer'&&s.key)ui('quote').textContent='Ключ с синей биркой у меня в кармане.';
      noteButton(note,show);
      button(actions,item.container?'Оставить открытым':'Закрыть',event);
      if(item.container)button(actions,'Закрыть '+(id==='fridge'?'холодильник':id==='drawer'||id==='file'?'ящик':'дверцу'),()=>{item.toggle();event()});
    }
    show();
  }
  function beginDate(){
    s.date=true;s.phase="date";close();document.body.classList.add('date');canvas.style.filter='';
    const draw=s.ch===2?screening(T,s):restaurant(T,s);
    s.render=now=>draw(renderer,now);
    if(modern)wrapBook({s,button,save,edit,ring});else openBook({s,button,save,edit});
  }
  s.prologue=()=>{
    if(modern){
      if(s.phase==='end'){finishChapter(s);return}
      if(s.date){beginDate();return}
      if(s.phase==='explore'){close();return}
      modal(s.ch===1?'ГЛАВА I   •   ВТОРНИК   /   18:40':'ГЛАВА II   •   ПЯТНИЦА   /   21:35',s.ch===1?'Вечер в библиотеке':'Последний сеанс',
       s.ch===1?'До ужина с Лерой есть час. Я зашёл вернуть книгу. Раз уж я перепутал розы с пионами, стоит освежить память. Две записи в блокноте. Когда будешь готов, вернись к выходу за спиной.':'Три дня спустя. Ника оставила кинотеатр на меня, пока заканчивает монтаж. Из фойе прямо, в коридоре налево — зал, направо — служебные комнаты. Для показа найди пульт справа за последним рядом. В блокноте по-прежнему две страницы.',null);
      button(actions,'Начать',()=>{s.phase='explore';close();if(!new URLSearchParams(location.search).has('qa'))canvas.onclick()});return
    }
    modal('ПЯТНИЦА  •  18:40','Я всё помню','«Ты ведь знаешь, что я не люблю астры». Ссора с женой до сих пор звучит в голове. Белые астры любит Лера. Сегодня мы ужинаем вместе, а я зашёл в библиотеку вернуть книгу. Может, здесь я пойму, что ещё успел перепутать.',null);
    const p=document.createElement('p');
    p.textContent='Две записи в блокноте. Когда будешь готов, вернись к выходу за спиной.';
    actions.append(p);
    button(actions,'Начать',()=>{close();canvas.onclick()});
  };
  ui('notes').onclick=notes;
  s.inspect=inspect;s.travel=modern?room=>{if(room&&!s.rooms.includes(room))s.rooms.push(room);if(!card.open&&s.phase==="explore")checkPhone()}:event;s.notesPanel=()=>s.date?s.bookNotes():notes();
  return s;
}
