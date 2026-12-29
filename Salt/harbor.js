'use strict';
function harbor(canvas) {
 const app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias:true,alpha:false},mouse:null,touch:null});
 const view=new pc.Entity('Deck.Overhead');
 view.addComponent('camera',{projection:pc.PROJECTION_ORTHOGRAPHIC,orthoHeight:300,
    nearClip:.1,farClip:450,clearColor:new pc.Color(.03,.07,.09)});
 view.setLocalPosition(0,0,250);app.root.addChild(view);
 const alloy=new pc.StandardMaterial();
 alloy.useLighting=false;alloy.emissiveVertexColor=true;alloy.emissive=new pc.Color(1,1,1);alloy.cull=pc.CULLFACE_NONE;alloy.update();
 const black=0x071622,blue=0x168794,sea=0x036377,teal=0x46ebce,white=0xe8f9ed,yellow=0xffcc58,orange=0xf27a32,red=0xff5257,clay=0x963649;
 function carve(recipe){
  let z=0,xyz=[],rgba=[];
  function push(x,y,c){xyz.push(x,-y,z);for(let s of [16,8,0])rgba.push(Math.round(255*((c>>>s&255)/255)**2.05));rgba.push(255)}
  function p(col,...xy) {
   z+=.0003;
   for(let i=4;i<xy.length;i+=2){push(xy[0],xy[1],col);push(xy[i-2],xy[i-1],col);push(xy[i],xy[i+1],col)}
  }
  function line(c,w,x,y,u,v){
   let len=Math.hypot(u-x,v-y)||1,dx=(v-y)*w*.5/len,dy=(x-u)*w*.5/len;
   p(c,x+dx,y+dy,x-dx,y-dy,u-dx,v-dy,u+dx,v+dy)
  }
  const box=(c,x,y,w,h)=>p(c,x,y,x+w,y,x+w,y+h,x,y+h);
  function disk(c,x,y,r,n=20,a=0){
   let pts=[];for(let i=0;i<n;i++){let t=i*2*Math.PI/n+a;pts.push(x+r*Math.cos(t),y+r*Math.sin(t))}p(c,...pts)
  }
  function ring(c,x,y,r,w,n=32,gap=0){
   for(let j=0;j<n;j++){if(gap&&j%gap===0)continue;
    let a=Math.PI*2*j/n,b=a+Math.PI*2/n;line(c,w,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r)}
  }
  recipe({p,l:line,b:box,d:disk,r:ring});
  const m=new pc.Mesh(app.graphicsDevice);m.setPositions(xyz);m.setColors32(new Uint8Array(rgba));m.update(pc.PRIMITIVE_TRIANGLES);return m
 }
 const table={},assets=[];
 function construct(id,m,z,x,y){
  const e=new pc.Entity(id);e.addComponent('render',{type:'asset',meshInstances:[new pc.MeshInstance(m,alloy)]});app.root.addChild(e);
  const a={e,m,z,x,y,id};assets.push(a);return pose(a,x,y)
 }
 function pose(a,x,y,r=0,sx=1,sy=sx){
  a.x=x;a.y=y;a.e.setLocalPosition(x-480,300-y,a.z);a.e.setLocalEulerAngles(0,0,-180*r/Math.PI);a.e.setLocalScale(sx,sy,1);return a
 }
 const map=carve(({p,l,b,d,r})=>{
  b(0x0d3645,0,0,960,600);
  let seed=113;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let row=0;row<10;row++)for(let col=0;col<16;col++){
   const x=60*col,y=60*row;
   b(rand()>.6?0x194151:0x163a4a,x+1,y+1,59,59);
   b(0x245062,x+2,y+1,58,1);
   b(0x0e2939,x+4,y+4,2,2);b(0x0e2939,x+54,y+54,2,2);
   if(rand()<.14)for(let j=0;j<4;j++)b(0x113444,x+16,y+21+j*6,27,2)
  }
  for(let j=0;j<105;j++){
   const x=rand()*940+10,y=rand()*560+20;
   l(0x2c5061,.7,x,y,x+2+rand()*6,y-2)
  }
  for(const y of [9,585]){
   b(0x0e2635,0,y-4,960,12);
   for(let x=4;x<956;x+=24)b(x%48===4?0x80b7b3:0x41596a,x,y,18,3)
  }
  for(const x of [9,948]){
   b(0x0b2939,x-4,12,10,576);
   for(let y=20;y<586;y+=30)b(0x5e868c,x,y,2,18)
  }
  for(const s of [-1,1]){
   const x=480+310*s;
   for(const m of [0,1,2,3,4])b(0x40707b,x-m*15*s,309,8,3);
   for(let y=345;y<550;y+=34){
    l(0x345568,2,x+145*s,y,x+145*s,y+12);
   }
   for(let j=0;j<4;j++){
    const f=480+s*(j*41+80);
    b(0x0b2a3a,f-15,35,32,38);b(0x315a68,f-14,35,30,1);
    for(let k=0;k<6;k++)b(0x255366,f-11,40+k*5,24,2)
   }
   for(let i=0;i<6;i++){
    let x0=480+s*(126+36*i);b(0x4a6772,x0-9,531,16,2)
   }
  }
  // Embedded rail markings. Each corner has a bollard ring and a tow hook.
  for(const [x,y]of [[52,535],[908,535],[335,360],[625,360]]){
   r(0x2f5b68,x,y,23,2,24,6);d(0x0e2b3b,x,y,10,12);d(0x44737a,x,y,6,12);b(0x153746,x-6,y-1,12,2)
  }
  for(const [x,y,w,h]of F.crates){
   b(0x0a2434,x-2,y-2,w+9,h+11);
   b(0x061a28,x,y,w,h);b(0x736047,x+2,y+2,w-4,h-4);b(0xbe935b,x+3,y+3,w-6,h-9);
   b(0xf5bd74,x+4,y+2,w-8,3);
   b(0x795752,x+7,y+7,w-14,h-14);
   for(let u=10;u<w-13;u+=9){b(0xa77953,x+u,y+9,6,h-18);b(0xc6915a,x+u,y+9,1,h-18)}
   for(const u of [x+6,x+w-13]){
    b(0x243842,u,y+2,7,h-4);b(0x6f8991,u+1,y+2,1,h-4);
    b(yellow,u+1,y+5,4,4);b(yellow,u+1,y+h-9,4,4)
   }
   b(0x263b45,x+w/2-14,y+h/2-9,28,18);
   for(let j=-1;j<=1;j++)l(yellow,3,x+w/2-3+j*7,y+h/2+5,x+w/2+3+j*7,y+h/2-5)
  }
  for(const [x,y]of F.pads){
   d(0x122635,x+2,y+2,38,8,Math.PI/8);d(0x426775,x,y,34,8,Math.PI/8);d(black,x,y,32,8,Math.PI/8);
   r(0x729193,x,y,30,2,28,7);d(0x213744,x,y,23,12)
  }
  d(0x0b2b38,480,54,42,32);r(0x789ea2,480,54,40,2,36,3);
  for(const y of [51,62]){l(0x8baba6,4,467,y,480,y-7);l(0x8baba6,4,493,y,480,y-7)}
 });
 const floor=construct('Wharf',map,0,0,0);
 const hull=carve(({b,p,d,l})=>{
  for(const y of [-15,7]){
   b(black,-17,y,34,8);b(0x566772,-15,y+1,30,5);
   for(let x=-14;x<15;x+=5)b(black,x,y+1,2,5);
  }
  b(black,-16,-10,32,20);b(orange,-15,-9,30,18);b(yellow,-12,-8,26,16);b(white,12,-8,3,16);
  for(let j of [-6,-2,2])b(black,-14,j,5,2);d(black,0,0,10,8);d(blue,0,0,8,8)
 });
 const cannon=carve(({d,b,p})=>{
  b(black,4,-4,24,8);b(0xa7e2cc,4,-2,24,4);b(black,21,-5,6,10);b(teal,24,-4,3,8);
  d(black,0,0,11,8);d(yellow,0,0,9,8);b(0xf98b34,-7,-4,12,8);b(black,-5,-4,7,8);b(teal,-4,-3,3,6)
 });
 const cap=carve(({p,d,r,l})=>{
  d(clay,0,0,23,8,Math.PI/8);r(red,0,0,22,3,24,4);d(black,0,0,17,8);
  d(red,0,0,14,6);d(0xffb873,0,0,9,6);d(white,0,0,5,6)
 });
 const sentry=carve(({b,d})=>{b(black,10,-5,20,10);b(red,10,-3,19,6);b(white,23,-2,6,4)});
 const wreck=carve(({r,l})=>{r(teal,0,0,19,3,24,6);l(teal,4,-8,-1,-1,6);l(teal,4,-2,6,9,-6)});
 const drone=carve(({d,p,b})=>{
  for(const y of [-1,1]){
   p(black,14,0,5,y*13,-12,y*10,-5,0);p(0xf05a42,12,0,5,11*y,-9,9*y,-2,0);
   p(yellow,5,8*y,-8,8*y,3,5*y)
  }
  d(black,0,0,9,6);d(clay,0,0,7,6);b(0xff7842,0,-3,8,6);b(white,3,-3,3,6)
 });
 const circle=color=>carve(({r})=>r(color,0,0,22,2.1,42,7));
 const beam=carve(({b})=>{b(0xff806d,0,-.85,1,1.7)});
 const charge=carve(({b})=>b(teal,0,-2,1,4));
 const shot=color=>carve(({d,b})=>{d(black,0,0,6.4,10);d(color,0,0,5,10);d(white,0,0,2.6,10)});
 const flare=carve(({l})=>{for(let i=0;i<7;i++){const x=Math.cos(i*6.28/7),y=Math.sin(i*6.28/7);l(yellow,2,x*6,y*6,x*13,y*13)}});
 const tag=carve(({b})=>b(red,-1,-1,2,2));
 const shapes={drone,cap,sentry,wreck,beam,charge,hull,cannon,tag,ring:circle(teal),alert:circle(yellow),minor:shot(teal),danger:shot(red),spark:flare,warn:circle(red),pop:circle(orange)};
 const ids={},used=new Set();
 function put(id,type,z,x,y,angle=0,w=1,h=w){
  const a=ids[id]||(ids[id]=construct(id,shapes[type],z,x,y));
  if(a.m!==shapes[type])throw Error('unstable mesh '+id);
  a.e.enabled=true;used.add(id);pose(a,x,y,angle,w,h)
 }
 function sync(s){
  used.clear();
  put('tank','hull',8,s.x,s.y,s.dir);put('gun','cannon',9,s.x,s.y,s.aim,.80);
  if(s.immune)put('shield','ring',10,s.x,s.y,s.t*.05);
  if(s.downs===3)put('extract','ring',2,480,54,s.t*.015,1.8);
  if(s.hold)put('lift','charge',10,444,106,0,s.hold,1);
  for(const o of s.cores){
   const j=o.id;
   if(!o.hp){put('done'+j,'wreck',1,o.x,o.y);continue}
   put('base'+j,'cap',1,o.x,o.y,s.t*.009);
   put('arm'+j,'sentry',2,o.x,o.y,o.angle);
   put('hp'+j,'tag',2,o.x,o.y+32,0,o.hp*2,1.7);
   if(o.flash)put('sparks'+j,'spark',6,o.x,o.y,o.flash*.6,1.5);
   if(o.alert){
    const range=1160,end={x:o.x+range*Math.cos(o.angle),y:o.y+range*Math.sin(o.angle)};
    put('path'+j,'beam',3,o.x,o.y,o.angle,range*Math.min(1,F.block(o,end,5)),1);
    put('ready'+j,'alert',4,o.x,o.y,s.t*.1,1+o.alert/90);
   }
  }
  s.mobs.forEach((m,j)=>{put('drone'+m.id,'drone',5,m.x,m.y,m.dir,.69);if(m.flash)put('hurt'+j,'spark',6,m.x,m.y,m.dir)});
  let counts={};function reuse(type,z,b,a,sz){const n=counts[type]||0;counts[type]=n+1;put(type+'_'+n,type,z,b.x,b.y,a,sz)}
  s.rounds.forEach(b=>reuse(b.blue?'minor':'danger',11,b,0,b.blue?.68:1));
  s.fx.forEach(v=>reuse(v.kind,12,v,s.t*.14,v.kind==='spark'?1.45-v.life*.06:2-v.life*.07));
  for(const [id,a] of Object.entries(ids))if(!used.has(id))a.e.enabled=false
 }
 const ok=a=>a.e.enabled&&a.e.render.enabled&&a.e.render.meshInstances[0].mesh===a.m&&a.e.render.meshInstances[0].material===alloy&&Math.abs(a.e.getPosition().x+480-a.x)<.02&&Math.abs(300-a.e.getPosition().y-a.y)<.02;
 function verify(s){
  return ok(floor)&&ok(ids.tank)&&ok(ids.gun)&&ids.tank.x===s.x&&ids.gun.y===s.y&&s.cores.every(o=>o.hp?ok(ids['base'+o.id])&&ok(ids['arm'+o.id]):ok(ids['done'+o.id]))&&s.mobs.every(m=>ok(ids['drone'+m.id]))&&assets.every(a=>a===floor||used.has(a.id)?ok(a):!a.e.enabled)
 }
 return {app,sync,verify}
}

