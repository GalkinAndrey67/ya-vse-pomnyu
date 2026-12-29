'use strict';
function bounds(x,y,z,w,h,d){
  return {x,y,z,a:w/2,b:d/2,halfY:h/2};
}
function overlaps(x,z,o){
  return Math.abs(x-o.x)<o.a+.28 && Math.abs(z-o.z)<o.b+.28;
}
// Slab intersection. Tests both obstructions and targets on the same finite ray.
function distanceToBox(p,v,o){
  let near=0,far=1.5;
  for(const axis of ['x','y','z']){
    const radius=axis==='x'?o.a:axis==='y'?o.halfY:o.b;
    const delta=o[axis]-p[axis];
    if(Math.abs(v[axis])<1e-8){
      if(Math.abs(delta)>radius)return Infinity;
    }else{
      const a=(delta-radius)/v[axis],b=(delta+radius)/v[axis];
      near=Math.max(near,Math.min(a,b));
      far=Math.min(far,Math.max(a,b));
      if(near>far)return Infinity;
    }
  }
  return near;
}
function pickTarget(pos,dir,objects,blocks){
  let closest=Infinity,target;
  for(const item of objects){
    const t=distanceToBox(pos,dir,item);
    if(t<closest){closest=t;target=item}
  }
  if(!target)return;
  for(const block of blocks){
    if(block.owner===target.id || Math.abs(block.x-pos.x)>block.a+1.5 || Math.abs(block.z-pos.z)>block.b+1.5)continue;
    if(distanceToBox(pos,dir,block)+.012<closest)return;
  }
  return target;
}
