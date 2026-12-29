'use strict';
const F=require('../field.js'),G=require('../Reference/game.js');
function run(list,idle=0){
 let s=F.start(),log=[];F.control(s,'GO');
 for(const [x,y,n,auto=true,dash=false]of list){
   if(s.state!=='live')break;
   for(let i=0;i<n;i++)G.step(s,{x,y,auto,dash:i===0&&dash});
   log.push([s.t,Math.round(s.x),Math.round(s.y),s.hp,s.cores.map(q=>q.hp),s.score,s.state,s.hold])
 }
 return {s,log}
}
if(require.main===module) {
 const trips=[
 [[-1,0,118],[0,-1,113],[0,0,80],[1,0,118],[0,0,130],[1,0,118],[0,0,100],[-1,0,118],[0,-1,31],[0,0,78]],
 [[0,0,6000,false]]];
 for(const trip of trips){
  let {s,log}=run(trip);console.log(JSON.stringify(log),JSON.stringify(s.events),s.burns)
 }
}
module.exports={run};

