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
assert.equal(signatures.size,Object.keys(S.WORLDS).length,'all environments must have unique geometry');
const a={x:1,y:2,z:3},b={x:3,y:4,z:9};assert.deepEqual(S.curve(a,b,0),a);assert.deepEqual(S.curve(a,b,1),b);assert.notDeepEqual(S.curve(a,b,.5),{x:2,y:3,z:6});
console.log('PASS: all distinct worlds, layout configurations and curved links');


const sculptures=new Set();
for(const [id,w] of Object.entries(S.WORLDS))for(let layer=0;layer<4;layer++){
 const mesh=S.sculptureGeometry(w.pattern,layer);
 assert.equal(mesh.length,1536);
 assert.ok(mesh.every(f=>[f.a,f.b,f.c].every(p=>[p.x,p.y,p.z].every(Number.isFinite))&&f.light>=.199&&f.light<=1.001));
 sculptures.add(JSON.stringify(mesh.slice(0,20)));
}
assert.equal(sculptures.size,Object.keys(S.WORLDS).length*4,'every theme/depth combination has a distinct 3D sculpture');
for(let i=0;i<4;i++){const c=S.journeyCamera(i*S.STEP-S.DIST);assert.ok(Math.abs(c.x)<1e-8&&Math.abs(c.y)<1e-8&&Math.abs(c.zoom-1)<1e-8);}
assert.ok(S.journeyCamera(.5*S.STEP-S.DIST).zoom<1,'mid-journey camera pulls back');
console.log('PASS: all sculptural environments, normals, camera endpoints');


global.window={};require('../docs/data.js');
const works=new Set(),seeds=new Set();
for(const n of window.TERKEP.nodes){
 const layer=['erzes','jelenseg','minta','gyoker'].indexOf(n.reteg),mesh=S.conceptMesh(n.id,layer,16);
 assert.equal(mesh.length,256);
 assert.ok(mesh.every(f=>[f.a,f.b,f.c].every(p=>[p.x,p.y,p.z].every(Number.isFinite))&&f.light>=.219&&f.light<=1.001));
 works.add(JSON.stringify(mesh));seeds.add(S.conceptSeed(n.id));assert.ok(S.conceptMesh(n.id,layer,10).length<mesh.length);
}
assert.equal(works.size,window.TERKEP.nodes.length);assert.equal(seeds.size,works.size);
assert.ok(S.sculptureGeometry('orbit',0,24,6).length<S.sculptureGeometry('orbit',0).length);
for(const t of window.TERKEP.temak)assert.ok(S.WORLDS[t.id]&&t.seta.length>1&&t.seta.every(id=>window.TERKEP.nodes.some(n=>n.id===id)));
console.log('PASS: unique concept exhibits, adaptive geometry and all curated walks');

const L=require('../docs/living-psychology.js'),ids=new Set(window.TERKEP.nodes.map(n=>n.id));
assert.equal(Object.keys(L.MODELS).length,window.TERKEP.temak.length);
for(const [id,m] of Object.entries(L.MODELS)){
 assert.ok(S.WORLDS[id]&&m.options.length===2&&m.stages.length===3);
 for(const step of m.stages)assert.ok(ids.has(step.id)&&step.texts.length===2&&step.texts.every(t=>t.length>10));
}
assert.deepEqual(L.cleanRoute(['bizalom','bizalom','unknown','duh',null],ids),['bizalom','duh']);
assert.equal(L.cleanRoute([...ids],ids).length,8);
assert.deepEqual(L.cleanRoute(null,ids),[]);
for(let layer=0;layer<4;layer++){const c=S.materialShade([.4,.6,.8],layer,{x:0,y:0,z:0},{x:1,y:0,z:0},{x:0,y:1,z:0});assert.ok(c.every(v=>Number.isFinite(v)&&v>=0&&v<=1));}
console.log('PASS: all teaching models and stage/variant explanations, valid concept references, route safeguards and four material families');

const A=require('../docs/atlas-nexus.js'),G=window.TERKEP,points=A.layout(G.nodes),edgeSet=new Set(G.edges.flatMap(([a,b])=>[a+'|'+b,b+'|'+a]));
assert.equal(points.length,G.nodes.length);assert.equal(new Set(points.map(p=>p.id)).size,G.nodes.length);
for(const [w,h] of [[860,330],[320,220]])for(const yaw of [-3,-1,0,1,3])for(const point of points){const p=A.project(point,w,h,yaw,.29,1);assert.ok(p&&[p.x,p.y,p.z,p.scale].every(Number.isFinite)&&p.z>0);}
const p0=A.shortestPath(G.nodes,G.edges,'duh','onertekeles');assert.equal(p0[0],'duh');assert.equal(p0.at(-1),'onertekeles');assert.ok(p0.every((id,i)=>i===0||edgeSet.has(p0[i-1]+'|'+id)));
assert.deepEqual(A.shortestPath(G.nodes,G.edges,'duh','duh'),['duh']);assert.deepEqual(A.shortestPath(G.nodes,G.edges,'bad','duh'),[]);
for(const a of G.nodes)for(const b of G.nodes){const p=A.shortestPath(G.nodes,G.edges,a.id,b.id);if(p.length){assert.equal(p[0],a.id);assert.equal(p.at(-1),b.id);assert.equal(new Set(p).size,p.length);assert.ok(p.every((id,i)=>i===0||edgeSet.has(p[i-1]+'|'+id)));}}
assert.deepEqual(A.cleanIds(['duh','duh','bad','bizalom'],G.nodes),['duh','bizalom']);
console.log('PASS: full 3D atlas, all ordered node-pair paths, real edge integrity and journal ID validation');
const M=require('../docs/living-mind.js');
assert.equal(Object.keys(M.titles).length,G.nodes.length);
assert.equal(new Set(M.groups.flat()).size,G.nodes.length);
const profiles=G.nodes.map(n=>M.profile(n));assert.equal(new Set(profiles.map(p=>p.seed)).size,G.nodes.length);
assert.equal(new Set(profiles.map(p=>p.title)).size,G.nodes.length);
const meshSignatures=new Set();
for(const n of G.nodes){const p=M.profile(n);assert.ok(M.titles[n.id]&&M.groups[p.group].includes(n.id));const mesh=M.geometry(p,20,8);assert.equal(mesh.length,320);
 assert.ok(mesh.flat().every(v=>[v.x,v.y,v.z].every(Number.isFinite)));meshSignatures.add(JSON.stringify(mesh));
 for(const tri of mesh.slice(0,20))for(const v of tri)assert.ok(M.project(v,400,300,.4,.15,1).z>0);
 const links=M.neighbors(G.nodes,G.edges,n.id);assert.ok(links.every(b=>edgeSet.has(n.id+'|'+b.id)));assert.ok(M.neighbors(G.nodes,G.edges,n.id,'deep').every(b=>M.LEVELS.indexOf(b.reteg)>M.LEVELS.indexOf(n.reteg)));
 for(const mode of ['deep','variety','new'])for(const len of [3,5,8]){const route=M.plan(G.nodes,G.edges,n.id,len,mode,['duh','onertekeles']);assert.equal(route[0],n.id);assert.equal(route.length,len);assert.equal(new Set(route).size,route.length);assert.ok(route.every((id,i)=>!i||edgeSet.has(route[i-1]+'|'+id)));}
}
assert.equal(meshSignatures.size,G.nodes.length);assert.deepEqual(M.plan(G.nodes,G.edges,'unknown',5),[]);
console.log('PASS: all concept art profiles, unique finite 3D meshes, all direct/deeper links and generated routes');
const U=require('../docs/immersive-universe.js');
const architectures=new Set();
for(const n of G.nodes){const p=M.profile(n),a=U.architecture(p);architectures.add(JSON.stringify(a));const env=U.environment(p),art=U.sculptures(M.geometry(p,16,8),p);assert.ok(env.length>10000&&env.length%30===0&&env.every(Number.isFinite));assert.ok(art.body.length>0&&art.body.length===art.reflection.length&&art.body.every(Number.isFinite)&&art.reflection.every(Number.isFinite));
 const links=M.neighbors(G.nodes,G.edges,n.id),portals=U.portals(links);assert.equal(portals.length,links.length);assert.equal(new Set(portals.map(x=>x.id)).size,links.length);assert.ok(portals.every(x=>edgeSet.has(x.id+'|'+n.id)&&x.center.every(Number.isFinite)));assert.ok(U.gates(portals).every(Number.isFinite));
 for(const stage of [0,1,2])for(const option of [0,1])assert.ok(U.processGeometry(stage,option,p).every(Number.isFinite));
}
assert.ok(architectures.size>=60);
for(const [w,h] of [[900,640],[330,260]])for(const yaw of [-3,0,.4,3]){const cam=U.cameraView({yaw,pitch:.16,zoom:1,walk:false,x:0,z:5.4},w/h),v=U.project([0,.05,0],cam,w,h);assert.ok(v&&Math.abs(v.x-w/2)<.01&&Math.abs(v.y-h/2)<.01);}
let walkState={yaw:0,pitch:0,zoom:1,walk:true,x:0,z:5.4};for(let i=0;i<100;i++)walkState=U.move(walkState,.55,.55);assert.ok(Math.hypot(walkState.x,walkState.z)<=5.80001);assert.ok(U.project([0,1,0],U.cameraView({yaw:0,pitch:0,zoom:1,walk:true,x:0,z:5.4},1.5),900,600));
console.log('PASS: all GPU gallery geometries and real portal sets, six process states per concept, projection and bounded walk camera');


const silhouettes=new Set(),families=new Set();
for(const n of G.nodes){const p=M.profile(n),b=U.branches(p),a=U.atmosphere(p);
 assert.ok(b.length>0&&b.length%30===0&&b.every(Number.isFinite));
 assert.ok(a.length>0&&a.length%30===0&&a.every(Number.isFinite));
 silhouettes.add(require('node:crypto').createHash('sha256').update(Buffer.from(new Float32Array(b).buffer)).digest('hex'));families.add(U.signature(p));
}
assert.equal(silhouettes.size,G.nodes.length);assert.equal(families.size,7);
assert.equal(U.qualityFor('auto',390,500000),'eco');assert.equal(U.qualityFor('auto',850,650000),'full');assert.equal(U.qualityFor('auto',850,650000,true),'eco');assert.equal(U.qualityFor('full',390,500000,true),'full');assert.equal(U.qualityFor('eco',1200,650000),'eco');
console.log('PASS: all signature geometries, seven silhouettes, finite atmosphere meshes, adaptive quality policy');

const motifs12=new Set(),art12=new Set();
for(const n of G.nodes){const p=M.profile(n),mesh=M.exhibitGeometry(p,30,10);motifs12.add(p.motif);
 assert.ok(M.motifName[p.motif]&&mesh.length>=200);
 assert.ok(mesh.flat().every(v=>[v.x,v.y,v.z].every(x=>Number.isFinite(x)&&Math.abs(x)<2)));
 art12.add(require('node:crypto').createHash('sha256').update(JSON.stringify(mesh)).digest('hex'));
 const art=U.sculptures(mesh,p);assert.ok(art.body.length===art.reflection.length&&art.body.every(Number.isFinite));
 const gates=U.portals(M.neighbors(G.nodes,G.edges,n.id));if(gates.length)assert.notDeepEqual(U.gates(gates),U.gates(gates,gates[0].id));
}
assert.equal(motifs12.size,15);assert.equal(art12.size,G.nodes.length);
console.log('PASS: all fifteen curated sculptural motifs, unique bounded meshes and highlighted route portals');
