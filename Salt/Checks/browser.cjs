'use strict';
const {chromium}=require("playwright"),p=require("node:path"),fs=require("node:fs"),a=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const target=p.resolve(process.argv[2]||"SaltEvidence"),root=p.dirname(__dirname);
fs.mkdirSync(target,{recursive:true});
const issues=[],reports=[],screens=[];
let last;
async function play(b,name,w,h,touch){
 const training=name==="sample",real=name==="clock",ct=await b.newContext({offline:true,isMobile:touch,hasTouch:touch,viewport:{width:w,height:h},deviceScaleFactor:1});
 const page=await ct.newPage();last=page;page.setDefaultTimeout(13000);
 page.on('pageerror',e=>issues.push(e.message));page.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))issues.push(m.text().slice(0,150))});
 page.on("request",r=>{if(/^https?:/.test(r.url()))issues.push('external request')});
 page.on("requestfailed",r=>issues.push('missing '+r.url().split('/').pop()));
 const base=training&&process.argv[3]?p.resolve(process.argv[3]):root;
 await page.goto(pathToFileURL(p.join(base,training?'Starter':'Reference','index.html')).href+(real?'':'?step'));
 await page.waitForFunction(()=>typeof render_game_to_text==='function');
 const read=()=>page.evaluate(()=>JSON.parse(render_game_to_text()));
 const frame=n=>page.evaluate(n=>advanceFrames(n),n),k=page.keyboard;
 const tap=act=>page.locator('[data-k="'+act+'"]').tap();
 const btn=act=>touch?tap(act):k.press(({GO:'Enter',D:'Shift',R:'r',P:'p'})[act]);
 async function test(key,expected={},picture=true){
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
  const obj=await read();
  for(const [key0,x]of Object.entries(expected))a.deepEqual(obj[key0],x,name+'/'+key+'/'+key0+' '+JSON.stringify(obj));
  const stats=real?null:await page.evaluate(()=>auditView());
  if(stats){a.equal(stats.unsteady,0);a.equal(stats.gl,0);a.ok(stats.ok)}
  const layout=await page.evaluate(()=>{
   const outside=[];for(const el of document.querySelectorAll('canvas,header>*,button,article,footer>*')){
    if(!el.offsetWidth)continue;const r=el.getBoundingClientRect();
    if(r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2)outside.push([el.tagName,el.id,r.toJSON()])
   }
   const v=document.querySelector('canvas').getBoundingClientRect();return {outside,ratio:v.width/v.height,modal:!document.querySelector('#brief').hidden}
  });
  a.deepEqual(layout.outside,[]);a.ok(Math.abs(layout.ratio-1.6)<.01);a.equal(layout.modal,obj.state!=='live');
  a.equal(obj.pc,'2.25.0');a.equal(obj.driver,'webgl2');a.deepEqual(issues,[]);
  reports.push({name,w,h,key,obj,stats});
  if(picture){let f=name+'-'+key+'.png';await page.screenshot({path:p.join(target,f)});screens.push(f)}
 }
 await test('entry',{state:'ready',mode:training?'training':'operation',t:0,hp:6});
 await btn("GO");
 const r=await page.locator('canvas').boundingBox();
 if(real){
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).t>5);
  await k.down('d');const x0=(await read()).x;
  await page.waitForFunction(x=>JSON.parse(render_game_to_text()).x>x+25,x0);await k.up('d');
  await btn("P");const t=(await read()).t;await page.waitForTimeout(150);await test('paused',{state:'pause',t});
 }else if(training){
  await page.mouse.move(r.x+.2*r.width,r.y+.3*r.height);await page.mouse.down();await frame(140);await page.mouse.up();
  await test('heat',{burns:1,guns:[9,9,9]});await frame(110);await test('cool',{jam:false,heat:0},false)
 }else if(touch){
  const cd=await ct.newCDPSession(page);
  const steer=(type,dx=0,dy=0)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,id:2}]});
  await steer('touchStart');await steer('touchMove',-53,0);await frame(118);
  await test('drive',{x:84.7,t:118});await steer('touchEnd');await btn("P");await frame(30);await test("pause",{state:"pause",t:118},false);await btn("P");
  for(const [dx,dy,n] of [[0,-53,113],[0,0,80],[53,0,118],[0,0,130],[53,0,118],[0,0,100],[-53,0,118],[0,-53,31],[0,0,78]]){
   await steer('touchStart');if(dx||dy)await steer('touchMove',dx,dy);await frame(n);await steer('touchEnd');
   if(n===130)await test('fight',{down:2});if(n===31)await test('evac',{down:3,hold:13})
  }
  await test('win',{state:'won',hp:3,t:985,score:3375,hold:72})
 }else{
  await k.down('w');await page.mouse.move(r.x+r.width*.75,r.y+r.height*.60);await page.mouse.down();await frame(13);
  await page.mouse.up();await k.up('w');await test('aim',{t:13,shots:2});a.ok((await read()).aim<0);
  await btn("P");await frame(55);await test('hold',{state:'pause',t:13});await btn("P");
  await k.down("w");await btn("D");await frame(9);await btn('D');await frame(2);await k.up("w");
  await test('cover',{ram:1});a.ok((await read()).y>=484);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await test('blur',{state:'pause'},false);
  await btn('R');await btn('GO');await k.down("Space");
  for(const [dir,n]of [['a',118],['w',113],['',80],['d',118],['',130],['d',118],['',100],['a',118],['w',31],['',78]]){
   if(dir)await k.down(dir);await frame(n);if(dir)await k.up(dir);
   if(n===113)await test('first',{down:1});if(n===130)await test('cross',{down:2});
   if(n===31)await test('lift',{hold:13,down:3});
  }
  await k.up('Space');await test('win',{state:'won',t:985,score:3375,hp:3,hold:72});
  await frame(200);await test('freeze',{t:985,score:3375},false);
  await btn('GO');await k.down('Space');
  for(const [dir,n]of [['d',101],['w',113],['',80],['a',118],['',130],['a',118],['',100],['d',118],['w',31],['',78]]){
   if(dir)await k.down(dir);if(n===101)await btn('D');await frame(n);if(dir)await k.up(dir)
  }
  await k.up('Space');await test('east',{state:'won',t:968,score:3218,ram:1});
  await btn('GO');await frame(6000);await test('dead',{state:'dead',hp:0,t:1241});
  await btn('GO');await k.down("Space");await frame(6000);await k.up("Space");await test('late',{state:'late',t:6000,hp:6,score:4650})
 }
 await btn("R");await test('reset',{state:"ready",hp:6,shots:0,t:0,hold:0,down:0,score:0,mobs:0,rounds:0},false);
 console.log(name,reports.length,screens.length);
 await ct.close()
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking']});
 try{
  for(const args of [['desktop',1120,800,false],['touch',390,844,true],['wide',844,390,true],['sample',940,680,false],['clock',1100,720,false]])await play(b,...args);
  fs.writeFileSync(p.join(target,'browser.json'),JSON.stringify({version:b.version(),reports,screens,issues},null,2));console.log('SALT_OK',b.version(),reports.length,screens.length)
 } catch(e){console.error(issues);if(last&&!last.isClosed())await last.screenshot({path:p.join(target,'problem.png')}).catch(()=>{});throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

