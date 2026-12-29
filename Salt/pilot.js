'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const board=document.querySelector('canvas'),manual=location.search==='?step',training=Logic.mode==='training';
 if(!window.pc||!window.WebGL2RenderingContext){$('help').textContent='请启用 WebGL 2 并保留 vendor 目录后刷新';return}
 const s=F.start(),keys=new Set(),v=harbor(board),app=v.app;
 let pointer=null,dash=false,carry=0,checks=0,unsteady=0;
 function snapshot(){return {pc:pc.version,driver:app.graphicsDevice.deviceType,mode:Logic.mode,state:s.state,t:s.t,x:+s.x.toFixed(3),y:+s.y.toFixed(3),aim:+s.aim.toFixed(4),hp:s.hp,score:s.score,down:s.downs,hold:s.hold,guns:s.cores.map(q=>q.hp),shots:s.shots,burns:s.burns,jam:s.jam,heat:s.heat,ram:s.ram,wait:s.wait,mobs:s.mobs.length,rounds:s.rounds.length,guard:s.immune}}
 function set(id,t){if($(id).textContent!==t)$(id).textContent=t}
 function draw(){
  v.sync(s);if(!v.verify(s))throw Error('mesh or binding changed');
  set('timer',training?'∞':((6000-s.t)/60).toFixed(1)+' s');
  set('hp','◆'.repeat(s.hp)+'◇'.repeat(6-s.hp));set('score',String(s.score).padStart(6,'0'));
  set('job',training?'训练场':s.downs===3?'北侧撤离 '+Math.floor(100*s.hold/72)+'%':'摧毁中继 '+s.downs+' / 3');
  set('thermal',s.jam?'过热锁定':('热量 '+s.heat+'%'));$('thermal').classList.toggle('hot',s.jam);
  $('temp').style.width=s.heat+'%';$('temp').style.background=s.jam?'#ff7766':'';
  set('dash',s.wait?'冷却 '+(s.wait/60).toFixed(1)+'s':'突进 Shift');
  set('pause',s.state==='pause'?'继续 P':'暂停 P');$('brief').hidden=s.state==='live';
  if(s.state!=='live'){
   const m={
    ready:training?['试射码头','练习移动、射击、热量和突进。\n这里的三个靶盘会自动修复。','开始训练']:['潮闸突围','击毁三座红色中继器，防住追兵。\n在北侧双箭头守住 1.2 秒撤离。','进入电站　↵'],
    dead:['装甲耗尽','借助货箱阻挡红线预警后的炮火。\n空格自动锁定可见目标。','再次出发'],
    late:['闸门已关','100 秒已过。终段提前冷却主炮。','重新挑战'],
    won:['撤离成功','用时 '+(s.t/60).toFixed(2)+' 秒　剩余装甲 '+s.hp+'\n最终得分 '+s.score+'　命中 '+s.hit+' 发','再次出发'],
    pause:['战术暂停','计时冻结。恢复后重新按下移动或开火键。','返回战斗']
   }[s.state];set('title',m[0]);set('help',m[1]);set('go',m[2]);set('code',training?'SALTLOCK  /  TRAINING':'SALTLOCK  /  SECTOR 03')
  }
  if(manual)app.renderNextFrame=true
 }
 function tick(){
  if(s.state!=='live')return;
  const k=(a,b)=>+(keys.has(a)||keys.has(b));
  let x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
  const touch=pointer&&pointer.touch;
  if(touch){x=pointer.x-pointer.ax;y=pointer.y-pointer.ay;if(Math.hypot(x,y)<12)x=y=0}
  Logic.step(s,{x,y,dash,manual:pointer&&!touch?pointer:null,fire:!!pointer,auto:keys.has('Space')});dash=false;
  if(manual){v.sync(s);checks++;if(!v.verify(s))unsteady++}
 }
 function task(k){
  if(k==='D'){if(s.state==='live')dash=true;return}
  keys.clear();pointer=null;carry=0;dash=false;F.control(s,k);draw()
 }
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Space','KeyR','KeyP','Escape','ShiftLeft','ShiftRight'].includes(e.code))return;
  if(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return;
  e.preventDefault();if(e.repeat)return;
  const act={Enter:'GO',KeyR:'R',KeyP:'P',Escape:'P',ShiftLeft:'D',ShiftRight:'D'}[e.code];
  if(act){if(act!=='GO'||s.state!=='live')task(act)}
  else keys.add(e.code)
 });
 document.addEventListener('keyup',e=>keys.delete(e.code));
 for(const b of document.querySelectorAll('button')){
  b.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();task(b.dataset.k)}});
  b.addEventListener('click',e=>{if(!e.detail){b.blur();task(b.dataset.k)}})
 }
 function position(e){const r=board.getBoundingClientRect();return {x:960*(e.clientX-r.left)/r.width,y:600*(e.clientY-r.top)/r.height}}
 board.addEventListener('pointerdown',e=>{
  if(e.button!==0||s.state!=='live'||pointer)return;
  e.preventDefault();board.setPointerCapture(e.pointerId);
  const pt=position(e);pointer={...pt,id:e.pointerId,touch:e.pointerType!=='mouse',ax:pt.x,ay:pt.y}
 });
 board.addEventListener('pointermove',e=>{if(pointer?.id===e.pointerId)Object.assign(pointer,position(e))});
 for(const a of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(a,e=>{if(pointer?.id===e.pointerId)pointer=null});
 const pause=()=>{if(s.state==='live')task('P')};
 window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 app.on('update',dt=>{if(manual||s.state!=='live')return;
  carry+=Math.min(dt,.12);if(carry<1/60)return;
  while(carry>=1/60){tick();carry-=1/60}
  draw()
 });
 app.autoRender=!manual;draw();app.start();
 window.render_game_to_text=()=>JSON.stringify(snapshot());
 if(manual){
  window.advanceFrames=n=>{if(!Number.isInteger(n)||n<0||n>6100)throw Error('bad step');for(let i=0;i<n;i++)tick();draw()};
  window.auditView=()=>({checks,unsteady,ok:v.verify(s),gl:app.graphicsDevice.gl.getError(),events:s.events})
 }
})();

