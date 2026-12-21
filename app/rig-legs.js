// Lower-body demonstrations. The stance is defined by planted
// feet first, then the pelvis travels within both legs' reachable space.
;(window.formsetRigs ??= []).push(function legs3d(d,t,R){
 const {add,lerp,mix,ease,ik,s,hold}=R
 const {cos,sin,sqrt,PI}=Math
 // Legacy reference codes are scoped to this family. Calisthenics has its own sequence.
 const id=d.id,n=d.family==='legs'?d.code:0
 if(id?.startsWith('cal_'))return
 const one=(...names)=>names.includes(id)||names.includes(n)
 const sides=[-1,1], props=[]
 const box=(p,size,c='pad')=>props.push(['box',p,size,c])
 const rod=(p,q,r=1.8,c='steel')=>props.push(['rod',p,q,r,c])
 const bar=(p,r=13)=>props.push(['bar',p,[0,0,1],65,r])
 const straight=(p,q)=>[lerp(p,q,.5),q]
 const standHeight=w=>7+sqrt(78.92**2-(w-8)**2)
 const reach=(p,q,i,a=-1,b=-.5,c=.4)=>[ik(p,q,27,27,[a,b,i*c]),q]
 // Rotate about a fixed toe when the heel rises. The toe stays 3 above
 // the floor because it denotes the center of the front of the shoe.
 function foot(x,z,h=0,yaw=0,pitch=0,pole=0){
  const toe=[x+16*cos(yaw),3+h,z+16*sin(yaw)]
  const length=16*cos(pitch)-4*sin(pitch)
  const ankle=add(toe,-length*cos(yaw),4*cos(pitch)+16*sin(pitch),-length*sin(yaw))
  return {ankle,toe,pole}
 }
 const stance=(width,yaw=0,pitch=0)=>sides.map(i=>foot(0,i*width,0,i*yaw,pitch,1.28*i*yaw))
 function seat(x,top,back){
  box([x,top-2.5,0],[36,5,47])
  for(const dx of [-14,14])for(const z of [-19,19])
    box([x+dx,(top-5)/2,z],[3,top-5,3],'steel')
  if(back)box([x-16,top+27,0],[4,54,47])
 }
 function rack(x,stop,height=157){
  for(const i of sides){
   box([x,height/2,44*i],[3,height,3],'steel')
   box([x,2,44*i],[65,4,8],'dark')
   box([x,stop,44*i],[7,5,7],'accent')
  }
 }
 let feet,hip,theta=0,arm='relaxed',q=s,yaw=28,pitch=9,freeLeg,wall
 // Supported prone positions. The pivot on a glute-ham raise is the
 // knee. A back extension hinges at the hip instead.
 if(one(302,'ref_Hyperextensions_Back_Extensions')){
  const raise=n===302
  const angle=raise?.63*s:.78+1.08*(1-s)
  const knee=raise?[0,54,0]:[-28,46,0]
  hip=raise?add(knee,40*sin(angle),40*cos(angle)):add(knee,40*sin(.78),40*cos(.78))
  const sh=add(hip,51*sin(angle),51*cos(angle)),head=add(sh,20*sin(angle),20*cos(angle))
  const ankle=raise?add(knee,-39):add(knee,-39*sin(.78),-39*cos(.78))
  const toe=raise?add(ankle,-4,-16):add(ankle,16*cos(.78)-4*sin(.78),-16*sin(.78)-4*cos(.78))
  const pad=raise?add(knee,2,-17):add(hip,4,-20)
  rod(add(pad,0,0,-20),add(pad,0,0,20),raise?11:9,'pad')
  box([pad[0],pad[1]/2,0],[6,pad[1],14],'steel')
  box([-22,2,0],[100,4,52],'dark')
  const roll=add(ankle,raise?5:-3,raise?9:13)
  rod(add(roll,0,0,-21),add(roll,0,0,21),5,'pad')
  for(const i of sides){
   const end=add(roll,0,0,21*i)
   rod(end,[end[0],3,end[2]],2)
   if(!raise)rod(add(ankle,-6,-1,8*i),add(toe,1,-6,8*i),3,'dark')
  }
  if(raise)box(add(ankle,-8,-5),[4,35,44])
  const legs=sides.map(i=>[knee,ankle,toe].map(v=>add(v,0,0,8*i)))
  const arms=sides.map(i=>reach(add(sh,0,0,i*17),add(sh,15*cos(angle)-7*sin(angle),-15*sin(angle)-7*cos(angle),5*i),i,-sin(angle),-cos(angle),.27))
  return {sh,hip,head,arms,legs,props,yaw:20,pitch}
 }
 if(one(455,'ref_Reverse_Hyperextension')){
  const curl=n===455,top=curl?39:81
  hip=[0,top+11,0]
  const sh=add(hip,51),head=add(sh,20)
  const end=curl?-33:7
  box([(57+end)/2,top-4,0],[57-end,8,34])
  for(const x of [end+5,52])box([x,(top-8)/2,0],[6,top-8,29],'steel')
  const a=curl?0:-1.19+.75*s,b=curl?.1+1.86*s:a+.065
  const knee=add(hip,-40*cos(a),40*sin(a)),ankle=add(knee,-39*cos(b),39*sin(b))
  const toe=add(ankle,-16*sin(b)-4*cos(b),-16*cos(b)+4*sin(b))
  if(curl){
   const roll=add(lerp(knee,ankle,.84),9*sin(b),9*cos(b))
   rod(add(roll,0,0,-21),add(roll,0,0,21),5,'pad')
   for(const i of sides){
    rod(add(roll,0,0,21*i),add(knee,0,0,21*i))
    rod(add(knee,0,0,21*i),[end+8,top-5,14*i])
   }
  }
  const legs=sides.map(i=>[knee,ankle,toe].map(v=>add(v,0,0,8*i)))
  const arms=sides.map(i=>{
   const h=add(sh,26,-20,23*i)
   rod(h,add(sh,0,-15,16*i),2,'dark')
   return reach(add(sh,0,0,i*17),h,i,0,-1,.24)
  })
  return {sh,hip,head,arms,legs,props,yaw:-20,pitch}
 }
 if(one(329,35)){
  const ball=n===35,sh=[-51,12,0],head=add(sh,-20,0)
  const a=ball?.27+.065*s:.025+.34*s
  hip=add(sh,51*cos(a),51*sin(a))
  if(ball)props.push(['ball',[64-31*s,24,0],24,'pad'])
  const legs=sides.map(i=>{
   const ankle=ball?[66-31*s,53,9*i]:[48,7,12*i]
   const toe=ball?add(ankle,6,15.4):add(ankle,16,-4)
   return [ik(add(hip,0,0,8*i),ankle,40,39,[0,1,i*.05]),ankle,toe]
  })
  if(!ball){
   rod(add(hip,0,12,-18),add(hip,0,12,18),2,'accent')
   for(const i of sides){
    rod(add(hip,0,12,18*i),[0,2,26*i],1.8,'accent')
    box([0,2,26*i],[13,4,8],'steel')
   }
  }
  const arms=sides.map(i=>reach(add(sh,0,0,17*i),add(sh,48,-7,38*i),i,0,-.12,1))
  return {sh,hip,head,arms,legs,props,yaw:18,pitch}
 }
 if(one('ref_Pyramid')){
  const a=.39+.13*hold
  hip=[0,59+.35*sin(2*PI*t),0]
  props.push(['ball',[0,24,0],24,'pad'])
  const sh=add(hip,51*cos(a),-51*sin(a)),head=add(sh,20*cos(a),-20*sin(a))
  const legs=sides.map(i=>{
   const {ankle,toe}=foot(-83.4,12*i,0,0,1.32)
   return [ik(add(hip,0,0,8*i),ankle,40,39,[1,-1,.12*i]),ankle,toe]
  })
  const arms=sides.map(i=>{
   const h=[83,4,21*i]
   return [...reach(add(sh,0,0,17*i),h,i,-1,-.5,1.2),add(h,10,-2)]
  })
  return {sh,hip,head,arms,legs,props,yaw:18,pitch}
 }
 // Seated machines share a fixed pelvis and supports. On the curl and
 // extension the roller follows the shin about the same stationary pivot.
 if(one('legPress','calfPress','legCurl','legExtension',58,136,137,244,480,627,690,828,829)){
  const calf=one('calfPress',58,244),platform=one('legPress',136,137,480),lateral=one(828,829)
  const top=id==='calfPress'?38:calf?36:42
  hip=[-34,top+10,0]
  const sh=add(hip,0,51),head=add(sh,0,20)
  seat(hip[0],top,true)
  let hands
  if(platform){
   const raise=one(136,137),width=n===480?8:15
   const travel=raise?77:mix(49,77,n===480?1-s:s)
   const face=hip[0]+travel+(raise?4*cos(.52*s)+16*sin(.52*s):4)
   box([face+6,raise?74:59,0],[5,raise?17:43,50],'pad')
   for(const i of sides){
    box([32,12,i*28],[76,5,4],'steel')
    rod([face+6,12,i*26],[face+6,64,i*26],2.5)
   }
   feet=sides.map(i=>{
    const a=raise?.52*s:0,ankle=[hip[0]+travel,54+16-16*cos(a)+4*sin(a),width*i]
    const knee=ik(add(hip,0,0,8*i),ankle,40,39,[0,1,.13*i])
    return [knee,ankle,[face,70,width*i]]
   })
  }else if(calf){
   feet=sides.map(i=>{
    const angle=n===244&&i<0?0:.49*s
    const {ankle,toe}=foot(6,10*i,id==='calfPress'?2:0,0,angle)
    const knee=ik(add(hip,0,0,8*i),ankle,40,39,[1,1,0])
    return [knee,ankle,toe]
   })
   const pad=add(lerp(add(hip,0,0,8),feet[1][0],.8),0,11,-9.6)
   if(n===58){
    bar(pad)
    rod(add(pad,0,0,-16),add(pad,0,0,16),4,'pad')
    hands=sides.map(i=>add(pad,0,0,22*i))
   }else if(n===244){
    const grip=add(pad,0,3,10)
    props.push(['db',grip,[0,0,1],.75])
    hands=[add(hip,12,3,-21),grip]
   }else{
    box(pad,[14,8,37])
    box([22,1,0],[13,2,41],'steel')
    rod(add(pad,-26,-12,-21),add(pad,0,0,-21),3)
    hands=sides.map(i=>add(pad,0,8,17*i))
    for(const hand of hands)rod(hand,add(hand,0,-7),1.7,'dark')
   }
  }else if(lateral){
   yaw=72
   const out=n===828,a=(out?.07:.15)+(out?.69:.61)*(out?s:1-s)
   feet=sides.map(i=>{
    const k=add(hip,40*cos(a),0,(8+40*sin(a))*i)
    const ankle=add(k,0,-39),toe=add(ankle,16*cos(a),-4,i*16*sin(a))
    const pad=add(k,-6*cos(a)-(out?10:-10)*sin(a),0,((out?10:-10)*cos(a)-6*sin(a))*i)
    rod(add(pad,0,-9),add(pad,0,8),4.5,'pad')
    rod(add(pad,0,-9),add(pad,0,-43))
    box(add(ankle,6,-8),[26,3,19])
    rod(add(pad,0,-43),add(ankle,4,-8))
    return [k,ankle,toe]
   })
  }else{
   const curl=one('legCurl',627)
   if(curl&&n!==627)box(add(hip,31,10),[14,7,38])
   if(n===627)box([79,22,0],[6,44,38],'steel')
   feet=sides.map(i=>{
    const a=n===690&&i<0?0:mix(curl?-.14:0,1.43,curl?1-s:s)
    const k=add(hip,40,0,i*8),ankle=add(k,39*sin(a),-39*cos(a))
    const toe=add(ankle,16*cos(a)+4*sin(a),16*sin(a)-4*cos(a))
    if(n===627){
     const hook=lerp(ankle,k,.13)
     rod([79,12,i*9],hook,1.5,'accent')
     rod(ankle,hook,4.5,'dark')
    }else if(n!==690||i>0){
     const r=curl?-9:9,roller=add(lerp(ankle,k,.18),r*cos(a),r*sin(a))
     rod(add(roller,0,0,-7),add(roller,0,0,7),5,'pad')
     rod(add(roller,0,0,10*i),add(k,0,0,10*i))
     rod(add(k,0,0,10*i),add(k,-24,0,10*i))
    }
    return [k,ankle,toe]
   })
  }
  const arms=sides.map((i,j)=>{
   const h=hands?hands[j]:add(hip,11,4,i*23)
   if(!hands)rod(add(h,-10,0),add(h,8,0),1.8,'dark')
   return reach(add(sh,0,0,i*17),h,i)
  })
  return {sh,hip,head,arms,legs:feet,props,yaw,pitch}
 }
 if(one('squat','chairSquat','sumoSquat','bw_squatCalf','gobletSquat','kbGoblet','bbFrontSquat','bandSquat',64,102,248,249,288,298,481,550,687,721,748,875)){
  const wide=one('sumoSquat',550,875),single=n===687,front=one('bbFrontSquat',288),smith=n===721
  const width=wide?30:n===481?11:single?8:16
  const onSeat=one('chairSquat',102,249,288,687)
  const bottom=single?64:onSeat?57:wide?53:51
  const back=single?24:wide?19:smith?32:front?19:onSeat?27:23
  const calf=id==='bw_squatCalf'
  if(calf)q=ease(t/.31)*ease((.65-t)/.31)
  const rise=calf?.57*ease((t-.66)/.15)*ease((1-t)/.15):0
  feet=stance(width,wide?.59:single?0:.26,rise)
  const start=smith?-12:0
  hip=[mix(start,-back,q)+16*(1-cos(rise))+4*sin(rise),
   mix(standHeight(width)-(smith?1.5:0),bottom,q)+feet[1].ankle[1]-7,single?8:0]
  theta=smith?Math.asin((hip[0]-start)/-51):(.04+(front?.32:wide?.35:single?.65:.5)*q)
  if(single){
   feet[1]=foot(0,16)
   const a=.4+.58*q,k=add(hip,40*sin(a),-40*cos(a),-8)
   const f=add(k,39*sin(a-.16),-39*cos(a-.16))
   freeLeg=[k,f,add(f,15,6)]
  }
  if(onSeat){
   seat(-back-2,bottom-10,id==='chairSquat')
   if(id==='chairSquat')box([-back-23,60,0],[3,120,57],'wall')
  }
  if(smith)rack(start-9,84)
  arm=one(64,102,481,721,875)?'backBar':front?'frontBar':one(248,249)?'db':
    n===298?'kbPair':n===748?'band':n===550?'plie':one('kbGoblet','gobletSquat')?'goblet':'forward'
  if(wide||id==='bandSquat')yaw=62
 }else if(one(310,479,456)){
  // Hack sled runs parallel to the torso, with the plate under both feet.
  theta=-.52
  const start=add([-26,53,0],24*sin(theta),24*cos(theta))
  hip=lerp(start,[-26,53,0],s)
  feet=stance(n===479?8:16,.12)
  for(const f of feet){f.toe[1]+=2;f.ankle[1]+=2}
  box([8,1,0],[35,2,55],'steel')
  for(const i of sides){
   const rail=[-13,3,33*i]
   rod(rail,add(rail,168*sin(theta),168*cos(theta)),2.4)
   const pad=add(hip,51*sin(theta),51*cos(theta),i*16)
   box(add(pad,-4,9),[26,8,14])
   rod(add(pad,-12,6),add(hip,-12,0,i*16),5,'pad')
   rod(add(pad,-12,6),add(pad,-12,6,i*17),3)
   rod(add(pad,8,9),add(pad,18,4),2,'dark')
  }
  arm='sled'
 }else if(one('ref_Monster_Walk')){
  // Two small steps out, then trace the same path backward.
  const phase=t<.5?t*4:(1-t)*4
  const a=ease(phase),b=ease(phase-1)
  feet=[foot(26*b,-14-7*b,6*sin(PI*b),-.17,0,-.17),foot(26*a,14+7*a,6*sin(PI*a),.17,0,.17)]
  hip=[13*(a+b)-10,72-2*sin(phase*PI)**2,-6*sin(phase*PI)]
  theta=.31
  arm='clasp';yaw=56
 }else if(one('ref_Freehand_Jump_Squat','ref_Frog_Hops','ref_Split_Jump')){
  const frog=one('ref_Frog_Hops'),split=one('ref_Split_Jump')
  const phase=split?(2*t)%1:t
  const u=Math.min(1,Math.max(0,(phase-.35)/.30))
  const flight=4*u*(1-u),lift=flight*(split?14:frog?10:15)
  const bend=ease(phase/.21)*ease((.35-phase)/.14)+ease((phase-.65)/.14)*ease((1-phase)/.21)
  const rise=.39*ease((phase-.27)/.1)*ease((.73-phase)/.1)
  const width=split?11:frog?28:16
  const lead=split?(t<.5||t===1?1:-1)*(1-2*ease(u)):0
  // A short forward hop with a tracking camera retains ground contact
  // throughout takeoff and landing, advancing only during flight.
  const x=frog?25*(ease(u)-ease(phase)):0
  feet=sides.map(i=>foot(x+19*lead*i,width*i,lift,(frog?.54:.1)*i,rise+.46*Math.max(0,-i*lead),i*(frog?.63:.12)))
  const start=split?79:frog?75:standHeight(width)
  hip=[x-(split?7:frog?21:16)*bend+4*rise,start+lift+13*rise-(split?14:frog?24:21)*bend,0]
  theta=.045+(split?.1:frog?.74:.32)*bend
  arm=split?'hips':frog?'frog':'clasp'
  yaw=frog?57:26
 }else if(one('ref_Standing_Elevated_Quad_Stretch','ref_Standing_Hip_Flexors','ref_Knee_Circles','ref_Standing_Hamstring_and_Calf_Stretch','ref_Front_Leg_Raises','ref_Balance_Board')){
  arm='wall';wall=44
  if(one('ref_Standing_Elevated_Quad_Stretch')){
   feet=[foot(0,-11),foot(0,11)]
   feet[1].ankle=[-40,36,11];feet[1].toe=[-54,27.3,11]
   box([-55,11,11],[28,22,24])
   hip=[-5+6*hold,82+3*hold,-3]
   yaw=19
  }else if(one('ref_Standing_Hip_Flexors')){
   wall=40
   feet=[foot(-38,-11,0,0,.86),foot(14,11)]
   hip=[-12+11*hold,82-3*hold,0]
   arm='oneWall'
  }else if(one('ref_Knee_Circles')){
   const a=2*PI*(t<.5?t*2:2*(1-t))
   hip=[-5+3*cos(a),81+1.1*cos(a),3*sin(a)]
   feet=stance(12,.12);yaw=55
  }else if(one('ref_Standing_Hamstring_and_Calf_Stretch')){
   const a=.27+.43*hold
   feet=[foot(0,-10),foot(24,10)]
   feet[1].toe=add(feet[1].ankle,16*cos(a)+4*sin(a),16*sin(a)-4*cos(a))
   hip=[-6-6*hold,76+hold,-3]
   theta=.06+.39*hold
   arm='oneWall'
  }else if(one('ref_Front_Leg_Raises')){
   hip=[0,85.6,8]
   feet=stance(16)
   const a=.105+.72*s,b=a-.208
   const k=add(hip,40*sin(a),-40*cos(a),-8),f=add(k,39*sin(b),-39*cos(b))
   freeLeg=[k,f,add(f,16*cos(b+.103)+4*sin(b+.103),16*sin(b+.103)-4*cos(b+.103))]
   arm='sideWall';wall=null
   box([0,58,63],[46,116,4],'wall');yaw=123
  }else{
   const shift=sin(2*PI*t)
   props.push(['ball',[0,5,0],5,'dark'])
   box([0,12,0],[35,4,48])
   feet=stance(15)
   for(const f of feet){f.ankle[1]+=14;f.toe[1]+=14}
   hip=[-8,92,6*shift]
   theta=.17;arm='rail';wall=null;yaw=58
   rod([38,117,-32],[38,117,32],2,'dark')
   for(const i of sides)rod([38,2,32*i],[38,117,32*i],2)
  }
  if(wall){box([wall+6,77,0],[4,154,53],'wall');yaw=-Math.min(24,yaw)}
 }else if(one('forwardLunge','reverseLunge','dbLunge','splitSquat','dbSplit','kbSplit',55,67,96,186,231,259,440,724,819)){
  const split=one('splitSquat','dbSplit','kbSplit',724,819)
  const walk=one(67,96),reverse=one('reverseLunge','dbLunge',186,259,440)
  const front=split?1:ease(t/.26)*(walk?1:ease((1-t)/.26))
  const back=split?0:walk?ease((t-.74)/.26):0
  const stride=front-back
  const step=reverse?0:76*stride
  const stepH=n===259?11:0
  q=split?s:ease((t-.22)/.26)*ease((.78-t)/.26)
  // For walking lunges the camera translates to track the hips as the
  // trailing foot steps through. Both feet remain fixed during the descent.
  const x=reverse?0:walk?step*.5:step-38
  const f=foot(x,10,stepH+(reverse||split?0:9*sin(PI*front)))
  const b=foot(x-76*stride,n===186?-10+15*stride:-10,
    stepH*(1-stride)+(reverse?10*sin(PI*stride):walk?10*sin(PI*back):0),0,1.14*stride)
  if(n===819){
   b.ankle=[-38,32,-10]
   b.toe=add(b.ankle,-5,-15.7)
   const top=[-57,159,-10],loop=add(b.ankle,0,-5)
   for(const i of sides)rod(top,add(loop,0,0,i*6),1.3,'accent')
   rod(add(loop,0,0,-6),add(loop,0,0,6),2,'dark')
   rod(add(top,0,0,-13),add(top,0,0,13),2)
  }
  feet=[b,f]
  hip=[x-33*stride,85.8+stepH-9*stride-(27+stepH*.65)*q,0]
  theta=.035+(n===724?0:.115*q)
  arm=one(55,67,259,724)?'backBar':one('dbSplit','dbLunge',231)?'db':id==='kbSplit'?'goblet':'clasp'
  if(n===440){
   q=ease((t-.18)/.22)*ease((.82-t)/.22)
   hip[1]=85.8-9*stride-27*q
   theta=.035+1.005*q
   arm='pass'
  }
  if(n===724)rack(38-33-7,84)
  if(stepH)box([5,stepH/2,0],[33,stepH,50])
  if(n===186)yaw=50
 }else if(one('lateralLunge',63,'bandSideStep')){
  const band=id==='bandSideStep'
  if(band){
   const p=t<.5?2*t:2*(1-t),lead=ease(p*2),follow=ease(p*2-1)
   feet=[foot(0,-15+23*follow,5*sin(PI*follow)),foot(0,15+23*lead,5*sin(PI*lead))]
   hip=[-13,72,23*ease(p)-6*sin(2*PI*p)]
   theta=.34
  }else{
   const z=29*q,x=-15*q
   feet=stance(48,.15)
   hip=[x,7+sqrt(78.7**2-(40+z)**2-x*x),z]
   theta=.07+.5*q
   if(n===63)arm='backBar'
  }
  if(n!==63)arm='clasp'
  yaw=72
 }else if(one('wallSit')){
  q=hold
  feet=stance(12)
  hip=[-39,mix(75,52,q),0]
  box([-52,78,0],[4,156,70],'wall')
  arm='forward'
 }else if(one('calfRaise','bw_singleCalf',139,710,720,751,761,763)){
  const single=id==='bw_singleCalf',dorsi=n===720
  const angle=.59*ease(t/.42)*ease((1-t)/.42)
  feet=stance(single?16:11,0,dorsi?0:angle)
  if(dorsi)for(const f of feet){
   f.toe=add(f.ankle,16*cos(angle*.58)+4*sin(angle*.58),16*sin(angle*.58)-4*cos(angle*.58))
  }
  const shift=feet[1].ankle[0]
  hip=[shift+(dorsi?-7:0),feet[1].ankle[1]+(dorsi?78.4:78.8),single?8:0]
  if(single){
   const k=add(hip,0,-40,-8),a=add(k,-32,-sqrt(39**2-32**2))
   freeLeg=[k,a,add(a,8,-14)];arm='balance'
  }else arm=one(710,720,751)?'backBar':n===763?'db':n===139?'band':n===761?'pad':'relaxed'
  if(one(710,720)){
   hip[0]=dorsi?-7:1.5
   hip[1]-=dorsi?0:.3
   rack(hip[0]-9,123)
  }
  if(n===761){
   box([12,1,0],[17,2,41],'steel')
   for(const f of feet){f.toe[1]+=2;f.ankle[1]+=2}
   hip[1]+=2
   rack(0,120)
  }
  if(id==='calfRaise')box([0,52,-40],[22,104,4],'wall')
  yaw=19
 }else if(one('hamCurl','sideLegRaise','calfStretch','ref_Standing_Soleus_And_Achilles_Stretch',39,116,327,328,512,777)){
  if(!one('calfStretch','ref_Standing_Soleus_And_Achilles_Stretch')){
   hip=[0,85.9,8]
   feet=stance(16)
   const adduct=one(39,116),side=id==='sideLegRaise'||adduct,curl=one('hamCurl',777)
   const a=side?.09+.53*(adduct?1-s:s):curl?0:n===328?1.12*s:-.41*s
   const b=curl?-.10-1.51*s:side?a:n===328?-.10:-.1+a
   const k=side?add(hip,0,-40*cos(a),-8-40*sin(a)):add(hip,40*sin(a),-40*cos(a),-8)
   const ankle=side?add(k,0,-39*cos(a),-39*sin(a)):add(k,39*sin(b),-39*cos(b))
   const r=side?0:Math.min(0,b+.29)
   freeLeg=[k,ankle,add(ankle,16*cos(r)+4*sin(r),16*sin(r)-4*cos(r))]
   if(side||n===328){
    yaw=side?111:27
    box([0,58,63],[side&&!adduct?46:7,116,4],side&&!adduct?'wall':'steel')
    arm='sideWall'
   }else{wall=45;arm='wall'}
   if(one(39,116,327,328,512)){
    const anchor=adduct?[0,10,-82]:[n===328?-60:51,10,0]
    if(adduct||n===328)box(add(anchor,0,22),[6,64,6],'steel')
    props.push(['ball',anchor,4,'dark'])
    const point=lerp(ankle,k,.13)
    rod(ankle,point,4.7,'dark')
    rod(anchor,point,1.4,one(116,512)?'cable':'accent')
   }
   if(n===777){
    const roller=add(lerp(ankle,k,.17),-9*cos(b),-9*sin(b))
    rod(add(roller,0,0,-8),add(roller,0,0,8),5,'pad')
    rod(add(k,0,0,-11),add(roller,0,0,-11))
    rod(add(k,0,0,-11),[51,k[1],-11])
   }
  }else{
   const bent=id==='ref_Standing_Soleus_And_Achilles_Stretch'
   const a=mix(.28,.49,hold)
   feet=[foot(-30,-10),foot(bent?17:27,10)]
   hip=[-30+78.7*sin(a),7+78.7*cos(a)-(bent?7*hold:0),0]
   theta=.18+.13*hold
   arm='wall';wall=45
  }
  if(wall){box([wall+6,77,0],[4,154,53],'wall');yaw=-Math.min(24,yaw)}
 }else if(one('goodMorning','warmHinge','dbRdl','bbRdl','singleHinge','cablePullThrough','bbDeadlift','kbDeadlift',37,38,114,305,381,422,583,722,808,834)){
  const single=one('singleHinge',381),wide=one('kbDeadlift',808)
  const deep=one('bbDeadlift','kbDeadlift',114,422,583,808,834)
  const width=wide?30:single?16:one('cablePullThrough',38)?21:11
  feet=stance(width,wide?.6:.06)
  if(deep)q=1-s
  const endY=n===583?68:n===834?58.06:deep?wide?52.52:59.2:single?83:75
  const back=single?15:deep?wide?34:n===583?30:one('bbDeadlift',834)?37:32:28
  hip=[-back*q,mix(standHeight(width),endY,q),single?8:0]
  const angle=single?1.22:deep?wide?1.10:n===583?1.05:1.26:id==='warmHinge'?.78:1.03
  theta=mix(.035,angle,q)
  if(single){
   const a=.1+1.13*q,b=1.23*q**1.35
   const k=add(hip,-40*sin(a),-40*cos(a),-8)
   const f=add(k,-39*sin(a+.14),-39*cos(a+.14))
   freeLeg=[k,f,add(f,16*cos(b)-4*sin(b),-16*sin(b)-4*cos(b))]
  }
  arm=id==='warmHinge'?'hips':id==='goodMorning'?'clasp':n===305?'backBar':n===37?'band':
   one('cablePullThrough',38)?'through':id==='dbRdl'?'dbHinge':single?'single':'deadlift'
  if(wide)yaw=58
 }else if(one(66,250,797)){
  const step=29,ankleX=17
  box([22,step/2,0],[38,step,56],'wood')
  const h=ease(s/(n===797?.65:.9))
  const a=n===797?1.45*ease((s-.65)/.35):0
  // Lift the toe above the step edge before moving over the platform.
  const trail=foot(mix(-22,17,ease((h-.34)/.66)),-10,step*h+17*sin(PI*h))
  feet=[trail,foot(ankleX,10,step)]
  hip=[mix(-19,17,h),mix(85,114.6,h),0]
  if(n===797&&a>0){
   const x=40*sin(a),y=Math.min(78.6,40*cos(a)+39)
   feet[0]=foot(hip[0]+x,-10,hip[1]-y-7)
  }
  theta=.27-.24*h
  arm=n===66?'backBar':n===250?'db':'clasp'
 }else return

 // Length limits follow ankle motion. Avoid a straight, fully locked knee.
 for(let j=freeLeg?1:0;j<2;j++){
  const [x,y,z]=feet[j].ankle
  hip[1]=Math.min(hip[1],y+sqrt(Math.max(0,78.96**2-(hip[0]-x)**2-(hip[2]+sides[j]*8-z)**2)))
 }
 const legs=feet.map(({ankle,toe,pole},j)=>{
  if(freeLeg&&!j)return freeLeg
  const k=ik(add(hip,0,0,sides[j]*8),ankle,40,39,[1,0,pole])
  return [k,ankle,toe]
 })
 const sh=add(hip,51*sin(theta),51*cos(theta))
 const head=add(sh,20*sin(theta),20*cos(theta))
 const thorax=(x,y,z)=>add(sh,x*cos(theta)+y*sin(theta),y*cos(theta)-x*sin(theta),z)
 const handOnBar=arm==='frontBar'?thorax(9,1,0):thorax(-9,-2,0)
 if(arm==='backBar'||arm==='frontBar')bar(handOnBar)
 if(id==='bbFrontSquat')rack(-22,83)
 if(arm==='goblet'){
  const p=thorax(20,-8,0)
  if(id==='gobletSquat')props.push(['db',thorax(20,-16,0),[0,1,0],.84])
  else props.push(['kb',p,[0,-1,0],.9])
 }
 if(arm==='pad')box(add(sh,0,10),[22,8,47])
 if(one('bandSideStep','bandSquat','ref_Monster_Walk')){
  const wrap=sides.map((i,j)=>lerp(add(hip,0,0,8*i),legs[j][0],.72))
  for(const sign of sides)rod(...wrap.map((pt,j)=>add(pt,7*sign,0,4*sides[j])),2,'accent')
  for(const [j,pt] of wrap.entries())rod(add(pt,7,0,4*sides[j]),add(pt,-7,0,4*sides[j]),2,'accent')
 }
 const ropeDX=9-28*q,ropeGrip=add(sh,ropeDX,-sqrt(54**2-12**2-ropeDX**2))
 if(arm==='through'){
  const tail=[-100,10,0]
  box([-104,39,0],[5,78,7],'steel')
  props.push(['ball',tail,5,'dark'])
  const rope=add(ropeGrip,-12,-2)
  rod(tail,rope,1.5,n===38?'accent':'cable')
  for(const i of sides)rod(rope,add(ropeGrip,0,0,i*5),1.8,'dark')
 }
 // Preserve long arms under load. At the floor the plates are supported
 // directly below the hands. Rack and guide stops are fixed in world space.
 const handHalf=id==='kbDeadlift'||arm==='plie'?5:n===808?13:one(422,834)?29:22
 const gripX=arm==='plie'?sh[0]+9:one(422,834)?sh[0]:n===722?13:
  one('kbDeadlift',808)?10:id==='bbDeadlift'?12-2*q:sh[0]+11-13*q
 const gripY=sh[1]-sqrt(54**2-(gripX-sh[0])**2-(handHalf-17)**2)
 const grip=n===422?ik(sh,[-80,36,0],sqrt(54**2-12**2),99,[0,-1,0]):[gripX,gripY,0]
 if(arm==='deadlift'||arm==='plie'){
  if(id==='kbDeadlift'){
   props.push(['kb',grip,[0,-1,0],1])
  }else if(arm==='plie'){
   props.push(['db',add(grip,0,-10),[0,1,0],.9])
  }else if(n===114){
   rod(add(grip,0,0,-31),add(grip,0,0,31),1.8)
   const axle=[79,8,0]
   box([84,42,0],[6,84,11],'steel')
   props.push(['ball',axle,5,'dark'])
   rod(grip,axle,1,'cable')
  }else if(n===422){
   for(const i of sides){
    const pivot=[-80,36,39*i],end=add(grip,0,0,i*39)
    box([-80,18,i*39],[7,36,7],'steel')
    rod(pivot,end,2.6)
    rod(end,add(end,0,0,-i*20),1.9,'dark')
    rod(add(end,0,0,i*4),add(end,0,0,i*11),15,'dark')
   }
  }else if(n===834){
   for(const i of sides){
    const center=[grip[0],gripY-7,i*32]
    for(const j of sides){
     rod(add(center,j*22,0),add(center,j*22,0,-i*32),1.8)
     rod(add(center,j*22,0),add(center,j*10,0),1.8)
     rod(add(center,j*10,0),add(grip,j*10,0,i*handHalf),1.6)
    }
    rod(add(grip,-10,0,i*handHalf),add(grip,10,0,i*handHalf),1.5)
    rod(center,add(center,0,0,i*21),2.2)
    rod(add(center,0,0,i*11),add(center,0,0,i*17),14,'dark')
   }
  }else{
   bar(grip,n===808?21.8:id==='bbDeadlift'?21:14)
   if(n===583)rack(12,37)
   if(n===722)rack(gripX,33)
  }
 }
 if(arm==='pass'){
  // Pass under the front thigh after settling at the bottom. The return
  // exchange occurs in front at standing, so the loop has no hand jump.
  const low=ease((t-.394)/.106)*ease((.606-t)/.106)
  const high=ease((.105-t)/.105)+ease((t-.895)/.105)
  const bottom=add(hip,24,-16,8),top=add(hip,22,7)
  const hands=sides.map(i=>{
   const out=add(sh,5-16*q,-50,24*i)
   return lerp(lerp(out,bottom,low),top,high)
  })
  props.push(['kb',hands[t<=.5?0:1],[0,-1,0],.67])
  const arms=sides.map((i,j)=>reach(add(sh,0,0,i*17),hands[j],i))
  return {sh,hip,head,arms,legs,props,yaw:53,pitch:3}
 }
 const arms=sides.map(i=>{
  const shoulder=add(sh,0,0,17*i)
  if(arm==='forward'){
   const a=id==='wallSit'?0:1.22*(1-q)-.05*q
   return straight(shoulder,add(shoulder,54*cos(a),-54*sin(a)))
  }
  if(arm==='sled')return reach(shoulder,add(shoulder,17,4,-i),i,.1,-1,.46)
  if(arm==='rail')return reach(shoulder,[38,117,17*i],i,-.4,-1,.33)
  if(arm==='oneWall'&&i>0)return reach(shoulder,add(hip,3,6,13*i),i)
  if(arm==='frog'){
   const dz=-9*i,dx=18-15*Math.min(1,theta/.72)
   return straight(shoulder,add(shoulder,dx,-sqrt(54**2-dz**2-dx**2),dz))
  }
  if(arm==='wall'||arm==='oneWall')return reach(shoulder,[wall,129,17*i],i,-.3,-1,.25)
  if(arm==='sideWall'&&i>0)return reach(shoulder,[0,111,57],i,-1,-.1,.2)
  if(arm==='clasp')return reach(shoulder,thorax(22,-8,4*i),i,-.2,-1,.1)
  if(arm==='hips')return reach(shoulder,add(hip,3,6,12*i),i)
  if(arm==='frontBar'||arm==='backBar'){
   const front=arm==='frontBar'
   return reach(shoulder,add(handOnBar,0,0,i*(front?21:33)),i,front?1:-1,front?.1:-1,.1)
  }
  if(arm==='band'||arm==='kbPair'){
   const h=thorax(14,1,i*19)
   if(arm==='kbPair')props.push(['kb',h,[-.25,-1,.55*i],.79])
   else rod([8,1,i*9],h,1.5,'accent')
   return reach(shoulder,h,i,.08,-1,.1)
  }
  if(arm==='goblet')return reach(shoulder,thorax(20,-8,i*5),i,.1,-1,.2)
  if(arm==='deadlift'||arm==='plie')return straight(shoulder,add(grip,0,0,handHalf*i))
  if(arm==='through')return straight(shoulder,add(ropeGrip,0,0,i*5))
  if(arm==='balance')return straight(shoulder,add(shoulder,0,-21,i*sqrt(54**2-21**2)))
  const loaded=arm==='db'||arm==='dbHinge'||n===381&&i<0
  const dx=arm==='dbHinge'?10-14*q:loaded?0:3
  const dz=i*(arm==='db'?11:loaded?7:arm==='single'?9:4)
  const hand=add(shoulder,dx,-sqrt(54**2-dx**2-dz**2),dz)
  if(n===381&&i<0)props.push(['kb',hand,[0,-1,0],.8])
  else if(loaded)props.push(['db',hand,[1,0,0],.83])
  return straight(shoulder,hand)
 })
 if(n===456){
  // Rotate body, carriage and footplate together onto the reclined rail.
  const c=cos(.53),u=sin(.53)
  const turn=([x,y,z])=>[x*c-y*u,23+x*u+y*c,z]
  props.length=0
  const rod2=(p,q,r,color)=>rod(turn(p),turn(q),r,color)
  for(let j=-4;j<=5;j++)rod2([j*4,0,-28],[j*4,0,28],2,'pad')
  for(const i of sides){
   rod2([-13,3,i*33],[-97,149,i*33],2.6,'steel')
   const pad=add(sh,0,0,i*16)
   rod2(add(pad,-10,7),add(hip,-12,0,i*16),5,'pad')
   rod2(add(pad,-10,7),add(pad,-10,7,i*17),3,'steel')
   rod2(add(pad,-4,9),add(pad,12,8),5,'pad')
   rod2(add(pad,8,9),add(pad,18,4),2,'dark')
   for(const v of [[-13,3,i*33],[-97,149,i*33]]){
    const corner=turn(v)
    rod(corner,[corner[0],1,corner[2]],2)
   }
  }
  return {sh:turn(sh),hip:turn(hip),head:turn(head),arms:arms.map(row=>row.map(turn)),legs:legs.map(row=>row.map(turn)),props,yaw,pitch}
 }
 return {sh,hip,head,arms,legs,props,yaw,pitch}
})
