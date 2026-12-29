'use strict';
// All sound is synthesized locally. No samples or media streams are requested.
let ambienceMode='',ambienceGain,projectorGain,footstepAt=0;
function roomSound(room){
 if(!audioCtx||ambienceMode===room)return;
 if(!ambienceGain){
  ambienceGain=audioCtx.createGain();ambienceGain.gain.value=0;ambienceGain.connect(master);
  projectorGain=audioCtx.createGain();projectorGain.gain.value=0;projectorGain.connect(master);
  const size=audioCtx.sampleRate*4;
  for(let i=0;i<2;i++){
   const track=audioCtx.createBuffer(1,size,audioCtx.sampleRate),out=track.getChannelData(0);
   let smooth=0;
   for(let j=0;j<size;j++){
    const t=j/audioCtx.sampleRate,noise=Math.random()-.5;
    smooth=.972*smooth+.028*noise;
    const sprocket=Math.exp(-((t*24)%1)*13);
    out[j]=i?(.12*noise+.046*Math.sin(t*314.15926))*sprocket+smooth*.56:smooth*(.64+.16*Math.sin(t*3.14159)+.12*Math.cos(t*7.854));
   }
   const src=audioCtx.createBufferSource();src.buffer=track;src.loop=true;
   src.connect(i?projectorGain:ambienceGain);src.start()
  }
 }
 ambienceMode=room;
 const motor=room==='Проекторная'||room==='Кинопоказ';
 ambienceGain.gain.setTargetAtTime(room==='Ресторан'?.63:room==='Фойе'?.44:.21,audioCtx.currentTime,.37);
 projectorGain.gain.setTargetAtTime(motor?.48:room==='Большой кинозал'?.19:0,audioCtx.currentTime,.28)
}
function rustle(type){
 if(!audioCtx)return;
 const t=audioCtx.currentTime,step=type==='step';
 if(step&&t<footstepAt)return;
 if(step)footstepAt=t+.37;
 const n=audioCtx.sampleRate*(step?.16:.23)|0,b=audioCtx.createBuffer(1,n,audioCtx.sampleRate);
 const data=b.getChannelData(0);
 let smooth=0;
 for(let j=0;j<n;j++){
  const p=j/n,u=Math.random()-.5;
  smooth=step?.93*smooth+.07*u:.55*smooth+.45*u;
  data[j]=smooth*(step?.46*Math.exp(-p*5):.14*Math.sin(Math.PI*p)**3);
 }
 const src=audioCtx.createBufferSource();src.buffer=b;src.connect(master);src.start()
}
