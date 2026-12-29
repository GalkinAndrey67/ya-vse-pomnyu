'use strict';
// Sprite cells are measured in the original 1774 × 887 atlas. Leave padding at the edges.
const peopleMaps=new Map();
function personSprite(T,parent,cell,height,x,y,z,rotation=0,mirror=false){
 const rects=[[36,39,360,832],[465,33,384,835],[943,0,323,882],[1320,128,447,748]];
 const [u,v,w,h]=rects[cell];
 if(!peopleMaps.has(cell)){
  const tex=new T.TextureLoader().load(location.protocol==='file:'?embeddedSprites.staff:'staff.webp');
  tex.colorSpace=T.SRGBColorSpace;
  tex.repeat.set(w/1774,h/887);tex.offset.set(u/1774,1-(v+h)/887);
  tex.magFilter=T.NearestFilter;
  peopleMaps.set(cell,tex)
 }
 const mat=new T.MeshBasicMaterial({map:peopleMaps.get(cell),transparent:true,alphaTest:.32,side:T.DoubleSide});
 const m=new T.Mesh(new T.PlaneGeometry(height*w/h,height),mat);
 m.position.set(x,y+height/2,z);m.rotation.y=rotation;
 if(mirror)m.scale.x=-1;
 parent.add(m);return m
}
