'use strict';
(function(F,api){
const {dist,block,move,steer,shoot,advance,fx,fade,round}=F;
const exit={x:480,y:54};
const points=F.crates.flatMap(([x,y,w,h])=>[-16,w+16].flatMap(i=>[-16,h+16].map(j=>({x:x+i,y:y+j}))));
const visible=(a,b)=>block(a,b,12)===Infinity;
const network=points.map(p=>points.map(q=>visible(p,q)?dist(p,q):Infinity));
for(let k=0;k<points.length;k++)for(let i=0;i<points.length;i++)for(let j=0;j<points.length;j++)
 network[i][j]=Math.min(network[i][j],network[i][k]+network[k][j]);
// Minimise complete path through visible corners, never steer through cargo.
function route(m,s){
 if(visible(m,s))return s;
 let best=Infinity,result=s;
 const ends=points.map(q=>visible(q,s)?dist(q,s):Infinity);
 for(let i=0;i<points.length;i++){
  const p=points[i],cost=dist(p,m);
  if(cost<1||!visible(m,p))continue;
  for(let j=0;j<points.length;j++){
   const n=cost+network[i][j]+ends[j];
   if(n<best){best=n;result=p}
  }
 }
 return result
}
function damage(s,v){
 if(v===s){
  if(s.immune)return;
  s.hp=Math.max(0,s.hp-1);s.immune=72;fx(s,s,'warn');s.events.push(['hurt',s.t,s.hp]);
 }else{
  v.hp--;s.hit++;s.score+=10;v.flash=5;
  if(v.hp<=0){
   fx(s,v,'pop');
   if(v.hunter){s.score+=120;s.events.push(['drone',s.t,v.id])}
   else{s.downs++;s.score+=300;v.alert=0;s.events.push(['relay',s.t,v.id])}
  }
 }
}
function turret(s,q){
 if(!q.hp)return;
 if(q.flash)q.flash--;
 if(q.alert){
  if(--q.alert===0){
   round(s,q,q.angle,3.95,false);
   if(s.downs>0)for(let i of [-1,1])round(s,q,q.angle+i*.16,3.95,false);
   q.delay=104-22*s.downs;
  }
 }else{
  q.angle=Math.atan2(s.y-q.y,s.x-q.x);
  if(q.delay)q.delay--;
  if(!q.delay&&block(q,s,5)===Infinity)q.alert=33
 }
}
function chase(s){
 if(s.t===1||s.t>=s.spawn){
   const id=s.t;
   if(s.mobs.length<8){
    const x=s.x>480?47:913;
    s.mobs.push({x,y:300,r:12,hp:3,hunter:true,id,dir:0,flash:0})
   }
   s.spawn=s.t+190-28*s.downs;
 }
 for(const m of s.mobs){
  if(m.flash)m.flash--;
  if(!m.goal||s.t%10===0||dist(m,m.goal)<2||!visible(m,m.goal))m.goal=route(m,s);
  const d=Math.atan2(m.goal.y-m.y,m.goal.x-m.x),speed=1.63+s.downs*.21;
  m.dir=d;move(m,speed*Math.cos(d),speed*Math.sin(d));
  if(dist(m,s)<27){damage(s,s);m.hp=0;fx(s,m,'pop')}
 }
 s.mobs=s.mobs.filter(m=>m.hp>0)
}
function extract(s){
 s.hold=s.downs===3&&dist(exit,s)<=40?s.hold+1:0;
 if(s.hp===0)s.state='dead';
 else if(s.hold>=72){s.state='won';s.score+=s.hp*200+Math.floor((6000-s.t)/6)}
 else if(s.t>=6000)s.state='late';
 if(s.state!=='live')s.events.push([s.state,s.t,s.score])
}
function step(s,c){
 if(s.state!=='live')return;
 s.t++;fade(s);steer(s,c);
 for(const q of s.cores)turret(s,q);
 chase(s);
 const targets=s.cores.concat(s.mobs);
 shoot(s,c,targets);advance(s,targets,damage);
 s.mobs=s.mobs.filter(m=>m.hp>0);
 extract(s)
}
Object.assign(api,{step,extract,damage,route,chase,turret,mode:'operation'});
})(typeof module==='object'?require('../field.js'):window.F,typeof module==='object'?module.exports:window.Logic={});

