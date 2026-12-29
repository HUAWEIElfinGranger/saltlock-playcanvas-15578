'use strict';
(function(F,api){
 function step(s,c){
  if(s.state!=='live')return;
  s.t++;F.fade(s);F.steer(s,c);
  F.shoot(s,c,s.cores);
  F.advance(s,s.cores,(st,q)=>{st.hit++;st.score+=10;q.flash=5});
  for(const q of s.cores)if(q.flash)q.flash--;
 }
 // Training pads reset instantly. Develop the operation described in Brief.md here.
 Object.assign(api,{mode:'training',step});
})(typeof module==='object'?require('../field.js'):window.F,typeof module==='object'?module.exports:window.Logic={});

