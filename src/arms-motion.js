 else if(one('dbLateralRaise','dbShrug')){
   const shrug=one('dbShrug'),y=52-(shrug?8*s:0);
   const a=PI/2+.16+(shrug?0:1.39*s);
   const e=polar([89,y],27,a),h=polar(e,26,a-.10);
   figure([106,32,0],[106,y],[106,103],frontLegs,sym(e,h),true);
   weight(h);weight(mirror(h))
 }else if(one('dbFrontRaise')){
   const a=1.45-1.39*s,e=polar([91,52],27,a),h=polar(e,26,a-.12);
   figure([96,32,0],[91,52],[91,103],both([[92,143],[91,181]]),both([e,h]));
   weight(h)
 }else if(one('dbHammerCurl')){
   const e=[107,79],a=1.46-2.54*s,h=polar(e,26,a);
   tall([e,h]);
   const end=(x,y)=>add(h,x*sin(a)+y*cos(a),-x*cos(a)+y*sin(a));
   seg(end(-13,0),end(13,0),2,2);
   for(const i of [-1,1]){
     seg(end(i*11,-6),end(i*11,6),3.5,2);
     seg(end(i*16,-4),end(i*16,4),2,8)
   }
   dot(h,4,5)
 }else if(one('dbKickback')){
   const hip=[82,114],sh=[127,90],ank=[105,181],e=[101,94],h=polar(e,26,PI/2+1.36*s);
   figure([146,82,.93],sh,hip,both([joint(hip,ank,40,39,-1),ank]),both([e,h]));
   weight(h)
 }else if(one('dbOverheadExtension')){
   box(73,141,53,6,3);box(75,147,5,40,8);box(118,147,5,40,8);
   const e=[95,54],h=polar(e,26,-1.76-2.14*s);
   figure([105,61,0],[100,81],[100,132],both([[138,143],[138,181]]),[[[109,106],[125,130]],[e,h]]);
   weight(h)
 }else if(one('sideBend')){
   const a=.32*sign*u,hip=[106,103],sh=polar(hip,51,a-PI/2);
   const legs=[[[92,144],[84,181]],[[120,144],[128,181]]];
   const arms=[-1,1].map(i=>{
     const root=polar(sh,17*i,a),ang=PI/2+a-.11*i;
     const e=polar(root,27,ang);
     return [e,polar(e,26,ang+.05*i)]
   });
   figure([...polar(sh,20,a-PI/2),a],sh,hip,legs,arms,true);
   for(let i=0;i<2;i++)arm(polar(sh,i?17:-17,a),arms[i],i===1)
 }else if(one('armSwings')){
   const arms=[-1,1].map(i=>{
     const a=1.61+.98*i*sin(tau*t),e=polar([103,52],27,a);
     return [e,polar(e,26,a-.23)]
   });
   figure([108,32,0],[103,52],[103,103],both(stillLeg),arms)
 }else if(one('crossKnee')){
   const hip=[106-8*sign*u,103],sh=add(hip,3*sign*u,-51);
   const legs=[-1,1].map(i=>{
     const r=i===sign?u:0;
     const k=at([106+12*i,143],[106+2*i,103],r),ank=at([106+16*i,181],[106+8*i,141],r);
     return [k,ank,.28*r]
   });
   const arms=[-1,1].map(i=>{
     const root=add(sh,17*i,0),r=i===sign?0:u;
     const h=at(add(sh,6*i,17),add(legs[sign>0?1:0][0],0,-5),r);
     return [joint(root,h,27,26,-i),h]
   });
   figure([...add(sh,sign*u,-20),0],sh,hip,legs,arms,true)
 }else if(one('sideReach')){
   const hip=[106+6*sign*u,103+5*u],sh=add(hip,0,-51);
   const legs=[-1,1].map(i=>{
     const r=i===sign?u:0;
     const ank=[106+i*(12+22*r),181-6*sin(PI*r)];
     return [[106+i*(10+14*r)+4*sign*u,143+2*u-4*sin(PI*r)],ank]
   });
   const arms=[-1,1].map(i=>{
     const r=i===sign?0:u,root=add(sh,17*i,0);
     const h=at(add(sh,9*i,18),add(root,-53*i,0),r);
     return [joint(root,h,27,26,-i),h]
   });
   figure([...add(sh,sign*2*u,-20),0],sh,hip,legs,arms,true)
 }else if(one('highKnees')){
   const z=sin(tau*t),bounce=-4+6*z*z;
   const hip=[102,103+bounce],sh=add(hip,6,-51),legs=[],arms=[];
   for(const i of [-1,1]){
     const k=i*z,d=Math.max(0,k),drift=i*cos(tau*t);
     const ank=[100+27*d-14*drift,181-43*d-12*drift*drift];
     legs.push([joint(hip,ank,40,39,-1),ank,.4*Math.max(0,drift)]);
     const a=1.68+.94*k,e=polar(sh,27,a);
     arms.push([e,polar(e,26,a-1.41)])
   }
   figure([...add(sh,5,-20),.08],sh,hip,legs,arms)
 }else if(one('shoulderRoll')){
   const a=tau*t,shoulder=[103+6*sin(a),50+5*cos(a)];
   const e=add(shoulder,2,27),h=add(e,4,26);
   tall([e,h]);arm(shoulder,[e,h],true);
   const center=[137,52];
   for(let i=0;i<23;i++)seg(polar(center,10,1.55-i*.22),polar(center,10,1.33-i*.22),1.2,12);
   poly([[123,54],[132,56],[125,62]],12);
   dot(add(center,10*sin(a),10*cos(a)),2.3,2)
 }
