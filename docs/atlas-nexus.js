/* Atlas Nexus – real undirected graph traversal and a projected 3D installation.
   The four levels are educational groupings, not causal stages. */
(function(root){
'use strict';
const LEVELS=['erzes','jelenseg','minta','gyoker'],LABELS=['Érzések','Jelenségek','Minták','Gyökerek'],TONES=['#94e0d2','#a6c5ff','#d5b5f7','#f2ca89'];
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function shortestPath(nodes,edges,from,to){
 const ids=new Set(nodes.map(n=>n.id));if(!ids.has(from)||!ids.has(to))return [];
 if(from===to)return[from];const map=new Map([...ids].map(id=>[id,[]]));
 for(const e of edges){if(!Array.isArray(e)||e.length!==2)continue;const[a,b]=e;if(a!==b&&ids.has(a)&&ids.has(b)){map.get(a).push(b);map.get(b).push(a);}}
 const prev=new Map([[from,null]]),queue=[from];
 for(let i=0;i<queue.length;i++){const a=queue[i];for(const b of map.get(a).slice().sort()){if(prev.has(b))continue;prev.set(b,a);if(b===to){const p=[b];while(prev.get(p[0])!==null)p.unshift(prev.get(p[0]));return p;}queue.push(b);}}
 return[];
}
function layout(nodes){
 const out=[];
 LEVELS.forEach((level,j)=>{const items=nodes.filter(n=>n.reteg===level).slice().sort((a,b)=>a.id.localeCompare(b.id));const rings=items.length>18?2:1;
  items.forEach((n,i)=>{const outer=rings===2&&i>=Math.ceil(items.length*.44),count=rings===1?items.length:outer?items.length-Math.ceil(items.length*.44):Math.ceil(items.length*.44),index=outer?i-Math.ceil(items.length*.44):i;
   const a=2*Math.PI*index/count+j*.52+(outer?.16:0),r=rings===1?[2.48,3.55,3.05,2.1][j]:outer?3.55:1.9;
   out.push({id:n.id,name:n.cim,color:n.szin,layer:j,x:Math.cos(a)*r,y:2.55-j*1.7+Math.sin(a*3+j)*.10,z:Math.sin(a)*r});
  });
 });return out;
}
function project(v,w,h,yaw,pitch,zoom=1){
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x=v.x*ca-v.z*sa,z=v.x*sa+v.z*ca,y=v.y*cp-z*sp,zz=v.y*sp+z*cp,depth=11+zz;
 if(depth<.5)return null;const f=Math.min(w,h)*1.45*zoom;return{x:w/2+x*f/depth,y:h/2-y*f/depth,z:depth,scale:11/depth};
}
function cleanIds(value,nodes){const known=new Set(nodes.map(n=>n.id)),seen=new Set();return(Array.isArray(value)?value:[]).filter(id=>typeof id==='string'&&known.has(id)&&!seen.has(id)&&(seen.add(id),true));}
function create(canvas,nodes,edges,onPick){
 const ctx=canvas.getContext('2d');const points=layout(nodes),known=new Set(points.map(n=>n.id));let yaw=.50,pitch=.29,zoom=1,route=[],from='',to='',filter=null,hot=null,last=[],drag=null,stopped=false,frame=0;
 const schedule=()=>{if(!frame&&!stopped)frame=requestAnimationFrame(draw);};
 function draw(){
  frame=0;if(!ctx||stopped||!canvas.isConnected)return;const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const position=p=>project(p,w,h,yaw,pitch,zoom),routeMap=new Map(route.map((id,i)=>[id,i]));
  const glow=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.47);glow.addColorStop(0,'#1c344b60');glow.addColorStop(1,'#020a1100');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  // Four engraved horizontal gallery planes; all geometry rotates together.
  for(let j=0;j<4;j++){const r=[2.6,3.72,3.22,2.25][j];for(let k=0;k<2;k++){ctx.beginPath();for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,p=position({x:Math.cos(a)*(r+k*.24),y:2.55-j*1.7,z:Math.sin(a)*(r+k*.24)});if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
    ctx.strokeStyle=TONES[j]+(k?'23':'52');ctx.lineWidth=k?1:1.35;ctx.stroke();}
   const q=position({x:0,y:2.55-j*1.7,z:0});ctx.beginPath();ctx.arc(q.x,q.y,2.2,0,Math.PI*2);ctx.fillStyle=TONES[j];ctx.fill();
  }
  const projections=new Map(points.map(n=>[n.id,{...position(n),node:n}]));
  for(const [a,b] of edges){const A=projections.get(a),B=projections.get(b);if(!A||!B)continue;const ia=routeMap.get(a),ib=routeMap.get(b),on=ia!==undefined&&ib!==undefined&&Math.abs(ia-ib)===1,near=hot&&(hot===a||hot===b),muted=filter&&!(filter.has(a)&&filter.has(b));ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.strokeStyle=on?'#ecd28f':near?'#b8e4ed90':muted?'#52667b12':'#94aecb27';ctx.lineWidth=on?2.8:near?1.6:.7;ctx.stroke();}
  last=[...projections.values()].sort((a,b)=>b.z-a.z);
  for(const p of last){const n=p.node,i=routeMap.get(n.id),chosen=n.id===from||n.id===to,active=chosen||i!==undefined||n.id===hot,dim=filter&&!filter.has(n.id)&&!active;const r=clamp((active?6.4:3.2)*p.scale*zoom,2.4,11);
   const c=active?'#f4d493':n.color||TONES[n.layer];ctx.save();ctx.globalAlpha=dim?.23:1;
   let g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*3.1);g.addColorStop(0,c+'b0');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(p.x-r*3.1,p.y-r*3.1,r*6.2,r*6.2);
   ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=active?'#fff5cf':'#f0f8ff70';ctx.lineWidth=active?1.5:.65;ctx.stroke();
   if(i!==undefined){ctx.font='700 '+Math.max(9,r*1.45)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#18202a';ctx.fillText(String(i+1),p.x,p.y);}
   ctx.restore();p.r=r;
  }
  canvas.dataset.nodes=String(points.length);canvas.dataset.edges=String(edges.length);canvas.dataset.yaw=String(yaw);canvas.dataset.path=String(route.length);
 }
 function hit(e){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,dd=Infinity;for(const p of last.slice().reverse()){const d=Math.hypot(p.x-x,p.y-y);if(d<Math.max(11,p.r+4)&&d<dd){best=p.node;dd=d;}}return best;}
 function down(e){drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};try{canvas.setPointerCapture(e.pointerId);}catch(err){}}
 function move(e){if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(drag.moved){yaw=drag.yaw+dx*.009;pitch=clamp(drag.pitch+dy*.007,-.85,.85);schedule();}}else if(e.pointerType==='mouse'){const n=hit(e);const next=n?n.id:null;if(next!==hot){hot=next;schedule();}}}
 function up(e){if(!drag)return;if(!drag.moved){const n=hit(e);if(n&&known.has(n.id))onPick(n.id);}drag=null;}
 function cancel(){drag=null;hot=null;schedule();}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);function leave(){if(!drag){hot=null;schedule();}}canvas.addEventListener('pointerleave',leave);
 const obs=new ResizeObserver(schedule);obs.observe(canvas);schedule();
 return {update(val){route=val.route||[];from=val.from||'';to=val.to||'';filter=val.filter||null;schedule();},rotate(d){yaw+=d; schedule();},setZoom(v){zoom=clamp(v,.72,1.3);schedule();},reset(){yaw=.50;pitch=.29;zoom=1;schedule();},destroy(){stopped=true;cancelAnimationFrame(frame);obs.disconnect();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('pointerleave',leave);}};
}
const api={LEVELS,LABELS,TONES,shortestPath,layout,project,cleanIds,create};if(typeof module!=='undefined')module.exports=api;else root.AtlasNexus=api;
})(typeof window!=='undefined'?window:globalThis);
