 // Lower body. Surface heights refer to the top of the pad or step.
 const is=(...codes)=>codes.includes(n);
 const pole=(a,b,r=3)=>{seg(a,b,r,8);seg(add(a,-.7,-.7),add(b,-.7,-.7),r*.5,9)};
 const base=(x,w,y=185)=>seg([x,y],[x+w,y],3,8);
 const pad=(a,b,r=5)=>{seg(a,b,r,3);seg(add(a,0,-r*.56),add(b,0,-r*.56),.9,4)};
 const bench=(x,y,w)=>{
  for(const i of [x+6,x+w-6]){pole([i,y+6],[i,185]);base(i-6,12)}
  pad([x+4,y+5],[x+w-4,y+5])
 };
 const step=(x,y,w)=>{
  box(x,y,w,188-y,9);box(x+4,y+5,w-8,180-y,14);
  box(x-1,y,w+2,4,3);box(x+4,y+5,w-8,1.5,6)
 };
 const plate=(p,r=14)=>{
  dot(p,r,2);dot(p,r*.83,4);dot(p,r*.65,3);dot(p,r*.32,9);dot(p,r*.16,2)
 };
 const bell=p=>{
  const b=add(p,0,13);
  for(const i of [-1,1])seg(add(p,i*4,0),add(b,i*6,-2),2.2,2);
  seg(add(p,-4,0),add(p,4,0),2.1,3);dot(b,9,2);dot(add(b,-1,-1),6,4);dot(b,2,6)
 };
 const band=(p,q)=>{seg(p,q,2,13);seg(p,q,1.15,6)};
 const anchor=(x,y,cable=false)=>{
  if(cable){
   pole([x-14,182],[x-14,33]);pole([x,182],[x,33]);pole([x-14,33],[x,33]);
   for(let i=0;i<9;i++)box(x-17,178-6*i,20,5,4);
   dot([x,y],6,3);dot([x,y],2,9);base(x-21,32)
  }else{base(x-9,18);pole([x,185],[x,y]);dot([x,y],4,3)}
 };
 const smith=(x,stop)=>{
  pole([x,184],[x,24],3.2);base(x-25,53);
  for(let y=32;y<177;y+=12)dot([x,y],1.2,4);
  box(x-6,stop,12,5,3);box(x-4,stop,8,2,6)
 };
 const hinge=(hip,angle)=>polar(hip,51,angle-PI/2);
 const knee=(h,a,dir=-1)=>joint(h,a,40,39,dir);
 const reach=(sh,h,dir=1)=>[joint(sh,h,27,27,dir),h];
 const shoulderBar=(sh,forward=false)=>[add(sh,forward?26:-12,forward?4:22),add(sh,forward?9:-6,-4)];
 const hangAt=sh=>[add(sh,1,27),add(sh,4,53)];
 const barFront=(sh,y=sh[1]-4)=>{
  const x=sh[0];
  seg([x-66,y],[x+66,y],2.2,8);seg([x-48,y],[x+48,y],2.2,2);
  for(const i of [-1,1]){
   seg([x+i*54,y-13],[x+i*54,y+13],3.7,2);
   seg([x+i*60,y-10],[x+i*60,y+10],2.6,4)
  }
 };
 const frontRack=sh=>[-1,1].map(i=>[add(sh,32*i,18),add(sh,34*i,-4)]);
 const barGrip=sh=>{for(const i of [-1,1])dot(add(sh,34*i,-4),3.8,i>0?5:4)};
 // Frontal views make stance width, knee direction and lateral travel visible.
 if(is(481,875,550,298,748,63,186,808)){
  const side=n===63,curtsy=n===186,sumo=n===808,wide=is(875,550,808),rack=is(481,875,63);
  const spread=side?50:wide?37:n===481?12:21;
  const hip=[106+(side?33:curtsy?14:0)*s,(side?114:wide?109:104)+(side?22:curtsy?28:n===481?30:32)*s];
  const sh=add(hip,side?3*s:0,-51+(sumo?28*s:0));
  let legs=[-1,1].map(i=>[[106+i*(spread*.72+(wide?16:8)*s),hip[1]+39-33*s],[106+i*spread,181]]);
  if(side)legs=[[[76+12*s,147+13*s],[56,181]],[[135+22*s,147-3*s],[156,181]]];
  if(curtsy)legs=[[[94+13*s,143+25*s],[88+50*s,181-13*s],s],[[119+5*s,143],[124,181]]];
  let arms=frontRack(sh);
  if(is(298,748))arms=[-1,1].map(i=>[add(sh,24*i,24),add(sh,16*i,-2)]);
  if(n===748)for(let i=0;i<2;i++)band(arms[i][1],add(legs[i][1],i?7:-7,5));
  if(n===550)arms=[-1,1].map(i=>[add(sh,12*i,26),add(sh,3*i,50)]);
  if(sumo)arms=[-1,1].map(i=>[add(sh,14*i,27),add(sh,15*i,54)]);
  if(curtsy)arms=[-1,1].map(i=>[add(sh,23*i,22),add(sh,3*i,8)]);
  figure([...add(sh,0,-20),0],sh,hip,legs,arms,true);
  if(rack){barFront(sh);barGrip(sh)}
  if(sumo){barFront(sh,arms[0][1][1]);for(const [,h] of arms)dot(h,4,5)}
  if(n===550){const p=add(sh,0,50);seg(p,add(p,0,17),2,8);for(const off of [0,17])seg(add(p,-7,off),add(p,7,off),3.5,2)}
  if(n===298)for(const i of [-1,1])bell(add(sh,22*i,-5))
 }else if(is(64,102,248,249,288,687,721)){
  const single=n===687,seat=is(102,249,288,687),db=is(248,249),rail=n===721;
  const bottom=single?124:seat?133:138;
  const hip=at([rail?92:103,104],[rail?74:76,bottom]),angle=.04+(rail?.36:.49)*s;
  const sh=hinge(hip,angle),ank=[rail?113:103,181],near=[knee(hip,ank),ank];
  const far=single?[polar(hip,40,1.06-.84*s),polar(polar(hip,40,1.06-.84*s),39,1.32-.95*s),-.56]:near;
  if(seat){if(is(102,687))step(35,bottom+10,52);else bench(28,bottom+10,61)}
  if(rail)smith(88,101);
  let a=db?hangAt(sh):single?reach(sh,add(sh,51,5)):shoulderBar(sh,n===288);
  stand(hip,angle,[far,near],both(a));
  if(db)weight(a[1]);else if(!single)plate(a[1],11)
 }else if(is(310,456,479)){
  // Sled and torso travel together on inclined rails. The feet stay on the plate.
  const angle=n===456?-.97:-.58,v=angle+PI/2;
  const ank=[153,164],hip=polar(ank,(n===479?78:76)-(n===456?31:35)*s,v+PI),sh=hinge(hip,angle);
  const railTop=add(polar(ank,-143,v),-20,10),railEnd=polar(railTop,119,v);
  base(railTop[0]-4,186-railTop[0]);pole([railTop[0],184],railTop);pole(railTop,railEnd,4);
  pole(railEnd,[railEnd[0],183]);const p=polar(ank,11,v);
  pad(polar(p,25,angle),polar(p,-20,angle),4);pole(p,[172,183]);
  const back=polar(sh,-17,angle);pad(back,polar(back,60,v));pad(back,polar(back,27,angle));
  const a=[add(sh,20,17),add(sh,10,-6)];
  const farAnk=polar(ank,n===479?3:10,angle);
  stand(hip,angle,[[knee(hip,farAnk),farAnk,angle],[knee(hip,ank),ank,angle]],both(a));plate(back,9)
 }else if(is(55,67,96,231,259,440,724,819)){
  const split=is(724,819),reverse=is(259,440),walk=is(67,96),drop=ease((s-.23)/.77);
  const stride=split?1:ease(s/.53),lift=sin(PI*stride),stepH=n===259?15:0;
  const f=[reverse||split?145:76+69*stride,181-stepH-(reverse||split?0:9*lift)];
  const b=reverse?[141-79*stride,181-stepH+(stepH-12)*stride-8*lift]:[63,181-13*stride];
  if(n===819){b[0]=49;b[1]=143;seg([36,21],b,2.4,3);seg(add(b,-8,4),add(b,5,5),3,6)}
  if(stepH)step(130,188-stepH,49);
  const x=split?109:reverse?144-35*stride:73+36*stride;
  const hip=[x,104-stepH+(split?10:10*stride)+23*drop+stepH*.38*stride];
  const angle=.05+.14*drop,sh=hinge(hip,angle);
  let near=[knee(hip,f),f],far=[knee(hip,b,-1),b,1.04*stride];
  if(walk){
   // The trailing foot follows through as the lead knee straightens.
   const through=ease((t-.54)/.41);
   f[0]=76+69*(t<.5?stride:1)-69*through;f[1]=181-(t<.5?9*lift:0);
   b[0]=63+9*sin(PI*through);b[1]=181-13*stride-15*sin(PI*through);
   hip[0]=73+36*(t<.5?stride:1-through);
   sh[0]=hinge(hip,angle)[0];near=[knee(hip,f),f];far=[knee(hip,b),b,1.04*stride]
  }
  if(n===724)smith(109,101);
  let a=shoulderBar(sh),arms=both(a);
  if(n===231)arms=both(hangAt(sh));
  if(is(96,819))arms=[[add(sh,-17,19),add(sh,3,37)],[add(sh,12,23),add(sh,34,10)]];
  if(n===440){
   const grip=add(sh,4+7*drop,53),switchHand=Math.max(ease((s-.66)/.34),1-ease(s/.12));
   arms=[reach(sh,at(add(sh,27,30),grip,switchHand)),reach(sh,grip)];
   if(t>.5)arms.reverse();
   if(t>.5&&t<.93)bell(grip)
  }
  stand(hip,angle,[far,near],arms);
  if(n===231)weight(arms[1][1]);else if(n===440){if(t<=.5)bell(arms[1][1]);else if(t>=.93)bell(arms[0][1])}
  else if(!is(96,819))plate(a[1],11)
 }else if(is(66,250,797)){
  step(108,157,58);
  const lead=[128,150],hip=at([83,104],[126,73]),angle=.26-.23*s,sh=hinge(hip,angle);
  const trail=n===797?at([77,181],[162,116]):at([77,181],[119,150]);
  trail[1]-=12*sin(PI*s);
  const a=n===66?shoulderBar(sh):hangAt(sh),arms=n===797?
   [[add(sh,-18,18),add(sh,0,38)],[add(sh,14,22),add(sh,36,8)]]:both(a);
  stand(hip,angle,[[knee(hip,trail),trail,.53*sin(PI*s)],[knee(hip,lead),lead]],arms);
  if(n===66)plate(a[1],11);if(n===250)weight(a[1])
 }else if(is(37,38,305,381,722,114,422,583,834)){
  const deep=is(114,422,834),rack=n===583,oneLeg=n===381,bar=is(305,37);
  const hip=at([102,104],[deep?75:oneLeg?90:79,deep?138:rack?121:111]);
  const angle=.04+(deep?.86:oneLeg?1.19:1.02)*s,sh=hinge(hip,angle),ank=[102,181];
  const near=[knee(hip,ank),ank],far=oneLeg?[polar(hip,40,angle+PI/2),polar(hip,78,angle+PI/2),angle]:near;
  const grip=[n===38?111-24*s:oneLeg?109+24*s:n===114?111+32*s:111,sh[1]+(n===38?43-12*s:53)];
  const a=bar?shoulderBar(sh):reach(sh,grip);
  if(n===38){anchor(21,160);band([21,160],grip)}
  if(n===722)smith(111,154);
  if(n===114){anchor(203,173,true);seg([203,173],grip,1.4,3)}
  if(rack){pole([135,32],[135,185]);pole([135,154],[91,154]);base(83,67)}
  if(n===422){base(31,130);pole([41,185],[41,151]);dot([41,151],6,3)}
  stand(hip,angle,[far,near],oneLeg?[[add(sh,11,24),add(sh,25,39)],a]:both(a));
  if(n===37)band(add(ank,6,6),a[1]);if(n===305)plate(a[1],11);if(oneLeg)bell(grip);
  if(is(722,583))plate(grip);
  if(n===114)dot(grip,4,2);
  if(n===422){pole([41,151],grip);plate(lerp([41,151],grip,.63));dot(grip,4,2)}
  if(n===834){const p=add(grip,-4,10);pole(add(p,-25,0),add(p,25,0));seg(add(grip,-10,0),add(grip,10,0),2.4,3);plate(p,15)}
 }else if(is(49,52,329,543,35,549)){
  const raised=n===52,ball=is(543,35),curl=is(35,549),loaded=is(49,52);
  const sh=raised?[56,133]:[46,175];
  const hip=raised?at([88,171],[106,137]):curl?at([95,161],[93,153]):at([97,176],[93,ball?154:153]);
  const ank=ball?[169-(curl?39*s:0),125]:n===549?[169-40*s,178]:raised?[146,181]:[133,181];
  if(raised)bench(10,144,54);
  if(ball){
   const c=add(ank,-2,35);dot(c,28,8);dot(c,26,9);
   const r=PI*.22+1.39*s*(curl?1:0);
   for(const v of [-1,0,1]){const p=polar(c,v*11,r);seg(polar(p,21,r+PI/2),polar(p,21,r-PI/2),.75,8)}
   dot(add(c,-10,-12),5,14)
  }
  if(n===549)seg(add(ank,-8,8),add(ank,9,8),2,3);
  const bar=add(hip,1,-8),a=loaded?reach(sh,bar,1):[[70,181],[96,182]];
  figure([sh[0]-20,sh[1],-1.48],sh,hip,both([knee(hip,ank),ank,ball||curl?-1.04:0]),both(a));
  if(loaded)plate(bar);
  if(n===329){for(const i of [-1,1]){const p=[99+20*i,185];band(p,bar);base(p[0]-5,10)}}
 }else if(is(455,777)){
  const prone=n===455,hip=prone?[101,128]:[105,103],sh=prone?[152,130]:[111,52];
  const k=prone?[61,132]:[105,143],a=polar(k,39,(prone?PI-.08:PI/2)+1.69*s);
  if(prone){bench(64,141,98);pole([57,185],k)}
  else{base(54,98);pole([144,185],[144,57]);pad([117,107],[117,128]);pole([144,105],[117,111]);pole([144,151],k)}
  const arms=prone?both([[158,153],[172,135]]):both([[123,75],[144,60]]);
  const moving=[k,a,prone?PI/2+1.69*s:1.69*s];
  if(prone)figure([172,128,1.42],sh,hip,both(moving),arms);
  else stand(hip,.12,[[[108,143],[107,181]],moving],arms);
  const roll=offset(k,a,31,9);
  pole(k,roll,2.4);dot(k,5,3);dot(k,2,6);dot(roll,8,3);dot(roll,3,8)
 }else if(is(627,690,58,244)){
  const curl=n===627,ext=n===690,seated=is(58,244);
  const hip=[71,141],sh=[67,90],k=[111,seated?141-17*sin(.61*s)+7*(1-cos(.61*s)):141];
  const theta=curl?.22+1.54*s:ext?1.52-1.4*s:PI/2;
  const a=seated?add(k,17*(1-cos(.61*s))+7*sin(.61*s),40):polar(k,39,theta);
  bench(50,152,55);
  if(!seated)pad([53,93],[58,148]);
  if(curl){anchor(200,178);band([200,178],a)}
  if(ext){base(51,95);pole([112,184],k)}
  const hand=seated?add(k,-9,-10):[79,141],armSet=both(reach(sh,hand));
  const moving=[k,a,seated?.61*s:theta-PI/2],rest=[ [104,142],[92,181] ];
  figure([67,70],sh,hip,[is(244,690)?rest:moving,moving],armSet);
  if(curl)dot(a,4,3);
  if(seated){if(n===244)weight(hand);else plate(hand)}
  if(ext){const roller=offset(k,a,31,-9);pole(k,roller,2.4);dot(roller,8,3);dot(roller,3,9);dot(k,5,3);dot(k,2,6)}
 }else if(n===302){
  const k=[92,131],ank=[53,131],ang=.1+.98*s,hip=polar(k,40,ang-PI/2);
  const sh=hinge(hip,ang);
  base(37,98);pole([47,185],[47,115]);pole([90,185],[90,141]);pad([46,110],[46,144]);
  dot([93,145],15,3);dot([57,123],8,3);
  stand(hip,ang,both([k,ank,1.57]),both([polar(sh,24,ang+1.22),polar(sh,13,ang)]))
 }else if(is(480,136,137)){
  const press=n===480,theta=n===136?-.04:-.62,hip=[61,149],sh=[35,105];
  const ank=polar(hip,press?77-33*s:77,theta),toeAngle=theta-PI/2+(press?0:.57*s);
  const toe=offset(ank,polar(ank,1,toeAngle),13,9);
  const end=polar(toe,4,theta);
  base(18,170);pad([18,109],[49,158]);pad([46,160],[79,160]);pole([58,161],[58,185]);
  pole([174,183],[174,65]);const rail=add(hip,17,15);pole(rail,polar(rail,108,theta));
  pole(end,polar(end,press?40:15,theta+PI/2));
  if(!press){const carriage=polar(end,12,theta+PI/2);pole(carriage,[carriage[0],rail[1]+(carriage[0]-rail[0])*Math.tan(theta)])}
  pad(polar(end,-16,theta+PI/2),polar(end,press?36:12,theta+PI/2));
  figure([30,85,-.3],sh,hip,both([knee(hip,ank),ank,toeAngle]),both([[33,130],[52,147]]));
  dot(polar(end,press?36:12,theta+PI/2),4,6)
 }else if(is(39,116,327,512,328)){
  const frontView=is(39,116),cable=is(116,512),raise=n===328;
  const x=frontView?24:raise?21:188,foot=[107,181],h=[106,103];
  let a=frontView?polar([98,103],77,2.08-.65*s):raise?at([98,181],[137,148]):polar(h,77,1.58+.68*s);
  anchor(x,170,cable);if(cable)seg([x,170],a,1.2,3);else band([x,170],a);
  if(frontView){
   pole([46,185],[46,49]);base(40,12);pole([46,61],[57,61]);
   front([[[67,76],[57,61]],[[139,73],[120,96]]],[[knee([98,103],a,1),a],[[116,143],[116,181]]])
  }else{
   pole([157,185],[157,50]);base(148,18);
   const k=raise?polar(h,40,1.6-1.58*s):knee(h,a);
   stand(h,raise?.03:.15,[[[111,143],foot],[k,a,raise?-.13*s:.41*s]],both(reach(hinge(h,raise?.03:.15),[157,66])))
  }
  dot(a,4,3)
 }else if(is(828,829)){
  const delta=n===828?s:1-s,w=15+31*delta;
  bench(76,141,60);pad([106,72],[106,127],22);
  const legs=[-1,1].map(i=>{
   const k=[106+i*w,137-9*delta],a=add(k,0,39);
   pole([106,161],a);pad(add(a,i*10,8),add(a,-i*2,8),3);
   return [k,a]
  });
  front(sym([79,110],[76,133]),legs,25);
  for(const i of [-1,1]){
   const p=add(legs[i===1?1:0][0],(n===828?11:-11)*i,0);
   pole([106,163],p);pad(add(p,0,-8),add(p,0,7),5);dot(p,2.5,6)
  }
 }else if(is(139,710,751,761,763,720)){
  const toe=n===720,rail=is(720,710),machine=n===761,db=n===763;
  const angle=(toe?-.49:.72)*s;
  const a=toe?[108+5*cos(angle)+7*sin(angle),188+5*sin(angle)-7*cos(angle)]:
   [120-17*cos(angle)+7*sin(angle),188-(machine?13:0)-17*sin(angle)-7*cos(angle)];
  const hip=[toe?99:104,a[1]-(toe?76:77)],sh=hinge(hip,.02);
  const arm=db?hangAt(sh):shoulderBar(sh);
  if(rail)smith(arm[1][0],69);
  if(machine){
   step(116,175,43);base(55,54);pole([68,184],[68,20]);pole([68,sh[1]-7],add(sh,-3,-7));
   pad(add(sh,-14,-7),add(sh,10,-7));arm[1]=add(sh,10,-7)
  }
  stand(hip,.02,both([knee(hip,a),a,angle]),both(arm));
  if(n===139)band([120,186],arm[1]);
  if(db)weight(arm[1]);else if(!is(139,761))plate(arm[1],11)
 }
