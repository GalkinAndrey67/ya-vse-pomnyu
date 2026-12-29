'use strict';
const exchanges={
  1:['Официант оставляет меню и отходит к соседнему столику.','Давай сегодня ты выберешь за меня?',['[Заказать пасту]','[Заказать грибное ризотто]','[Заказать лосося]']],
  2:['На краю меню замечаешь карту десертов.','А к чаю что-нибудь возьмём?',['«Как насчёт эклеров?»','«Давай разделим медовик?»','[Заказать чизкейк]']],
  3:['Лера убирает телефон в сумку.','Ну, рассказывай. О чём ты думал по дороге сюда?',['«Ты уже дочитала новый детектив?»','«Как прошла смена?»','«Чем закончился твой сериал?»']],
  A:['Официант шёпотом предлагает вынести десерт с бенгальскими огнями.','Вы там что-то задумали?',['[Молча согласиться]','[Отказаться за двоих]','«Они предлагают бенгальские огни. Хочешь?»']],
  B:['Лера медленно вертит бокал за ножку.','Ты сегодня будто пытаешься угадать, кем я должна быть.',['«Я слишком старался угадать. Прости».','[Сменить тему разговора]','«Нет, я точно всё помню правильно».']],
  5:['В соседнем зале отмечают юбилей. Музыканты настраивают инструменты.','Слышишь? Кажется, сейчас начнут играть.',['«Переберёмся ближе к музыкантам?»','[Предложить пересесть за тихий столик у окна]','«Давай пока останемся. Как тебе здесь?»']],
  6:['Она открывает на телефоне список участников.','Чем бы ты открыл встречу книжного клуба на моём месте?',['«Можешь решить чуть позже».','«Давай я выступлю вместо тебя?»','«Открой встречу сама. Начни с вопроса к читателям».']],
  7:['За стеклом блестит мокрая мостовая.','Надо же, дождь почти закончился.',['«Хочешь ещё погулять или закончим на сегодня?»','[Настоять на продолжении вечера]','[Поблагодарить за ужин и попрощаться]']]
};
const asides=[
 ['[Подозвать официанта]','Спасибо. Можно ещё немного воды?','interest'],
 ['«Тебе очень идёт этот цвет».','Спасибо… Я полчаса простояла перед зеркалом, выбирая платье.','shy'],
 ['[Посмотреть в телефон]','Всё в порядке? Если ждёшь важный звонок, так и скажи.','suspicion'],
 ['[Сменить тему разговора]','Помнишь, как мы попали под дождь в первый вечер? Я до сих пор храню тот смешной зонт.','smile']
];
function ambience(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return ()=>false;
  let ctx;
  try{ctx=new Audio()}catch{return ()=>false}
  const out=ctx.createGain();out.gain.value=.12;out.connect(ctx.destination);
  const buffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  for(const hz of [250,490,930]){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=2;
    gain.gain.value=.34;
    const osc=ctx.createOscillator(),depth=ctx.createGain();osc.frequency.value=hz/440;depth.gain.value=.12;
    osc.connect(depth).connect(gain.gain);osc.start();src.connect(filter).connect(gain).connect(out);src.start();
  }
  setInterval(()=>{
    if(document.hidden||ctx.state!=='running')return;
    for(const f of [1320,2160,2970]){
      const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
      o.frequency.value=f;v.gain.setValueAtTime(.043,t);v.gain.exponentialRampToValueAtTime(.0001,t+.32);
      o.connect(v).connect(out);o.start();o.stop(t+.34);
    }
  },8900);
  let on=true;
  document.addEventListener('pointerdown',()=>{
    if(on&&ctx.state==='suspended')ctx.resume().catch(()=>{});
  },{once:true});
  const sync=()=>{if(on&&!document.hidden)ctx.resume().catch(()=>{});else ctx.suspend().catch(()=>{})};
  document.addEventListener('visibilitychange',sync);sync();
  return ()=>{on=!on;sync();return on};
}
function openBook({s,button,save,edit}){
  const history=[],used=new Set(),tabs=Array.from(ui('tabs').children);
  const choices=ui('choices'),paper=ui('paper'),archive=ui('archiveText');
  const audio=ambience();
  ui('sound').textContent='Звук ✓';
  ui('sound').onclick=()=>ui('sound').textContent=audio()?'Звук ✓':'Звук ×';
  const time=()=>performance.now()/1000;
  s.arrival=time();s.service=-100;
  let current=0,mode='question',aside,club,finished=false;
  function react(mood){
    s.emotion=mood;s.changed=time();
  }
  function entry(name,text){history.push(name+'\n'+text)}
  function show(tab=0){
    current=tab;
    tabs.forEach((b,i)=>b.setAttribute('aria-selected',String(tab===i)));
    paper.scrollTop=0;paper.classList.remove('flip');void paper.offsetWidth;paper.classList.add('flip');
    ui('level').style.width=s.score+'%';
    ui('dialogue').hidden=tab!==0;archive.hidden=tab===0;
    archive.replaceChildren();
    const n=s.answers.length;
    ui('stage').textContent=tab?'ЛИЧНЫЙ БЛОКНОТ':finished?'КОНЕЦ ВЕЧЕРА':'РЕСТОРАН   •   '+Math.min(7,n+(mode==='question'?1:0))+' / 7';
    if(tab){
      ui('question').textContent=tab===1?'Мои заметки':'История разговора';
      const lines=tab===1?s.notes.map(v=>v.title+'\n'+v.text):history;
      if(!lines.length)lines.push('Здесь пока нет записей.');
      lines.forEach((v,i)=>{
        const p=document.createElement('p');p.textContent=v;archive.append(p);
        if(tab===1&&s.notes[i]?.custom)button(archive,'Изменить',()=>edit(s.notes[i]));
      });
      if(tab===1)button(archive,'Записать свой вывод',()=>edit());
      return;
    }
    const key=n===3?s.branch:n+1;
    choices.replaceChildren();ui('sideActions').replaceChildren();ui('extras').open=false;
    ui('extras').hidden=mode!=='question'||used.size===asides.length||finished;
    function page(title,event,speech){
      ui('question').textContent=title;ui('event').textContent=event;
      ui('speaker').hidden=!speech;ui('speech').textContent=speech?'«'+speech+'»':'';
    }
    const more=fn=>button(choices,'Продолжить',fn).className='next';
    if(finished){
      const [title,text]=endings[endingIndex(s.score)];page(title,text,'');
      button(choices,'Начать заново',()=>location.reload());return;
    }
    if(mode==='club'){
      page('В субботу','Лера на секунду задумывается.',club.text);
      const saved=s.notes.some(v=>v.id==='club');
      button(choices,saved?'Записано':'В заметки',()=>save(club,()=>{if(card.open)card.close();show()})).disabled=saved;
      more(next);return;
    }
    if(mode==='aside'){
      page('Между делом',aside[0],aside[1]);more(()=>{mode='question';react('interest');show()});return;
    }
    if(mode==='reaction'){
      page(decisions[n===4?s.branch:n][0],history[history.length-2].split('\n')[1],s.reaction);
      more(()=>{
        s.reaction='';
        if(n===5){
          s.club=true;mode='club';
          club={id:'club',title:'Лера • книжный клуб',text:s.branch==='A'?'Не терпится! В субботу впервые веду книжный клуб. Уже представляю полный зал!':'В субботу я впервые веду книжный клуб. Волнуюсь, вдруг никто не придёт?'};
          react(s.branch==='A'?'smile':'shy');entry('Лера',club.text);show();
        }else next();
      });
      return;
    }
    const [event,speech,options]=exchanges[key];
    page(decisions[key][0],event,speech);
    options.forEach((label,i)=>{
      const b=button(choices,label,()=>{
        if(mode!=='question'||s.answers.length!==n)return;
        const delta=decisions[key][i+2][1];
        choose(s,i);mode='reaction';
        if(n<2)s.service=time();
        entry('Я',label);entry('Лера',s.reaction);
        react(delta>0?(n===3?'shy':'smile'):delta===0?'neutral':['surprise','suspicion','disappointment','irritation','irritation','disappointment','irritation'][n]);
        show();
      });
      if(label.startsWith('['))b.className='act';
    });
    asides.forEach((a,i)=>{
      if(used.has(i))return;
      button(ui('sideActions'),a[0],()=>{
        used.add(i);aside=a;mode='aside';
        if(!i)s.service=time();
        entry('Я',a[0]);entry('Лера',a[1]);react(a[2]);show();
      });
    });
  }
  function next(){
    mode='question';
    const n=s.answers.length;
    if(n===7){
      finished=true;const end=endingIndex(s.score);
      entry('Финал',endings[end][1]);react(['disappointment','neutral','smile'][end]);
    }else{
      const k=n===3?s.branch:n+1;
      entry('Лера',exchanges[k][1]);
      react(k==='B'?'suspicion':k===5?'surprise':n?'interest':'neutral');
    }
    show();
  }
  tabs.forEach((b,i)=>b.onclick=()=>show(i));
  s.bookNotes=()=>show(current===1?0:1);
  s.refreshNotes=()=>show(1);
  next();
}
