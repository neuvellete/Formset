// Rows, flyes and shoulder work. The code is the fixed, audited source exercise number.
const matches=(...codes)=>codes.includes(n)
const tap=(p,q,a=s)=>lerp(p,q,a)
const rowBell=(p)=>{
 const ring=add(p,0,6)
 dot(ring,8,2);dot(ring,5,0);dot(p,3,5);dot(add(p,0,14),9,3);dot(add(p,0,14),5,8)
}
const wheel=p=>{dot(p,6,3);dot(p,3,9)}
const disk=(p,r=12)=>{dot(p,r,2);dot(p,r*.74,4);dot(p,r*.32,9);dot(p,r*.16,2)}
const base=(x,y=184,w=36)=>seg([x-w/2,y],[x+w/2,y],3,3)
const beam=(p,q,c=8,r=3)=>seg(p,q,r,c)
const tower=(p,band=false)=>{
 const x=p[0]
 beam([x,Math.min(p[1],51)],[x,183],8,3.6);base(x)
 if(band)seg(add(p,0,-4),add(p,0,4),4,3)
 else wheel(p)
}
const cord=(p,h,band=false)=>seg(p,h,band?1.65:1.2,band?12:3)
const grip=(h,bar=false)=>{
 seg(add(h,bar?-8:0,bar?0:-6),add(h,bar?8:0,bar?0:6),2,2);dot(h,2.5,5)
}
const seat=(p,pad=false)=>{
 const [x,y]=p
 seg([x-14,y+11],[x+17,y+11],5,3)
 beam([x,y+14],[x,183]);base(x,184,44)
 if(pad){beam([x+12,y+12],[x+23,y-44]);seg([x+18,y-45],[x+18,y-23],4.5,3)}
}
const lyingBench=(x=111,y=132)=>{
 seg([x-56,y],[x+38,y],5,3)
 for(const j of [x-47,x+26]){beam([j,y+4],[j,184]);base(j,184,24)}
}
const slope=(p,q)=>{
 beam(lerp(p,q,.5),[(p[0]+q[0])/2,183]);base((p[0]+q[0])/2,184,66)
 seg(p,q,5,3)
}
const pullArm=(sh,h,signum=1)=>[joint(sh,h,27,27,signum),h]
const seatedLegs=[[[85,143],[81,181]],[[127,143],[131,181]]]
const lowLegs=hip=>both([add(hip,39,2),[hip[0]+42,181]])
if(matches(18,83,84,598,709,825,847,56)){
 // Side elevation keeps the hinge fixed and the loaded forearm under the elbow.
 const landmine=matches(83,84,825),kettle=matches(18,847)
 const hip=[81,112],theta=landmine?1.22:matches(56)?1.39:1.10
 const sh=polar(hip,51,theta-PI/2)
 const legs=both([joint(hip,[99,181],40,39,-1),[99,181]])
 const draw=r=>{
  let h=tap(add(sh,0,53),add(sh,-18,n===56?8:22),r)
  if(landmine){
   const pivot=[214,181],angle=PI+.33+.38*r,bar=polar(pivot,91,angle)
   seg([206,184],[220,184],4,2);beam(pivot,bar,4,2.6);wheel(pivot)
   h=add(bar,n===825?4:1,n===825?-8:-3)
   if(n===825)seg(bar,h,2,2)
   disk(bar,12)
  }
  return pullArm(sh,h)
 }
 const arms=n===18?[draw(t<.5?u:0),draw(t<.5?0:u)]:both(draw(s))
 const h=arms[1][1]
 if(n===83)arms[0]=[[115,111],[103,135]]
 if(n===709){
  beam([127,41],[127,185],9);base(127);box(121,154,13,5,3)
  for(const arm of arms){arm[1][0]=127;arm[0]=joint(sh,arm[1],27,27,1)}
 }
 if(kettle){
  const far=add(arms[0][1],16,-3)
  arms[0]=[add(arms[0][0],12,-2),far]
  rowBell(far)
 }
 stand(hip,theta,legs,arms)
 if(kettle)rowBell(h)
 else if(!landmine)disk(h,n===56?10:13)
 else dot(h,4,5)
}else if(n===19){
 // The planted bell and both toes are stationary as the other bell leaves the ground.
 const hip=[91,136],sh=[137,113],foot=[21,171],hand=[137,165]
 const h=tap(hand,[114,130],t<.5?u:0),far=tap(add(hand,10,-1),[118,127],t<.5?0:u)
 const legPair=[foot,add(foot,6,1)].map(a=>[lerp(hip,a,.5),a,1.3])
 rowBell(far)
 figure([155,104,1.13],sh,hip,legPair,[pullArm(sh,far),pullArm(sh,h)])
 rowBell(h)
}else if(matches(229,339,444,490,461,471,293,23)){
 const flat=matches(444,490),oneArm=n===490,press=n===23,raise=n===293,retract=n===471
 const hip=flat?[86,oneArm?113:104]:[95,122],theta=flat?PI/2:1.00
 const sh=add(polar(hip,51,theta-PI/2),0,retract?-6*s:0),face=add(sh,20*sin(theta),-20*cos(theta)+(retract?6*s:0))
 const legs=oneArm?[[[84,151],[46,151],PI],[[72,145],[57,181]]]:
   flat?both([add(hip,-39,2),add(hip,-77,3),PI/2]):both([joint(hip,[54,181],40,39,1),[54,181]])
 if(oneArm){lyingBench(113,161);seg([47,161],[160,161],5,3)}
 else if(flat)lyingBench(104,hip[1]+17)
 else slope([83,154],[136,72])
 let h=tap(add(sh,0,53),add(sh,-20,17))
 if(retract)h=add(sh,-2*s,53)
 if(raise)h=polar(sh,53,1.56-2.12*s)
 if(press)h=tap(add(sh,19,9),polar(sh,53,theta-PI/2))
 if(n===461){beam([207,169],h,8,3.5);base(204,184,42);beam([205,185],[207,169]);disk([207,169])}
 const far=oneArm?pullArm(sh,[154,151]):pullArm(sh,h)
 const near=raise?[polar(sh,27,1.62-2.12*s),h]:retract?[add(sh,0,27),h]:pullArm(sh,h)
 figure([...face,theta],sh,hip,legs,[far,near])
 if(n===461)grip(h)
 else if(matches(23,339,444))disk(h,n===23?8:12)
 else weight(h)
}else if(matches(260,403,406,424,426,656,665,128,268)){
 const kneeling=matches(403,406),standing=matches(665,128,268),machine=matches(424,426)
 const hip=[86,standing?103:kneeling?141:137],sh=add(hip,0,-51)
 const legs=kneeling?both([[86,180],[48,180],PI]):n===656?both([[124,135],[154,156],-1.22]):
    standing?[[[77,143],[64,181]],[[103,139],[111,181]]]:lowLegs(hip)
 if(!standing&&!kneeling)seat(hip,machine)
 if(kneeling)box(30,186,75,3,9)
 if(n===656){beam([162,134],[162,168],3);beam([162,169],[162,184]);base(162)}
 const high=matches(260,403,406,424,268),face=n===268,rope=matches(128,268)
 const anchor=[190,high?13:n===656?139:sh[1]+8]
 const start=polar(sh,53,Math.atan2(anchor[1]-sh[1],anchor[0]-sh[0]))
 const h=tap(start,add(sh,machine?24:face?19:16,face?-11:rope?3:14))
 if(machine){
  beam(anchor,[190,184]);base(190)
  const hinge=[188,high?11:48]
  beam(hinge,h,4,3.5);wheel(hinge)
 }else{
  tower(anchor)
  if(rope){
   const knot=add(h,10,-4)
   cord(anchor,knot);seg(knot,h,2,4);seg(knot,add(h,0,3),2,4)
  }else cord(anchor,h)
 }
 const elbow=rope?tap(add(sh,25,high?-10:2),add(sh,-12,4)):joint(sh,h,27,27,1)
 const far=matches(406,426,656,665)?[add(sh,-3,26),add(sh,8,46)]:[elbow,h]
 figure(add(sh,2,-20),sh,hip,legs,[far,[elbow,h]])
 grip(h,matches(260,403))
}else if(matches(358,359)){
 const strap=n===359,heels=[175,180]
 // The body pivots as one straight segment about the heels.
 const angle=PI+(strap?.67:.395)+.26*s,hip=polar(heels,78,angle),sh=polar(hip,50,angle)
 let h
 if(strap){
  const anchor=[131,0]
  h=joint(anchor,sh,65,53-30*s,-1)
  seg([121,0],[141,0],4,2);seg(anchor,h,2,3);wheel(anchor)
 }else{
  h=[85,85];beam(h,[85,182]);base(85);wheel(h)
 }
 figure([...polar(sh,20,angle),angle-PI-PI/2],sh,hip,both([polar(hip,39,angle-PI),heels,-1.2]),both(pullArm(sh,h)))
 grip(h,true)
}else if(matches(36,161,567,856,624)){
 const scap=n===624,band=n===36,v=n===856
 const width=v?7:n===161?17:28
 const y=42-(scap?5:38)*s
 const h=[106-width,-9],sh=[106,y],hip=add(sh,0,51)
 const e=scap?lerp([89,y],h,.5):joint([89,y],h,27,26,-1)
 const legs=band?[[[87,y+79],[101,y+114]],[[125,y+82],[113,y+114]]]:
   [[[94,y+90],[104,y+125]],[[118,y+90],[108,y+125]]]
 const barY=v?-22:-9
 seg([46,barY],[166,barY],2.7,3)
 for(const x of [48,164])box(x-3,barY-8,6,9,8)
 if(v)for(const p of [h,mirror(h)])seg([106,barY],p,2,2)
 if(band){seg([128,-9],[126,y+86],2,12);seg([108,-9],[118,y+86],2,12)}
 figure([106+(v?8*s:0),y-20],sh,hip,legs,sym(e,h),true)
 if(band)seg([118,y+86],[126,y+86],2,12)
 for(const p of [h,mirror(h)])seg(add(p,-3,n===161?-3:2),add(p,3,n===161?-3:2),1.4,4)
}else if(matches(177,300,518,848,855)){
 const crossed=n===300,solo=n===518,v=n===855,width=n===177?11:n===848?18:v?7:24
 const hip=[106,136],sh=[106,85],h=tap([106-width,34],[106-width,91])
 let arms=sym(joint([89,85],h,27,26,-1),h)
 seat(hip)
 if(crossed){
  for(const i of [0,1]){
   const anchor=[i?31:181,10],p=tap([106+(i?-11:11),42],[106+(i?28:-28),83])
   tower(anchor);cord(anchor,p)
   arms[i]=pullArm([i?123:89,85],p,i?1:-1)
  }
 }else{
  const anchor=solo?[157,10]:[106,8]
  beam([104,150],[104,8]);beam([104,8],anchor);wheel(anchor)
  if(solo)arms[0]=[[83,109],[93,132]]
  cord(anchor,solo?arms[1][1]:[106,h[1]-(v?9:0)])
 }
 figure([106,65],sh,hip,seatedLegs,arms,true)
 seg([78,129],[134,129],5,4)
 if(v){for(const p of [h,mirror(h)])seg([106,h[1]-9],p,2,2)}
 else if(solo||crossed){grip(arms[1][1]);if(crossed)grip(arms[0][1])}
 else seg(add(h,-10,0),add(mirror(h),10,0),2,2)
}else if(matches(117,616,804,77,78,803)){
 const recline=n===117,flat=matches(77,78,803),rope=n===616
 const hip=flat?[122,116]:recline?[109,137]:[87,103]
 const sh=flat?[71,116]:recline?[83,94]:[102,54]
 const a=flat?-1.49-1.16*s:recline?-1.82+2.79*s:-.67+2.2*s
 const bend=flat?(n===803?.07:.34):.1
 const e=polar(sh,27,a+(flat?1:-1)*bend),h=polar(e,26,a-(flat?1:-1)*bend)
 if(flat)lyingBench(101)
 if(recline){seat(hip);slope([94,146],[54,74])}
 if(!flat){
  const anchor=recline?[21,7]:[195,0]
  tower(anchor);cord(anchor,h)
 }
 const legs=flat?both([[159,140],[161,181]]):recline?lowLegs(hip):both([joint(hip,[89,181],40,39,-1),[89,181]])
 figure(flat?[51,116,-1.57]:recline?[74,76,-.53]:[108,35,.31],sh,hip,legs,both([e,h]))
 if(flat){if(n===77)disk(h);else weight(h,false)}
 else if(rope){dot(h,5,2);seg(h,add(h,-3,8),2,4)}
 else grip(h,true)
}else if(matches(31,82,125,232,234,597,601,631)){
 // View towards the athlete from the palms. A foreshortened torso shows the hinge.
 const bench=matches(232,234,597),sitting=matches(601,631),bent=bench||matches(82,631),single=matches(82,232)
 const hip=[106,sitting?139:bench?117:n===82?111:103],sh=add(hip,0,bent?(bench?-33:-21):-51)
 const head=add(sh,0,bent?-15:-20)
 const a=s*1.48
 const e=add(sh,-17-27*sin(a),bent?26*cos(a):4+3*(1-s))
 const h=add(e,-26*sin(a-.14)+(bent?0:13)*(1-s),bent?25*cos(a+.11):9*(1-s)-4)
 if(n===597)h[1]-=10*s
 const arms=sym(e,h)
 if(single)arms[1]=[add(sh,23,23),add(sh,n===82?20:7,38)]
 if(sitting)seat(hip)
 if(bench){seat(hip);seg(add(hip,0,4),add(sh,0,0),12,3)}
 if(n===601){
  for(const x of [73,139]){beam([x,46],[x,184]);base(x);beam([x,46],[106,46])}
  for(const [,p] of arms)beam([106,46],p)
 }
 if(n===82){tower([192,176]);cord([192,176],h)}
 if(n===125||n===31){
  const band=n===31
  for(const [i,[,p]] of arms.entries()){
   const anchor=[band?106:i?17:195,sh[1]-(band?12:0)]
   tower(anchor,band);if(!band)cord(anchor,p)
  }
 }
 const legs=sitting?seatedLegs:bench?[[[86,143],[81,181]],[[126,143],[131,181]]]:n===82?[[[86,145],[89,181]],[[126,145],[123,181]]]:frontLegs
 figure(head,sh,hip,legs,arms,true)
 if(bent)oval(...add(head,0,-3),9.4,9,2)
 if(n===31){for(const [,p] of arms)cord([106,sh[1]+10],p,true);dot([106,sh[1]+10],3,3)}
 if(bench||n===631){
  if(n===597){weight(h);weight(mirror(h));for(const [,p] of arms)seg(p,add(p,0,-10),2,5)}
  else {weight(h);if(!single)weight(mirror(h))}
 }else{grip(h);if(!single)grip(mirror(h))}
}else if(matches(200,228,273,341,344,491)){
 // Oblique bench view separates horizontal arm sweep from vertical weight travel.
 const incline=matches(341,344),decline=n===200,cable=matches(273,341)
 const hip=[121,decline?112:133],sh=[81,decline?122:incline?102:122]
 const face=decline?[65,126,-1.82]:incline?[65,89,-.92]:[65,117,-1.33]
 const lo=add(hip,5,14),hi=add(face,0,14)
 seg(lo,hi,5,3)
 for(const p of [lo,hi]){beam(p,[p[0],183]);base(p[0])}
 const legs=decline?[[[154,91],[145,126],1.7],[[160,101],[154,134],1.7]]:[[[148,135],[141,173]],[[156,147],[161,181]]]
 if(decline){beam(lo,[164,130]);beam([163,130],[163,184]);base(163);disk([152,136],8)}
 const a=s*PI*.5
 const spread=cos(a),lift=sin(a)
 const arms=[-1,1].map(i=>{
  const depth=decline?18:23
  const e=add(sh,-i*23*spread,depth*.55*i*spread-21*lift+5)
  const h=add(sh,-i*(42*spread+10*lift),depth*i*spread-49*lift)
  return [e,h]
 })
 if(n===491)arms[0]=[add(sh,24,9),add(hip,-2,-1)]
 if(cable)for(const [i,[,h]] of arms.entries()){
  const anchor=i?[14,176]:[181,176]
  tower(anchor);cord(anchor,h)
 }
 figure(face,sh,hip,legs,arms)
 for(const [j,[,p]] of arms.entries())if(j||n!==491){
  if(cable)grip(p);else weight(p)
 }
}else if(matches(112,185,435,683)){
 const sh=[106,52],single=n===683
 const a=PI*.5*s
 const lift=n===112?14:n===435?-5:-6
 const start=n===435?43:n===112?-13:5
 const reach=n===435?.64:1
 const e=add(sh,-17-26*reach*cos(a)+3*s,start*.48*cos(a)+lift*.4*sin(a)+5)
 const h=add(sh,-17-51*reach*cos(a)+(single?14:7)*sin(a),start*cos(a)+lift*sin(a))
 const arms=sym(e,h)
 if(single)arms[1]=[add(sh,22,24),add(sh,9,37)]
 for(const [j,[,p]] of arms.entries()){
  if(j&&single)continue
  const anchor=n===185?[106,58]:[j?200:12,n===112?12:n===683?54:175]
  tower(anchor,n===185);cord(anchor,p,n===185)
 }
 const legs=n===112?[[[86,137],[86,174]],[[127,147],[129,181]]]:frontLegs
 front(arms,legs)
 grip(h);if(!single)grip(mirror(h))
}else if(matches(133,428,668)){
 const sh=[106,52-9*s],e=add(sh,-21,26),h=add(sh,-23,53)
 if(n===133){
  tower([106,175]);cord([106,175],[106,h[1]])
 }else if(n===428){
  for(const p of [h,mirror(h)]){
   const x=p[0]<106?48:164
   beam([x,102],[x,184]);base(x)
   beam([x,102],p,4,4);disk([x,104])
  }
 }
 figure([106,32],[...sh],[106,103],frontLegs,sym(e,h),true)
 if(n===133)seg(add(h,-6,0),add(mirror(h),6,0),2,2)
 if(n!==668){grip(h,true);grip(mirror(h),true)}
}else if(matches(54,230,706)){
 const hip=[109,137],sh=[83,94-9*s],e=add(sh,1, -27),h=add(sh,0,-53)
 seat(hip);slope([94,146],[54,74])
 if(n!==230){
  const x=n===706?83:51
  beam([x,18],[x,183]);base(x)
  beam([x,50],[x+12,50],4,3)
  if(n===706){beam([48,18],[48,184]);beam([48,18],[83,18]);base(48)}
 }
 figure([74,76,-.53],sh,hip,lowLegs(hip),both([e,h]))
 if(n===230)weight(h,false);else disk(h,15)
}else if(matches(131,413,511,660,779,242,14,675)){
 const sitting=matches(131,660),dy=sitting?36:0,single=matches(511,779)
 // Decompose mixed raises into elevation and rotation in the horizontal plane.
 const elevation=n===14?u:n===675?Math.min(1,s*3,3-3*s):s
 const ahead=n===14?(t<.5?1:0):n===675?ease(3*s-1):n===242?.42:0
 const angle=(n===675?1.38:1.5)*elevation+.105
 const e=[89-27*sin(angle)*(1-ahead*.99),52+dy+26*cos(angle)]
 const h=add(e,-26*sin(angle-.13)*(1-ahead*1.06),26*cos(angle-.13)-6*elevation-5*ahead*elevation)
 const arms=sym(e,h)
 if(single)arms[1]=n===511?[[144,68],[166,80]]:[[128,79],[129,105]]
 if(sitting)seat([106,139])
 if(n===511)tower([166,78],true)
 if(n===779||n===131){
  tower([189,176]);cord([189,176],h)
  if(n===131){tower([23,176]);cord([23,176],mirror(h))}
 }
 if(n===413){cord([90,184],h,true);cord([122,184],mirror(h),true);cord([90,184],[122,184],true)}
 front(arms,sitting?seatedLegs:frontLegs,dy)
 for(const [j,[,p]] of arms.entries())if(!j||!single){
  if(matches(131,413,779))grip(p,true)
  else weight(p,n!==242)
 }
}else if(matches(457,493,265)){
 // Side support shown from above, with the top shoulder offset from the pad.
 const incline=n===493,rot=incline?.69:0,hip=incline?[126,135]:[114,115]
 const to=(x,y)=>add(hip,x*cos(rot)-y*sin(rot),x*sin(rot)+y*cos(rot))
 const sh=to(-50,-5),head=to(-69,-4)
 const a=.12+s*1.42
 const e=n===265?to(-24,-6):to(-50+27*cos(a),-5-27*sin(a))
 const h=n===265?to(-24+6*cos(a),-6-25*sin(a)):to(-50+53*cos(a),-5-53*sin(a))
 if(incline){seat(hip);slope(to(-73,14),to(4,14))}
 else lyingBench(98,130)
 const legs=incline?both([[154,150],[178,181],.6]):both([to(39,1),to(77,2),1.15])
 figure([...head,rot-1.57],sh,hip,legs,[[to(-61,5),to(-72,7)],[e,h]])
 weight(h)
}else if(matches(290,295,692)){
 const sh=[103,52],a=1.33*(1-s)
 const e=polar(sh,27,a+.1),h=polar(e,26,a-.08)
 if(n===290){tower([55,176]);cord([55,176],h)}
 tall([e,h])
 if(n===290)grip(h,true)
 else if(n===295)disk(h,13)
 else weight(h,false)
}else if(matches(119,266,267,357)){
 const outside=matches(266,267),band=matches(266,357)
 const e=[86,79],a=-.77+1.91*(outside?s:1-s)
 const h=add(e,-28*sin(a),9*cos(a)-2)
 const anchor=[outside?177:25,80]
 tower(anchor,band)
 front([[e,h],[[127,79],[132,105]]])
 cord(anchor,h,band);grip(h)
}else if(n===144){
 const p=[106,56+45*ease(6*t-5)],a=.94*sin(tau*1.2*t)*(1-ease(6*t-5))
 const arms=[-1,1].map(i=>[[106+27*i,p[1]*.56+35],polar(p,18*i,a)])
 front(arms);disk(p,19)
 for(const [,h] of arms){seg(p,h,2,8);dot(h,4.6,5)}
 dot(p,5,2);dot(p,2.5,9)
}else if(n===362){
 const dy=2*hold*sin(3*tau*t),e=[64-2*hold,76-11*hold+dy],h=[99+4*hold,65+dy]
 front(sym(e,h),frontLegs,dy)
 for(const p of [h,mirror(h)])seg(p,add(p,0,-9),2.9,5)
}else{
 throw Error('No pulling motion '+n)
}
