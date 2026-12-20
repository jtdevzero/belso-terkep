/* Living Psychology – illustrative teaching scenes, never assessments.
   Route IDs are kept in the user's browser; no network calls. */
(function(root){
'use strict';
const MODELS=Object.freeze({
 onbecsules:{title:'Egy visszajelzés, két olvasat',intro:'Ugyanaz a helyzet több értelmezést is megenged. Próbálj ki két lehetséges olvasatot.',options:['Önkritikus olvasat','Együttérző olvasat'],stages:[
 {label:'Helyzet',id:'szegyen',texts:['Egy munkára javítási javaslat érkezik. A példa szereplője kellemetlenül érzi magát.','Ugyanaz a javítási javaslat érkezik. A kellemetlenség ebben az olvasatban is megjelenhet.']},
 {label:'Értelmezés',id:'belso-kritikus',texts:['A szereplő a hibából önmagára vonatkozó, általános következtetést von le.','A szereplő megkülönbözteti a javítandó munkát a saját értékétől.']},
 {label:'Válaszlehetőség',id:'onegyuttereze',texts:['Az önkritikus értelmezés mellett nehezebb lehet meglátni a következő lépést. Ez csak egy lehetséges forgatókönyv.','Az együttérző olvasatban a szereplő megnevez egy javítható részletet, anélkül hogy önmagát minősítené.']}]},
 kapcsolatok:{title:'A késő válasz',intro:'Egy üzenetre nem érkezik rögtön válasz. A csend többféleképpen értelmezhető.',options:['Elutasításként olvasva','Nyitott kérdésként olvasva'],stages:[
 {label:'Helyzet',id:'varakozas',texts:['A szereplő vár egy számára fontos válaszra.','A szereplő ugyanarra az üzenetre vár választ.']},
 {label:'Értelmezés',id:'elutasitas',texts:['A csendet elutasítás jelének tekinti, pedig az okot nem ismeri.','Több magyarázatot tart lehetségesnek, és még nem von le következtetést.']},
 {label:'Kapcsolódás',id:'bizalom',texts:['Egyetlen értelmezés mellett nehezebb lehet a másik nézőpontját figyelembe venni.','A szereplő később nyitott kérdést tehet fel. A másik szándéka nem állapítható meg pusztán a csendből.']}]},
 'hatarok-duh':{title:'Egy újabb kérés',intro:'Valaki újabb feladatot kér egy már elfoglalt kollégától. A példa a válaszlehetőségeket mutatja.',options:['Azonnali igen','Egyeztetett határ'],stages:[
 {label:'Kérés',id:'megfeleles-kenyszer',texts:['A kolléga úgy érzi, nehéz nemet mondania.','Ugyanaz a kérés érkezik a már elfoglalt kollégához.']},
 {label:'Szünet',id:'megallas',texts:['A kolléga azonnal vállalja a feladatot, anélkül hogy átnézné az idejét.','A kolléga időt kér, hogy átnézze, mi fér bele.']},
 {label:'Válasz',id:'asszertivitas',texts:['Az igen lehet tudatos választás is, de ebben a példában nem történt kapacitásegyeztetés.','A kolléga megnevez egy reális feltételt vagy alternatív időpontot.']}]},
 'szorongas-biztonsag':{title:'Bizonytalan helyzet',intro:'Egy ismeretlen feladat előtt különválaszthatjuk az ismert és az ismeretlen részeket.',options:['Sok ismeretlen','Egy információ tisztázva'],stages:[
 {label:'Ismeretlen',id:'varakozas',texts:['A szereplő még nem tudja, milyen feladatra számítson.','A szereplő kapott egy pontosítást a feladatról.']},
 {label:'Figyelem',id:'szorongas',texts:['A figyelme újra és újra az elképzelt lehetőségekre tér vissza.','A többi ismeretlen továbbra is nyitott, de egy részlet már világos.']},
 {label:'Következő kérdés',id:'kontroll',texts:['A modellben a következő lépés annak elkülönítése, mi ismert, mi kérdezhető meg, és mi nem tudható még.','A modellben a tisztázott információ alapján szűkebb következő kérdés fogalmazható meg.']}]},
 veszteseg:{title:'Emlék és jelen',intro:'A veszteség élménye nem kötelező szakaszokból áll. A két jelenet különböző pillanatokat szemléltet.',options:['Az emlék előtérben','A jelen előtérben'],stages:[
 {label:'Pillanat',id:'gyasz',texts:['Egy régi fénykép felidéz egy fontos kapcsolatot.','Egy hétköznapi tevékenység tölti ki a figyelem egy részét.']},
 {label:'Élményszín',id:'nosztalgia',texts:['Az emlékezés lehet egyszerre fájdalmas és értékes.','A jelenre figyelés mellett az emlék továbbra is fontos lehet.']},
 {label:'Továbbra is változó',id:'szomorusag',texts:['Máskor más érzés kerülhet előtérbe; nincs előírt időrend.','A figyelem később újra visszatérhet az emlékhez; ez nem egy visszaesési pontszám.']}]},
 'ertelem-orom':{title:'Kétféle örömforrás',intro:'A kellemes meglepetés és az értékekhez kapcsolódó tevékenység két különböző élmény példája.',options:['Váratlan öröm','Értékhez kapcsolódó öröm'],stages:[
 {label:'Élmény',id:'orom',texts:['Egy váratlanul szép pillanat kelti fel a figyelmet.','A szereplő időt fordít egy számára fontos tevékenységre.']},
 {label:'Figyelem',id:'kivancsisag',texts:['A részletek felfedezése önmagában érdekes lehet.','A tevékenység során a figyelem egy fontos célhoz kapcsolódik.']},
 {label:'Jelentés',id:'ertekek',texts:['Az élmény értékes lehet anélkül is, hogy nagyobb célhoz kötődne.','Az élmény jelentősége részben ahhoz kapcsolódhat, amit a szereplő fontosnak tart.']}]},
 energia:{title:'Feladatok és rendelkezésre álló idő',intro:'A példa egy naptár két lehetséges felosztását mutatja, nem méri az energiaszintet vagy a kiégést.',options:['Minden feladat egyszerre','Egyeztetett prioritások'],stages:[
 {label:'Feladatok',id:'tulterheltseg',texts:['Három külön feladat ugyanarra az időszakra kerül.','Ugyanaz a három feladat kerül a naptárba.']},
 {label:'Időkeret',id:'hatarok',texts:['A szereplő még nem egyeztetett a feladatok sorrendjéről vagy határidejéről.','A szereplő egyezteti a sorrendet és a határidőket.']},
 {label:'Lehetséges válasz',id:'megallas',texts:['A modellben a feladatok versengenek ugyanazért az időért.','A modellben a feladatok időben elkülöníthetők; a terhelés ettől még nem feltétlenül szűnik meg.']}]},
 'szulo-kamasz':{title:'Egy becsapott ajtó után',intro:'Egy hétköznapi, kitalált családi helyzet két lehetséges olvasata. A kamasz érzéseit és szándékait egyik változat sem állapítja meg.',options:['Gyors következtetés','Nyitott megfigyelés'],stages:[
 {label:'Helyzet',id:'hangulatingadozas',texts:['A szülő egy váratlan, indulatos reakciót észlel egy beszélgetés után.','A szülő ugyanazt az indulatos reakciót veszi észre, és különválasztja a viselkedést a feltételezett indítéktól.']},
 {label:'Értelmezés',id:'fuggetlenedes',texts:['A jelenetben a szülő rögtön személyes elutasításnak értelmezi a történteket, bár nem ismeri a másik okait.','A jelenetben több értelmezés marad nyitva, köztük az önálló tér igénye is.']},
 {label:'Kapcsolódás',id:'kibekules',texts:['A konfliktus folytatódhat vagy csillapodhat; ezt a példa nem tudja megjósolni.','A kitalált helyzetben egy későbbi, nyugodt egyeztetés lehetősége jelenik meg; a másik reakciója nincs előre meghatározva.']}]}

});
function cleanRoute(ids,known,max=8){const set=new Set();return(Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&known.has(id)&&!set.has(id)&&(set.add(id),true)).slice(0,max);}
function modelScene(canvas,world,stage,option,reduced){
 const ctx=canvas.getContext('2d');if(!ctx)return()=>{};
 let raf=0,stopped=false,start=null;
 const palette=world||{accent:'#93e3df',secondary:'#7898ff',fog:'#133b4b'};
 function draw(t){const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,rect.width),h=Math.max(1,rect.height);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const pts=[{x:w*.17,y:h*.50},{x:w*.5,y:h*(option?.34:.60)},{x:w*.83,y:h*.50}],r=Math.min(w*.085,h*.17,35);
  ctx.strokeStyle=palette.accent+'25';ctx.lineWidth=1;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(w*.5,h*.62,w*(.20+i*.055),h*(.07+i*.04),0,0,Math.PI*2);ctx.stroke();}
  for(let i=0;i<2;i++){let a=pts[i],b=pts[i+1];ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(a.x+(b.x-a.x)*.45,a.y-h*.10,b.x-(b.x-a.x)*.45,b.y+h*.10,b.x,b.y);ctx.lineWidth=i<stage?3:1.5;ctx.strokeStyle=i<stage?palette.accent:palette.secondary+'70';ctx.stroke();
   if(i<stage){let p=reduced?1:t;const x=a.x+(b.x-a.x)*p,y=a.y+(b.y-a.y)*p+Math.sin(p*Math.PI)*h*.035;ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();}}
  pts.forEach((p,i)=>{const a=i===stage?1:.5,rr=r*(i===stage?1.12:.9),g=ctx.createRadialGradient(p.x-rr*.28,p.y-rr*.32,0,p.x,p.y,rr*1.35);
   g.addColorStop(0,'#f7faff');g.addColorStop(.15,i===1?palette.secondary:palette.accent);g.addColorStop(.75,palette.fog);g.addColorStop(1,'#0a1422');ctx.save();ctx.globalAlpha=a;ctx.shadowColor=i===1?palette.secondary:palette.accent;ctx.shadowBlur=i===stage?20:8;ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,rr,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=palette.accent;ctx.lineWidth=i===stage?2:1;ctx.stroke();ctx.restore();ctx.fillStyle='#f0f7ff';ctx.font='600 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),p.x,p.y);});
 }
 function tick(now){if(stopped||!canvas.isConnected)return;if(start===null)start=now;const t=Math.min(1,(now-start)/650);draw(t);if(t<1&&!reduced)raf=requestAnimationFrame(tick);}
 const observer=new ResizeObserver(()=>draw(1));observer.observe(canvas);draw(1);if(!reduced)raf=requestAnimationFrame(tick);
 return()=>{stopped=true;cancelAnimationFrame(raf);observer.disconnect();};
}
const api={MODELS,cleanRoute,modelScene};if(typeof module!=='undefined')module.exports=api;else root.LivingPsychology=api;
})(typeof window!=='undefined'?window:globalThis);
