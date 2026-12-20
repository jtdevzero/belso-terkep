
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:375,height:667}]){
 const page=await browser.newPage({viewport,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve('docs/index.html')).href);
 await page.locator('#w2').click();
 await page.locator('#dive-title').waitFor();
 assert.equal(await page.locator('#dive-title').innerText(),'Érzések');
 if(await page.locator('#bdvl').count()){await page.locator('#bdvl').click();assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('dv-light')));await page.locator('#bdvl').click();assert.ok(await page.locator('body').evaluate(e=>!e.classList.contains('dv-light')));}
 assert.equal(await page.evaluate(()=>window.__terkep.depth.renderer),'webgl','WebGL must render on CI');
 await page.waitForTimeout(100);
 const stats=await page.evaluate(()=>window.__terkep.depth.sceneStats);assert.ok(stats.facets>1000&&stats.mist>=24&&stats.exhibits>0,'sculpture mesh and atmospheric depth');
 const d=await page.locator('#dive').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));assert.equal(d.scroll,d.h*4);
 const box=await page.locator('#dive-scene').boundingBox(); const nav=await page.locator('#dive-nav').boundingBox();const viewportBox=await page.locator('#dive').boundingBox();assert.ok(nav.y+nav.height<=viewportBox.y+viewportBox.height+1,'depth navigation is not clipped');
 for(const btn of await page.locator('#dive-grid button').all()){const b=await btn.boundingBox();assert.ok(b.x>=box.x-1&&b.x+b.width<=box.x+box.width+1&&b.y>=box.y-1&&b.y+b.height<=box.y+box.height+1,'label must stay inside scene');}
 await page.screenshot({path:'test-output/depth-'+viewport.width+'.png'});
 await page.locator('#dive-down').click();await page.waitForTimeout(150);assert.equal(await page.locator('#dive-title').innerText(),'Jelenségek');
 await page.locator('#dive-p-next').click();assert.match(await page.locator('#dive-count').innerText(),/^2 /);
 await page.locator('#dive-grid button').first().click();assert.ok(await page.locator('#detail').evaluate(e=>e.classList.contains('open')));
 assert.ok(await page.locator('#concept-art').isVisible());assert.ok(await page.locator('.concept-exhibit [data-go]').count()>0);assert.equal(await page.evaluate(()=>window.__terkep.depth.focusAmount),0,'reduced motion skips focus flight');
 await page.locator('#xd').click();assert.equal(await page.evaluate(()=>window.__terkep.depth.focus),null);
 await page.locator('#dive-rail button').last().click();await page.waitForTimeout(150);assert.equal(await page.locator('#dive-title').innerText(),'Gyökerek');
 await page.screenshot({path:'test-output/roots-'+viewport.width+'.png'});
 await page.locator('#dive').evaluate(e=>e.scrollTop=0);await page.waitForTimeout(150);assert.equal(await page.locator('#dive-title').innerText(),'Érzések');
 
 const worlds=await page.evaluate(()=>window.TERKEP.temak.map(t=>t.id));
 assert.equal(await page.locator('#dive-world-pick option').count(),worlds.length+1);
 for(const id of worlds){
   await page.locator('#dive-world-pick').selectOption(id);
   assert.equal(await page.locator('#dive-stage').getAttribute('data-world'),id);
   assert.ok((await page.locator('#dive-world-caption').innerText()).length>0);
   assert.equal(await page.evaluate(()=>window.__terkep.depth.flying),false,'reduced motion disables themed flight');
   await page.locator('#dive-rail button').nth(1).click();await page.waitForTimeout(100);
   const sceneBox=await page.locator('#dive-scene').boundingBox();
   const labelBoxes=[];for(const btn of await page.locator('#dive-grid button').all()){const b=await btn.boundingBox();assert.ok(b.x>=sceneBox.x-1&&b.x+b.width<=sceneBox.x+sceneBox.width+1&&b.y>=sceneBox.y-1&&b.y+b.height<=sceneBox.y+sceneBox.height+1,'theme label remains in scene');labelBoxes.push(b);}
   for(let i=0;i<labelBoxes.length;i++)for(let j=i+1;j<labelBoxes.length;j++){const a=labelBoxes[i],b=labelBoxes[j];assert.ok(!(Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>2&&Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y)>2),'theme labels must not overlap');}
   assert.ok(await page.locator('#dive-grid button[data-highlight=true]').count()>0,'theme has highlighted nodes in phenomena layer');
   if(viewport.width===1440||id==='kapcsolatok')await page.screenshot({path:'test-output/world-'+id+'-'+viewport.width+'.png'});
 }
 await page.locator('#dive-quality').selectOption('full');assert.equal(await page.locator('#dive-scene').getAttribute('data-quality'),'full');
 const rich=await page.evaluate(()=>window.__terkep.depth.sceneStats.facets);
 await page.locator('#dive-quality').selectOption('eco');assert.equal(await page.locator('#dive-scene').getAttribute('data-quality'),'eco');assert.ok(await page.evaluate(()=>window.__terkep.depth.sceneStats.facets)<rich);
 await page.locator('#dive-quality').selectOption('auto');
 await page.locator('#dive-world-pick').selectOption('kapcsolatok');await page.locator('#dive-tour').click();
 assert.ok(await page.locator('.exhibit-tour').isVisible());assert.equal(await page.locator('#detail h2').innerText(),'Kötődési stílusok');
 await page.locator('#tour-next').click();assert.equal(await page.locator('.tour-steps [aria-current=step]').innerText(),'2');assert.equal(await page.locator('#detail h2').innerText(),'Korai kötődés és gyermekkor');
 await page.screenshot({path:'test-output/tour-'+viewport.width+'.png'});
 await page.locator('#tour-end').click();assert.equal(await page.locator('.exhibit-tour').count(),0);await page.locator('#xd').click();
 await page.locator('#dive-world-pick').selectOption('');assert.equal(await page.locator('#dive-stage').getAttribute('data-world'),'atlas');
 await page.locator('#bmuzeum').click();assert.ok(await page.locator('#museum-dialog').isVisible());
 for(const key of worlds){
  await page.locator('#lab-model').selectOption(key);const x=await page.locator('#lab-explanation').innerText();await page.locator('#lab-options button').nth(1).click();assert.notEqual(await page.locator('#lab-explanation').innerText(),x);
  await page.locator('#lab-stages button').last().click();assert.equal(await page.locator('#lab-stages button').last().getAttribute('aria-pressed'),'true');
  assert.ok(await page.locator('#lab-canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)));
 }
 await page.screenshot({path:'test-output/lab-'+viewport.width+'.png'});
 await page.locator('#museum-route-tab').click();await page.locator('#custom-search').fill('bizalom');await page.locator('#custom-pick').selectOption('bizalom');await page.locator('#custom-add').click();await page.locator('#custom-search').fill('düh');await page.locator('#custom-pick').selectOption('duh');await page.locator('#custom-add').click();
 assert.equal(await page.locator('#custom-list li').count(),2);await page.locator('#custom-list li').last().getByRole('button',{name:'Düh feljebb'}).click();assert.equal(await page.locator('#custom-list li strong').first().innerText(),'Düh');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('bt_custom_route'))),['duh','bizalom']);await page.screenshot({path:'test-output/custom-'+viewport.width+'.png'});
 await page.locator('#custom-start').click();assert.equal(await page.locator('#detail h2').innerText(),'Düh');await page.locator('#tour-next').click();assert.equal(await page.locator('#detail h2').innerText(),'Bizalom és szeretet');await page.locator('#tour-end').click();await page.locator('#xd').click();
 await page.locator('#bmuzeum').click();await page.locator('#museum-atlas-tab').click();await page.waitForFunction(()=>+document.getElementById('atlas-canvas').dataset.nodes===window.TERKEP.nodes.length);
 assert.equal(await page.locator('#atlas-canvas').getAttribute('data-edges'),String(await page.evaluate(()=>window.TERKEP.edges.length)));
 const yaw=await page.locator('#atlas-canvas').getAttribute('data-yaw');await page.locator('#atlas-right').click();await page.waitForFunction(y=>document.getElementById('atlas-canvas').dataset.yaw!==y,yaw);
 await page.locator('#atlas-from').selectOption('duh');await page.locator('#atlas-to').selectOption('onertekeles');await page.locator('#atlas-find').click();assert.ok(await page.locator('#atlas-path li').count()>=2);assert.match(await page.locator('#atlas-path li').first().innerText(),/Düh/);
 await page.screenshot({path:'test-output/atlas-'+viewport.width+'.png'});
 await page.locator('#museum-journal-tab').click();assert.equal(await page.locator('#journal-toggle').getAttribute('aria-pressed'),'false');assert.equal(await page.locator('#journal-visited .journal-item').count(),0);
 await page.locator('#journal-toggle').click();assert.equal(await page.locator('#journal-toggle').getAttribute('aria-pressed'),'true');
 await page.locator('#museum-atlas-tab').click();await page.locator('#atlas-start').click();assert.equal(await page.locator('#detail h2').innerText(),'Düh');assert.ok(await page.locator('#dive-grid button[data-route=true]').count()>=1);
 await page.locator('#journal-bookmark').click();assert.equal(await page.locator('#journal-bookmark').getAttribute('aria-pressed'),'true');await page.locator('#tour-next').click();await page.locator('#tour-end').click();await page.locator('#xd').click();
 await page.locator('#bmuzeum').click();await page.locator('#museum-journal-tab').click();assert.equal(await page.locator('#journal-favorites .journal-item').count(),1);assert.equal(await page.locator('#journal-visited .journal-item').count(),2);assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('bt_journal')).favorites.includes('duh')));
 await page.screenshot({path:'test-output/journal-'+viewport.width+'.png'});await page.locator('#journal-clear').click();assert.equal(await page.locator('#journal-visited .journal-item').count(),0);await page.locator('#journal-toggle').click();assert.equal(await page.locator('#journal-toggle').getAttribute('aria-pressed'),'false');

 await page.locator('#museum-route-tab').click();await page.locator('#generated-from').selectOption('duh');await page.locator('#generated-mode').selectOption('deep');await page.locator('#generated-length').selectOption('5');await page.locator('#generated-build').click();assert.equal(await page.locator('#generated-list li').count(),5);
 const plan=await page.locator('#generated-list li').evaluateAll(ls=>ls.map(x=>x.dataset.generatedId));assert.ok(await page.evaluate(ids=>ids.every((id,i)=>!i||window.TERKEP.edges.some(([a,b])=>(a===id&&b===ids[i-1])||(b===id&&a===ids[i-1]))),plan));
 await page.locator('#generated-start').click();assert.equal(await page.locator('#detail h2').innerText(),'Düh');
 await page.locator('#room-enter').click();assert.ok(await page.locator('#mind-room').isVisible());assert.equal(await page.locator('#room-title').innerText(),'Düh');
 const roomHead=await page.locator('.room-head').boundingBox(),roomMain=await page.locator('.room-main').boundingBox();assert.ok(roomHead.y+roomHead.height<=roomMain.y+1,'gallery header must not overlap content');

 assert.equal(await page.locator('#mind-room').getAttribute('data-renderer'),'webgl',await page.locator('#universe-canvas').getAttribute('data-fallback-reason')||'WebGL must render in CI');
 await page.waitForFunction(()=>+document.getElementById('universe-canvas').dataset.facets>200);
 assert.equal(await page.locator('#universe-canvas').getAttribute('data-flying'),'false');
 assert.ok(await page.locator('#universe-canvas').evaluate(c=>{const gl=c.getContext('webgl'),px=new Uint8Array(4),colors=new Set();for(let x=1;x<8;x++)for(let y=1;y<8;y++){gl.readPixels(Math.floor(c.width*x/8),Math.floor(c.height*y/8),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);colors.add([...px].join(','));}return colors.size>8;}),'GPU gallery renders varied pixels');
 await page.screenshot({path:'test-output/room-'+viewport.width+'.png'});
 assert.ok(await page.locator('#room-motion').isDisabled(),'reduced motion preference respected');
 assert.equal(await page.locator('#universe-canvas').getAttribute('data-motion'),'false');
 assert.ok(await page.locator('#universe-canvas').getAttribute('data-signature'));
 await page.locator('#room-quality').selectOption('eco');await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.quality==='eco');
 await page.locator('#room-quality').selectOption('full');await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.quality==='full');
 await page.locator('#room-quality').selectOption('auto');
 await page.locator('#room-depth-rail [data-level=gyoker]').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.mode==='links');
 const filtered=await page.locator('#room-link-list button').count();assert.ok(filtered>0);await page.waitForFunction(n=>+document.getElementById('universe-canvas').dataset.links===n,filtered);
 assert.ok(await page.locator('#room-link-list small').evaluateAll(ls=>ls.every(e=>e.textContent==='Gyökér')));
 await page.locator('#room-depth-rail [data-level=gyoker]').click();await page.waitForFunction(n=>+document.getElementById('universe-canvas').dataset.links>n,filtered);
 await page.locator('#room-form').click();

 const roomYaw=await page.locator('#universe-canvas').getAttribute('data-yaw');await page.locator('#room-right').click();await page.waitForFunction(y=>document.getElementById('universe-canvas').dataset.yaw!==y,roomYaw);
 await page.locator('#room-walk').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.camera==='walk');assert.equal(await page.locator('#universe-canvas').getAttribute('data-cutaway'),'false');const pos=await page.locator('#universe-canvas').getAttribute('data-position');await page.locator('#room-walk-forward').click();await page.waitForFunction(x=>document.getElementById('universe-canvas').dataset.position!==x,pos);await page.screenshot({path:'test-output/room-walk-'+viewport.width+'.png'});
 await page.locator('#room-reset').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.camera==='orbit');
 await page.locator('#room-process').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.mode==='process');const processText=await page.locator('#room-process-text').innerText();await page.locator('#room-process-options button').nth(1).click();assert.notEqual(await page.locator('#room-process-text').innerText(),processText);await page.locator('#room-process-stages button').last().click();assert.equal(await page.locator('#room-process-stages button').last().getAttribute('aria-pressed'),'true');await page.screenshot({path:'test-output/room-process-'+viewport.width+'.png'});
 await page.locator('#room-links-mode').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.mode==='links');assert.equal(+await page.locator('#universe-canvas').getAttribute('data-links'),await page.locator('#room-link-list button').count());
 await page.screenshot({path:'test-output/room-network-'+viewport.width+'.png'});
 await page.locator('#room-deep').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.mode==='deep');assert.ok(await page.locator('#room-link-list button').count()>0);const nextRoom=await page.locator('#room-link-list button').first().getAttribute('data-room-go');await page.locator('#room-link-list button').first().click();assert.equal(await page.locator('#room-title').innerText(),await page.evaluate(id=>window.TERKEP.nodes.find(n=>n.id===id).cim,nextRoom));
 await page.locator('#room-back').click();assert.equal(await page.locator('#room-title').innerText(),'Düh');await page.keyboard.press('Escape');assert.equal(await page.locator('#mind-room').isVisible(),false);assert.equal(await page.locator('#detail h2').innerText(),'Düh');if(await page.locator('#bdvl').count()&&viewport.width===1440){await page.locator('#xd').click();await page.locator('#bdvl').click();await page.locator('#dive-grid [data-node=duh]').click();await page.locator('#room-enter').click();await page.waitForFunction(()=>document.getElementById('universe-canvas').dataset.theme==='light');await page.screenshot({path:'test-output/room-light-1440.png'});await page.locator('#room-close').click();await page.locator('#xd').click();await page.locator('#bdvl').click();await page.locator('#dive-grid [data-node=duh]').click();}await page.locator('#tour-end').click();await page.locator('#xd').click();await page.locator('#bmuzeum').click();
 await page.locator('#museum-full').click();assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('museum-view')));await page.screenshot({path:'test-output/immersive-'+viewport.width+'.png'});
 await page.locator('#bmuzeum').click();assert.ok(await page.locator('body').evaluate(e=>!e.classList.contains('museum-view')));

 await page.locator('#dive-rail button').first().click();
 await page.locator('#bview').click();assert.equal(await page.locator('#dive').isVisible(),false);await page.locator('#bview').click();assert.ok(await page.locator('#dive').isVisible());
 await page.locator('#blist').click();await page.locator('#lsearch').fill('szegyen');assert.ok(await page.locator('#llist button').count()>0);await page.locator('#xlist').click();
 await page.locator('#bcheck').click();assert.ok(await page.locator('#check').evaluate(e=>e.classList.contains('open')));await page.locator('#xcheck').click();
 await page.locator('#bkid').click();assert.equal(await page.locator('#dive').isVisible(),false);await page.locator('#bkid').click();
 assert.deepEqual(errors,[]);await page.close();console.log('PASS',viewport);
 }
 // Render one real WebGL representative from each architectural family, including new concepts.
 const gallery=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});const galleryErrors=[];gallery.on('pageerror',e=>galleryErrors.push(e.message));
 await gallery.goto(pathToFileURL(path.resolve('docs/index.html')).href);await gallery.locator('#w2').click();
 const galleryIds=['fuggetlenedes','kibekules','felelem','orom','elengedes','szuloi-kimerultseg','identitas','meglepetes','bosszu','bunt','buszkeseg','csalodas','idegrendszer','szegyen','hangulatingadozas'],gallerySignatures=new Set(),galleryMotifs=new Set();
 for(const id of galleryIds){await gallery.evaluate(id=>window.__terkep.openNode(id,true),id);await gallery.locator('#room-enter').click();await gallery.waitForFunction(id=>document.getElementById('universe-canvas').dataset.concept===id,id);
  assert.equal(await gallery.locator('#mind-room').getAttribute('data-renderer'),'webgl');galleryMotifs.add(await gallery.locator('#universe-canvas').getAttribute('data-motif'));gallerySignatures.add(await gallery.locator('#universe-canvas').getAttribute('data-signature'));assert.equal(await gallery.locator('#universe-canvas').getAttribute('data-cutaway'),'true');
  await gallery.screenshot({path:'test-output/gallery12-'+id+'.png'});await gallery.locator('#room-close').click();await gallery.locator('#xd').click();
 }
 assert.equal(gallerySignatures.size,7);assert.equal(galleryMotifs.size,15);
 await gallery.evaluate(()=>window.__terkep.openNode('duh',true));await gallery.locator('#room-enter').click();
 await gallery.locator('#room-journey summary').click();await gallery.locator('#room-journey-target').selectOption('onertekeles');await gallery.locator('#room-journey-build').click();
 const stops=await gallery.locator('#room-journey-list li').evaluateAll(ls=>ls.map(x=>x.dataset.journeyId));assert.ok(stops.length>1);assert.equal(stops[0],'duh');assert.equal(stops.at(-1),'onertekeles');assert.ok(await gallery.evaluate(ids=>ids.every((id,i)=>!i||window.TERKEP.edges.some(([a,b])=>(a===id&&b===ids[i-1])||(b===id&&a===ids[i-1]))),stops));
 await gallery.waitForFunction(id=>document.getElementById('universe-canvas').dataset.nextPortal===id,stops[1]);await gallery.screenshot({path:'test-output/room-journey-1280.png'});
 for(let i=1;i<stops.length;i++){await gallery.locator('#room-journey-next').click();await gallery.waitForFunction(id=>document.getElementById('universe-canvas').dataset.concept===id,stops[i]);assert.equal(await gallery.locator('#room-journey-progress').evaluate(e=>e.value),i+1);}
 assert.ok(await gallery.locator('#room-journey-next').isDisabled());await gallery.locator('#room-journey-prev').click();assert.equal(await gallery.locator('#room-journey-progress').evaluate(e=>e.value),stops.length-1);
 await gallery.locator('#room-journey-stop').click();assert.ok(await gallery.locator('#room-journey-dock').isHidden());
 assert.deepEqual(galleryErrors,[]);await gallery.close();console.log('PASS fifteen real WebGL sculptural motifs, seven architectural families and complete guided journey');
 const flat=await browser.newPage({viewport:{width:390,height:844}});await flat.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:orig.call(this,t,...a);};});
 await flat.goto(pathToFileURL(path.resolve('docs/index.html')).href);await flat.locator('#w2').click();assert.equal(await flat.evaluate(()=>window.__terkep.depth.renderer),'projected');assert.ok(await flat.locator('#dive-grid button').first().isVisible());await flat.waitForTimeout(150);assert.ok(await flat.locator('#dive-scene canvas').first().evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)));await flat.locator('#dive-world-pick').selectOption('kapcsolatok');assert.equal(await flat.locator('#dive-stage').getAttribute('data-world'),'kapcsolatok');await flat.locator('#dive-down').click();assert.equal(await flat.locator('#dive-title').innerText(),'Jelenségek');await flat.screenshot({path:'test-output/software-390.png'});await flat.locator('#dive-grid button').first().click();await flat.locator('#room-enter').click();assert.equal(await flat.locator('#mind-room').getAttribute('data-renderer'),'projected');assert.equal(await flat.locator('#room-walk').isEnabled(),false);await flat.waitForFunction(()=>+document.getElementById('room-canvas').dataset.facets>200);await flat.locator('#room-links-mode').click();const choices=await flat.locator('#room-depth-rail button').evaluateAll(bs=>bs.map(b=>({id:b.dataset.level,n:parseInt(b.querySelector('small').textContent)})).filter(b=>b.n>0));assert.ok(choices.length);await flat.locator('#room-depth-rail [data-level='+choices[0].id+']').click();await flat.waitForFunction(n=>+document.getElementById('room-canvas').dataset.links===n,choices[0].n);await flat.locator('#room-process').click();assert.ok(await flat.locator('#universe-process').isVisible());await flat.locator('#room-process-stages button').last().click();await flat.locator('#room-form').click();assert.ok(await flat.locator('#room-canvas').isVisible());await flat.screenshot({path:'test-output/room-fallback-390.png'});await flat.locator('#room-close').click();await flat.close();console.log('PASS no WebGL spatial fallback');
 const cinematic=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'});await cinematic.goto(pathToFileURL(path.resolve('docs/index.html')).href);await cinematic.locator('#w2').click();await cinematic.locator('#dive-world-pick').selectOption('energia');assert.equal(await cinematic.evaluate(()=>window.__terkep.depth.flying),true);await cinematic.waitForFunction(()=>window.__terkep.depth.flying===false);await cinematic.locator('#dive-down').click();await cinematic.waitForFunction(()=>window.__terkep.depth.current===1);await cinematic.waitForFunction(()=>Math.abs(window.__terkep.depth.cameraDepth-1)<.01);assert.ok(await cinematic.locator('#dive-stage').evaluate(e=>parseFloat(e.style.getPropertyValue('--journey-progress'))>32));assert.equal(await cinematic.locator('#dive-title').innerText(),'Jelenségek');await cinematic.screenshot({path:'test-output/museum-journey.png'});
 const id=await cinematic.locator('#dive-grid button').first().getAttribute('data-node');await cinematic.locator('#dive-grid button').first().click();assert.equal(await cinematic.evaluate(()=>window.__terkep.depth.focus),id);
 await cinematic.waitForFunction(()=>window.__terkep.depth.focusAmount>.95);assert.ok(await cinematic.locator('#concept-art').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)));
 await cinematic.screenshot({path:'test-output/exhibit-1440.png'});await cinematic.locator('#room-enter').click();await cinematic.waitForFunction(()=>document.getElementById('universe-canvas').dataset.flying==='false');await cinematic.screenshot({path:'test-output/room-cinematic.png'});
 const currentTime=+await cinematic.locator('#universe-canvas').getAttribute('data-animation-time');await cinematic.waitForFunction(t=>+document.getElementById('universe-canvas').dataset.animationTime>t,currentTime);
 await cinematic.locator('#room-motion').click();await cinematic.waitForFunction(()=>document.getElementById('universe-canvas').dataset.motion==='false');
 const paused=await cinematic.locator('#universe-canvas').getAttribute('data-draw');await cinematic.waitForTimeout(300);assert.equal(await cinematic.locator('#universe-canvas').getAttribute('data-draw'),paused);
 await cinematic.locator('#room-motion').click();await cinematic.waitForFunction(()=>document.getElementById('universe-canvas').dataset.motion==='true');
 await cinematic.locator('#room-links-mode').click();await cinematic.locator('#room-link-list button').first().click();assert.ok(await cinematic.locator('#room-route').isVisible());await cinematic.waitForFunction(()=>document.getElementById('universe-canvas').dataset.flying==='false');
 await cinematic.screenshot({path:'test-output/room-transition.png'});
 await cinematic.locator('#room-close').click();await cinematic.locator('#xd').click();await cinematic.waitForFunction(()=>window.__terkep.depth.focusAmount<.01);await cinematic.close();console.log('PASS cinematic flight and depth transition');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});





