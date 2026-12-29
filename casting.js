'use strict';
// Local-file WebGL cannot upload a file-origin image on some browsers.
function portraitActor(T,scene,id){
 const loader=new T.TextureLoader(),nika=id==='nika';
 const layers=[id,id+'-sad',id+'-laugh'].map((key,i)=>{
  let map=loader.load(location.protocol==='file:'?embeddedSprites[key]:key+'.webp');
  map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;
  const mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.02,depthWrite:true,depthTest:true,toneMapped:false,fog:false});
  const m=new T.Mesh(new T.PlaneGeometry(1,1),mat);m.renderOrder=i-2;scene.add(m);return m
 });
 let weights=[1,0,0],lean=0,previous,lastChange=0;
 return (t,s)=>{
  let target=s.emotion==='disappointment'||s.emotion==='suspicion'||(s.score<36&&s.emotion!=='smile');
  if(previous!==s.reaction){previous=s.reaction;lastChange=t}
  const smile=s.emotion==='smile'&&t-lastChange<1.6;
  let index=target?1:smile?2:0;
  if(!layers[index].material.map.image)index=0;
  lean+=((target?-.042:s.emotion==='smile'?.062:0)-lean)*.06;
  for(let [i,m] of layers.entries()){
   let mat=m.material,img=mat.map.image;
   weights[i]+=(Number(index===i)-weights[i])*.135;
   // Composite the front layer over the others without dimming the eyes.
   mat.opacity=Math.min(1,weights[i]/Math.max(.001,weights.slice(0,i+1).reduce((a,b)=>a+b)));
   if(weights[i]<.018)mat.opacity=0;
   m.visible=!!img&&mat.opacity>.02;
   if(!m.visible)continue;
   const h=nika?.95:.76;
   m.scale.set(h*img.width/img.height,h,1);
   m.position.set(-.008+Math.sin(t*.8)*.005,(nika?.49:.482)+Math.cos(t*1.65)*.003,.045+lean+i*.001);
   m.rotation.z=Math.sin(t*.91)*.006-lean*.29;
   const light=.76+.12*Math.sin(2*t)+.06*Math.sin(t*13);
   if(nika)mat.color.setRGB(light*.88,light*.95,light+.16);
   else mat.color.setRGB(1,.933+.016*Math.sin(t*9),.84);
  }
 }
}
function createLera(T,scene){return portraitActor(T,scene,'lera')}
function screening(T,s){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.02,24),cube=new T.BoxGeometry();
 scene.background=new T.Color(0x0d0a19);scene.fog=new T.FogExp2(0x151126,.25);
 const animate=portraitActor(T,scene,'nika');
 const velvet=new T.MeshStandardMaterial({color:0x9b1d3a,roughness:.92}),trim=new T.MeshLambertMaterial({color:0x40172e}),ink=new T.MeshLambertMaterial({color:0x111020});
 const rows=Array.from({length:4},()=>[]);
 let currentRow=-1;
 function part(x,y,z,w,h,d,m){
  let a=new T.Mesh(cube,m);a.position.set(x,y,z);a.scale.set(w,h,d);scene.add(a);if(currentRow>=0)rows[currentRow].push(a);return a
 }
 for(let r=0;r<4;r++)for(let j=-4;j<=4;j++){
  currentRow=r;
  const z=-.21-r*.97,x=j*.92,y=.34+.31*r;
  part(x,y,z,.87,.96,.21,trim);
  part(x,y,z+.09,.81,.9,.13,velvet);part(x,y+.45,z,.73,.11,.21,velvet);
  for(let k=-2;k<=2;k++)part(x+k*.14,y,z+.153,.011,.79,.016,trim);
  part(x+.452,y-.14,z+.32,.105,.15,.65,ink)
 }
 currentRow=-1;
 for(let i=-16;i<=16;i++)part(i*.32,1.1,-4,.32,4,.28+Math.sin(i)*.15,trim);
 const lamp=new T.PointLight(0xff6729,8,7);lamp.position.set(-1.6,1.7,-1.7);scene.add(lamp);
 const light=new T.PointLight(0xaccaff,1,5);light.position.set(.9,1.36,1.05);scene.add(light);
 scene.add(new T.HemisphereLight(0xb7d8ff,0xa24853,.45));
 part(0,-.39,.41,2.4,.97,.18,trim);
 part(0,.098,.41,2.4,.08,.19,velvet);
 const strip=new T.MeshBasicMaterial({color:0xff9163});
 for(let j of [-1,1]){
  part(j*1.46,1.4,-2.62,.026,1.41,.03,strip);
  part(j*1.46,1.08,-2.62,.18,.26,.08,strip)
 }
 const screenGlow=document.createElement('canvas');screenGlow.width=128;screenGlow.height=128;
 const glow=screenGlow.getContext('2d'),a=glow.createRadialGradient(64,64,1,64,64,64);
 a.addColorStop(0,'#ffb969bb');a.addColorStop(.33,'#ff833c40');a.addColorStop(1,'#ff773300');
 glow.fillStyle=a;glow.fillRect(0,0,128,128);
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(screenGlow),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(let k of [-1,1]){
  const sprite=new T.Sprite(halo);sprite.position.set(k*1.46,1.08,-2.53);sprite.scale.setScalar(1.6);scene.add(sprite)
 }
 const ceramic=color=>new T.MeshLambertMaterial({color});
 const cream=ceramic(0xffebc3),brown=ceramic(0x48212a),gold=ceramic(0xeb9849);
 const cup=new T.Mesh(new T.CylinderGeometry(.063,.045,.18,16),cream);
 cup.position.set(.408,.222,.399);scene.add(cup);
 const lid=new T.Mesh(new T.CylinderGeometry(.068,.066,.018,16),ink);
 lid.position.set(.408,.32,.399);scene.add(lid);
 const sleeve=new T.Mesh(new T.CylinderGeometry(.059,.051,.068,16),velvet);
 sleeve.position.set(.408,.219,.399);scene.add(sleeve);
 const snacks=[[],[],[]];
 const prop=(i,x,y,z,w,h,d,m)=>snacks[i].push(part(x,y,z,w,h,d,m));
 // The foil, popcorn carton and paper cone rest on the opposite armrest.
 prop(0,-.415,.214,.398,.129,.161,.037,brown);
 for(let j=0;j<3;j++)for(let k=0;k<2;k++)prop(0,-.452+j*.038,.255+k*.031,.423,.034,.027,.014,brown);
 prop(0,-.415,.185,.399,.135,.112,.055,velvet);
 prop(0,-.415,.24,.399,.139,.017,.059,cream);
 prop(1,-.401,.238,.398,.163,.212,.123,velvet);
 for(let j=-2;j<3;j++)prop(1,-.401+j*.034,.238,.461,.015,.21,.005,cream);
 prop(2,-.4,.185,.398,.145,.096,.107,gold);
 for(let i=1;i<=2;i++)for(let k=0;k<22;k++){
  const phi=k*2.39996,r=.069*Math.sqrt(k/22);
  prop(i,-.4+r*Math.sin(phi),(i===1?.37:.25)-r*.4,.398+r*.7*Math.cos(phi),.027,.023,.024,i===1?cream:k%2?brown:gold)
 }
 let seat=-1,snack=-1;
 const sleeves=[gold,new T.MeshLambertMaterial({color:0x168c71}),velvet];
 let last='';
 return (renderer,now)=>{
  let w=Math.round(innerWidth*.65),h=innerHeight,t=now/1000;
  if(last!==w+'/'+h){
   last=w+'/'+h;renderer.setSize(w,h);camera.aspect=w/h;
   camera.fov=Math.max(42,36/camera.aspect);
   camera.position.set(0,.68,1.64);camera.lookAt(0,.52,0);camera.updateProjectionMatrix()
  }
  if(seat!==s.picks.seat){
   seat=s.picks.seat;
   const behind=[3,0,2][seat]??1;
   rows.forEach((row,i)=>row.forEach(m=>m.visible=i<=behind))
  }
  cup.visible=lid.visible=sleeve.visible=s.picks.drink!=null;
  if(cup.visible)sleeve.material=sleeves[s.picks.drink] ?? velvet; // Both Americano replies use the red sleeve.
  if(snack!==s.picks.snack){
   snack=s.picks.snack;snacks.forEach((arr,i)=>arr.forEach(m=>m.visible=snack===i))
  }
  animate(t,s);light.intensity=(seat===0?1.88:seat===1?1.06:1.27)+.54*Math.cos(t*2)+.18*Math.sin(t*31);
  renderer.render(scene,camera)
 }
}
