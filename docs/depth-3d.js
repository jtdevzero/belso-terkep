/* Belső térkép – dependency-free WebGL spatial graph.
   World coordinates and identical CPU projection for accessible labels.
   The four planes indicate exploration order, not causal certainty. */
(function(root){
'use strict';
const STEP=7, DIST=5.8, FOCAL=1.15;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n)=>{let h=Math.sin(n*127.1+311.7)*43758.5453;return h-Math.floor(h);};
function project(p,camera,width,height){
 const z=p.z-camera.z, x=p.x-camera.x, y=p.y-camera.y;
 if(z<=.45)return null;
 const f=Math.min(width,height)*FOCAL;
 return {x:width/2+x*f/z,y:height/2-y*f/z,z,scale:DIST/z};
}
function color(hex){const n=parseInt(String(hex).replace('#',''),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];}
function positions(items,layer,width,height,cols){
 const rows=Math.ceil(items.length/cols), f=Math.min(width,height)*FOCAL;
 return items.map((n,i)=>{
  const row=Math.floor(i/cols), col=i%cols, count=Math.min(cols,items.length-row*cols);
  const x=(col-(count-1)/2)*width/cols*.89, y=((rows-1)/2-row)*height/Math.max(1,rows)*.78+Math.min(16,height*.075);
  const z=layer*STEP+(hash(i+layer*31)-.5)*.8, scale=(DIST+z-layer*STEP)/f;
  return {id:n.id,x:x*scale,y:y*scale,z,c:color(n.szin),layer,highlight:!!n.highlight};
 });
}
const VS='attribute vec3 aPos;attribute vec4 aColor;attribute float aSize;uniform vec3 uCamera;uniform vec2 uSize;uniform float uDpr;varying vec4 vColor;void main(){vec3 p=aPos-uCamera;float z=p.z;float focal=min(uSize.x,uSize.y)*1.15;vec2 screen=p.xy*focal/max(z,.45);gl_Position=vec4(screen.x/(uSize.x*.5),screen.y/(uSize.y*.5),clamp(z/90.,0.,.99),1.);float fade=smoothstep(.45,1.8,z);vColor=vec4(aColor.rgb,aColor.a*fade);if(z<=.45){gl_Position=vec4(3.,3.,1.,1.);}gl_PointSize=clamp(aSize*5.8/max(z,.45)*uDpr,1.,96.); }';
const FS='precision mediump float;varying vec4 vColor;uniform float uPoints;void main(){if(uPoints>.5){vec2 xy=gl_PointCoord-.5;float r=length(xy)*2.;if(r>1.)discard;float glow=exp(-r*r*5.)*(1.-smoothstep(.72,1.,r));float core=1.-smoothstep(.07,.22,r);gl_FragColor=vec4(mix(vColor.rgb,vec3(.95,.99,1.),core*.9),vColor.a*max(glow*.72,core));}else{gl_FragColor=vColor;}}';
function makeGL(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const a=shader(gl.VERTEX_SHADER,VS),b=shader(gl.FRAGMENT_SHADER,FS),p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.deleteShader(a);gl.deleteShader(b);gl.useProgram(p);
 const attrs=['aPos','aColor','aSize'].map(k=>gl.getAttribLocation(p,k));const unis=['uCamera','uSize','uDpr','uPoints'].map(k=>gl.getUniformLocation(p,k));const buffers=[gl.createBuffer(),gl.createBuffer()];
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
 function upload(which,values){gl.bindBuffer(gl.ARRAY_BUFFER,buffers[which]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STATIC_DRAW);}
 function draw(which,count,mode,cam,w,h,dpr){
  if(!count)return;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buffers[which]);
  [[3,0],[4,12],[1,28]].forEach(([n,off],i)=>{gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],n,gl.FLOAT,false,32,off);});
  gl.uniform3f(unis[0],cam.x,cam.y,cam.z);gl.uniform2f(unis[1],w,h);gl.uniform1f(unis[2],dpr);gl.uniform1f(unis[3],mode===gl.POINTS?1:0);gl.drawArrays(mode,0,count);
 }
 return {gl,upload,draw};
}
function create(canvas,grid){
 const scene=canvas.parentElement;
 let gpu=null, lost=false, request=0, data=null, width=0,height=0,dpr=1,points=0,lines=0, nodes=[], labels=new Map(), depth=0, target={x:0,y:0,z:-DIST}, cam={...target}, visible=false, reduced=matchMedia('(prefers-reduced-motion: reduce)'), drag=null;
 const mode=()=>gpu&&!lost?'webgl':'flat';
 const setMode=()=>{scene.dataset.renderer=mode();};
 try{gpu=makeGL(canvas);}catch(e){gpu=null;}setMode();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;setMode();});
 canvas.addEventListener('webglcontextrestored',()=>{try{gpu=makeGL(canvas);lost=!gpu;}catch(e){gpu=null;lost=true;}setMode();rebuild();schedule();});
 function rebuild(){
  if(!data||!visible)return;
  width=scene.clientWidth;height=scene.clientHeight;if(!width||!height)return;
  dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  nodes=data.layers.flatMap((layer,i)=>positions(layer,i,width,height,data.cols));
  labels=new Map(Array.from(grid.querySelectorAll('[data-node]')).map(b=>[b.dataset.node,b]));
  if(!gpu||lost)return;
  const ps=[],ls=[],map=new Map(nodes.map(n=>[n.id,n]));
  const put=(arr,p,c,alpha,size)=>arr.push(p.x,p.y,p.z,c[0],c[1],c[2],alpha,size);
  // A deterministic star field occupying the same 3D volume as the graph.
  for(let i=0;i<850;i++){const z=-2+hash(i+1000)*33, x=(hash(i+2000)-.5)*32,y=(hash(i+3000)-.5)*24;const tone=hash(i+4000);put(ps,{x,y,z},[.32+tone*.36,.49+tone*.36,.68+tone*.24],.28+hash(i+5000)*.40,2.4+hash(i+6000)*4);}
  // Each plane is outlined without suggesting causal hierarchy.
  const palette=data.colors.map(color);
  for(let i=0;i<4;i++){const c=palette[i],z=i*STEP;
   for(let ring=1;ring<=3;ring++){const r=ring*1.65;for(let j=0;j<90;j++){const a=j*Math.PI*2/90,b=(j+1)*Math.PI*2/90;put(ls,{x:Math.cos(a)*r,y:Math.sin(a)*r*.78,z},c,i===data.index?.36:.15,1);put(ls,{x:Math.cos(b)*r,y:Math.sin(b)*r*.78,z},c,i===data.index?.36:.15,1);}}
  }
  for(const [a,b] of data.edges){const A=map.get(a),B=map.get(b);if(!A||!B)continue;const on=A.layer===data.index||B.layer===data.index;const alpha=on?.48:.12;put(ls,A,A.c,alpha,1);put(ls,B,B.c,alpha,1);}
  for(const p of nodes){const active=p.layer===data.index;put(ps,p,p.highlight?[1,.8,.42]:p.c,active?1:.53,active?(p.highlight?77:62):34);}
  points=ps.length/8;lines=ls.length/8;gpu.upload(0,ps);gpu.upload(1,ls);
  gpu.gl.viewport(0,0,canvas.width,canvas.height);
 }
 function updateLabels(){
  if(!gpu||lost)return;
  for(const n of nodes){const label=labels.get(n.id);if(!label)continue;const p=project(n,cam,width,height);if(!p){label.style.visibility='hidden';continue;}
   label.style.visibility='visible';label.style.left=clamp(p.x,Math.min(62,width*.22),width-Math.min(62,width*.22))+'px';label.style.top=clamp(p.y+28,24,height-25)+'px';
  }
 }
 function frame(){
  request=0;if(!visible||!gpu||lost||!width||!height)return;
  const k=reduced.matches?1:.14;cam.x+=(target.x-cam.x)*k;cam.y+=(target.y-cam.y)*k;cam.z+=(target.z-cam.z)*k;
  const gl=gpu.gl;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gpu.draw(1,lines,gl.LINES,cam,width,height,dpr);gpu.draw(0,points,gl.POINTS,cam,width,height,dpr);updateLabels();
  if(Math.abs(cam.x-target.x)+Math.abs(cam.y-target.y)+Math.abs(cam.z-target.z)>.002)schedule();
 }
 function schedule(){if(!request&&visible&&gpu&&!lost)request=requestAnimationFrame(frame);}
 function setDepth(p,snap=false){depth=clamp(p,0,3);target.z=depth*STEP-DIST;if(snap||reduced.matches)cam.z=target.z;schedule();}
 function setData(value){data=value;rebuild();schedule();}
 function setVisible(v){visible=v;if(v){rebuild();schedule();}else{cancelAnimationFrame(request);request=0;}}
 function rotate(dx,dy){if(reduced.matches)return;target.x=clamp(dx,-.65,.65);target.y=clamp(dy,-.40,.40);schedule();}
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!drag){const r=canvas.getBoundingClientRect();rotate((e.clientX-r.left-r.width/2)/r.width*.75,-(e.clientY-r.top-r.height/2)/r.height*.5);}else if(drag&&e.pointerId===drag.id){rotate(drag.x+(e.clientX-drag.sx)*.005,drag.y-(e.clientY-drag.sy)*.005);}});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){drag={id:e.pointerId,x:target.x,y:target.y,sx:e.clientX,sy:e.clientY};canvas.setPointerCapture(e.pointerId);}});
 function release(){drag=null;rotate(0,0);}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('pointerleave',()=>{if(!drag)release();});
 new ResizeObserver(()=>{rebuild();schedule();}).observe(scene);
 reduced.addEventListener('change',()=>{if(reduced.matches){target.x=target.y=0;cam={...target};}schedule();});
 return {setData,setDepth,setVisible,mode,project, get depth(){return depth;}};
}
root.DepthScene={create,project,positions,color,STEP,DIST};
if(typeof module!=='undefined')module.exports=root.DepthScene;
})(typeof window!=='undefined'?window:globalThis);
