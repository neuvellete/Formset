 else if(one("bbRdl","bbRow","bbCurl","bbShrug","bbDeadlift","bbFrontSquat","kbGoblet","kbDeadlift","kbRow","kbSplit","kbCarry","kbCurl","bandSquat","bandPullApart","bandCurl","bandRow","bandSideStep","bandPress","calfPress","pecDeck")){
   // A side-view plate, with an inset hub and contrasting collar.
   const plate=(p,r)=>{
     dot(p,r,2);dot(p,r-2,8);dot(p,r-3,3);
     for(const a of [0,2*PI/3,4*PI/3])dot(polar(p,r*.66,a),r*.105,2);
     dot(p,4.5,2);dot(p,3,9);dot(p,1.5,12)
   };
   // Handle centered on the grip, bell hanging below.
   const bell=(h,horns=false)=>{
     const base=add(h,0,horns?12:17),top=add(h,0,horns?-5:0);
     for(const i of [-1,1]){
       seg(add(top,i*5,0),add(top,i*8,4),2.3,2);
       seg(add(top,i*8,4),add(base,5*i,0),2.3,2)
     }
     seg(add(top,-5,0),add(top,5,0),2.3,2);
     oval(...base,10,9,2);oval(...add(base,0,-.5),8.3,7.6,3);
     seg(add(base,-5,7.5),add(base,5,7.5),1.5,2);
     seg(add(base,-5,-2),add(base,-3,-4),1,9);
     dot(base,3,2);dot(base,1.5,7)
   };
   const strap=(a,b,r=1.7)=>{seg(a,b,r+.65,13);seg(a,b,r,6)};
   const rack=(p,c=8)=>{seg(p,add(p,0,30),3,c);seg(add(p,-8,30),add(p,8,30),3,c)};
   if(one("bbRdl","bbDeadlift")){
     const dead=one("bbDeadlift"),r=dead?1-s:s;
     const hip=[101-(dead?31:29)*r,103+(dead?25:12)*r*r],theta=.04+(dead?1.30:1.14)*r;
     const sh=polar(hip,51,theta-PI/2),ank=[101,181],k=joint(hip,ank,40,39,-1);
     const x=114-(dead?0:4*r),h=[x,sh[1]+Math.sqrt(53**2-(x-sh[0])**2)];
     stand(hip,theta,both([k,ank]),both([lerp(sh,h,.51),h]));
     plate(h,dead?19:16)
   }else if(one("bbRow","kbRow")){
     const kb=one("kbRow"),hip=[73,113],theta=1.1,sh=polar(hip,51,theta-PI/2);
     const h=at(add(sh,4,52.7),add(sh,-9,18)),e=joint(sh,h,27,26,1);
     let legs=both([joint(hip,[101,181],40,39,-1),[101,181]]),arms=both([e,h]);
     if(kb){
       box(144,127,44,7,2);box(148,134,5,54,8);box(180,134,5,54,8);
       const support=[157,123];
       legs=[111,66].map(x=>[joint(hip,[x,181],40,39,-1),[x,181]]);
       arms=[[joint(sh,support,27,26,1),support],[e,h]]
     }
     stand(hip,theta,legs,arms);
     if(kb)bell(h);else plate(h,15)
   }else if(one("bbCurl","kbCurl","bandCurl")){
     const kb=one("kbCurl"),e=[108,79],h=polar(e,26,(kb?1.12:1.30)-(kb?1.93:2.38)*s);
     tall([e,h]);
     if(kb)bell(h,true);
     else if(one("bandCurl")){
       strap([115,187],h,1.3);seg(add(h,-3,0),add(h,3,0),2.2,2);dot(h,3.3,5)
     }else plate(h,11)
   }else if(one("bbShrug")){
     const sh=[106,52-7*s],e=add(sh,-20,26.8),h=add(sh,-22,52.6);
     figure([106,32,0],sh,[106,103],frontLegs,sym(e,h),true);
     seg(add(h,-50,0),add(mirror(h),50,0),2.2,8);
     for(const i of [-1,1]){
       const p=add(h,22+i*57,0);
       seg(add(p,0,-13),add(p,0,13),4,2);
       seg(add(p,6*i,-10),add(p,6*i,10),2,3);
       seg(add(p,9*i,-3),add(p,9*i,3),1.3,6)
     }
     dot(h,4,4);dot(mirror(h),4,5)
   }else if(one("bbFrontSquat","kbGoblet","kbSplit")){
     const bb=one("bbFrontSquat"),split=one("kbSplit");
     const hip=split?at([97,112],[93,135]):at([103,103],[78,136]);
     const theta=.04+(split?.12:bb?.35:.46)*s,sh=polar(hip,51,theta-PI/2);
     const ankle=[103,181],frontFoot=[131,181],rearFoot=[53,170];
     const legs=split?[[joint(hip,rearFoot,41,40,-1),rearFoot,1.18],[joint(hip,frontFoot,40,39,-1),frontFoot]]:both([joint(hip,ankle,40,39,-1),ankle]);
     const h=bb?add(sh,13,0):add(sh,24,1);
     const e=bb?add(sh,27,3):joint(sh,h,27,26,1);
     stand(hip,theta,legs,both([e,h]));
     if(bb)plate(h,11);else bell(h,true)
   }else if(one("kbDeadlift","bandSquat","bandSideStep")){
     const kb=one("kbDeadlift"),step=one("bandSideStep"),r=kb?1-s:step?.43:s;
     // The trailing foot follows the lead foot before the return trip.
     const travel=step?30:0,lead=ease(2*s),follow=ease(2*s-1);
     const x=106+travel*((lead+follow)*.5-.5);
     const hip=[x,(kb?109:105)+(kb?35:30)*r];
     const sh=add(hip,0,-51+(kb?17:5)*r);
     const legs=[-1,1].map(i=>{
       const v=i===1?lead:follow;
       const ank=[106+i*(kb?38:19)+travel*(v-.5),181-(step?5*sin(PI*v):0)];
       const k=[mix(x+8*i,ank[0],.58+.42*r)+i*3*r,hip[1]+(kb?35:38)-r*(kb?23:20)-(step?4*sin(PI*v):0)];
       return [k,ank]
     });
     const arms=[-1,1].map(i=>kb?[add(sh,11*i,26),add(sh,4*i,51)]:[add(sh,26*i,23),add(sh,4*i,8)]);
     figure([...add(sh,0,-20),0],sh,hip,legs,arms,true);
     if(kb)bell(add(sh,0,51));
     else{
       const ends=legs.map(([k],i)=>add(lerp(add(hip,i?8:-8,0),k,.83),i?5:-5,0));
       strap(...ends,2.6)
     }
   }else if(one("kbCarry")){
     const v=sin(tau*t),hip=[103,104+1.6*v*v],sh=add(hip,2,-51);
     const legs=[-1,1].map(i=>{
       const lift=Math.max(0,i*v),ank=[103+17*i*cos(tau*t),181-12*lift];
       return [joint(hip,ank,40,39,-1),ank,.43*lift]
     });
     const a=1.63-.40*cos(tau*t),e=polar(sh,27,a);
     const h=add(sh,4+3*cos(tau*t),52.5);
     figure([109,sh[1]-20,.04],sh,hip,legs,[[e,polar(e,26,a-.49)],[lerp(sh,h,.51),h]]);
     bell(h)
   }else if(one("bandRow","bandPress")){
     const press=one("bandPress"),anchor=[press?25:188,64];
     const hip=[91,108],theta=.10,sh=polar(hip,51,theta-PI/2);
     const h=at([148,62],[118,press?66:74],press?1-s:s),e=joint(sh,h,27,26,1);
     const legs=[70,117].map(x=>[joint(hip,[x,181],40,39,-1),[x,181]]);
     box(anchor[0]-3,15,6,173,9);dot(anchor,5,2);dot(anchor,3,8);
     stand(hip,theta,legs,both([e,h]));
     strap(anchor,h,1.15);seg(add(h,0,-5),add(h,0,5),2,2);dot(h,3.5,5)
   }else if(one("bandPullApart","pecDeck")){
     const fly=one("pecDeck"),r=fly?1-s:s;
     const sh=[106,fly?83:52],hip=add(sh,0,51);
     const reach=sin(PI/2*r),e=add(sh,-(fly?15:20)-26*reach,6);
     const h=add(sh,-(fly?6:22)-(fly?62:46)*reach,10+3*(1-r));
     const legs=fly?[[[87,141],[86,181]],[[125,141],[126,181]]]:frontLegs;
     if(fly){
       box(101,22,10,148,8);box(82,71,48,72,3);box(76,140,60,7,2);
       box(102,147,8,40,8);box(67,182,78,6,8);
       seg([70,25],[142,25],4,3);
       for(const i of [-1,1]){
         const p=[106+36*i,25],q=i===1?mirror(h):h;
         const armTop=[106+i*(24+44*reach),41+6*(1-r)];
         seg(p,armTop,3,9);dot(p,5,2);dot(p,2,6);
         const support=[armTop[0],q[1]-11];
         seg(armTop,support,2,8);seg(support,add(q,0,-8),2,8)
       }
     }
     figure([...add(sh,0,-20),0],sh,hip,legs,sym(e,h),true);
     if(fly){
       for(const p of [h,mirror(h)])seg(add(p,0,-9),add(p,0,9),2.4,2)
     }else strap(h,mirror(h),1.5);
     dot(h,5.2-r,4);dot(mirror(h),5.2-r,5)
   }else if(one("calfPress")){
     const a=.62*s,ank=[142-16*cos(a)+7*sin(a),182-16*sin(a)-7*cos(a)];
     const hip=[85,137],sh=add(hip,0,-51),k=[126-s,ank[1]-38];
     const pivot=[46,116],pad=add(k,-5,-10),handle=add(pad,2,-12);
     rack([82,155]);box(79,145,7,13,8);box(61,143,45,6,2);
     box(134,182,24,6,3);box(43,115,6,73,8);box(32,182,115,6,8);
     figure([89,66,0],sh,hip,both([k,ank,a]),both([joint(sh,handle,27,26,1),handle]));
     seg(pivot,pad,3,8);dot(pivot,5,2);dot(pivot,2,6);
     seg(add(pad,-8,0),add(pad,5,0),4,2);seg(pad,handle,1.8,3);dot(handle,3.3,5)
   }
 }
