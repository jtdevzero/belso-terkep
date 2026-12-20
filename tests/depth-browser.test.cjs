
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:375,height:667}]){
 const page=await browser.newPage({viewport,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve('docs/index.html')).href);
 await page.locator('#w2').click();
 await page.locator('#dive-title').waitFor();
 assert.equal(await page.locator('#dive-title').innerText(),'Érzések');
 assert.equal(await page.evaluate(()=>window.__terkep.depth.renderer),'webgl','WebGL must render on CI');
 await page.waitForTimeout(100);
 const d=await page.locator('#dive').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));assert.equal(d.scroll,d.h*4);
 const box=await page.locator('#dive-scene').boundingBox(); const nav=await page.locator('#dive-nav').boundingBox();const viewportBox=await page.locator('#dive').boundingBox();assert.ok(nav.y+nav.height<=viewportBox.y+viewportBox.height+1,'depth navigation is not clipped');
 for(const btn of await page.locator('#dive-grid button').all()){const b=await btn.boundingBox();assert.ok(b.x>=box.x-1&&b.x+b.width<=box.x+box.width+1&&b.y>=box.y-1&&b.y+b.height<=box.y+box.height+1,'label must stay inside scene');}
 await page.screenshot({path:'test-output/depth-'+viewport.width+'.png'});
 await page.locator('#dive-down').click();await page.waitForTimeout(150);assert.equal(await page.locator('#dive-title').innerText(),'Jelenségek');
 await page.locator('#dive-p-next').click();assert.match(await page.locator('#dive-count').innerText(),/^2 /);
 await page.locator('#dive-grid button').first().click();assert.ok(await page.locator('#detail').evaluate(e=>e.classList.contains('open')));
 await page.locator('#xd').click();
 await page.locator('#dive-rail button').last().click();await page.waitForTimeout(150);assert.equal(await page.locator('#dive-title').innerText(),'Gyökerek');
 await page.screenshot({path:'test-output/roots-'+viewport.width+'.png'});
 await page.locator('#dive').evaluate(e=>e.scrollTop=0);await page.waitForTimeout(150);assert.equal(await page.locator('#dive-title').innerText(),'Érzések');
 await page.locator('#bview').click();assert.equal(await page.locator('#dive').isVisible(),false);await page.locator('#bview').click();assert.ok(await page.locator('#dive').isVisible());
 await page.locator('#blist').click();await page.locator('#lsearch').fill('szegyen');assert.ok(await page.locator('#llist button').count()>0);await page.locator('#xlist').click();
 await page.locator('#bcheck').click();assert.ok(await page.locator('#check').evaluate(e=>e.classList.contains('open')));await page.locator('#xcheck').click();
 await page.locator('#bkid').click();assert.equal(await page.locator('#dive').isVisible(),false);await page.locator('#bkid').click();
 assert.deepEqual(errors,[]);await page.close();console.log('PASS',viewport);
 }
 const flat=await browser.newPage({viewport:{width:390,height:844}});await flat.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:orig.call(this,t,...a);};});
 await flat.goto(pathToFileURL(path.resolve('docs/index.html')).href);await flat.locator('#w2').click();assert.equal(await flat.evaluate(()=>window.__terkep.depth.renderer),'projected');assert.ok(await flat.locator('#dive-grid button').first().isVisible());await flat.waitForTimeout(150);assert.ok(await flat.locator('#dive-scene canvas').first().evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)));await flat.locator('#dive-down').click();assert.equal(await flat.locator('#dive-title').innerText(),'Jelenségek');await flat.screenshot({path:'test-output/software-390.png'});await flat.close();console.log('PASS no WebGL spatial fallback');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
