  // Profile views follow the elbow and wrist. Face-on views show changes in grip width.
  const is=(...codes)=>codes.includes(n);
  const plate=(p,r=11,a=0)=>{
   dot(p,r,2);dot(p,r-2,8);dot(p,r-3,3);
   for(let i=0;i<3;i++)dot(polar(p,r*.64,a+i*tau/3),r*.12,2);
   dot(p,3.3,2);dot(p,1.8,7)
  };
  const db=(p,a=0,w=1)=>{
   const pos=(x,y)=>add(p,x*w*cos(a)-y*sin(a),x*w*sin(a)+y*cos(a));
   if(w<.24){weight(p);return}
   seg(pos(-13,0),pos(13,0),2,8);
   for(const j of [-1,1]){
    seg(pos(j*10,-5),pos(j*10,5),3.3,2);
    seg(pos(j*14,-3),pos(j*14,3),2,3)
   }
   dot(p,4,5)
  };
  const kb=(grip,dir=1)=>{
   const b=add(grip,8*dir,10);
   for(const j of [-1,1])seg(add(grip,j*4,0),add(b,6*j,0),1.9,2);
   seg(add(grip,-4,0),add(grip,4,0),2,2);
   dot(b,8.5,2);dot(b,6,3);dot(b,2,7);dot(grip,3.5,5)
  };
  const bar=(y,ez=false,half=48)=>{
   let x=106;
   if(ez){
    for(const j of [-1,1]){
     let points=[0,9,17,26,34,half].map((v,i)=>[x+j*v,y+[0,0,-4,1,0,0][i]]);
     for(let i=1;i<points.length;i++)seg(points[i-1],points[i],2,8)
    }
   }else seg([x-half-12,y],[x+half+12,y],1.9,8);
   for(const j of [-1,1]){
    const p=[x+j*half,y];
    seg(add(p,0,-11),add(p,0,11),3.7,2);
    seg(add(p,j*6,-7),add(p,j*6,7),2,3);
    seg(add(p,j*9,-3),add(p,j*9,3),1.4,6)
   }
  };
  const pad=(a,b,r=4)=>{seg(a,b,r,3);seg(add(a,0,-r*.5),add(b,0,-r*.5),r*.47,2)};
  const foot=(x,y)=>{box(x-3,y,6,186-y,8);box(x-11,183,22,5,3)};
  const seat=(x,y,wide=44,back=false)=>{
   foot(x+7,y+12);pad([x-12,y+14],[x-12+wide,y+14]);
   if(back)pad([x-16,y+13],[x-16,y-56])
  };
  const cable=(p,h)=>{
   box(p[0]-2,Math.min(24,p[1]),5,186-Math.min(24,p[1]),9);box(p[0]-9,183,19,5,8);
   seg(p,h,1.1,4);dot(p,6,3);dot(p,3.7,8);dot(p,1.4,7)
  };
  const handle=(p,rope=false)=>{
   if(rope){seg(add(p,0,-7),add(p,0,8),2,3);dot(add(p,0,8),3,2)}
   else {dot(p,4,2);dot(p,1.8,9)}
  };
  const sitting=(hip)=>both([add(hip,39,3),[hip[0]+40,181]]);
  const sled=(pivot,p)=>{
   foot(pivot[0],pivot[1]);seg(pivot,p,3,8);dot(pivot,7,3);dot(pivot,2.6,6)
  };
  const recline=(inclined,declined,onFloor=false)=>{
   // Leg position and back pad use the same bench angle.
   const theta=inclined?.46:declined?-.25:0;
   const hip=[117,onFloor?175:declined?113:132],sh=polar(hip,51,PI+theta),head=polar(sh,20,PI+theta);
   let legs;
   if(onFloor){
    const a=[170,181];legs=both([joint(hip,a,40,39,-1),a]);
   }else{
    const back=add(head,theta*-12,15),base=add(hip,-theta*12,15);
    foot(back[0]+4,back[1]);foot(base[0],base[1]);pad(back,base);pad(base,add(base,17,0));
    legs=declined?both([add(hip,32,-22),add(hip,49,12),-.8]):sitting(hip);
    if(declined){
     seg(add(base,10,1),[171,130],3,8);pad([164,132],[172,132],5)
    }
   }
   return {sh,hip,face:[...head,theta-PI/2],legs}
  };
  if(is(176,179,254,592,874,775,184,638,602)){
   const seated=n===638,wide=n===874,hammer=n===184,inner=n===775,reverse=is(592,602);
   const y=seated?31:0,span=wide?26:inner?23:is(176,179,638,602)?11:18;
   const e=[106-(seated?14:19),y+78];
   const h=[106-span-(inner?10*s:0),e[1]+25*cos(.25+2.32*s)];
   const legs=seated?[[[81,142],[75,181]],[[131,142],[137,181]]]:frontLegs;
   if(seated)seat(99,134,28);
   if(hammer){
    const grip=at([78,104],[119,52]);
    grip[1]-=3*sin(PI*s);
    front([[[83,78],grip],[[131,78],[133,104]]]);db(grip,.95*s,.6);
   }else{
    front(sym(e,h),legs,y);
    if(inner){db(h);db(mirror(h))}
    else if(n===602){plate(add(h,11,8),14);dot(h,4,4);dot(mirror(h),4,5)}
    else {
     bar(h[1],is(176,254),wide?55:44);
     for(const p of [h,mirror(h)]){
      dot(p,4.6,5);seg(add(p,-3,reverse?-2:2),add(p,3,reverse?-2:2),1.1,4)
     }
    }
   }
  }else if(is(11,46,115,124,182,239,343,347,348,443,454,460,464,465,516,561,562,593,594,639,736,755,762,765,783,784,843,220,885,886,467)){
   const preacher=is(124,465,516,561,562,593,736,784,843,886,467),prone=is(46,239,454),incline=is(11,343,347,348),conc=is(182,762);
   const low=is(115,124,443,594,755,783),machine=is(464,465,467),hammer=is(347,562),turn=is(885,886);
   const barbell=is(46,454,561,593,736,220);
   let hip=[99,103],theta=.02,legs=both([[100,143],[99,181]]),elAngle=1.44;
   if(incline){
    hip=[119,135];legs=sitting(hip);theta=-.53;
    const p=add(hip,-8,12),q=polar(p,87,theta-PI/2);
    foot(q[0]+3,q[1]);pad(p,q);seat(hip[0],hip[1],34);
    elAngle=n===348?1.38:1.56
   }else if(prone){
    const high=n===454;
    hip=high?[84,104]:[88,119];theta=high?PI/2:.83;
    const start=add(hip,high?0:10,high?15:10),end=polar(start,high?53:57,theta-PI/2);
    foot(start[0],start[1]);pad(start,end);
    if(high){
     legs=both([[44,104],[7,104],1.22]);pad([15,119],start);foot(28,119)
    }else{
     const a=[49,181];legs=both([joint(hip,a,40,39,-1),a])
    }
    elAngle=1.57
   }else if(is(443,460)){
    hip=[111,n===443?174:132];theta=-PI/2;
    if(n===443){legs=both([[151,174],[190,175],-1.27]);elAngle=-.21}
    else{
     legs=sitting(hip);seat(68,132,80);foot(124,146);elAngle=.22
    }
   }else if(preacher||conc||is(464,639)){
    const standing=is(762,784);
    hip=standing?[70,113]:[82,134];
    legs=standing?[89,65].map(x=>[joint(hip,[x,181],40,39,-1),[x,181]]):sitting(hip);
    if(!standing)seat(hip[0],hip[1],40,machine);
    theta=conc?.61:preacher?.32:.03;
    elAngle=preacher?(n===736?1.47:.67):conc?1.19:n===464?.97:1.4
   }
   const sh=polar(hip,51,theta-PI/2);
   const e=polar(sh,27,n===220?1.41+.85*s:elAngle);
   const a=elAngle-.15-(is(443,460)?2.06:preacher?2.15:2.33)*(n===467?1-s:s);
   const h=n===220?[113,102-39*s]:polar(e,26,a);
   if(preacher){
    const p=add(sh,-6,11),q=polar(p,38,elAngle);
    foot(q[0]-3,q[1]);pad(p,q)
   }
   if(low)cable(n===443?[208,164]:[183,172],h);
   if(machine)sled(e,h);
   const support=conc?[[sh[0]+8,sh[1]+25],[hip[0]+36,hip[1]-3]]:is(516,562,784)?[add(sh,20,19),add(sh,37,36)]:[[sh[0]-4,sh[1]+27],[sh[0]-6,sh[1]+53]];
   let rest=support;
   if(n===11){
    const v=t<.5?u:0,w=t<.5?0:u;
    const other=add(e,-8,0);rest=[other,polar(other,26,elAngle-.15-2.33*w)];
    const p=polar(e,26,elAngle-.15-2.33*v);h[0]=p[0];h[1]=p[1]
   }
   if(n===11)weight(rest[1]);
   figure(ahead(sh,theta),sh,hip,legs,d.each?[rest,[e,h]]:both([e,h]));
   if(low||machine){
    handle(h,n===115);
    if(n===594)seg(add(h,-3,-3),add(h,3,-3),1,5);
    if(n===783)seg(add(h,-2,-6),add(h,2,6),1.4,2)
   }else if(barbell)plate(h,n===220?12:11,s);
   else if(hammer)db(h,a-PI/2);
   else if(turn){
    const angle=PI*(ease((t-.4)/.18)-ease((t-.85)/.15));
    db(h,a-PI/2,Math.abs(sin(angle)));dot(add(h,0,4*cos(angle)),1.8,7)
   }else if(n===348)db(h,-.14,.65);
   else {weight(h);if(n===765||n===593)dot(add(h,0,-5),1.7,7)}
  }else if(n===325){
   const e=[62,51],h=polar(e,26,PI+2.16*s);
   for(const p of [h,mirror(h)])cable([p[0]<106?13:199,51],p);
   front(sym(e,h));handle(h);handle(mirror(h))
  }else if(n===445){
   const {sh,face,hip,legs}=recline(false,false);
   const e=add(sh,6,-26),h=polar(e,26,-1.42-1.78*s);
   cable([109,24],h);figure(face,sh,hip,legs,both([e,h]));handle(h)
  }else if(is(134,535,536,537,538,662,272)){
   const up=is(134,537,538,662,272),onThigh=n===134,seated=is(134,662);
   const hip=seated?[74,134]:[82,143],theta=onThigh?.95:.48;
   const legs=seated?sitting(hip):both([[95,180],[56,171],.88]);
   if(seated)seat(hip[0],hip[1]);
   const sh=polar(hip,51,theta-PI/2),e=add(sh,4,27),w=add(e,22,onThigh?-2:0);
   const h=n===272?add(w,4+5*s,2+5*s):polar(w,10,.51-1.13*s);
   if(!onThigh){
    const p=add(e,-8,10);foot(p[0]+12,p[1]);pad(p,add(p,27,0))
   }
   if(is(134,662))cable([187,170],h);
   figure(ahead(sh,theta),sh,hip,legs,both([e,w]));
   seg(w,h,3.1,5);dot(h,4,5);
   if(is(134,662))handle(h);else if(is(536,537,272))plate(h,8,.32-.9*s);else weight(h);
   seg(add(h,-2,up?3:-3),add(h,2,up?3:-3),1.25,7)
  }else if(is(881,882)){
   const e=[108,79],h=[132,90+2*sin(tau*s)],a=1.35*tau*s;
   if(n===881){
    const p=[133,162-42*s];seg(h,p,.95,8);pad(add(p,-10,0),add(p,10,0),3)
   }
   tall([e,h]);
   dot(h,6,2);dot(h,3,8);dot(polar(h,4,a),1.75,7);
   for(let i of [-1,1])dot(polar(h,8,a+(i===1?0:PI)),3,5)
  }else if(n===547){
   const h=[75,102-6*hold];front([[[82,78],h],[[129,78],[132,104]]]);
   plate(add(h,0,13),14);dot(h,4,4)
  }else if(is(233,235)){
   const angle=n===233?1.33*s:-1.33*s;
   foot(39,130);foot(165,130);pad([26,129],[181,129]);
   figure([40,111,-1.5],[61,113],[112,113],both([[151,116],[188,111],-1.36]),[[[47,117],[28,111]],[[86,109],[87,83]]]);
   db([87,83],angle);dot(polar([87,83],11,angle),2,7)
  }else if(is(15,44,53,172,173,175,196,199,223,224,278,340,342,346,496,515,708,711,712,715)){
   const smith=is(708,711,712,715),barbell=smith||is(44,53,172,175,196,278),floor=is(15,278,496);
   const {sh,hip,face,legs}=recline(is(53,340,342,346,715),is(196,199,712),floor);
   const narrow=is(172,173,175,711),neutral=is(173,224,342);
   const lift=(v,side=0)=>{
    const x=side+(smith?14:3+v*(narrow?21:13));
    const h=add(sh,x,-52+v*(floor?28:29));
    return [add(h,smith?5+4*v:narrow?3:2,26),h]
   };
   const active=lift(n===15&&t>.5?0:n===15?u:s,n===15?7:0);
   const passive=n===15?lift(t>.5?u:0,-7):is(496,515)?[add(sh,-5,4),add(sh,-17,6)]:active;
   const h=active[1];
   if(smith){
    const x=h[0];
    foot(x,34);box(x-7,sh[1]-18,15,4,4);box(x-4,h[1]-8,9,16,3);
   }else if(barbell){
    foot(sh[0]-18,sh[1]-55);seg(add(sh,-18,-49),add(sh,-10,-49),2,3)
   }
   if(n===340)cable([44,176],h);
   if(n===15)kb(passive[1],-1);
   figure(face,sh,hip,legs,[passive,active]);
   if(barbell)plate(h,n===175?11:15);
   else if(is(15,496))kb(h);
   else if(n===340)handle(h);
   else if(neutral)db(h,.03,n===173?.74:1);
   else weight(h)
  }else if(is(111,423,425,758,820)){
   const seated=is(111,423,425),lean=n===758?.23:0;
   const hip=[89,seated?134:n===758?109:103],sh=polar(hip,51,lean-PI/2);
   const tilt=n===423?.27:n===425?-.33:0;
   const h=add(sh,20+s*(51*cos(tilt)-20),5+s*(51*sin(tilt)-5));
   const e=joint(sh,h,27,26,1);
   const legs=seated?sitting(hip):n===758?[62,118].map(x=>[joint(hip,[x,181],40,39,-1),[x,181]]):both([[89,143],[89,181]]);
   if(seated)seat(89,134,42,true);
   if(is(111,758))cable([32,sh[1]+4],h);
   if(is(423,425))sled([60,33],h);
   figure(ahead(sh,lean),sh,hip,legs,both([e,h]));
   if(n===820)plate(h,10);else handle(h)
  }else if(is(13,17,59,132,236,386,635,667,718,750,787,788,846,387,663,26,375)){
   const seated=is(59,386,635,718,26),oneHand=is(236,787,375),cabled=is(13,132,635);
   const alt=is(13,17,750),saw=is(387,663),bell=is(17,386,846,387,375),barbell=is(59,718);
   const y=seated?31:0,legs=seated?[[[81,142],[76,181]],[[131,142],[136,181]]]:frontLegs;
   if(seated)seat(99,134,29);
   if(barbell)for(let x of [51,161]){
    foot(x,y-3);box(x-5,y+51,11,4,4)
   }
   const arms=[-1,1].map((side,i)=>{
    if(oneHand&&!i)return [[82,78],[81,103]];
    const v=alt?((t<.5)!==!!i?u:0):saw&&i?1-s:s;
    const span=n===26?17+17*sin(PI*v)+4*v:n===375?21+12*sin(PI*v):barbell?32:35-v*13+7*sin(PI*v);
    const h=[106+side*span,y+(barbell?49:43)*(1-v)+(barbell?2:0)*v];
    const e=add(h,side*(7*sin(PI*v)+3-3*v-(barbell?10*v:0)),26);
    if(cabled)cable([106+side*75,176],h);
    if(n===667)seg([106+side*16,184],h,1.35,3);
    return [e,h]
   });
   front(arms,legs,y);
   if(barbell)bar(arms[0][1][1],false,44);
   for(const i of [0,1]){
    if(!i&&oneHand)continue;
    const h=arms[i][1];
    if(cabled||n===667)handle(h);
    else if(bell)kb(h,(i?1:-1)*(n===375?2*s-1:1));
    else if(barbell)dot(h,4,5);
    else if(is(787,788))weight(h);
    else db(h,0,n===26?Math.abs(cos(PI*s)):1)
   }
  }else if(is(171,204,350,354,365,568,571,574,816,91,92)){
   const inclined=is(350,354),straps=n===816,extension=is(91,92),step=n===204,ball=n===571;
   const plank=n===574?wave(Math.min(t*2,1)):0,turn=n===574&&t>.5?u:0;
   const wiper=n===365?ease(t/.22)*ease((1-t)/.22):0;
   const dip=n===574?plank:n===365?wiper:extension?1-s:n===171?u:s;
   let a=[25,169],sh=at([146,130],[155,157],dip),h=[147,182];
   let tilt=1.34;
   if(inclined||straps||n===92){
    a=[29,172];tilt=.61;
    if(n===92){
     sh=at([105,70],[120,85],dip);h=[157,66];foot(h[0],66)
    }else{
     sh=at([118,83],[139,108],dip);h=[157,118];
     if(straps)seg([176,9],h,1.6,3);
     else {foot(165,127);pad([146,127],[187,127])}
    }
   }else if(step||ball){
    const y=ball?124:133;a=[24,y-17];
    if(step){foot(23,y+4);pad([8,y+4],[39,y+4])}
    else {dot([32,156],32,8);dot([32,156],29,9);seg([14,136],[24,130],2,8)}
    sh=at([149,130],[144,156],dip)
   }else if(n===91){
    sh=at([145,130],[124,154],dip);h=[148,182]
   }else if(n===365)sh[0]+=sin(tau*2*t)*wiper*10;
   else if(n===574){a[1]+=10*turn;tilt*=1-turn}
   const hip=lerp(sh,a,.405),theta=Math.atan2(sh[1]-a[1],sh[0]-a[0])+PI/2;
   const legs=both([lerp(hip,a,.51),a,tilt]);
   const span=is(354,365,568)?9:n===350?0:3;
   const arms=[-1,1].map(side=>{
    const shift=n===171&&side===1?15*ease((t-.42)/.16)*ease((1-t)/.14):0;
    const p=add(h,side*span+shift,-(n===171&&side===1?5*sin(PI*shift/15):0));
    if(turn>0&&side===1){
     const p=add(sh,3+20*sin(PI*turn),52*cos(PI*turn));return [lerp(sh,p,.51),p]
    }
    return [joint(sh,p,27,26,1),p]
   });
   figure([...polar(sh,20,theta-PI/2),theta-turn*.95],sh,hip,legs,arms);
   if(straps||n===92)handle(h)
  }else if(is(210,211)){
   const h=[101,92],theta=n===210?.28+.15*s:.03;
   const sh=add(h,(n===210?4:0)+16*s,-52+24*s),hip=polar(sh,51,theta+PI/2);
   const knee=polar(hip,39,1.69),ank=polar(knee,36,3.07);
   foot(75,94);foot(128,94);pad([71,94],[132,94],3);
   figure(ahead(sh,theta),sh,hip,both([knee,ank,.75]),both([joint(sh,h,27,26,1),h]))
  }else if(is(41,118,122,201,202,251,255,338,449,519,520)){
   const {sh,hip,face,legs}=recline(is(118,338),is(201,202));
   const loaded=is(202,255,338),low=is(41,118,122);
   const e=add(sh,loaded?-14:-6,loaded?-23:-26),h=polar(e,26,-3.28+(loaded?1.29:1.53)*s);
   if(n===41)seg([31,151],h,1.5,3);
   else if(low)cable([15,173],h);
   const arm=[e,h];
   figure(face,sh,hip,legs,[is(519,520)?[add(sh,26,-3),add(sh,51,-3)]:arm,arm]);
   if(low)handle(h,n!==41);
   else if(loaded)plate(h,9);
   else if(n===449)db(h,1.57*s-1.52);
   else{weight(h);dot(add(h,0,n===520?6:-6),1.7,7)}
  }else if(is(123,599,838,839)){
   const e=[111,78],h=polar(e,26,-.14+1.48*s);
   cable([159,13],h);
   figure([108,32,.05],[103,52],[103,103],both(stillLeg),[n===123?hang:[e,h],[e,h]]);
   handle(h,n===839);
   if(n!==839)seg(add(h,-3,n===599?3:-3),add(h,3,n===599?3:-3),1.2,7)
  }else if(is(127,436,780,786,382,767)){
   const low=is(127,436,780),v=low||n===786?s:1-s;
   const e=[99,26],h=polar(e,26,-3.37+1.71*v);
   if(low)cable([44,n===127?87:171],h);
   figure([108,32,0],[103,52],[103,103],both(stillLeg),[n===780?hang:[e,h],[e,h]]);
   if(low)handle(h,n!==780);
   else if(n===786)plate(h,10);
   else if(n===382)kb(h,-1);
   else db(h,-3.37+1.71*v)
  }else if(n===209){
   const hip=[84,134],sh=[84,83],h=at([104,109],[102,132]);
   seat(84,134,42,true);sled([46,116],h);
   figure(ahead(sh,0),sh,hip,sitting(hip),both([joint(sh,h,27,26,1),h]));handle(h)
  }else if(n===401){
   const hip=[77,143],sh=[124,123],e=[151,124],h=polar(e,26,-1.83+1.79*s);
   foot(156,134);pad([138,134],[183,134]);cable([27,30],h);
   figure([144,115,1.21],sh,hip,both([[78,180],[39,171],.97]),both([e,h]));handle(h,true)
  }else if(n===632){
   const hip=[76,134],sh=[122,112],e=[97,120],h=polar(e,26,1.63+1.23*s);
   seat(76,134);figure([140,104,1.1],sh,hip,sitting(hip),both([e,h]));db(h,1.23*s)
  }else throw Error("Press demo missing "+n)
