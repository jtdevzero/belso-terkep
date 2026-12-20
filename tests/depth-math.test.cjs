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
