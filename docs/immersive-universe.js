/* Immersive Universe 10 – actual GPU gallery, procedural geometry, bounded navigation.
   The design is an artistic metaphor; links and teaching steps come from existing data. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),TAU=Math.PI*2;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const styles=[
 {name:'Ívelt üveggaléria',r:7.7,pillars:12,arch:2.9,twist:.28,metal:.64},
 {name:'Borostyán csarnok',r:7.1,pillars:10,arch:3.2,twist:.08,metal:.78},
 {name:'Kék obszervatórium',r:8.2,pillars:14,arch:3.6,twist:.41,metal:.56},
 {name:'Arany fénykert',r:7.6,pillars:16,arch:3.0,twist:.63,metal:.50},
 {name:'Csend galériája',r:8.1,pillars:8,arch:3.5,twist:.35,metal:.32},
 {name:'Áramlás pavilonja',r:7.5,pillars:12,arch:3.7,twist:.77,metal:.65},
 {name:'Rétegzett tudástér',r:7.9,pillars:14,arch:3.4,twist:.19,metal:.70}
];
function architecture(p){const s=styles[p.group]||styles[0];return {...s,r:s.r+(p.seed%13)*.025,twist:s.twist+p.phase*.07,arch:s.arch+(p.seed%7)*.035};}
function cameraView(state,aspect){
 const yaw=state.yaw,pitch=state.pitch;
 let eye,target;
 if(state.walk){eye=[state.x,1.05,state.z];target=add(eye,[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]);}
 else{const r=8.3/state.zoom;eye=[Math.sin(yaw)*r*Math.cos(pitch),.30+Math.sin(pitch)*r,Math.cos(yaw)*r*Math.cos(pitch)];target=[0,.05,0];}
 const f=unit(sub(target,eye)),right=unit(cross(f,[0,1,0])),up=cross(right,f),scale=1/Math.tan((aspect<.9?68:54)*Math.PI/360);
 return {eye,f,right,up,scale,aspect};
}
function project(v,cam,w,h){const d=sub(v,cam.eye),z=dot(d,cam.f);if(z<.2)return null;return{x:(.5+dot(d,cam.right)*cam.scale/(z*cam.aspect)*.5)*w,y:(.5-dot(d,cam.up)*cam.scale/z*.5)*h,z};}
function move(state,forward,side){const x=state.x+Math.sin(state.yaw)*forward+Math.cos(state.yaw)*side,z=state.z-Math.cos(state.yaw)*forward+Math.sin(state.yaw)*side;const d=Math.hypot(x,z),k=d>5.8?5.8/d:1;return {...state,x:x*k,z:z*k};}
function portals(links){return links.map((n,i)=>{const a=TAU*i/Math.max(1,links.length)+Math.PI*.20;return{id:n.id,color:n.szin,layer:n.reteg,angle:a,center:[Math.sin(a)*5.45,.05,Math.cos(a)*5.45]};});}
function builder(){const a=[];function tri(v,w,x,c,m,norm){const n=unit(cross(sub(w,v),sub(x,v)));for(const [i,p] of [v,w,x].entries()){const q=norm?norm[i]:n;a.push(...p,...q,...c,m);}}function quad(a,b,c,d,col,mat){tri(a,b,c,col,mat);tri(a,c,d,col,mat);}return{a,tri,quad};}
function tube(b,points,r,col,mat,sides=8){for(let i=0;i<points.length-1;i++){const p=points[i],q=points[i+1],dir=unit(sub(q,p)),u=unit(cross(dir,Math.abs(dir[1])>.9?[1,0,0]:[0,1,0])),v=cross(dir,u);for(let j=0;j<sides;j++){const a=j/sides*TAU,c=(j+1)/sides*TAU,off=t=>add(mul(u,Math.cos(t)*r),mul(v,Math.sin(t)*r));const oa=off(a),oc=off(c);b.quad(add(p,oa),add(q,oa),add(q,oc),add(p,oc),col,mat);}}}
function ring(b,r,y,col,mat,width=.025){tube(b,Array.from({length:97},(_,i)=>[Math.cos(i/96*TAU)*r,y,Math.sin(i/96*TAU)*r]),width,col,mat,6);}
function cylinder(b,r1,r2,y1,y2,col,mat,segments=48,cx=0,cz=0){for(let i=0;i<segments;i++){const a=i/segments*TAU,q=(i+1)/segments*TAU,A=[cx+r1*Math.cos(a),y1,cz+r1*Math.sin(a)],B=[cx+r1*Math.cos(q),y1,cz+r1*Math.sin(q)],C=[cx+r2*Math.cos(q),y2,cz+r2*Math.sin(q)],D=[cx+r2*Math.cos(a),y2,cz+r2*Math.sin(a)];b.quad(A,B,C,D,col,mat);b.tri([cx,y2,cz],D,C,col,mat);}}
function box(b,x,y,z,w,h,d,c,m){const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>[x+p[0]*w/2,y+p[1]*h/2,z+p[2]*d/2]);for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]])b.quad(...f.map(i=>v[i]),c,m);}
function environment(p,q){const b=builder(),a=architecture(p),accent=rgb(p.color),secondary=rgb(p.secondary),stone=[.075,.115,.16],bronze=mul(accent,.26);
 // Terraced plinth and concentric floor inlays.
 cylinder(b,1.35,1.35,-1.47,-1.18,stone,.42);cylinder(b,1.35,1.12,-1.18,-.99,bronze,.72);ring(b,1.14,-.98,accent,2,.021);
 for(let i=0;i<5;i++)ring(b,1.9+i*.65,-1.485,i===0?accent:mul(secondary,.56),i===0?2:.72,.012);
 for(let i=0;i<24;i++){const t=i*TAU/24; tube(b,[[Math.cos(t)*2,-1.48,Math.sin(t)*2],[Math.cos(t)*a.r,-1.48,Math.sin(t)*a.r]],.009,mul(secondary,.45),.6,4);}
 // Colonnade has seven families, with seeded rotation and dimensions.
 for(let i=0;i<a.pillars;i++){const t=i/a.pillars*TAU+a.twist,x=Math.cos(t)*a.r,z=Math.sin(t)*a.r;
  cylinder(b,.36,.25,-1.5,-1.14,bronze,.6,12,x,z);cylinder(b,.19,.24,-1.14,a.arch,stone,.52,8,x,z);cylinder(b,.25,.35,a.arch,a.arch+.18,bronze,.74,12,x,z);
  tube(b,[[x*.982,-.95,z*.982],[x*.982,a.arch-.16,z*.982]],.025,mul(accent,.76),2,5);
  const pts=Array.from({length:25},(_,j)=>{const angle=t+TAU/a.pillars*j/24;return[Math.cos(angle)*a.r,a.arch+Math.sin(j/24*Math.PI)*(.60+p.group*.055),Math.sin(angle)*a.r];});
  tube(b,pts,.09,bronze,.74,8);tube(b,pts.map(v=>[v[0]*.987,v[1]-.12,v[2]*.987]),.018,mul(accent,.70),2,5);
 }
 for(let i=0;i<3;i++)ring(b,a.r-i*.62,a.arch+.38+i*.26,mul(secondary,.65),i===1?2:.63,.035);
 // Suspended light halo.
 ring(b,2.55,3.55,accent,2,.035);ring(b,2.72,3.63,secondary,.7,.03);
 for(let i=0;i<12;i++){const t=i*TAU/12;box(b,Math.sin(t)*2.6,3.59,Math.cos(t)*2.6,.09,.16,.09,accent,2);}
 return b.a;}
function sculptures(mesh,p){const b=builder(),r=builder(),color=rgb(p.color),scale=1.38;
 const norm=new Map(),key=p=>p.map(x=>Math.round(x*1e5)).join(',');
 for(const tri of mesh){const a=tri.map(v=>[v.x,v.y,v.z]),n=unit(cross(sub(a[1],a[0]),sub(a[2],a[0])));for(const v of a){const k=key(v);norm.set(k,add(norm.get(k)||[0,0,0],n));}}
 for(const tri of mesh){const v=tri.map(v=>[v.x,v.y,v.z]),pts=v.map(v=>[v[0]*scale,v[1]*scale+.40,v[2]*scale]),ns=v.map(v=>unit(norm.get(key(v))));b.tri(...pts,color,architecture(p).metal,ns);r.tri(...pts.map(v=>[v[0],-3-v[1],v[2]]),mul(color,.42),.55,ns.map(n=>[n[0],-n[1],n[2]]));}
 return{body:b.a,reflection:r.a};}
function gates(items){const b=builder();for(const p of items){const rad=unit([p.center[0],0,p.center[2]]),tangent=[rad[2],0,-rad[0]],c=rgb(p.color),v=(x,y)=>add(p.center,add(mul(tangent,x),[0,y,0]));
 const pts=[v(-.48,-1.49),...Array.from({length:25},(_,j)=>{const a=Math.PI-j/24*Math.PI;return v(Math.cos(a)*.48,.21+Math.sin(a)*.58);}),v(.48,-1.49)];tube(b,pts,.075,mul(c,.7),.68,8);tube(b,pts,.025,c,2,6);b.quad(v(-.38,-1.43),v(.38,-1.43),v(.38,.17),v(-.38,.17),mul(c,.22),.15);ringGate(b,v,c);}
 return b.a;}
function ringGate(b,v,c){const points=Array.from({length:33},(_,i)=>v(Math.cos(i/32*TAU)*.15,-.27+Math.sin(i/32*TAU)*.15));tube(b,points,.025,c,2,6);}
function processGeometry(stage,variant,p){const b=builder(),c=rgb(p.color),secondary=rgb(p.secondary),pts=[[-2.25,.25,0],[0,variant?1.05:-.16,0],[2.25,.25,0]];
 for(let i=0;i<3;i++){const [x,y,z]=pts[i];cylinder(b,i===stage?.39:.30,i===stage?.39:.30,y-.28,y+.28,i===stage?c:secondary,i===stage?2:.7,24,x,z);ring(b,.2,y,secondary,.5,.007);}
 for(let i=0;i<2;i++){const a=pts[i],d=pts[i+1];tube(b,Array.from({length:25},(_,j)=>{const t=j/24;return add(add(mul(a,1-t),mul(d,t)),[0,Math.sin(t*Math.PI)*.34,0]);}),.055,i<stage?c:mul(secondary,.52),i<stage?2:.6,8);}
 return b.a;}
const VS='precision mediump float;attribute vec3 aPos,aNormal,aColor;attribute float aMat;uniform vec3 uEye,uRight,uUp,uForward;uniform float uScale,uAspect;varying vec3 vPos,vNormal,vColor;varying float vMat,vDepth;void main(){vec3 d=aPos-uEye;float z=dot(d,uForward);gl_Position=vec4(dot(d,uRight)*uScale/uAspect,dot(d,uUp)*uScale,1.009*z-.402,z);vPos=aPos;vNormal=aNormal;vColor=aColor;vMat=aMat;vDepth=z;}';
const FS='precision mediump float;uniform vec3 uEye,uAccent;uniform float uAlpha,uFloor,uLight;varying vec3 vPos,vNormal,vColor;varying float vMat,vDepth;void main(){vec3 N=normalize(vNormal);vec3 V=normalize(uEye-vPos);if(dot(N,V)<0.0)N=-N;vec3 L=normalize(vec3(-2.8,5.3,3.6)-vPos);vec3 R=normalize(vec3(4.,2.,-3.)-vPos);float diff=max(dot(N,L),0.0);float rim=pow(1.0-max(dot(N,V),0.0),2.7);float spec=pow(max(dot(N,normalize(L+V)),0.0),mix(12.,80.,clamp(vMat,0.,1.)));float edge=pow(max(dot(N,normalize(R+V)),0.0),18.);vec3 col=vColor*(.24+.80*diff)+vec3(.95,.90,.78)*spec*(.25+.75*clamp(vMat,0.,1.))+uAccent*(.19*rim+.25*edge);if(vMat>1.5)col=vColor*1.25+vec3(.13);if(uFloor>.5){float radius=length(vPos.xz);float pool=exp(-radius*radius*.10);float line=step(.987,abs(sin(vPos.x*3.14159)*sin(vPos.z*3.14159)));col+=uAccent*(.095*pool+.017*line);}float fog=1.0-exp(-max(vDepth-3.,0.)*.035);col=mix(col,col*.70+vec3(.30,.34,.38),uLight*.85);col=mix(col,mix(vec3(.019,.033,.052),vec3(.76,.82,.88),uLight),fog);col=pow(max(col,vec3(0.)),vec3(.78));gl_FragColor=vec4(col,uAlpha);}';
function create(canvas,node,p,mesh,links,onPick,reduced,onLost,light=false){
 let gl;try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});}catch(e){}if(!gl){canvas.dataset.fallbackReason='WebGL unavailable';return null;}
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const reason=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(reason||'shader');}return s;};
 let program,vs,fs;try{vs=shader(gl.VERTEX_SHADER,VS);fs=shader(gl.FRAGMENT_SHADER,FS);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'link');}catch(e){if(program)gl.deleteProgram(program);if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);canvas.dataset.fallbackReason=String(e.message||e);return null;}gl.deleteShader(vs);gl.deleteShader(fs);
 const att=['aPos','aNormal','aColor','aMat'].map(x=>gl.getAttribLocation(program,x)),u=Object.fromEntries(['uEye','uRight','uUp','uForward','uScale','uAspect','uAccent','uAlpha','uFloor','uLight'].map(x=>[x,gl.getUniformLocation(program,x)]));
 const buffer=a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return{b,count:a.length/10};},remove=x=>{if(x)gl.deleteBuffer(x.b);};
 const s=sculptures(mesh,p),walls=buffer(environment(p)),body=buffer(s.body),reflection=buffer(s.reflection);
 const f=builder();f.quad([-12,-1.5,-12],[12,-1.5,-12],[12,-1.5,12],[-12,-1.5,12],[.037,.065,.09],.74);const floor=buffer(f.a);
 let portalBuffer=null,processBuffer=null,visible=[],mode='form',processStage=0,variant=0,dead=false,raf=0,start=null,flight=!reduced,state={yaw:.22,pitch:.16,zoom:1,walk:false,x:0,z:5.4},drag=null,screen=[];
 function rebuild(){remove(portalBuffer);visible=mode==='links'?portals(links):mode==='deep'?portals(links.filter(n=>['erzes','jelenseg','minta','gyoker'].indexOf(n.reteg)>p.layer)):[];portalBuffer=buffer(gates(visible));}
 rebuild();
 function drawBuffer(x,alpha=1,isFloor=0){if(!x||!x.count)return;gl.bindBuffer(gl.ARRAY_BUFFER,x.b);[3,3,3,1].forEach((size,i)=>{gl.enableVertexAttribArray(att[i]);gl.vertexAttribPointer(att[i],size,gl.FLOAT,false,40,[0,12,24,36][i]);});gl.uniform1f(u.uAlpha,alpha);gl.uniform1f(u.uFloor,isFloor);gl.drawArrays(gl.TRIANGLES,0,x.count);}
 function schedule(){if(!dead&&!raf)raf=requestAnimationFrame(draw);}
 function draw(now){raf=0;if(dead||!canvas.isConnected||gl.isContextLost())return;const r=canvas.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,w<500?1.25:1.75);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}if(start===null)start=now;const t=flight?clamp((now-start)/820,0,1):1,ease=1-Math.pow(1-t,3),temp=flight?{...state,yaw:state.yaw-.52*(1-ease),zoom:state.zoom*(.83+.17*ease)}:state,cam=cameraView(temp,w/h);
 gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(light?.76:.014,light?.82:.025,light?.88:.042,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);
 for(const [k,v] of [['uEye',cam.eye],['uRight',cam.right],['uUp',cam.up],['uForward',cam.f],['uAccent',rgb(p.color)]])gl.uniform3fv(u[k],v);gl.uniform1f(u.uLight,light?1:0);gl.uniform1f(u.uScale,cam.scale);gl.uniform1f(u.uAspect,cam.aspect);
 if(mode!=='process')drawBuffer(reflection);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);drawBuffer(floor,.82,1);gl.disable(gl.BLEND);drawBuffer(walls);if(mode==='process')drawBuffer(processBuffer);else drawBuffer(body);drawBuffer(portalBuffer);
 screen=visible.map(g=>({id:g.id,p:project(g.center,cam,w,h)})).filter(g=>g.p&&g.p.x>=0&&g.p.x<=w&&g.p.y>=0&&g.p.y<=h).sort((a,b)=>a.p.z-b.p.z);
 Object.assign(canvas.dataset,{renderer:'webgl',theme:light?'light':'dark',facets:String((walls.count+body.count+portalBuffer.count)/3),mode,links:String(visible.length),yaw:String(state.yaw),flying:String(t<1),concept:node.id,camera:state.walk?'walk':'orbit',position:[state.x,state.z].map(x=>x.toFixed(2)).join(','),architecture:architecture(p).name,draw:String((+canvas.dataset.draw||0)+1)});
 if(t<1)schedule();else flight=false;}
 const down=e=>{drag={x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture?.(e.pointerId);};const pointer=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved||=Math.abs(dx)+Math.abs(dy)>2;state.yaw+=dx*.008;state.pitch=clamp(state.pitch+dy*.004,-.36,.55);drag.x=e.clientX;drag.y=e.clientY;flight=false;schedule();};const up=e=>{if(drag&&!drag.moved){const r=canvas.getBoundingClientRect(),hit=screen.find(g=>Math.hypot(g.p.x-(e.clientX-r.left),g.p.y-(e.clientY-r.top))<Math.max(19,125/g.p.z));if(hit)onPick(hit.id);}drag=null;};const cancel=()=>{drag=null;};const lost=e=>{e.preventDefault();onLost?.();};const events=[['pointerdown',down],['pointermove',pointer],['pointerup',up],['pointercancel',cancel],['webglcontextlost',lost]];for(const [n,f] of events)canvas.addEventListener(n,f);const ro=new ResizeObserver(schedule);ro.observe(canvas);schedule();
 return {renderer:'webgl',rotate(v){state.yaw+=v;flight=false;schedule();},setZoom(v){state.zoom=clamp(v,.65,1.32);if(state.walk){state=move(state,(v-1)*.7,0);}schedule();},reset(){state={yaw:.22,pitch:.16,zoom:1,walk:false,x:0,z:5.4};flight=false;schedule();},setMode(v){mode=v;rebuild();schedule();},setWalk(v){state.walk=v;state.yaw=v?0:.22;state.pitch=v?0:.16;state.x=0;state.z=5.4;flight=false;schedule();},move(f,s){if(state.walk){state=move(state,f,s);schedule();}},setProcess(s,v){processStage=s;variant=v;remove(processBuffer);processBuffer=buffer(processGeometry(processStage,variant,p));schedule();},destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();for(const [n,f] of events)canvas.removeEventListener(n,f);for(const b of [walls,body,reflection,floor,portalBuffer,processBuffer])remove(b);gl.deleteProgram(program);}};
}
const api={architecture,cameraView,project,move,portals,environment,sculptures,gates,processGeometry,create};root.ImmersiveUniverse=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
