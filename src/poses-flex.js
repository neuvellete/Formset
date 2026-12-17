// Mobility. Work toward a comfortable end position, hold and return.
// Limbs against supports are solved from fixed contact points.
const is=(...codes)=>codes.includes(n)
const Hs=ease(t/.37)*ease((1-t)/.37)
const cycle=tau*wave(t)
const reach=(p,q,bend=1)=>[joint(p,q,27,27,bend),q]
const foot=(p,q,r=0,bend=-1)=>[joint(p,q,40,39,bend),q,r]
const brace=(p,q,w=Hs)=>lerp(p,q,w)
const block=(x,y,width)=>{
  box(x+4,y,width-8,6,4)
  for (const a of [x+6,x+width-11]) box(a,y+3,5,185-y,8)
  box(x,y-4,width,8,3)
}
const sphere=(x,y,r)=>{
  oval(x,y,r,r,4); oval(x,y,r-2,r-2,9)
  oval(x-r*.22,y-r*.25,r*.56,r*.55,14)
  for(const angle of [-.5,0,.5]){
    const p=a=>[x+r*.98*sin(a),y+r*angle*cos(a)]
    for(let j=0;j<12;j++)seg(p(-1.4+2.8*j/12),p(-1.4+2.8*(j+1)/12),.6,8)
  }
}
const cylinder=(x,r=13)=>{
  const center=[x,188-r]
  dot(center,r,3);dot(center,r-2,8)
  for(let j=0;j<6;j++){
    const a=tau*j/6+s*.9
    seg(polar(center,5,a),polar(center,r-1,a),1.1,4)
  }
  dot(center,6,2);dot(center,3.8,1)
}
const mat=()=>box(8,187,196,2,9)
const sup=[53,174],pelvis=[103,174],pillow=[32,176,-1.46]
const restArm=[[79,179],[104,182]]
const bentFoot=foot(pelvis,[153,181])
const longLeg=[[143,176],[182,181],-1.42]
const sit=[82,177],sitLeg=foot(sit,[130,181])
const shFrom=(p,a)=>polar(p,51,a-PI/2)
const wallX=(x)=>box(x,18,5,170,9)
if(is(4,22,142,281,313,414,545,579)){
  mat()
  const dx=12*(s-.5)
  if(n===281){
    block(57,104,54);box(57,48,6,56,8)
    const hip=[84,90],sh=[86,39]
    const ball=131+dx*.5
    sphere(ball,180,8)
    const frontFoot=foot(hip,[125+dx,165],0)
    figure([89,19],sh,hip,[foot(hip,[110,181]),frontFoot],both(reach(sh,[102,83])))
  }else if(n===22){
    cylinder(72)
    const hip=[100+dx,119],sh=[150+dx,130]
    const knee=[93+dx,157],ank=[55+dx,155]
    figure([169+dx,128,1.2],sh,hip,[[[109+dx,181],[67+dx,181],2.2],[knee,ank,2.08]],both(reach(sh,[151,183])))
  }else if(is(142,313,545)){
    const high=n===545,lower=n===142
    const hip=[76+dx,high?151:154],sh=shFrom(hip,-1.08)
    const ankle=[154+dx,lower?157:180]
    cylinder(high?76:lower?138:98)
    const backArm=reach(sh,[21,183],-1)
    // Forearms and hands behind the hips share body weight with the planted foot.
    const closeArm=reach(sh,[31,183])
    const far=foot(hip,[123,181])
    const near=high?foot(hip,[132,181]):[[114+dx,lower?155:156],ankle,-1.44]
    figure(ahead(sh,-.55),sh,hip,[far,near],[backArm,closeArm])
  }else if(n===414){
    cylinder(141)
    const hip=[94+dx,166],sh=[144+dx,145]
    const ankles=[18+dx,170]
    figure([165+dx,142,1.42],sh,hip,[foot(hip,ankles,1.48,1),[[66+dx,143],[50+dx,170],1.55]],
      [reach(sh,[191+dx,160]),reach(sh,[179,183],-1)])
  }else{
    const inside=n===4,hip=[102+dx,152],sh=[153+dx,157]
    const knee=inside?[76+dx,155]:[64+dx,175]
    cylinder(inside?90:84)
    const str=[[63+dx,154],[26+dx,170],1.48]
    const out=[knee,[50+dx,inside?128:170],1.82]
    figure([173+dx,156,1.38],sh,hip,inside?[str,out]:[out,str],both([[157,182],[184,183]]))
  }
}else if(is(20,256,326,396,773,880)){
  const a=cos(cycle),b=sin(cycle)
  if(n===20){
    mat()
    const sh=shFrom(sit,.24),ankle=[142+2*a,140+4*b]
    figure(ahead(sh,.18),sh,sit,[foot(sit,[159,181],-1.2),[[111,148],ankle,-.8+.52*a]],both(reach(sh,[126,146])))
  }else if(n===256){
    front(sym([72+7*a,52+11*b],[90,52]))
  }else if(n===326){
    const hip=[101,142],sh=[152,130],k=[87+12*a,149+14*b]
    const ankle=polar(k,37,PI+.48+.44*a)
    figure([172,127,1.3],sh,hip,[[[102,181],[64,181],2.15],[k,ankle,1.3+.36*a]],both(reach(sh,[150,183])))
  }else if(n===396){
    wall()
    const hip=[98+5*a,109+4*b],sh=shFrom(hip,.27)
    figure(ahead(sh,.18),sh,hip,both(foot(hip,[105,181])),both(reach(sh,[157,57])))
  }else if(n===773){
    const hip=[106+8*a,107+3*b],sh=[106-3*a,57+3*b]
    const arms=[-1,1].map(r=>reach(add(sh,17*r,0),add(hip,13*r,-8),-r))
    figure(add(sh,0,-20),sh,hip,[foot(add(hip,-8,0),[87,181],0,1),foot(add(hip,8,0),[125,181])],arms,true)
  }else{
    front(sym([84,77],[67+3*a,61+4*b]))
  }
}else if(n===448){
  // View from above to show the knees moving together relative to fixed feet.
  box(43,34,126,154,10)
  const legs=[-1,1].map(r=>[[106+6*r+24*Hs,141+2*Hs],[106+7*r,171],-.89])
  figure([106,48],[106,68],[106,119],legs,sym([62,73],[36,75]),true)
}else if(is(1,314,416,335,21,395,523,331)){
  mat()
  let legs=[bentFoot,longLeg],arms=both(restArm),strap=null
  if(n===1){
    const knee=[100,134],ankle=polar(knee,38,-1.39*Hs)
    legs[1]=[knee,ankle,-1.37*Hs]
    arms=both(reach(sup,[94,144]))
  }else if(is(314,335)){
    const across=n===335
    const thigh=across?-1.42-.33*Hs:-.68-.74*Hs
    const knee=polar(pelvis,40,thigh),ankle=polar(knee,39,thigh+.17)
    legs[1]=[knee,ankle,thigh+.15]
    if(across)legs[0]=longLeg
    const h=brace([84,145],[75,135])
    arms=both(reach(sup,h))
    strap=[h,polar(ankle,14,thigh+.23)]
  }else if(n===416){
    box(118,54,6,132,9)
    const ankle=[113,108-10*Hs]
    legs=[longLeg,foot(pelvis,ankle,-1.37)]
  }else{
    const knee=polar(pelvis,40,-1.1-(n===395?.85:.72)*Hs)
    const ankle=polar(knee,39,.58-.32*Hs)
    const raised=[knee,ankle,.15-.28*Hs]
    const h=lerp(knee,pelvis,.23)
    if(n===21)legs=[raised,[[128,162-21*Hs],add(knee,1,6),-.54]]
    else if(n===331)legs=both(raised)
    else legs=[n===395?longLeg:bentFoot,raised]
    arms=both(reach(sup,h,-1))
  }
  figure(pillow,sup,pelvis,legs,arms)
  if(strap){
    const [hand,toes]=strap
    for(const k of [-1,1])seg(add(hand,2*k,1),add(toes,5*k,0),1.2,12)
    seg(add(toes,-5,0),add(toes,5,0),1.5,12)
  }
}else if(is(620,404,879,769,774,772,792,294)){
  const kneel=is(620,404,879)
  const angle=kneel?(n===620?.2+.43*Hs:n===879?.92:.08):n===772?.07+.38*Hs:n===792?.23+.14*Hs:n===769?.1:.16
  let hip,knee,ank,legs,sh,arms
  if(kneel){
    mat()
    const runner=n===620,twist=n===879
    knee=[74,181];ank=[37,180]
    hip=polar(knee,40,-1.55+(runner?.47-.42*Hs:twist?1.05:.39+.28*Hs))
    sh=shFrom(hip,angle)
    legs=[[knee,ank,2.13],foot(hip,[runner?145:twist?153:143,181],runner?-.5-.9*Hs:0)]
    arms=both(reach(sh,runner?add(legs[1][0],-10,-8):add(hip,12,-6)))
    if(twist)arms=[reach(sh,[151,183]),reach(sh,polar(sh,52,mix(1.39,-1.47,Hs)),-1)]
  }else{
    wallX(n===294?176:167)
    let near,far
    if(n===769){
      block(24,157,42)
      hip=[106+5*Hs,112-3*Hs]
      near=foot(hip,[54,148],2.53)
      far=foot(hip,[110,181])
    }else if(n===772){
      hip=[111-7*Hs,111+3*Hs]
      near=foot(hip,[144,181],-.7-.68*Hs)
      far=foot(hip,[103,181])
    }else if(n===294){
      hip=[113,104]
      const knee=polar(hip,40,1.64-.68*s)
      near=[knee,polar(knee,38,1.8-.73*s),-.63*s]
      far=foot(hip,[109,181])
    }else{
      const calf=n===792
      hip=[105+8*Hs,(calf?110:114)+6*Hs]
      near=foot(hip,[calf?83:69,calf?181:169],calf?0:.78)
      far=foot(hip,[136,181])
    }
    legs=[far,near];sh=shFrom(hip,angle)
    const onWall=reach(sh,[n===294?172:163,n===772?76:57])
    arms=[onWall,is(294,772,774)?reach(sh,add(hip,11,-7)):onWall]
  }
  figure(ahead(sh,angle*.85),sh,hip,legs,arms)
}else if(is(8,146,160,402,528,330,577)){
  mat()
  const knee=[86,181],base=[knee,[48,181],2.08]
  let hip,sh,theta,arms,legs=both(base)
  if(n===577){
    sphere(106,153,35)
    hip=[100-2*Hs,106];theta=1.92+.2*Hs
    sh=shFrom(hip,theta)
    legs=both(foot(hip,[54,170],1.17))
    arms=both(reach(sh,[168,183],-1))
  }else if(n===330){
    sphere(145,149,39)
    hip=polar(knee,40,-1.74-.19*Hs)
    theta=.99+.19*Hs
    sh=shFrom(hip,theta)
    arms=both(reach(sh,[156,151+5*Hs],1))
  }else if(is(160,528)){
    const bench=n===528
    if(bench)block(130,150,73)
    hip=polar(knee,40,-1.89-(bench?.29:.93)*Hs)
    theta=bench?1.35-.04*Hs:1.47-.08*Hs
    sh=shFrom(hip,theta)
    if(!bench)theta+=.25
    const h=bench?[sh[0]+51,141]:[142,183]
    arms=bench?[reach(sh,[109,183]),[[sh[0]+25,141],h]]:both(reach(sh,h,1))
  }else{
    const back=n===402?.36*s:0,cat=n===146?s:0
    hip=polar(knee,40,-PI/2-back)
    theta=1.46-.04*cat
    sh=add(shFrom(hip,theta),-cat*3,-cat*2)
    arms=both(reach(sh,[137,183],-1))
    if(n===8)legs=[base,[knee,polar(knee,37,3.28+.89*s),1.98+s]]
    if(n===146){
      const crown=add(lerp(sh,hip,.49),-3,-2-9*cat)
      seg(add(hip,0,-2),crown,11.5,6,12)
      seg(crown,add(sh,0,3),12,6,11)
    }
    theta+=cat*.68
  }
  figure(ahead(sh,theta),sh,hip,legs,arms)
}else if(is(458,489)){
  mat()
  const side=n===489,hip=[109,174],sh=[158,172]
  const knee=[78,178],ankle=polar(knee,38,5.28+.51*Hs)
  const raised=[knee,ankle,3.71+.51*Hs]
  const support=side?[[186,182],[206,182]]:[[169,182],[193,182]]
  const hand=ankle
  figure([178,side?168:169,1.43],sh,hip,[[[70,177],[31,179],2.2],raised],[support,reach(sh,hand)])
}else if(is(677,670,361)){
  mat()
  const sh=[71,172],hip=[122,174]
  const knee=[152,150],ank=[173,181]
  const topKnee=n===677?add(knee,-12*Hs,-24*Hs):knee
  let low=[[45,182],[21,182]],high
  if(n===361){
    low=[[73,147],[74,120]]
    const a=-1.53-1.65*Hs
    high=[polar(sh,27,a),polar(sh,53,a+.06)]
  }else if(n===670)high=reach(sh,brace([49,144],[19,173]),1)
  else high=reach(sh,lerp(hip,topKnee,.18),-1)
  figure([50,n===361?172:167,-1.55],sh,hip,[[knee,ank],[topKnee,ank]],[low,high])
}else if(is(5,308,827,657)){
  mat()
  const lying=n===5,wide=n===827,up=n===657
  const fold=lying||up?0:Hs
  if(lying)box(40,34,132,154,10)
  const hip=[106,lying?118:164],sh=[106,hip[1]-50+10*fold]
  const legs=[-1,1].map(r=>{
    const x=a=>106+r*a
    if(wide)return [[x(46),172],[x(83),179],-1.2]
    if(up)return [[x(45),166],[x(8),181],0]
    if(lying)return [[x(19+24*Hs),144+5*Hs],[x(8),175],-1.27]
    return [[x(42),155+11*fold],[x(5),181],-1.2]
  })
  let arms
  if(lying)arms=sym([72,86],[55,106])
  else if(up)arms=sym([73+13*Hs,123-35*Hs],[103,111-46*Hs])
  else if(wide)arms=sym([82+4*fold,141+8*fold],[85+8*fold,160+20*fold])
  else arms=sym([78,147+4*fold],[99,175])
  figure([106,sh[1]-20+4*fold],sh,hip,legs,arms,true)
}else if(is(645,647,637,849,192,162,633)){
  mat()
  let theta=0,legs=both(sitLeg),arms,strap
  const ext=[[120,170],[159,181],-1.46]
  if(n===645){
    theta=.12+.69*Hs
    legs=both(ext)
    arms=both(reach(shFrom(sit,theta),brace([108,172],[156,169])))
  }else if(n===637){
    theta=.11
    legs=[sitLeg,[[120,170],[159,181],-.76-.68*Hs]]
    const h=brace([129,145],[116,140])
    arms=both(reach(shFrom(sit,theta),h))
    strap=[h,polar(legs[1][1],15,legs[1][2]+.25)]
  }else if(n===633){
    arms=both(reach([82,126],brace([73,168],[48,167]),-1))
  }else if(n===849){
    theta=.13+.3*Hs
    arms=both(reach(shFrom(sit,theta),[105,159],1))
  }else if(n===647){
    theta=-.48+.24*Hs
    arms=both(reach(shFrom(sit,theta),[50,183],-1))
    legs[1]=[[121,167],add(sitLeg[0],-6,0),.06]
  }else if(n===192){
    theta=.02-.17*Hs
    legs=[ext,foot(sit,[113,181])]
    arms=[reach(shFrom(sit,theta),[54,183]),reach(shFrom(sit,theta),add(legs[1][0],-3,-3))]
  }else{
    legs=[ext,ext]
    arms=both(reach(shFrom(sit,theta),[106,162]))
  }
  const sh=shFrom(sit,theta)
  const face=ahead(sh,theta+(n===162?.29*Hs:n===849?.22*Hs:n===192?-.26*Hs:0))
  if(n===162)face[2]=.57*Hs
  figure(face,sh,sit,legs,arms)
  if(strap){
    const [h,q]=strap
    for(const dy of [-2,2])seg(add(h,0,dy),add(q,0,dy),1.25,12)
    seg(add(q,0,-3),add(q,0,5),1.6,12)
  }
}else if(is(150,153)){
  block(42,145,56);box(42,86,6,60,8)
  const legOut=n===150,hip=[85,131],theta=.06+.7*Hs,sh=shFrom(hip,theta)
  const legs=[foot(hip,[122,181]),foot(hip,[legOut?145:112,181],legOut?-1.36:0)]
  const hand=legOut?add(legs[1][0],-6,-7):add(sh,51-6*Hs,5+23*Hs)
  figure(ahead(sh,theta),sh,hip,legs,both(reach(sh,hand)))
}else if(is(151,513)){
  const chair=n===151
  if(chair){
    wallX(209);block(158,141,50)
    box(158,88,6,53,8);box(155,88,12,32,3)
  }else wallX(165)
  const hand=chair?[161,84]:[161,41]
  const hip=chair?brace([98,105],[59,110]):brace([105,104],[80,109])
  const theta=chair?.37+.98*Hs:.15+.57*Hs
  const sh=shFrom(hip,theta)
  const heel=chair?brace([101,181],[76,181]):brace([105,181],[89,181])
  const armOn=reach(sh,hand,-1)
  stand(hip,theta,both(foot(hip,heel)),[armOn,chair?armOn:reach(sh,add(hip,15,-8))])
}else if(is(154,159)){
  const ball=n===159,hip=[101-5*Hs,ball?142:104],sh=add(hip,-4*Hs,-51)
  let legs=frontLegs,armOn
  if(ball){
    wallX(194);sphere(157,151,37)
    legs=[[[80,181],[51,181],2.7],[[111,181],[82,181],2.17]]
    armOn=[[139,111],[164,109]]
  }else{
    box(151,12,6,176,8);box(59,12,98,5,9)
    armOn=[[146,60],[146,34]]
  }
  figure([sh[0]-4*Hs,sh[1]-20,-.15*Hs],sh,hip,legs,[reach(add(sh,-17,0),add(hip,-22,0)),armOn],true)
}else if(n===337){
  // Soft knees, palms to floor, then two alternating steps with the hands.
  const fold=ease(s/.42),walk=ease((s-.42)/.58)
  const hip=add(brace([55,104],[53,121],fold),67.3*walk,13*walk)
  const theta=1.78*fold-.32*walk
  const sh=shFrom(hip,theta)
  const arms=[0,1].map(i=>{
    const z=4*walk
    const first=ease(z-i),second=ease(z-i-2)
    const x=102+34*(first+second)
    const y=183-9*(sin(PI*first)+sin(PI*second))
    return reach(sh,add(sh,(x-sh[0])*fold,53+(y-sh[1]-53)*fold),-1)
  })
  stand(hip,theta,both(foot(hip,[50,181-11*walk],1.16*walk)),arms)
}else if(is(252,850)){
  const round=n===850,w=round?Hs:s
  const hip=[100,107],theta=.04+(round?.16:0)*w
  const sh=shFrom(hip,theta)
  const hand=add(sh,round?32+21*w:53-38*w,round?11-8*w:2+17*w)
  const legs=round?both(foot(hip,[98,181])):[foot(hip,[78,181]),foot(hip,[119,181])]
  stand(hip,theta,legs,both(reach(sh,hand)))
}else if(n===472){
  const sh=[106+8*Hs,52]
  const arms=[-1,1].map(r=>[add(sh,r*19+9*Hs,23),add(sh,-r*7+10*Hs,11)])
  figure(add(sh,5*Hs,-20),sh,[106,103],frontLegs,arms,true)
}else if(n===678){
  figure([106+6*Hs,32+1.4*Hs,.32*Hs],[106,52],[106,103],frontLegs,sym([85,79],[82,105]),true)
}else if(n===70){
  front(sym([77-12*Hs,64-13*Hs],[94,36]))
}else if(n===253){
  front(sym([77-14*s,70-16*s],[101-64*s,55]))
}else if(n===531){
  const a=1.88+2.81*Hs
  front(sym(polar([89,52],27,a),polar([89,52],53,a-.06)))
}else if(n===532){
  const raise=ease(Hs/.59),bend=ease((Hs-.57)/.43)
  const a=1.47-2.97*raise
  const e=polar([123,52],27,a)
  front([[[85,79],[82,105]],[e,polar(e,26,a+3.41*bend)]])
}else if(n===669){
  const lift=ease(Hs/.65),across=ease((Hs-.56)/.44)
  const e=polar([89,52],26,1.67-1.04*lift-.32*across)
  const hand=polar(e,26,1.6-1.56*lift-.12*across)
  const support=brace([127,105],lerp([89,52],e,.71),lift)
  front([[e,hand],reach([123,52],support,-1)])
}else throw Error('Missing mobility pose '+n)
