/* Living Mind 9 – artistic spatial metaphors and real graph-based exploration.
   No psychological scores, causal inferences or personal data transmission. */
(function(root){
'use strict';
const LEVELS=['erzes','jelenseg','minta','gyoker'];
const titles={
bizalom:'Két egymásba fonódó ív',szakitas:'Szétváló, de még rezgő ívek','munka-es-onertek':'Mérlegen billenő fény','penz-es-szorongas':'Megfogyó fénytartalék','kapcsolati-kommunikacio':'Hidat építő fénycsóvák','valtozas-es-bizonytalansag':'Átrendeződő csillagmező','dackorszak-es-duh':'Túlcsorduló kis lámpás','esti-szorongas':'Alkonyi árnyékok és kis fény','uj-testver-erkezese':'Új fény a családi körben','nehez-beszelgetesek':'Óvatosan nyíló kapu','gyasz-gyerekkel':'Csendes, meleg fénypont','testkep-es-onkep':'Változó körvonalú tükör','alvas-es-hangulat':'Lassan áradó éjszakai fény','iskolai-nyomas':'Összeszoruló keretek','baratsag-es-kirekesztes':'Kívül rekedt fényszemcse',
 'kepernyoido-es-figyelem':'Szétszóródó fénycsóvák','vesztes-beletorodes':'Újra összeálló törésvonalak',testverfeltekenyseg:'Egy fényért versengő ívek','szulo-valas-es-kapcsolat':'Két külön pálya, közös csillag','szuloi-kimerultseg':'Lassan kifogyó lámpás','jo-szulo-nyomas':'Túl sok irányba húzó szál',fuggetlenedes:'Távolodó, de összekötött pályák',identitas:'Formát kereső fény',osszehasonlitas:'Szerkesztett kirakatfalak',hangulatingadozas:'Hullámzó fényfelszín',elengedes:'Szálló, könnyedülő gömbök',kibekules:'Újra összeérő ívek',duh:'Izzó, feszülő kristály',felelem:'Fényt kereső kapu',meglepetes:'Szétpattanó csillag',orom:'Felfelé nyíló virág',szomorusag:'Lebegő vízcseppek',undor:'Távolodó gyűrűk',varakozas:'Nyitott horizont',
bosszu:'Visszatérő spirál',bunt:'Két súly egyensúlya',buszkeseg:'Felfelé törő oszlop',csalodas:'Megszakadt ív',csodalat:'Sokszögű fénykorona',elutasitas:'Két elváló tér',empatia:'Egymást tükröző felületek',felteketenyseg:'Egymásra vetülő gyűrűk',fomo:'Elágazó ablakok',gyasz:'Üres középpont', 'gyozelmi-mamor':'Kitörő fénysáv',hala:'Fényből szövődő háló',igazsagerzet:'Mérlegelő szimmetria',irigyseg:'Párhuzamos tükrök',kiegeses:'Elvékonyodó fény',kivancsisag:'Nyíló hullámfront',lampalaz:'Keskeny fénynyaláb',magabiztossag:'Középponti oszlop',magany:'Magányos sziget',megbanas:'Visszahajló szalag',megkonnyebbules:'Szétoldódó gyűrű',megvetes:'Élesen elváló síkok',neheztel:'Rátekert szalag',nosztalgia:'Távoli fényrétegek',remeny:'Világító átjáró',stresszvalasz:'Elágazó impulzusok',szegyen:'Befelé forduló héj',szerelem:'Egymáshoz közelítő pályák','szorongas-formak':'Többféle hullámtér',szorongas:'Összehúzódó spirál','tarsas-szorongas':'Távoli csillagok és középpont',tulterheltseg:'Egymásra rétegződő formák',unalom:'Ismétlődő horizont',zavar:'Kereszteződő irányok',
asszertivitas:'Egyensúlyban álló kapuk','belso-kritikus':'Többszöröződő visszhang',halogatas:'Elhaladó pályák',hatarok:'Átjárható külső gyűrű',konfliktuskerules:'Egymást kerülő sávok','kotodesi-stilusok':'Különböző közelségi pályák',megallas:'Tér két mozdulat között','megfeleles-kenyszer':'Sokfelé húzó szálak',onegyuttereze:'Befogadó ívek',onertekeles:'Stabil középpont',perfekcionizmus:'Ismétlődő geometria',sema:'Rétegzett öntőforma',szeretetnyelvek:'Öt egymáshoz simuló út',
alapszuksegletek:'Alátámasztó gyökérháló',ertekek:'Iránytű a térben','erzelmi-tanulas':'Régi és új lenyomatok',hovatartozas:'Összekapcsolt szigetek',idegrendszer:'Elágazó fényháló',kontroll:'Két egymásba ágyazott kör','koragi-kotodes':'Mélyen összefonódó szálak',sebezhetoseg:'Nyitott kristályhéj'};
const groups=[
 ['bizalom','empatia','szerelem','onegyuttereze','hovatartozas','koragi-kotodes','kotodesi-stilusok','szeretetnyelvek','hala','fuggetlenedes','kapcsolati-kommunikacio','uj-testver-erkezese','nehez-beszelgetesek','baratsag-es-kirekesztes','testverfeltekenyseg'],
 ['duh','bosszu','megvetes','igazsagerzet','neheztel','asszertivitas','hatarok','undor','kibekules','dackorszak-es-duh'],
 ['felelem','lampalaz','elutasitas','szorongas','szorongas-formak','tarsas-szorongas','fomo','stresszvalasz','idegrendszer','kontroll'],
 ['orom','csodalat','gyozelmi-mamor','buszkeseg','kivancsisag','meglepetes','remeny','megkonnyebbules'],
 ['szomorusag','gyasz','magany','csalodas','nosztalgia','megbanas','bunt','szegyen','elengedes','hangulatingadozas','szakitas','gyasz-gyerekkel','vesztes-beletorodes','szulo-valas-es-kapcsolat'],
 ['varakozas','unalom','halogatas','kiegeses','tulterheltseg','zavar','konfliktuskerules','megallas','szuloi-kimerultseg','penz-es-szorongas','valtozas-es-bizonytalansag','esti-szorongas','alvas-es-hangulat','iskolai-nyomas','kepernyoido-es-figyelem'],
 ['onertekeles','belso-kritikus','magabiztossag','perfekcionizmus','megfeleles-kenyszer','sema','alapszuksegletek','ertekek','erzelmi-tanulas','sebezhetoseg','irigyseg','felteketenyseg','jo-szulo-nyomas','identitas','osszehasonlitas','munka-es-onertek','testkep-es-onkep']
];
const palettes=[['#77e4d7','#1b6d84'],['#ffb16e','#9f334a'],['#a3bcff','#5968bc'],['#ffe399','#ce8c40'],['#a8c9ef','#4d6897'],['#c4baef','#705fa5'],['#e1c4a4','#8265a2']];
function seed(id){let n=2166136261;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
function profile(n){const k=Math.max(0,groups.findIndex(g=>g.includes(n.id))),s=seed(n.id);return{title:titles[n.id]||n.cim,motif:motifFor(n.id),group:k,seed:s,color:palettes[k][0],secondary:palettes[k][1],lobes:3+s%5,phase:s%628/100,layer:Math.max(0,LEVELS.indexOf(n.reteg))};}
function neighbors(nodes,edges,id,mode='all'){const map=new Map(nodes.map(n=>[n.id,n])),a=map.get(id);if(!a)return[];const out=new Set();for(const [x,y] of edges){if(x===id&&y!==id&&map.has(y))out.add(y);if(y===id&&x!==id&&map.has(x))out.add(x);}return [...out].map(x=>map.get(x)).filter(n=>mode!=='deep'||LEVELS.indexOf(n.reteg)>LEVELS.indexOf(a.reteg)).sort((a,b)=>LEVELS.indexOf(a.reteg)-LEVELS.indexOf(b.reteg)||a.cim.localeCompare(b.cim,'hu'));}
function plan(nodes,edges,start,length=5,mode='deep',visited=[]){
 const map=new Map(nodes.map(n=>[n.id,n])),seen=new Set(visited);if(!map.has(start))return[];length=Math.max(2,Math.min(8,Math.floor(Number(length)||5)));
 const adj=new Map(nodes.map(n=>[n.id,neighbors(nodes,edges,n.id).map(x=>x.id)]));let beam=[{ids:[start],score:0}];
 for(let i=1;i<length;i++){const next=[];for(const p of beam){const a=p.ids.at(-1),layer=LEVELS.indexOf(map.get(a).reteg);for(const b of adj.get(a)){if(p.ids.includes(b))continue;const l=LEVELS.indexOf(map.get(b).reteg),newLayer=!p.ids.some(x=>map.get(x).reteg===map.get(b).reteg);const gain=mode==='deep'?(l>layer?4:l===layer?1:-1)+Number(newLayer)*2:mode==='new'?(seen.has(b)?0:5)+Number(newLayer):Number(newLayer)*4;next.push({ids:[...p.ids,b],score:p.score+gain});}}
 if(!next.length)break;beam=next.sort((a,b)=>b.score-a.score||a.ids.join('|').localeCompare(b.ids.join('|'))).slice(0,42);}
 return beam[0].ids;
}
function surface(p,u,v){const t=u*6.28318530718,q=v*6.28318530718,s=p.phase,m=p.lobes;let r,x,y,z;
 switch(p.group){
 case 0:r=.83+.24*Math.cos(q);x=r*Math.cos(t);y=.68*Math.sin(t)+.24*Math.sin(q);z=r*Math.sin(t)*.55+.33*Math.sin(t*2+s);break;
 case 1:r=(.78+.22*Math.cos(m*t+s))*Math.sin(q/2);x=r*Math.cos(t);z=r*Math.sin(t);y=Math.cos(q/2)*1.1+.2*Math.sin(m*t);break;
 case 2:r=.74+.25*Math.cos(q);x=r*Math.cos(t);y=r*Math.sin(t)*.93;z=.28*Math.sin(q)+.26*Math.sin(m*t+s);break;
 case 3:r=(.77+.22*Math.sin(m*t+s))*Math.sin(q/2);x=r*Math.cos(t);y=Math.cos(q/2)*(.89+.2*Math.sin(m*t));z=r*Math.sin(t);break;
 case 4:r=.57+.13*Math.cos(q)+.17*Math.sin(t*2+s);x=r*Math.cos(t);y=.95*Math.sin(t)+.16*Math.sin(q);z=r*Math.sin(t)*.53+.21*Math.cos(t*3);break;
 case 5:r=.67+.20*Math.cos(q);x=r*Math.cos(t)+.17*Math.sin(t*3+s);y=.85*Math.sin(t*2)+.18*Math.sin(q);z=r*Math.sin(t);break;
 default:r=(.65+.19*Math.cos(m*t+s))*Math.sin(q/2);x=r*Math.cos(t);y=Math.cos(q/2)*1.17;z=r*Math.sin(t)+.17*Math.sin(t*2)*Math.sin(q/2);
 }const variance=.88+.24*p.seed/4294967295;return{x:x*variance,y:y*(2-variance),z:z*(.92+.12*Math.sin(p.seed/4294967295*Math.PI))};
}
function geometry(p,segments=40,sides=16){const out=[];for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){let a=surface(p,i/segments,j/sides),b=surface(p,(i+1)/segments,j/sides),c=surface(p,(i+1)/segments,(j+1)/sides),d=surface(p,i/segments,(j+1)/sides);out.push([a,b,c],[a,c,d]);}return out;}
/* Curated sculptural motifs: shapes are artistic interpretations, not measurements. */
const motifs={
 weave:['bizalom','empatia','szerelem','koragi-kotodes','szeretetnyelvek','kibekules','hovatartozas','hala'],
 crystal:['duh','megvetes','undor','csodalat','sebezhetoseg','identitas'],
 arch:['felelem','remeny','asszertivitas','hatarok','kontroll','varakozas'],
 burst:['meglepetes','gyozelmi-mamor','kivancsisag','stresszvalasz','zavar'],
 bloom:['orom','megkonnyebbules','onegyuttereze'],
 droplet:['szomorusag','elengedes','gyasz','alvas-es-hangulat'],
 orbit:['felteketenyseg','fuggetlenedes','kotodesi-stilusok','tarsas-szorongas','testverfeltekenyseg','szulo-valas-es-kapcsolat','halogatas'],
 spiral:['bosszu','szorongas','neheztel','megbanas','belso-kritikus'],
 balance:['bunt','igazsagerzet','irigyseg','osszehasonlitas','onertekeles'],
 column:['buszkeseg','magabiztossag','ertekek','lampalaz'],
 split:['csalodas','elutasitas','konfliktuskerules','baratsag-es-kirekesztes','vesztes-beletorodes'],
 island:['magany','nosztalgia','unalom','kiegeses','szuloi-kimerultseg'],
 network:['alapszuksegletek','idegrendszer','erzelmi-tanulas','megfeleles-kenyszer','jo-szulo-nyomas','fomo','kepernyoido-es-figyelem'],
 shell:['szegyen','testkep-es-onkep','sema','perfekcionizmus','iskolai-nyomas'],
 wave:['szorongas-formak','hangulatingadozas','tulterheltseg','megallas']
};
const motifName={weave:'Fonat',crystal:'Kristály',arch:'Kapu',burst:'Fénykitörés',bloom:'Virág',droplet:'Csepp',orbit:'Pályák',spiral:'Spirál',balance:'Egyensúly',column:'Oszlop',split:'Nyitott ív',island:'Sziget',network:'Háló',shell:'Héj',wave:'Hullám'};
function motifFor(id){return Object.keys(motifs).find(k=>motifs[k].includes(id))||'wave';}
function exhibitGeometry(p,segments=40,sides=12){
 const out=[],T=Math.PI*2,phase=p.phase,variant=.88+.16*(p.seed/4294967295),kind=p.motif||'wave',v=(x,y,z)=>({x,y,z});
 const add=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z),mul=(a,n)=>v(a.x*n,a.y*n,a.z*n),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,cross=(a,b)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x),unit=a=>mul(a,1/(Math.hypot(a.x,a.y,a.z)||1));
 const rotate=q=>v((q.x*Math.cos(phase*.18)-q.z*Math.sin(phase*.18))*variant,q.y,q.x*Math.sin(phase*.18)+q.z*Math.cos(phase*.18));
 const tri=(a,b,c)=>out.push([rotate(a),rotate(b),rotate(c)]);
 function surfaceMesh(fn,seg=segments,side=sides){for(let i=0;i<seg;i++)for(let j=0;j<side;j++){const a=fn(i/seg,j/side),b=fn((i+1)/seg,j/side),c=fn((i+1)/seg,(j+1)/side),d=fn(i/seg,(j+1)/side);tri(a,b,c);tri(a,c,d);}}
 function tube(path,r=.1,closed=false,steps=segments){const pts=Array.from({length:steps+1},(_,i)=>path(i/steps));let normal=null;const rings=[];
  for(let i=0;i<=steps;i++){const tangent=unit(sub(pts[Math.min(steps,i+1)],pts[Math.max(0,i-1)]));let n=normal?sub(normal,mul(tangent,dot(normal,tangent))):cross(tangent,Math.abs(tangent.y)>.85?v(1,0,0):v(0,1,0));if(Math.hypot(n.x,n.y,n.z)<.001)n=cross(tangent,v(0,0,1));normal=unit(n);const b=cross(tangent,normal),radius=typeof r==='function'?r(i/steps):r;rings.push(Array.from({length:sides},(_,j)=>add(pts[i],add(mul(normal,radius*Math.cos(j/sides*T)),mul(b,radius*Math.sin(j/sides*T))))));}
  if(closed)rings[steps]=rings[0];
  for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const k=(j+1)%sides;tri(rings[i][j],rings[i+1][j],rings[i+1][k]);tri(rings[i][j],rings[i+1][k],rings[i][k]);}
  if(!closed)for(let j=0;j<sides;j++){const k=(j+1)%sides;tri(pts[0],rings[0][k],rings[0][j]);tri(pts[steps],rings[steps][j],rings[steps][k]);}
 }
 const circle=(cx=0,cy=0,cz=0,r=.6,tilt=0)=>t=>{const a=t*T;return v(cx+Math.cos(a)*r,cy+Math.sin(a)*r*Math.cos(tilt),cz+Math.sin(a)*r*Math.sin(tilt));};
 const sphere=(cx,cy,cz,rx,ry,rz)=>surfaceMesh((u,w)=>{const a=u*T,b=w*Math.PI;return v(cx+rx*Math.sin(b)*Math.cos(a),cy+ry*Math.cos(b),cz+rz*Math.sin(b)*Math.sin(a));},Math.max(12,Math.round(segments*.55)),sides);
 switch(kind){
 case 'weave':
  for(const sign of [-1,1])tube(t=>{const a=t*T;return v(.48*Math.cos(a)+sign*.26,.70*Math.sin(a),.28*Math.sin(2*a+sign*phase));},.105,true);break;
 case 'crystal':surfaceMesh((u,w)=>{const a=u*T,b=w*Math.PI,m=p.lobes,rr=(.64+.16*Math.cos(m*a+phase))*Math.sin(b);return v(rr*Math.cos(a),Math.cos(b)*.98+.11*Math.sin(m*a)*Math.sin(b),rr*Math.sin(a));},Math.max(segments,p.lobes*4),sides);break;
 case 'arch':for(const sign of [-1,1])tube(t=>{const a=Math.PI*t;return v(.68*Math.cos(a),-.77+1.52*Math.sin(a),sign*.24+.09*Math.sin(2*a+phase));},t=>.09+.035*Math.sin(t*Math.PI));break;
 case 'burst':
  sphere(0,0,0,.24,.25,.24);for(let i=0;i<p.lobes+4;i++){const a=i/(p.lobes+4)*T; tube(t=>v(Math.cos(a)*(.18+.64*t),.78*Math.sin(a)*t,.40*Math.sin(a*2+phase)*t),t=>.09*(1-t)+.014,false,12);}break;
 case 'bloom':
  sphere(0,-.25,0,.21,.26,.21);for(let i=0;i<p.lobes+2;i++){const a=i/(p.lobes+2)*T;tube(t=>{const r=.12+.65*Math.sin(Math.PI*t);return v(r*Math.cos(a),-.61+1.37*t,r*Math.sin(a));},t=>.055+.065*Math.sin(Math.PI*t),false,24);}break;
 case 'droplet':
  surfaceMesh((u,w)=>{const a=u*T,b=w*Math.PI,r=.51*Math.sin(b)*(.7+.4*(1-Math.cos(b)));return v(r*Math.cos(a),.9*Math.cos(b),r*Math.sin(a));});sphere(.48,-.48,.21,.15,.23,.15);break;
 case 'orbit':
  tube(circle(-.18,0,0,.65,.32+phase*.045),.085,true);tube(circle(.18,0,0,.61,-.95),.11,true);sphere(.16,.3,.04,.16,.16,.16);break;
 case 'spiral':
  tube(t=>{const a=t*T*1.65+phase,r=.10+.74*t;return v(r*Math.cos(a),r*Math.sin(a),-.42+.84*t);},t=>.14-.075*t);sphere(0,0,-.4,.15,.15,.15);break;
 case 'balance':
  tube(t=>v(0,-.8+1.5*t,0),.105,false,12);tube(t=>v(-.76+1.52*t,.43+.12*Math.sin(Math.PI*t+phase),0),.065,false,16);
  for(const sign of [-1,1]){tube(t=>v(sign*.62,.43-.48*t,0),.048,false,8);sphere(sign*.62,-.13,0,.25,.26,.25);}break;
 case 'column':
  surfaceMesh((u,w)=>{const a=u*T,y=-.91+1.8*w,r=(.28+.16*Math.sin(w*Math.PI))*(.87+.13*Math.cos(p.lobes*a+phase+w*T));return v(r*Math.cos(a+w*.8),y,r*Math.sin(a+w*.8));});sphere(0,.84,0,.24,.14,.24);break;
 case 'split':
  for(const sign of [-1,1])tube(t=>{const a=sign===1?-.82+1.62*t:Math.PI-.82+1.62*t;return v(.65*Math.cos(a)+sign*.18,.82*Math.sin(a),.17*Math.sin(a*2+phase));},.13,false,24);sphere(0,-.08,.12,.11,.14,.11);break;
 case 'island':
  sphere(0,-.65,0,.78,.22,.52);sphere(.04,.04,.08,.23,.65,.23);tube(circle(0,-.35,0,.60,Math.PI/2),.045,true);break;
 case 'network':
  sphere(0,0,0,.23,.23,.23);for(let i=0;i<p.lobes+4;i++){const a=i*T/(p.lobes+4),z=.52*Math.sin(a*2+phase),end=v(.70*Math.cos(a),.78*Math.sin(a),z);tube(t=>v(end.x*t,end.y*t,end.z*t+.16*Math.sin(t*Math.PI)),.046,false,14);sphere(end.x,end.y,end.z,.12,.12,.12);}break;
 case 'shell':
  for(let i=0;i<3;i++){const r=.34+i*.19;tube(t=>{const a=t*Math.PI*1.63+.2*i;return v(r*Math.cos(a),r*Math.sin(a)*1.12,.18*Math.sin(a*2+phase)+.12*i-.18);},.09,false,30);}sphere(0,0,0,.22,.30,.22);break;
 default:
  for(let i=0;i<3;i++)tube(t=>v(-.8+1.6*t,.37*Math.sin(t*T+phase+i*.8)+(i-1)*.43,.25*Math.cos(t*T+i)),.08,false,32);
 }
 return out;
}
function project(v,w,h,yaw,pitch,zoom){const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x=v.x*ca-v.z*sa,z=v.x*sa+v.z*ca,y=v.y*cp-z*sp,zz=v.y*sp+z*cp,depth=7+zz,f=Math.min(w,h)*2.12*zoom;if(depth<.4)return null;return{x:w/2+x*f/depth,y:h*.49-y*f/depth,z:depth,world:{x,y,z:zz},scale:7/depth};}
function rgb(hex){return[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function shade(a,b,c,base){const u=[b.x-a.x,b.y-a.y,b.z-a.z],v=[c.x-a.x,c.y-a.y,c.z-a.z],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,d=Math.abs((-.45*n[0]+.72*n[1]-.52*n[2])/l),s=Math.pow(Math.abs((-.18*n[0]+.36*n[1]-.91*n[2])/l),24);return 'rgb('+base.map(x=>Math.min(255,Math.round(13+x*(.17+.64*d)+100*s))).join(',')+')';}
function create(canvas,node,links,onPick,reduce){
 const ctx=canvas.getContext('2d');if(!ctx)return{destroy(){},rotate(){},setZoom(){},reset(){},setMode(){}};const p=profile(node),mesh=exhibitGeometry(p,44,16),base=rgb(p.color);let yaw=.35,pitch=.15,zoom=1,mode='form',frame=0,dead=false,drag=null,hot=[],start=0,flight=!reduce,filter=null,nextId=null;
 const path=(arr,close=false)=>{ctx.beginPath();arr.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));if(close)ctx.closePath();};
 const schedule=()=>{if(!frame&&!dead)frame=requestAnimationFrame(draw);};
 function draw(now){frame=0;if(dead||!canvas.isConnected)return;const r=canvas.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 if(!start)start=now;const t=flight?Math.min(1,(now-start)/950):1,ease=1-Math.pow(1-t,3),a=yaw+(flight?-.75*(1-ease):0),z=zoom*(.74+.26*ease),P=v=>project(v,w,h,a,pitch,z);
 const bg=ctx.createRadialGradient(w*.5,h*.43,0,w*.5,h*.55,Math.max(w,h)*.69);const LT=typeof document!=='undefined'&&document.body.classList.contains('dv-light');bg.addColorStop(0,p.secondary+(LT?'33':'85'));bg.addColorStop(.4,LT?'#f1f5f9':'#102133');bg.addColorStop(1,LT?'#dbe3ec':'#030912');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 // Architectural rings, luminous rails, and a perspective floor. All share the camera.
 const f=(r,y)=>Array.from({length:81},(_,i)=>P({x:r*Math.cos(i/80*Math.PI*2),y,z:r*Math.sin(i/80*Math.PI*2)}));
 for(let k=0;k<6;k++){path(f(1.7+k*.46,-1.23));ctx.strokeStyle=p.color+(k===0?'aa':'29');ctx.lineWidth=k===0?1.5:1;ctx.stroke();}
 for(let i=0;i<12;i++){const q=i/12*Math.PI*2;path([P({x:1.55*Math.cos(q),y:-1.23,z:1.55*Math.sin(q)}),P({x:4*Math.cos(q),y:-1.23,z:4*Math.sin(q)})]);ctx.strokeStyle=p.color+'29';ctx.stroke();}
 for(let i=0;i<5;i++){const rr=2.3+i*.24;path(Array.from({length:65},(_,j)=>{const u=j/64*Math.PI;return P({x:rr*Math.cos(u),y:rr*Math.sin(u)-.88,z:2.1+i*.23});}));ctx.strokeStyle=p.color+(i===0?'73':'26');ctx.lineWidth=1.1;ctx.stroke();}
 for(let i=0;i<56;i++){const q=i*2.39996323+p.phase,v=P({x:Math.cos(q)*(1.55+i%5*.43),y:Math.sin(q*2)*1.55,z:Math.sin(q)*(1.55+i%5*.43)});ctx.fillStyle=p.color+'55';ctx.beginPath();ctx.arc(v.x,v.y,i%7===0?1.8:0.8,0,Math.PI*2);ctx.fill();}
 const center=P({x:0,y:0,z:0});let glow=ctx.createRadialGradient(center.x,center.y,0,center.x,center.y,Math.min(w,h)*.38);glow.addColorStop(0,p.color+'30');glow.addColorStop(1,p.color+'00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 const visible=(mode==='deep'?links.filter(n=>LEVELS.indexOf(n.reteg)>p.layer):links).filter(n=>!filter||n.reteg===filter),network=mode!=='form';hot=[];
 if(network){visible.forEach((n,i)=>{const theta=2*Math.PI*i/Math.max(1,visible.length)+p.phase,rad=1.34+(i%2)*.29,v=P({x:rad*Math.cos(theta),y:.10+Math.sin(theta*2)*.66,z:rad*Math.sin(theta)});const mid={x:(center.x+v.x)/2+18*Math.sin(theta),y:(center.y+v.y)/2-12};ctx.beginPath();ctx.moveTo(center.x,center.y);ctx.quadraticCurveTo(mid.x,mid.y,v.x,v.y);ctx.strokeStyle=n.szin+'a0';ctx.lineWidth=1.5;ctx.stroke();hot.push({n,...v});});}
 const scale=network?.56:1.05,faces=mesh.map(tri=>{const [a,b,c]=tri.map(v=>P({x:v.x*scale,y:v.y*scale,z:v.z*scale}));return{a,b,c,depth:(a.z+b.z+c.z)/3};}).sort((a,b)=>b.depth-a.depth);
 for(const {a,b,c} of faces){path([a,b,c],true);ctx.fillStyle=shade(a.world,b.world,c.world,base);ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;ctx.stroke();}
 hot.sort((a,b)=>b.z-a.z).forEach(v=>{ctx.beginPath();ctx.arc(v.x,v.y,Math.max(5,7*v.scale),0,Math.PI*2);ctx.fillStyle=v.n.szin;ctx.fill();ctx.strokeStyle=v.n.id===nextId?'#fff1c0':'#e7f2ff';ctx.lineWidth=v.n.id===nextId?3:1.2;ctx.stroke();});
 canvas.dataset.mode=mode;canvas.dataset.links=String(network?visible.length:0);canvas.dataset.yaw=String(yaw);canvas.dataset.facets=String(mesh.length);canvas.dataset.concept=node.id;canvas.dataset.motif=p.motif;canvas.dataset.flying=String(t<1);
 if(t<1)schedule();else flight=false;
 }
 const down=e=>{drag={x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture?.(e.pointerId);};const move=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;yaw+=dx*.009;pitch=Math.max(-.55,Math.min(.55,pitch+dy*.006));drag.x=e.clientX;drag.y=e.clientY;flight=false;schedule();};const up=e=>{if(drag&&!drag.moved){const r=canvas.getBoundingClientRect(),v=hot.slice().reverse().find(p=>Math.hypot(p.x-e.clientX+r.left,p.y-e.clientY+r.top)<15);if(v)onPick(v.n.id);}drag=null;};const cancel=()=>{drag=null;};
 const ro=new ResizeObserver(schedule);ro.observe(canvas);for(const [n,f] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',cancel]])canvas.addEventListener(n,f);schedule();
 return{rotate(v){yaw+=v;flight=false;schedule();},setZoom(v){zoom=Math.max(.65,Math.min(1.32,v));schedule();},reset(){yaw=.35;pitch=.15;zoom=1;schedule();},setFilter(v){filter=v;schedule();},setRoute(v){nextId=v;schedule();},setMode(v){mode=['form','links','deep'].includes(v)?v:'form';schedule();},destroy(){dead=true;cancelAnimationFrame(frame);ro.disconnect();for(const [n,f] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',cancel]])canvas.removeEventListener(n,f);}};
}
const api={LEVELS,titles,groups,profile,neighbors,plan,geometry,motifFor,motifName,exhibitGeometry,project,create};root.LivingMind=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
