'use strict';
const assert=require('node:assert/strict'),F=require('../field.js'),L=require('../Reference/game.js'),T=require('../Starter/game.js');
let checks=0,steps=0,windowCount=0;
const ok=(v,m)=>{assert.ok(v,m);checks++};
const eq=(v,x,m)=>{assert.deepEqual(v,x,m);checks++};
const log=[];
function part(key){log.push([key,checks]);console.log(key,checks)}
function fresh(){let s=F.start();F.control(s,'GO');return s}
function motion(s){
 ok(s.hp>=0&&s.hp<=6&&s.heat>=0&&s.heat<=100&&s.downs===s.cores.filter(c=>!c.hp).length);
 ok(s.shots>=s.hit&&s.hold<=72);
 for(const p of [s,...s.mobs]){
   const rad=p===s?23:12;
   ok(Number.isFinite(p.x+p.y)&&p.x>=rad+6&&p.x<=954-rad&&p.y>=rad+6&&p.y<=594-rad,'outer stop');
   ok(F.block(p,p,rad)===Infinity,'no overlap with cover')
 }
 for(const b of s.rounds)ok(F.block(b,b,b.blue?3:5)===Infinity,'round cannot occupy cover')
}
function step(s,c){
 const a={x:s.x,y:s.y},m=s.mobs.map(b=>[b,{x:b.x,y:b.y}]);
 L.step(s,c);steps++;motion(s);
 ok(F.block(a,{x:s.x,y:a.y},23)===Infinity&&F.block({x:s.x,y:a.y},s,23)===Infinity,'dash path');
 for(const [b,p]of m)ok(F.block(p,{x:b.x,y:p.y},12)===Infinity&&F.block({x:b.x,y:p.y},b,12)===Infinity,'hunter path')
}
let s=F.start();L.step(s,{x:1});eq(s.t,0);F.control(s,'GO');
step(s,{x:1,y:-1});ok(Math.abs(Math.hypot(s.x-480,s.y-536)-3.35)<1e-6);
F.control(s,'P');const t=s.t;for(let i=0;i<92;i++)L.step(s,{x:1,auto:true});eq(s.t,t);F.control(s,'P');
step(s,{dash:true,y:-1});step(s,{dash:true,y:-1});eq(s.ram,1);
for(let i=0;i<70;i++)step(s,{y:-1});ok(s.y>=492&&s.y<493);
F.control(s,'R');eq(s,F.start());part('A1 controls / pause / stop');
for(const [x,y,w,h]of F.crates) {
 for(let j of [-1,1]) {
   const start={x:x+w/2+j*(w/2+30),y:y+h/2};const end={x:x+w/2-j*(w/2+30),y:y+h/2};
   ok(F.block(start,end,3)<.5);
   const q=fresh();q.rounds.push({...start,u:end.x-start.x,v:0,blue:true});let count=0;
   F.advance(q,[{...end,hp:1,r:12}],()=>count++);eq(count,0);eq(q.rounds.length,0)
 }
}
s=fresh();F.shoot(s,{auto:true},s.cores);eq(s.shots,0,'3 blocked relays');
s=fresh();s.x=50;s.y=300;s.rounds=[{x:50,y:300,u:600,v:0,blue:true}];let chosen=-1;
F.advance(s,[{x:260,y:300,r:10,hp:2,id:2},{x:110,y:300,r:10,hp:2,id:1}],(_,v)=>chosen=v.id);eq(chosen,1);
eq(F.hit({x:0,y:4},20,0,{x:10,y:0},4),.5);
s=fresh();for(let i=0;i<100;i++)F.shoot(s,{manual:{x:270,y:536},fire:true},[]);ok(s.jam);const used=s.shots;
while(s.heat>26)F.shoot(s,{manual:{x:270,y:536},fire:true},[]);eq(used,s.shots);
F.shoot(s,{},[]);eq([s.heat,s.jam],[25,false]);part('A2 projectiles / heat');
s=fresh();let core=s.cores[1];core.delay=0;L.turret(s,core);eq(core.alert,0);
s.x=390;s.y=128;L.turret(s,core);eq(core.alert,33);const angle=core.angle;s.y=450;
for(let j=0;j<32;j++)L.turret(s,core);
eq(s.rounds.length,0);L.turret(s,core);eq(s.rounds.length,1);eq(core.angle,angle);
for(let n=1;n<=2;n++){
 s=fresh();s.downs=n;core=s.cores[1];core.alert=1;L.turret(s,core);eq([core.delay,s.rounds.length],[104-n*22,3])
}
s=fresh();L.damage(s,s);L.damage(s,s);eq([s.hp,s.immune],[5,72]);
let drone={x:480,y:340,hp:3,id:11,r:12,flash:0,hunter:true};
s=fresh();s.mobs=[drone];s.spawn=5000;s.t=2;
ok(F.block(drone,s,12)!==Infinity);let edge=0;
for(let i=0;i<380&&s.hp===6;i++){L.chase(s);s.t++;edge=Math.max(edge,Math.abs(drone.x-480));motion(s)}
ok(edge>87&&s.hp===5,'chaser finds gap behind cover');
part('A3 lock / route / contact');
s=fresh();s.x=480;s.y=54;L.extract(s);eq(s.hold,0);s.downs=3;
for(let i=0;i<71;i++)L.extract(s);eq([s.state,s.hold],['live',71]);
s.x+=40.01;L.extract(s);eq(s.hold,0);s.x=520;
for(let i=0;i<72;i++)L.extract(s);eq([s.state,s.hold],['won',72]);part('A4 gate boundary / cancel');
const west=[[-1,0,118],[0,-1,113],[0,0,80],[1,0,118],[0,0,130],[1,0,118],[0,0,100],[-1,0,118],[0,-1,31],[0,0,78]];
const east=west.map(([x,y,n],j)=>[-x,y,j===0?101:n,true,j===0]);
for(const [path,expected] of [[west,['won',985,3,3375]],[east,['won',968,3,3218]],[[[0,0,6000,false]],['dead',1241,0,0]],[[[0,0,6000,true]],['late',6000,6,4650]]]){
 const v=fresh();
 for(const [x,y,n,auto=true,dash=false]of path)
  for(let j=0;j<n&&v.state==='live';j++){step(v,{x,y,auto,dash:dash&&j===0});windowCount++}
 const outcome=[v.state,v.t,v.hp,v.score];
 eq(outcome,expected);console.log('route',...outcome,v.shots,v.hit,v.burns,v.ram);
 for(let j=0;j<120;j++)L.step(v,{auto:true,x:-1});
 eq([v.state,v.t,v.hp,v.score],expected);F.control(v,'R');eq(v,F.start())
}
part('A4 complete input runs');
let seed=36;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
for(let j=0;j<12;j++){
 const v=fresh();
 for(let k=0;k<240&&v.state==='live';k++){
  const c={x:Math.round(2*rnd()-1),y:Math.round(2*rnd()-1),auto:rnd()<.88,dash:rnd()<.14};
  for(let i=0;i<17&&v.state==='live';i++)step(v,c)
 }
}
s=fresh();for(let i=0;i<300;i++)T.step(s,{x:i<120?-1:0,y:i>=120?-1:0,auto:true});eq(s.cores.map(q=>q.hp),[9,9,9]);ok(s.hit>0);eq(s.hp,6);
part('A5 deterministic stress / starter');console.log('SALT_TRIAL_OK',checks,'steps',steps,'routeTicks',windowCount)

