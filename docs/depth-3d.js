/* Belső térkép – dependency-free WebGL spatial graph.
   World coordinates and identical CPU projection for accessible labels.
   The four planes indicate exploration order, not causal certainty. */
(function(root){
'use strict';
const STEP=7, DIST=5.8, FOCAL=1.15;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n)=>{let h=Math.sin(n*127.1+311.7)*43758.5453;return h-Math.floor(h);};
const WORLDS=Object.freeze({
 atlas:{name:'Belső univerzum',short:'Teljes térkép',accent:'#93e3df',secondary:'#7898ff',fog:'#133b4b',pattern:'orbit',seed:11},
 onbecsules:{name:'Tükörkamra',short:'Önbecsülés',accent:'#f3ce88',secondary:'#cba1ff',fog:'#52351d',pattern:'mirror',seed:23},
 kapcsolatok:{name:'Kettős csillagmező',short:'Kapcsolatok',accent:'#f6a8bb',secondary:'#7fe5e0',fog:'#51253e',pattern:'binary',seed:37},
 'hatarok-duh':{name:'Határvonalak',short:'Határok és düh',accent:'#ffbd83',secondary:'#ed795f',fog:'#582c24',pattern:'shield',seed:51},
 'szorongas-biztonsag':{name:'Lélegző horizont',short:'Szorongás és biztonság',accent:'#94d8ff',secondary:'#98edcc',fog:'#153d60',pattern:'wave',seed:67},
 veszteseg:{name:'Nyitott pályák',short:'Veszteség és újrakezdés',accent:'#c9d6ff',secondary:'#d8b8ec',fog:'#2b3456',pattern:'spiral',seed:83},
 'ertelem-orom':{name:'Fénykert',short:'Öröm és értelem',accent:'#a8edbd',secondary:'#f4d786',fog:'#1a523d',pattern:'bloom',seed:97},
 energia:{name:'Áramlási mező',short:'Energia és kiégés',accent:'#d2b4ff',secondary:'#ff9fce',fog:'#43296a',pattern:'helix',seed:113},
'szulo-kamasz':{name:'Nemzedékek csillagívei',short:'Családban, kamasszal',accent:'#8de6bd',secondary:'#edc58e',fog:'#174d46',pattern:'kinship',seed:131}
});
const getWorld=id=>WORLDS[id]||WORLDS.atlas;
function worldPath(kind,t,track=1){
 const a=t*Math.PI*2,r=track*1.35;
 switch(kind){
 case 'mirror': {const sign=track%2?1:-1;return {x:sign*(1.15+Math.cos(a)*r*.8),y:Math.sin(a)*r*1.05,z:Math.sin(a*2)*.5+track*.15};}
 case 'binary':return {x:(track===2?1:-1)*1.6+Math.cos(a)*r*.9,y:Math.sin(a)*r*.75,z:Math.cos(a)*.55};
 case 'shield':return {x:Math.sin(a)*r*(.8+.2*Math.cos(a)),y:Math.cos(a)*r*.8,z:Math.sin(a*2)*.22};
 case 'wave':return {x:(t-.5)*11,y:Math.sin(a+track*.75)*r*.37+(track-2)*.9,z:Math.cos(a*1.5+track)*.9};
 case 'spiral':{const a=t*Math.PI*3.2+track*.4;const rr=.5+t*r*1.4;return{x:Math.cos(a)*rr,y:Math.sin(a)*rr*.74,z:(t-.5)*1.7};}
 case 'bloom':{const rr=r*(.76+.24*Math.cos(a*5+track*.7));return{x:Math.cos(a)*rr,y:Math.sin(a)*rr*.83,z:Math.sin(a*5)*.45};}
 case 'kinship':{const q=a+track*.36,rr=1.3+.32*track;return{x:(track%2?-.9:.9)+rr*Math.cos(q)+.42*Math.cos(2*q),y:rr*Math.sin(q)*.77+.30*Math.sin(3*q),z:Math.sin(q*2+track)*.62+track*.19};}
 case 'helix':return {x:(t-.5)*10,y:Math.sin(a*1.8+track*Math.PI*.7)*r*.43,z:Math.cos(a*1.8+track*Math.PI*.7)*1.15};
 default:{const rr=r*(.94+.06*Math.sin(a*3+track));return{x:Math.cos(a)*rr,y:Math.sin(a)*rr*.77,z:Math.sin(a+track)*.33};}
 }
}
function curve(a,b,t){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z, bend=Math.min(.52,Math.hypot(dx,dy)*.12);const u=t*(1-t)*4;
 return {x:a.x+dx*t-dy*bend*u*.22,y:a.y+dy*t+dx*bend*u*.22,z:a.z+dz*t+u*.36};
}

// Each gallery is a softly lit sculpture; the shape is a metaphor, never a data edge.
// Build genuine 3D surfaces, with a different spatial composition at every depth.
function sculpturePoint(pattern,layer,t,side,track=1){
 const a=t*Math.PI*2, b=side*Math.PI*2, base=worldPath(pattern,t,track);
 const tilt=[.14,.36,.63,.88][layer], weave=Math.sin(a*(layer+1)+track*.9);
 const r=[.16,.22,.28,.34][layer]*(1+.28*weave), ox=base.x*.84, oy=base.y*.84;
 const x=ox+Math.cos(b)*r*Math.cos(a),y=oy+Math.cos(b)*r*Math.sin(a);
 return {x:x+Math.sin(a*2+layer)*.18,y:y*Math.cos(tilt)-base.z*Math.sin(tilt)*.48,
 z:layer*STEP+2.6+y*Math.sin(tilt)+base.z*Math.cos(tilt)+Math.sin(b)*r+weave*.26};
}
function sculptureGeometry(pattern,layer,segments=48,sides=8){
 const out=[];
 // Facets are given physical normals so the highlight is coherent, not random.
 const sub=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z];
 const shade=(a,b,c)=>{const u=sub(b,a),v=sub(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;
 return .20+.80*Math.abs((n[0]*-.45+n[1]*.70+n[2]*-.55)/len);};
 const tri=(a,b,c)=>out.push({a,b,c,light:shade(a,b,c)});
 for(let track=1;track<=2;track++)for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
  const a=sculpturePoint(pattern,layer,i/segments,j/sides,track),b=sculpturePoint(pattern,layer,(i+1)/segments,j/sides,track),c=sculpturePoint(pattern,layer,(i+1)/segments,(j+1)/sides,track),d=sculpturePoint(pattern,layer,i/segments,(j+1)/sides,track);
  tri(a,b,c);tri(a,c,d);
 }
 return out;
}
function journeyCamera(z){const p=clamp((z+DIST)/STEP,0,3),phase=p%1,s=Math.sin(phase*Math.PI);return{x:Math.sin(p*Math.PI)*.34*s,y:Math.sin(phase*Math.PI*2)*.13*s,zoom:1-.12*s};}

// Deterministic exhibit geometry. Family denotes exploration layer; variations
// identify a concept, not its seriousness, diagnosis or psychological ranking.
function conceptSeed(id){let h=2166136261;for(const c of String(id)){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;}
function conceptMesh(id,layer,res=16){
 const seed=conceptSeed(id),a=hash(seed),b=hash(seed+17),lobes=3+Math.floor(hash(seed+23)*5),tilt=(a-.5)*1.5;
 const out=[],sides=Math.max(6,Math.round(res/2));
 function shape(u,v){
  const t=u*Math.PI*2,p=v*Math.PI*2;let x,y,z;
  if(layer===0){const lat=p/2,r=.70+.24*Math.cos(t*lobes+lat*3)*Math.sin(lat)**2+.13*b;x=r*Math.sin(lat)*Math.cos(t);y=r*Math.cos(lat);z=r*Math.sin(lat)*Math.sin(t);}
  else if(layer===1){const rr=.63+.12*Math.cos(lobes*t)+(.22+.07*b)*Math.cos(p);x=rr*Math.cos(t);y=rr*Math.sin(t);z=(.22+.07*b)*Math.sin(p)+.16*Math.sin(t*lobes+a*6);}
  else if(layer===2){const rr=.59+.22*Math.cos(t*2+a*6)+.19*Math.cos(p);x=rr*Math.cos(t);y=rr*Math.sin(t);z=.31*Math.sin(t*2+a*6)+.19*Math.sin(p);}
  else{const lat=p/2,rr=(.58+.18*Math.cos(t*lobes)+.12*b)*Math.sin(lat);x=rr*Math.cos(t);y=Math.cos(lat)*(.88+.24*a);z=rr*Math.sin(t);}
  const c=Math.cos(tilt),q=Math.sin(tilt);return{x:x*c-z*q,y:y*(.85+.22*b),z:x*q+z*c};
 }
 const tri=(a,b,c)=>{const u=[b.x-a.x,b.y-a.y,b.z-a.z],v=[c.x-a.x,c.y-a.y,c.z-a.z],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;out.push({a,b,c,light:.22+.78*Math.abs((n[0]*-.45+n[1]*.70+n[2]*-.55)/l)});};
 for(let i=0;i<res;i++)for(let j=0;j<sides;j++){
  const a=shape(i/res,j/sides),b=shape((i+1)/res,j/sides),c=shape((i+1)/res,(j+1)/sides),d=shape(i/res,(j+1)/sides);tri(a,b,c);tri(a,c,d);
 }
 return out;
}
// Four material families, with diffuse shading, specular highlights and a rim.
// These are optical metaphors, not properties of the psychological concepts.
function materialShade(rgb,layer,a,b,c){
 const u=[b.x-a.x,b.y-a.y,b.z-a.z],v=[c.x-a.x,c.y-a.y,c.z-a.z],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
 const normal=n.map(v=>v/l),facing=Math.abs(normal[2]),diffuse=Math.abs(normal[0]*-.45+normal[1]*.70-normal[2]*.55),spec=Math.pow(Math.abs(normal[0]*-.23+normal[1]*.36-normal[2]*.90),[15,22,10,7][layer]),rim=Math.pow(1-facing,2);
 const base=[.26,.28,.31,.36][layer],shine=[.44,.60,.34,.19][layer];
 return rgb.map((v,i)=>clamp(.035+v*(base+.60*diffuse)+shine*spec+.13*rim+(i===2?.025:0),0,1));
}
// Compact, accessible exhibit canvas uses the same mesh and true perspective.
function drawExhibit(canvas,id,layer,hex){
 const ctx=canvas.getContext('2d');if(!ctx)return()=>{};
 const mesh=conceptMesh(id,layer,40),rgb=color(hex),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const size=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));};
 let raf=0,start=null,stopped=false,angle=.32;
 function draw(a){const w=canvas.width,h=canvas.height,center={x:w*.5,y:h*.5},scale=Math.min(w,h)*.42,ca=Math.cos(a),sa=Math.sin(a);
  ctx.clearRect(0,0,w,h);const glow=ctx.createRadialGradient(center.x,center.y,0,center.x,center.y,h*.58);glow.addColorStop(0,'rgba('+rgb.map(v=>Math.round(v*255)).join(',')+',.25)');glow.addColorStop(1,'rgba(4,11,22,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  const rotate=p=>{const x=p.x*ca-p.z*sa,z=p.x*sa+p.z*ca, y=p.y*.94-z*.34,zz=p.y*.34+z*.94,k=3.4/(3.4+zz);return{x:center.x+x*scale*k,y:center.y-y*scale*k,z:zz,world:{x,y,z:zz}};};
  const faces=mesh.map(f=>{const a=rotate(f.a),b=rotate(f.b),c=rotate(f.c);return{a,b,c,z:(a.z+b.z+c.z)/3,col:materialShade(rgb,layer,a.world,b.world,c.world)};}).sort((a,b)=>b.z-a.z);
  for(const f of faces){const col=f.col.map(v=>Math.round(v*255));ctx.beginPath();ctx.moveTo(f.a.x,f.a.y);ctx.lineTo(f.b.x,f.b.y);ctx.lineTo(f.c.x,f.c.y);ctx.closePath();ctx.fillStyle='rgb('+col.join(',')+')';ctx.fill();ctx.strokeStyle='rgba('+col.map(v=>Math.min(255,v+12)).join(',')+',.18)';ctx.lineWidth=.6;ctx.stroke();}
  ctx.strokeStyle='rgba('+rgb.map(v=>Math.round(v*255)).join(',')+',.35)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(center.x,center.y+h*.31,scale*.92,h*.08,0,0,Math.PI*2);ctx.stroke();
 }
 function tick(now){if(stopped||!canvas.isConnected)return;if(start===null)start=now;const t=clamp((now-start)/1350,0,1);angle=.32+t*1.05;draw(angle);if(t<1&&!reduce.matches)raf=requestAnimationFrame(tick);}
 const observer=new ResizeObserver(()=>{size();draw(angle);});observer.observe(canvas);size();draw(angle);if(!reduce.matches)raf=requestAnimationFrame(tick);
 return()=>{stopped=true;cancelAnimationFrame(raf);observer.disconnect();};
}

function project(p,camera,width,height){
 const z=p.z-camera.z, x=p.x-camera.x, y=p.y-camera.y;
 if(z<=.45)return null;
 const f=Math.min(width,height)*FOCAL*(camera.zoom||1);
 return {x:width/2+x*f/z,y:height/2-y*f/z,z,scale:DIST/z};
}
function color(hex){const n=parseInt(String(hex).replace('#',''),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];}
function positions(items,layer,width,height,cols,worldId="atlas"){
 const w=getWorld(worldId);
 const rows=Math.ceil(items.length/cols), f=Math.min(width,height)*FOCAL;
 return items.map((n,i)=>{
  const row=Math.floor(i/cols), col=i%cols, count=Math.min(cols,items.length-row*cols);
  const seed=w.seed+layer*31+i*13, desktop=cols>2;
  const jitterX=(hash(seed)-.5)*width/cols*(desktop?.16:.035);
  const jitterY=(hash(seed+4)-.5)*height/Math.max(1,rows)*(desktop?.21:.07);
  const x=(col-(count-1)/2)*width/cols*.85+jitterX;
  const y=((rows-1)/2-row)*height/Math.max(1,rows)*.78+Math.min(16,height*.075)+jitterY;
  const z=layer*STEP+(hash(seed+7)-.5)*1.5, scale=(DIST+z-layer*STEP)/f;
  return {id:n.id,x:x*scale,y:y*scale,z,c:color(n.szin),layer,highlight:!!n.highlight};
 });
}
const VS='attribute vec3 aPos;attribute vec4 aColor;attribute float aSize;uniform vec3 uCamera;uniform vec2 uSize;uniform float uDpr;uniform float uZoom;varying vec4 vColor;void main(){vec3 p=aPos-uCamera;float z=p.z;float focal=min(uSize.x,uSize.y)*1.15*uZoom;vec2 screen=p.xy*focal/(uSize*.5);gl_Position=vec4(screen.x,screen.y,z-.9,z);float fade=smoothstep(.45,1.8,z);vColor=vec4(aColor.rgb,aColor.a*fade);gl_PointSize=clamp(aSize*5.8/max(z,.45)*uDpr,1.,160.); }';
const FS='precision mediump float;varying vec4 vColor;uniform float uPoints;uniform float uLight;void main(){vec3 base=mix(vColor.rgb,vColor.rgb*.5,uLight);float boost=1.+.9*uLight;if(uPoints>1.5){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float density=exp(-r*r*5.5)*(1.-smoothstep(.65,1.,r));gl_FragColor=vec4(base,min(1.,vColor.a*density*boost*(1.-.45*uLight)));return;}if(uPoints>.5){vec2 xy=gl_PointCoord-.5;float r=length(xy)*2.;if(r>1.)discard;float glow=exp(-r*r*5.)*(1.-smoothstep(.72,1.,r));float core=1.-smoothstep(.07,.22,r);gl_FragColor=vec4(mix(base,mix(vec3(.95,.99,1.),base*.6,uLight),core*.9),min(1.,vColor.a*max(glow*.72,core)*boost));}else{gl_FragColor=vec4(base,min(1.,vColor.a*(1.+.6*uLight)));}}';
function makeGL(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const a=shader(gl.VERTEX_SHADER,VS),b=shader(gl.FRAGMENT_SHADER,FS),p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.deleteShader(a);gl.deleteShader(b);gl.useProgram(p);
 const attrs=['aPos','aColor','aSize'].map(k=>gl.getAttribLocation(p,k));const unis=['uCamera','uSize','uDpr','uPoints','uZoom','uLight'].map(k=>gl.getUniformLocation(p,k));const buffers=Array.from({length:5},()=>gl.createBuffer());
 const api={gl,light:false};function blend(){gl.blendFuncSeparate(gl.SRC_ALPHA,api.light?gl.ONE_MINUS_SRC_ALPHA:gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}api.blend=blend;gl.enable(gl.BLEND);blend();gl.disable(gl.DEPTH_TEST);
 function upload(which,values){gl.bindBuffer(gl.ARRAY_BUFFER,buffers[which]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STATIC_DRAW);}
 function draw(which,count,mode,cam,w,h,dpr,pointMode=0){
  if(!count)return;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buffers[which]);
  [[3,0],[4,12],[1,28]].forEach(([n,off],i)=>{gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],n,gl.FLOAT,false,32,off);});
  gl.uniform3f(unis[0],cam.x,cam.y,cam.z);gl.uniform2f(unis[1],w,h);gl.uniform1f(unis[2],dpr);gl.uniform1f(unis[3],pointMode);gl.uniform1f(unis[4],cam.zoom||1);gl.uniform1f(unis[5],api.light?1:0);gl.drawArrays(mode,0,count);
 }
 api.upload=upload;api.draw=draw;return api;
}
function create(canvas,grid){
 const scene=canvas.parentElement;
 let gpu=null, lost=false, request=0, data=null, width=0,height=0,dpr=1,points=0,lines=0, facets=0, mist=0, objects=0, pointValues=[],lineValues=[],facetValues=[],mistValues=[],objectValues=[], nodes=[], labels=new Map(), depth=0, target={x:0,y:0,z:-DIST}, cam={...target}, renderCam={...target,zoom:1}, flightStart=null, lastFrame=0, visible=false, reduced=matchMedia('(prefers-reduced-motion: reduce)'), drag=null, focusId=null, focusAmount=0, focusX=0, focusY=0, light=false, quality="auto", resolvedQuality="full", exhibits=0;
 const fallback=document.createElement('canvas');fallback.setAttribute('aria-hidden','true');scene.insertBefore(fallback,canvas);
 let cpu=null;try{cpu=fallback.getContext('2d');}catch(e){}
 const mode=()=>gpu&&!lost?'webgl':cpu?'projected':'flat';
 const setMode=()=>{scene.dataset.renderer=mode();fallback.style.display=mode()==='projected'?'block':'none';canvas.style.opacity=mode()==='projected'?'0':'1';};
 try{gpu=makeGL(canvas);if(gpu)gpu.light=light;}catch(e){gpu=null;}setMode();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;setMode();rebuild();schedule();});
 canvas.addEventListener('webglcontextrestored',()=>{try{gpu=makeGL(canvas);if(gpu)gpu.light=light;lost=!gpu;}catch(e){gpu=null;lost=true;}setMode();rebuild();schedule();});
 function rebuild(){
  if(!data||!visible)return;
  width=scene.clientWidth;height=scene.clientHeight;if(!width||!height)return;
  resolvedQuality=quality==="auto"?(mode()==="projected"||width<480||(navigator.hardwareConcurrency||8)<4?"eco":"full"):quality;
  scene.dataset.quality=resolvedQuality;dpr=Math.min(devicePixelRatio||1,resolvedQuality==="eco"?1.25:2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);fallback.width=canvas.width;fallback.height=canvas.height;
  nodes=data.layers.flatMap((layer,i)=>positions(layer,i,width,height,data.cols,data.world));
  labels=new Map(Array.from(grid.querySelectorAll('[data-node]')).map(b=>[b.dataset.node,b]));
  if(mode()==='flat')return;
  const ps=[],ls=[],fs=[],ms=[],os=[],map=new Map(nodes.map(n=>[n.id,n]));
  const put=(arr,p,c,alpha,size)=>arr.push(p.x,p.y,p.z,c[0],c[1],c[2],alpha,size);
  // The environment is decorative; only data edges connect the real concepts.
  const w=getWorld(data.world), accent=color(w.accent), secondary=color(w.secondary), routeIndex=new Map((data.route||[]).map((id,i)=>[id,i])), routeColor=color("#efcd85");
  for(let i=0;i<(resolvedQuality==="eco"?220:420);i++){
   const k=i+w.seed*101, tone=hash(k+4000), z=-2+hash(k+1000)*33, x=(hash(k+2000)-.5)*30,y=(hash(k+3000)-.5)*21;
   const c=accent.map((v,j)=>v*.35+secondary[j]*.35+.16*tone);
   put(ps,{x,y,z},c,.18+hash(k+5000)*.35,2.1+hash(k+6000)*3.5);
  }
  const palette=data.colors.map(color);
  // Large soft depth-billboards approximate illuminated mist without an expensive ray marcher.
  for(let layer=0;layer<4;layer++){
   if(Math.abs(layer-data.index)>1)continue;
   for(let j=0;j<(resolvedQuality==="eco"?12:20);j++){
    const seed=w.seed*503+layer*151+j*7,a=hash(seed)*Math.PI*2,r=1.2+hash(seed+1)*3.2;
    const c=accent.map((v,k)=>(v*.48+secondary[k]*.52)*.85);
    put(ms,{x:Math.cos(a)*r,y:Math.sin(a)*r*.64,z:layer*STEP+1.2+hash(seed+2)*3},c,.10+hash(seed+3)*.10,84+hash(seed+4)*76);
   }
   for(const f of sculptureGeometry(w.pattern,layer,resolvedQuality==="eco"?24:48,resolvedQuality==="eco"?6:8)){
    const c=accent.map((v,k)=>(v*.65+secondary[k]*.35)*(.44+.56*f.light));
    const opacity=(layer===data.index?.085:.028)*(.45+.55*f.light);
    for(const v of [f.a,f.b,f.c])put(fs,v,c,opacity,1);
   }
  }
  // Apertures between the four rooms make the vertical journey spatially continuous.
  for(let layer=0;layer<3;layer++)for(let j=0;j<72;j++){
   const ring=t=>{const a=t*Math.PI*2,rr=3.1+.08*Math.sin(a*6+layer);return{x:Math.cos(a)*rr,y:Math.sin(a)*rr*.74,z:(layer+.58)*STEP+Math.sin(a)*.33};};
   put(ls,ring(j/72),secondary,.16,1);put(ls,ring((j+1)/72),secondary,.16,1);
  }
  for(let i=0;i<4;i++){const c=palette[i].map((v,j)=>v*.4+accent[j]*.6),z=i*STEP;
   for(let track=1;track<=3;track++){for(let j=0;j<68;j++){if(j%7===6)continue;const a=worldPath(w.pattern,j/68,track),b=worldPath(w.pattern,(j+1)/68,track);a.z+=z;b.z+=z;
     put(ls,a,c,i===data.index?.16:.035,1);put(ls,b,c,i===data.index?.16:.035,1);}}
  }
  for(const [a,b] of data.edges){const A=map.get(a),B=map.get(b);if(!A||!B)continue;const on=A.layer===data.index||B.layer===data.index, emphasized=A.highlight&&B.highlight;
    const ai=routeIndex.get(a),bi=routeIndex.get(b),onRoute=ai!==undefined&&bi!==undefined&&Math.abs(ai-bi)===1;const alpha=onRoute?.92:emphasized?.50:on?.21:.035;
    for(let i=0;i<6;i++){const t=i/6,u=(i+1)/6;put(ls,curve(A,B,t),onRoute?routeColor:A.c.map((v,j)=>v+(B.c[j]-v)*t),alpha,1);put(ls,curve(A,B,u),onRoute?routeColor:A.c.map((v,j)=>v+(B.c[j]-v)*u),alpha,1);}
  }
  exhibits=0;
  for(const p of nodes){const active=p.layer===data.index,c=routeIndex.has(p.id)?routeColor:p.highlight?accent:p.c;put(ps,p,c,active?.68:.36,active?58:25);
   if(!active)continue;
   exhibits++;
   const scale=(DIST+p.z-data.index*STEP)/(Math.min(width,height)*FOCAL)*Math.min(23,height/Math.ceil(data.layers[data.index].length/data.cols)*.19);
   const vtx=v=>({x:p.x+v.x*scale,y:p.y+v.y*scale,z:p.z+v.z*scale});
   for(const f of conceptMesh(p.id,p.layer,resolvedQuality==="eco"?10:16)){
    const col=materialShade(c,p.layer,f.a,f.b,f.c);
    for(const v of [f.a,f.b,f.c])put(os,vtx(v),col,1,1);
   }
  }
  points=ps.length/8;lines=ls.length/8;facets=fs.length/8;mist=ms.length/8;objects=os.length/8;pointValues=ps;lineValues=ls;facetValues=fs;mistValues=ms;objectValues=os;if(gpu&&!lost){gpu.upload(0,ps);gpu.upload(1,ls);gpu.upload(2,fs);gpu.upload(3,ms);gpu.upload(4,os);gpu.gl.viewport(0,0,canvas.width,canvas.height);}
 }
 function updateLabels(){
  if(mode()==='flat')return;
  for(const n of nodes){const label=labels.get(n.id);if(!label)continue;const settled=!focusId&&focusAmount<.01&&flightStart===null&&Math.abs(cam.z-(data.index*STEP-DIST))<.035;const labelCamera=settled?{x:cam.x*.25,y:cam.y*.25,z:data.index*STEP-DIST,zoom:1}:{x:0,y:0,z:data.index*STEP-DIST,zoom:1};const p=project(n,labelCamera,width,height);if(!p){label.style.visibility='hidden';continue;}
   label.style.visibility='visible';label.dataset.focus=String(n.id===focusId);const hw=Math.min(width/2,label.offsetWidth/2+3),hh=Math.min(height/2,label.offsetHeight/2+3);label.style.left=clamp(p.x,hw,width-hw)+'px';label.style.top=clamp(p.y+28,hh,height-hh)+'px';
  }
 }
 // Software projection uses the same scene, camera and geometry as WebGL.
 function drawProjected(){
  cpu.setTransform(dpr,0,0,dpr,0,0);cpu.clearRect(0,0,width,height);cpu.globalCompositeOperation=light?'source-over':'lighter';
  const dk=light?.5:1,rgb=(a,i,alpha)=>'rgba('+Math.round(a[i+3]*255*dk)+','+Math.round(a[i+4]*255*dk)+','+Math.round(a[i+5]*255*dk)+','+Math.max(0,Math.min(1,alpha*(light?1.25:1)))+')';
  const p=(a,i)=>project({x:a[i],y:a[i+1],z:a[i+2]},renderCam,width,height);
  for(let i=0;i<mistValues.length;i+=8){const a=p(mistValues,i);if(!a)continue;const r=clamp(mistValues[i+7]*a.scale*.54,1,100);if(a.x<-r||a.x>width+r||a.y<-r||a.y>height+r)continue;const g=cpu.createRadialGradient(a.x,a.y,0,a.x,a.y,r);g.addColorStop(0,rgb(mistValues,i,mistValues[i+6]));g.addColorStop(1,rgb(mistValues,i,0));cpu.fillStyle=g;cpu.fillRect(a.x-r,a.y-r,r*2,r*2);}
  for(let i=0;i<facetValues.length;i+=24){const a=p(facetValues,i),b=p(facetValues,i+8),c=p(facetValues,i+16);if(!a||!b||!c)continue;if(Math.max(a.x,b.x,c.x)<0||Math.min(a.x,b.x,c.x)>width||Math.max(a.y,b.y,c.y)<0||Math.min(a.y,b.y,c.y)>height)continue;cpu.fillStyle=rgb(facetValues,i,facetValues[i+6]);cpu.beginPath();cpu.moveTo(a.x,a.y);cpu.lineTo(b.x,b.y);cpu.lineTo(c.x,c.y);cpu.closePath();cpu.fill();}
  for(let i=0;i<lineValues.length;i+=16){const a=p(lineValues,i),b=p(lineValues,i+8);if(!a||!b)continue;cpu.strokeStyle=rgb(lineValues,i,lineValues[i+6]*.76);cpu.lineWidth=.85;cpu.beginPath();cpu.moveTo(a.x,a.y);cpu.lineTo(b.x,b.y);cpu.stroke();}
  for(let i=0;i<pointValues.length;i+=8){const a=p(pointValues,i);if(!a||a.x<-50||a.y<-50||a.x>width+50||a.y>height+50)continue;const r=clamp(pointValues[i+7]*a.scale*.33,.5,34);const alpha=pointValues[i+6];if(r>3){const g=cpu.createRadialGradient(a.x,a.y,0,a.x,a.y,r);g.addColorStop(0,light?'rgba(20,40,60,'+alpha+')':'rgba(239,251,255,'+alpha+')');g.addColorStop(.15,rgb(pointValues,i,alpha*.85));g.addColorStop(1,rgb(pointValues,i,0));cpu.fillStyle=g;}else cpu.fillStyle=rgb(pointValues,i,alpha*.7);cpu.beginPath();cpu.arc(a.x,a.y,r,0,Math.PI*2);cpu.fill();}
  cpu.globalCompositeOperation='source-over';
  const faces=[];for(let i=0;i<objectValues.length;i+=24){const a=p(objectValues,i),b=p(objectValues,i+8),c=p(objectValues,i+16);if(a&&b&&c)faces.push({a,b,c,i,z:a.z+b.z+c.z});}faces.sort((a,b)=>b.z-a.z);
  for(const f of faces){cpu.fillStyle=rgb(objectValues,f.i,1);cpu.beginPath();cpu.moveTo(f.a.x,f.a.y);cpu.lineTo(f.b.x,f.b.y);cpu.lineTo(f.c.x,f.c.y);cpu.closePath();cpu.fill();}
 }
 function frame(now){
  request=0;if(!visible||mode()==='flat'||!width||!height)return;
  const dt=lastFrame?clamp(now-lastFrame,1,50):16.7;lastFrame=now;const k=reduced.matches?1:1-Math.exp(-dt/105);cam.x+=(target.x-cam.x)*k;cam.y+=(target.y-cam.y)*k;cam.z+=(target.z-cam.z)*k;
  const progress=flightStart===null||reduced.matches?1:clamp((now-flightStart)/1050,0,1), envelope=Math.sin(Math.PI*progress);
  const travel=reduced.matches?{x:0,y:0,zoom:1}:journeyCamera(cam.z);renderCam={x:cam.x+travel.x+envelope*.26,y:cam.y+travel.y+envelope*.12,z:cam.z,zoom:travel.zoom*(1-.17*envelope)};
  if(progress===1)flightStart=null;
  const focal=nodes.find(n=>n.id===focusId&&n.layer===data.index),desired=focal&&!reduced.matches?1:0;focusAmount+=(desired-focusAmount)*(reduced.matches?1:k);
  if(focal){focusX=focal.x*.38+width/Math.min(width,height)*.26;focusY=focal.y*.24;}if(focusAmount>.001){renderCam.x+=focusX*focusAmount;renderCam.y+=focusY*focusAmount;renderCam.zoom*=1+.20*focusAmount;}
  scene.style.setProperty('--label-settle',String(reduced.matches?1:1-.42*Math.sin(Math.PI*((clamp((cam.z+DIST)/STEP,0,3))%1))));
  if(gpu&&!lost){const gl=gpu.gl;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gpu.draw(3,mist,gl.POINTS,renderCam,width,height,dpr,2);gpu.draw(2,facets,gl.TRIANGLES,renderCam,width,height,dpr);gpu.draw(1,lines,gl.LINES,renderCam,width,height,dpr);gpu.draw(0,points,gl.POINTS,renderCam,width,height,dpr,1);gl.enable(gl.DEPTH_TEST);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gpu.draw(4,objects,gl.TRIANGLES,renderCam,width,height,dpr);gl.disable(gl.DEPTH_TEST);gpu.blend();}else drawProjected();updateLabels();
  if(Math.abs(cam.x-target.x)+Math.abs(cam.y-target.y)+Math.abs(cam.z-target.z)>.002||flightStart!==null||Math.abs(desired-focusAmount)>.002)schedule();
 }
 function schedule(){if(!request&&visible&&mode()!=='flat')request=requestAnimationFrame(frame);}
 function setDepth(p,snap=false){depth=clamp(p,0,3);target.z=depth*STEP-DIST;if(snap||reduced.matches){cam.z=target.z;lastFrame=0;}schedule();}
 function setData(value){
  const changed=data&&data.world!==value.world;
  if(changed&&!reduced.matches)flightStart=performance.now();else if(reduced.matches)flightStart=null;
  data=value;rebuild();schedule();
 }
 function setFocus(id){focusId=id||null;scene.dataset.focus=focusId||"";if(!id){target.x=target.y=0;}schedule();}
 function setLight(v){light=!!v;if(gpu)gpu.light=light;schedule();}
 function setQuality(q){quality=["auto","full","eco"].includes(q)?q:"auto";rebuild();schedule();}
 function setVisible(v){visible=v;if(v){rebuild();schedule();}else{cancelAnimationFrame(request);request=0;}}
 function rotate(dx,dy){if(reduced.matches||focusId)return;target.x=clamp(dx,-.65,.65);target.y=clamp(dy,-.40,.40);schedule();}
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!drag){const r=canvas.getBoundingClientRect();rotate((e.clientX-r.left-r.width/2)/r.width*.75,-(e.clientY-r.top-r.height/2)/r.height*.5);}else if(drag&&e.pointerId===drag.id){rotate(drag.x+(e.clientX-drag.sx)*.005,drag.y-(e.clientY-drag.sy)*.005);}});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){drag={id:e.pointerId,x:target.x,y:target.y,sx:e.clientX,sy:e.clientY};canvas.setPointerCapture(e.pointerId);}});
 function release(){drag=null;rotate(0,0);}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('pointerleave',()=>{if(!drag)release();});
 new ResizeObserver(()=>{rebuild();schedule();}).observe(scene);
 reduced.addEventListener('change',()=>{if(reduced.matches){target.x=target.y=0;cam={...target};}schedule();});
 return {setData,setDepth,setVisible,setFocus,setQuality,setLight,mode,project,get flying(){return flightStart!==null;},get depth(){return depth;},get cameraDepth(){return (cam.z+DIST)/STEP;},get sceneStats(){return {facets:(facets+objects)/3,mist,points,lines:lines/2,exhibits,quality:resolvedQuality};},get focus(){return focusId;},get focusAmount(){return focusAmount;}};
}
root.DepthScene={create,project,positions,color,STEP,DIST,WORLDS,getWorld,worldPath,curve,sculpturePoint,sculptureGeometry,journeyCamera,conceptMesh,conceptSeed,drawExhibit,materialShade};
if(typeof module!=='undefined')module.exports=root.DepthScene;
})(typeof window!=='undefined'?window:globalThis);




