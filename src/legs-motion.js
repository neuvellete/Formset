 else if(one("sumoSquat")){
   const hip=[106,108+30*s],sh=add(hip,0,-51+4*s);
   const legs=[-1,1].map(i=>[[106+i*(24+14*s),144+9*s],[106+i*39,181]]);
   const arms=[-1,1].map(i=>[add(sh,26*i,23),add(sh,4*i,9)]);
   figure([...add(sh,0,-20),0],sh,hip,legs,arms,true)
 }else if(one("wallSit")){
   box(61,10,6,178,9);
   const hip=[81,114+27*hold],sh=add(hip,0,-51),ank=[121,181];
   const hand=add(sh,51,3);
   stand(hip,0,both([joint(hip,ank,40,40,-1),ank]),both([joint(sh,hand,27,26,1),hand]))
 }else if(one("forwardLunge")){
   const step=ease(s/.57),sink=ease((s-.52)/.48);
   const hip=[67+43*step,103+11*step+21*sink],theta=.04+.08*step;
   const sh=polar(hip,51,theta-PI/2),hand=add(sh,18,7);
   const f=[69+77*step,181-13*sin(PI*step)],a=.97*step+.16*sink;
   const b=[82-17*cos(a)+7*sin(a),188-17*sin(a)-7*cos(a)];
   stand(hip,theta,[[joint(hip,b,40,39,-1),b,a],[joint(hip,f,40,39,-1),f]],both([joint(sh,hand,27,27,1),hand]))
 }else if(one("sideLegRaise")){
   box(39,16,5,172,9);
   const hip=[106-9*ease(s*3),103],sh=add(hip,0,-51),h=[48,60];
   const k=polar(add(hip,8,0),40,PI/2-.05-.65*s);
   const raised=[k,polar(k,38,PI/2-.05-.65*s),-.62*s];
   const brace=[joint(add(sh,-17,0),h,27,27,-1),h];
   figure([...add(sh,0,-20),0],sh,hip,[[[94,143],[94,181]],raised],[brace,[add(sh,29,24),add(hip,12,-6)]],true)
 }else if(one("hamCurl")){
   wall();
   const hip=[105,103],sh=[106,52],h=[157,61],k=[104,143];
   const a=1.78*s;
   figure([108,32,0],sh,hip,[[[107,143],[106,181]],[k,polar(k,38,PI/2+a),Math.max(0,a-.24)]],both([joint(sh,h,27,27,1),h]))
 }else if(one("donkeyKick")){
   const hip=[95,140],sh=[146,134],a=1.56*s;
   const k=polar(hip,40,PI/2+a),shin=PI+.24+1.33*s;
   const lift=[k,polar(k,39,shin),shin-PI/2];
   figure([166,132,1.49],sh,hip,[[[95,180],[57,171],1.8],lift],both([[146,158],[146,182]]))
 }else if(one("crunch","reverseCrunch","heelTap","flutterKick","legRaise")){
   const curl=one("crunch"),tilt=one("reverseCrunch"),lift=one("legRaise");
   const hip=tilt?polar([53,174],51,.04-.26*s):[104,175];
   const sh=curl?polar(hip,51,PI+.04+.37*s):[53,174];
   const neck=curl?-.05+.6*s:-.05;
   const face=[...polar(sh,20,PI+neck),-1.46+neck];
   const arms=both(curl?[add(sh,26,6-5*s),add(sh,53,8-13*s)]:[[79,180],[106,181]]);
   let legs;
   if(curl){
     const ank=[161,181];
     legs=both([joint(hip,ank,40,39,-1),ank])
   }else if(tilt||one("heelTap")){
     legs=[1,-1].map(i=>{
       const a=tilt?-.5*s:i===sign?.85*u:0;
       const knee=polar(hip,40,a-PI/2);
       return [knee,polar(knee,39,a),a-PI/2]
     })
   }else{
     legs=[1,-1].map(i=>{
       const a=lift?-1.57+.95*s:-.43+i*.22*sin(tau*t);
       const knee=polar(hip,40,a);
       return [knee,polar(knee,39,a+(lift?.12:.03)),a-.41]
     })
   }
   figure(face,sh,hip,legs,arms)
 }else if(one("kneePush")){
   const k=[68,180],a=-.62+.37*s,sh=polar(k,90,a),hip=polar(k,39,a);
   const h=[142,182],head=polar(sh,20,a);
   figure([...head,a+PI/2],sh,hip,both([k,[30,171],1.8]),both([joint(sh,h,27,27,1),h]))
 }
