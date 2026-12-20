const assert=require('node:assert/strict');
const S=require('../docs/depth-3d.js');
for(const [w,h,cols] of [[1000,520,3],[340,330,2],[340,160,2]])for(let layer=0;layer<4;layer++){
 const items=Array.from({length:cols*2},(_,i)=>({id:String(i),szin:'#b0c8ff'}));
 const nodes=S.positions(items,layer,w,h,cols);
 const camera={x:0,y:0,z:layer*S.STEP-S.DIST};
 for(const n of nodes){const p=S.project(n,camera,w,h);assert.ok(p&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h);assert.ok(p.scale>0);}
 assert.ok(S.project({x:0,y:0,z:camera.z-1},camera,w,h)===null);
 const center=S.project({x:0,y:0,z:layer*S.STEP},camera,w,h);assert.equal(center.x,w/2);assert.equal(center.y,h/2);
}
assert.deepEqual(S.color('#ff8000'),[1,128/255,0]);console.log('PASS: 12 viewport/layer configurations, projection, bounds, camera culling, RGB');

const signatures=new Set();
for(const [id,w] of Object.entries(S.WORLDS)){
 const path=Array.from({length:12},(_,i)=>S.worldPath(w.pattern,i/12,2));
 assert.ok(path.every(v=>[v.x,v.y,v.z].every(Number.isFinite)));
 signatures.add(JSON.stringify(path));
 for(const [width,height,cols] of [[1000,500,3],[340,330,2],[340,150,2]])for(let layer=0;layer<4;layer++){
  const items=Array.from({length:cols*2},(_,i)=>({id:String(i),szin:'#b0c8ff'}));
  const camera={x:0,y:0,z:layer*S.STEP-S.DIST,zoom:1};
  for(const n of S.positions(items,layer,width,height,cols,id)){const p=S.project(n,camera,width,height);assert.ok(p&&p.x>=0&&p.x<=width&&p.y>=0&&p.y<=height);}
 }
}
assert.equal(signatures.size,8,'all environments must have unique geometry');
const a={x:1,y:2,z:3},b={x:3,y:4,z:9};assert.deepEqual(S.curve(a,b,0),a);assert.deepEqual(S.curve(a,b,1),b);assert.notDeepEqual(S.curve(a,b,.5),{x:2,y:3,z:6});
console.log('PASS: 8 distinct worlds, 96 layout configurations, curved links');
