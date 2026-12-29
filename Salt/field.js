'use strict';
(function(api){
const crates=[[188,196,152,56],[620,196,152,56],[399,245,162,68],
 [109,385,136,64],[715,385,136,64],[404,421,152,48]];
const pads=[[96,90],[480,161],[864,90]];
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function start(){
 return {state:'ready',t:0,x:480,y:536,r:15,clearance:23,hp:6,dir:-Math.PI/2,aim:-Math.PI/2,heat:0,jam:false,
  shots:0,hit:0,cd:0,immune:0,burst:0,wait:0,dx:0,dy:0,score:0,downs:0,burns:0,ram:0,hold:0,spawn:0,
  cores:pads.map(([x,y],i)=>({x,y,id:i,hp:9,r:23,alert:0,delay:90+36*i,angle:Math.PI/2})),
  mobs:[],rounds:[],fx:[],events:[]}
}
function control(s,k){
 if(k==='R')Object.assign(s,start());
 if(k==='GO'){
  if(['won','dead','late'].includes(s.state))Object.assign(s,start());
  s.state='live'
 }
 if(k==='P'&&['live','pause'].includes(s.state))s.state=s.state==='pause'?'live':'pause'
}
function boxhit(a,u,v,b,p=0){
 let lo=0,hi=1;
 for(const [z,d,min,max]of [[a.x,u,b[0]-p,b[0]+b[2]+p],[a.y,v,b[1]-p,b[1]+b[3]+p]]){
  if(Math.abs(d)<1e-9){if(z<min||z>max)return Infinity;continue}
  let t=(min-z)/d,r=(max-z)/d;
  lo=Math.max(lo,Math.min(t,r));hi=Math.min(hi,Math.max(t,r));if(hi<lo)return Infinity
 }
 return lo
}
function block(a,b,p=0){
 let t=Infinity;
 for(const box of crates)t=Math.min(t,boxhit(a,b.x-a.x,b.y-a.y,box,p))
 return t
}
function hit(a,u,v,b,r){
 const dx=a.x-b.x,dy=a.y-b.y,K=u*u+v*v,h=dx*u+dy*v,j=dx*dx+dy*dy-r*r;
 if(j<=0)return 0;
 if(!K||h>=0||h*h<K*j)return Infinity;
 const t=(-h-Math.sqrt(Math.max(0,h*h-K*j)))/K;return t<=1?t:Infinity
}
function move(a,u,v){
 const r=a.clearance||a.r;for(const [axis,d]of [['x',u],['y',v]]){
  if(!d)continue;
  const end={x:a.x,y:a.y};end[axis]+=d;
  const t=block(a,end,r);
  a[axis]=clamp(a[axis]+d*Math.min(1,Math.max(0,t-.001)),r+6,(axis==='x'?954:594)-r);
 }
}
function steer(s,c){
 if(s.immune)s.immune--;
 if(s.wait)s.wait--;
 let u=c.x||0,v=c.y||0;
 if((u||v)&&!s.burst)s.dir=Math.atan2(v,u);
 if(c.dash&&!s.wait){
  const a=u||v?s.dir:s.aim;
  s.dx=Math.cos(a);s.dy=Math.sin(a);s.dir=a;s.ram++;
  s.wait=110;s.burst=10;s.immune=Math.max(s.immune,10)
 }
 if(s.burst){s.burst--;move(s,s.dx*9,s.dy*9)}
 else{const m=Math.hypot(u,v)||1;move(s,u*3.35/m,v*3.35/m)}
}
function shoot(s,c,targets){
 s.heat=Math.max(0,s.heat-1);
 if(s.heat<=25)s.jam=false;if(s.cd)s.cd--;
 const visible=targets.filter(o=>o.hp>0&&block(s,o,3)===Infinity).sort((a,b)=>dist(a,s)-dist(b,s));
 const o=c.manual?c.manual:visible[0];
 if(o)s.aim=Math.atan2(o.y-s.y,o.x-s.x);
 if((c.fire||c.auto)&&o&&!s.cd&&!s.jam){
  round(s,s,s.aim,13.5,true);s.shots++;s.heat=Math.min(100,s.heat+14);s.cd=7;
  if(s.heat===100){s.jam=true;s.burns++}
 }
}
function round(s,o,a,speed,blue){s.rounds.push({x:o.x,y:o.y,u:speed*Math.cos(a),v:speed*Math.sin(a),blue})}
function fx(s,p,kind){s.fx.push({x:p.x,y:p.y,kind,life:18})}
function advance(s,targets,onHit){
 for(let i=s.rounds.length-1;i>=0;i--){
  const b=s.rounds[i],end={x:b.x+b.u,y:b.y+b.v},rad=b.blue?3:5;
  let t=block(b,end,rad),victim=null;
  for(const o of (b.blue?targets:[s])){
   if(o.hp<=0)continue;
   const k=hit(b,b.u,b.v,o,o.r+rad);
   if(k<t){victim=o;t=k}
  }
  b.x+=b.u*Math.min(1,t);b.y+=b.v*Math.min(1,t);
  if(victim)onHit(s,victim);
  if(t<=1||b.x<0||b.x>960||b.y<0||b.y>600){if(t<=1)fx(s,b,'spark');s.rounds.splice(i,1)}
 }
}
function fade(s){s.fx=s.fx.filter(x=>--x.life>0)}
Object.assign(api,{clamp,dist,crates,pads,start,control,hit,block,move,steer,shoot,round,fx,advance,fade});
})(typeof module==='object'?module.exports:window.F={});

