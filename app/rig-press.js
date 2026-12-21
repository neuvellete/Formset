// Floor, wall and incline work. Solve the joints in world space so switching
// camera angles never moves the support points or changes the working side.
;(window.formsetRigs ??= []).push(function press3d(d,t,R){
 const {id}=d,{s,hold,ease,add,ik,sub,plus,mul,unit,lerp}=R
 const {cos,sin,PI,sqrt,asin,atan2}=Math
 const sides=[-1,1],props=[]
 const is=(...names)=>names.includes(id)
 const on=(a,b)=>ease((t-a)/(b-a))
 const arc=(a,b,c,e)=>on(a,b)*(1-on(c,e))
 const along=(p,dir,n)=>plus(p,mul(dir,n))
 const vec=(p,length,a)=>add(p,length*cos(a),length*sin(a))
 const span=(len,y)=>sqrt(Math.max(0,len*len-y*y))
 const hipLeg=(h,a,toe)=>[lerp(h,a,40/79),a,toe]
 const palms=(start,wrist,side,bend=.5,pole=[-1,.18,side*bend])=>
  [ik(start,wrist,27,27,pole),wrist,add(wrist,10,-1.4)]
 const pack=(sh,hip,arms,legs,yaw=28,pitch=13,axis=[0,0,1],head=along(sh,unit(sub(sh,hip)),20))=>
  ({sh,hip,head,axis,arms,legs,props,yaw,pitch})
 const foot=(toe,x)=>add(toe,x,span(16.5,x))
 const forearm=(p,z=0)=>[p,add(p,27,-.8,z),add(p,37,-2,z)]
 if(is('pushup','closePush','kneePush','inclinePush','wallPush','bw_release',
  'ref_Decline_Push_Up','ref_Incline_Push_Up_Wide','ref_Incline_Push_Up_Close_Grip',
  'ref_Clock_Push_Up','ref_Push_Up_Wide','ref_Isometric_Wipers','ref_Push_Up_to_Side_Plank',
  'ref_Push_Ups_With_Feet_On_An_Exercise_Ball')){
  const knee=id==='kneePush',wall=id==='wallPush',incline=id.includes('Incline_Push_Up')||id==='inclinePush'
  const close=is('closePush','ref_Incline_Push_Up_Close_Grip'),wide=id.endsWith('_Wide')||id==='ref_Isometric_Wipers'
  const ball=id==='ref_Push_Ups_With_Feet_On_An_Exercise_Ball',decline=id==='ref_Decline_Push_Up'
  const release=id==='bw_release',wiper=id==='ref_Isometric_Wipers',clock=id==='ref_Clock_Push_Up'
  const turn=id==='ref_Push_Up_to_Side_Plank'
  const down=release?arc(.01,.36,.64,.99):wiper?arc(.01,.26,.74,.99):turn?arc(.01,.16,.18,.33):clock?arc(.18,.48,.54,.82):s
  const lift=release?arc(.39,.49,.51,.61):0
  const roll=turn?PI/2*arc(.34,.66,.68,1):0
  const shift=wiper?8*(arc(.24,.34,.36,.50)-arc(.50,.64,.66,.76)):0
  const width=wide?31:close?12:21
  let toe=[-63,3,0],ank=foot(toe,-9+13*down),height=56-29*down
  let palm=[44,4.6,0]
  if(wall){
   toe=[-24,3,0];ank=[-40,7,0];palm=[53,124,0]
   height=7+130*cos(.33+.24*down)
   props.push(['box',[60,82,0],[5,164,82],'wall'])
  }else if(incline){
   toe=[-61,3,0];ank=foot(toe,-11+6*down);height=105-26*down
   palm=[49,61.6,0]
   props.push(['box',[62,54,0],[41,6,85],'pad'])
   for(const x of [48,76])for(const z of [-34,34])props.push(['box',[x,25.5,z],[5,51,5],'steel'])
  }else if(decline){
   toe=[-65,37,0];ank=foot(toe,-5+6*down);palm=[55,4.6,0]
   props.push(['box',[-65,16,0],[36,32,47],'dark'],['box',[-65,33,0],[36,2,47],'pad'])
  }else if(ball){
   // Keep the shins over a 60-unit diameter ball through the press.
   ank=[-72,65+5*down,0];toe=add(ank,-15,-7);palm=[51,4.6,0]
   props.push(['ball',[-57,30,0],30,'steel'])
  }else if(knee){
   ank=[-40,6.5,0];palm=[30,4.6,0];height=56-27*down
  }else if(release)height=56-42*down
  else if(turn){
   height+=13*sin(roll)
  }
  const length=knee?91:130
  let theta=asin((height-ank[1])/length),footOffset
  if(turn&&roll>0){
   // Pivot the shoes onto the outer edge of the supporting foot.
   footOffset=mul(unit(lerp([9,-span(16.5,9),0],[0,-3,16],sin(roll))),16.5)
   const lower=sub([-63,3,-8],footOffset)
   theta=asin((height-lower[1])/Math.hypot(length,8*sin(roll)))-atan2(8*sin(roll),length)
   ank=add(lower,-8*sin(theta)*sin(roll),8*cos(theta)*sin(roll),8*cos(roll))
  }
  const ax=[-sin(theta)*sin(roll),cos(theta)*sin(roll),cos(roll)]
  const sh=add(vec(ank,length,theta),0,0,shift)
  const hip=lerp(sh,ank,51/length)
  const legs=sides.map(i=>{
   const base=along(hip,ax,8*i),a=along(ank,ax,8*i)
   if(knee){const low=add(a,-38.95,2);return [a,low,add(low,-15.7,-5)]}
   const tip=footOffset?plus(a,footOffset):add(toe,0,0,8*i)
   return hipLeg(base,a,tip)
  })
  const arms=sides.map(i=>{
   const start=along(sh,ax,17*i)
   const step=clock&&i===1?arc(.01,.17,.83,.99):0
   const wrist=add(palm,7*step-1.5*lift,5*sin(PI*step)+8*lift,i*(width+4*step))
   if(turn&&i===1&&roll>0){
    const r=roll*2,len=51.4+2.2*sin(roll)
    const dest=add(start,-8*(1-sin(roll)),-len*cos(r)+4*sin(r),4*cos(r)+len*sin(r))
    const arm=palms(start,dest,1,.57,[-1,.28,.57])
    arm[2]=vec(dest,10,roll-.14)
    return arm
   }
   const pole=wall?[-.2,-1,.45*i]:incline?[-1,-.6,i*(wide?1:close?.15:.55)]:[-1,.28+1.1*lift,i*(wide?1.4:close?.24:.57)]
   const out=palms(start,wrist,i,0,pole)
   if(wall)out[2]=add(wrist,1.5,10)
   return out
  })
  return pack(sh,hip,arms,legs,wall?-24:wide||wiper?43:27,turn?22:14,ax)
 }
 if(is('pikePush','ref_Butt_Ups','ref_Body_Up','plank','bw_kneePlank','bw_upDown','mountainClimber','bw_shoulderTap')){
  const pike=id==='pikePush',hipPike=id==='ref_Butt_Ups',triceps=id==='ref_Body_Up'
  const knee=id==='bw_kneePlank',plank=id==='plank',tap=id==='bw_shoulderTap',climb=id==='mountainClimber',up=id==='bw_upDown'
  const spread=tap||up?18:8
  const legLen=span(79,spread-8)
  const toe=[pike?-32:triceps?-72:-63,3,0]
  let a=foot(toe,-7),sh,hip
  const high=up?arc(.205,.40,.53,.705):triceps?s:1
  const el=[59,5.5,0]
  if(pike){
   sh=[40+21*s,55-22*s,0]
   hip=ik(a,sh,79,51,[0,1,0])
  }else if(hipPike||knee){
   const q=hipPike?s:1-hold
   sh=vec(el,27,PI/2+q*(knee?.62:.72))
   const anchor=knee?add(el,-span(91,27-.9),1):[59-span(130,32.5-a[1]),a[1],0]
   a=anchor;hip=ik(a,sh,knee?40:79,51,[0,1,0])
  }else if(plank){
   sh=add(el,0,27)
   const angle=asin((32.5-6.5)/91)*(1-hold)+asin((32.5-a[1])/130)*hold
   hip=vec(sh,-51,angle)
   const k=vec(hip,-40,angle)
   a=add(k,-span(39,a[1]-k[1]),a[1]-k[1])
   const legs=sides.map(i=>[add(k,0,0,8*i),add(a,0,0,8*i),add(a,7,3-a[1],8*i)])
   return pack(sh,hip,sides.map(i=>forearm(add(el,0,0,i*17))),legs)
  }else{
   const height=32.5+(triceps?16.1:24.5)*high
   const lean=tap?arc(0,.19,.81,1):0
   sh=[a[0]+span(legLen+51,height-a[1]),height,-4*lean]
   hip=lerp(sh,a,51/(legLen+51))
   if(climb){
    // Give the knee clearance beneath the pelvis during the drive.
    hip=vec(a,79,asin((height-a[1])/130)+.155*sin(PI*2*t)**2)
    sh=add(hip,span(51,height-hip[1]),height-hip[1])
   }
  }
  const legs=sides.map(i=>{
   const base=add(hip,0,0,i*8),ank=add(a,0,0,spread*i)
   if(knee)return [ank,add(ank,-39,1.5),add(ank,-54.8,-3)]
   if(climb&&i===(t<.5?1:-1)){
    const q=sin(PI*2*t)**2,foot=add(ank,62*q,8*q)
    const kn=ik(base,foot,40,39,[0,-1,0])
    return [kn,foot,add(foot,7,-span(16.5,7))]
   }
   return hipLeg(base,ank,add(toe,0,0,spread*i))
  })
  const arms=sides.map(i=>{
   const start=add(sh,0,0,17*i)
   if(hipPike||knee)return forearm(add(el,0,0,17*i))
   if(pike)return palms(start,[51,4.6,21*i],i,.55)
   if(tap&&i===1){
    const q=arc(.08,.43,.57,.92)
    const hand=lerp([53,4.6,17],add(sh,3,-11,-12),q)
    hand[1]+=7*sin(PI*q)
    const arm=palms(start,hand,i,.32,[-1,-1.7*q,.32])
    arm[2]=add(hand,10*(1-q),-1+6*q,-8*q)
    return arm
   }
   if(triceps||up){
    const q=triceps?0:i>0?arc(.04,.20,.54,.70):arc(.21,.38,.71,.88)
    const x=triceps?77:57
    const hand=[x+(triceps?0:27*(1-q)),4.6+6*sin(PI*q),i*17]
    return palms(start,hand,i,.02,[-1,-.9,.015*i])
   }
   return palms(start,[53,4.6,i*17],i,.18)
  })
  return pack(sh,hip,arms,legs,tap?47:up?33:23,tap?5:12)
 }
 if(is('sidePlank','bw_sideDip')){
  // Stack the lower shoulder over the anchored elbow at full extension.
  const a=Math.atan2(17,51),angle=.279
  const ankle=[-69,13,0],peak=vec(ankle,130,angle)
  const el=add(peak,17*sin(angle),-27-17*cos(angle))
  const q=id==='sidePlank'?hold:1-s
  const legAngle=asin((id==='sidePlank'?2:10)/79*(1-q)+sin(angle)*q)
  const hip=vec(ankle,79,legAngle)
  const bottom=ik(hip,el,Math.hypot(51,17),27,[0,1,0])
  const theta=atan2(bottom[1]-hip[1],bottom[0]-hip[0])+a
  const ax=[-sin(theta),cos(theta),0]
  const sh=along(bottom,ax,17),upper=along(sh,ax,17)
  const hand=add(along(hip,ax,15),6,0,5)
  const arms=[[el,add(el,0,-.8,27),add(el,0,-2,37)],
   [ik(upper,hand,27,27,[0,1,.45]),hand,add(hand,-7,-2,5)]]
  const legs=sides.map(i=>{
   const p=along(ankle,ax,8*i)
   return hipLeg(along(hip,ax,8*i),p,add(p,0,3-ankle[1]+8*ax[1],16.3))
  })
  return pack(sh,hip,arms,legs,22,11,ax)
 }
 if(is('birdDog','donkeyKick','bearHold','bw_hipExtension','flex_rock',
  'ref_Hip_Circles_prone','ref_All_Fours_Quad_Stretch','ref_Childs_Pose','ref_Kneeling_Forearm_Stretch',
  'ref_Ab_Roller','ref_Barbell_Ab_Rollout___On_Knees')){
  const bird=id==='birdDog',bear=id==='bearHold',circle=id==='ref_Hip_Circles_prone'
  const child=id==='ref_Childs_Pose',stretch=id==='ref_Kneeling_Forearm_Stretch',rock=child||stretch||id==='flex_rock'
  const bar=id==='ref_Barbell_Ab_Rollout___On_Knees',wheel=bar||id==='ref_Ab_Roller'
  const z=child?13:8,anchor=[-15,6,0],reach=child?hold:s
  let hip=[-15,46+(bear?4*hold:0),0],sh=add(hip,span(51,12),12)
  let hand=[sh[0],4.6,0],width=17
  if(rock){
   hip=vec(anchor,span(40,z-8),PI/2+(child?1.13:stretch?.32:.73)*reach)
   hand[0]+=(child?16:0)*reach
   sh=ik(hip,hand,51,53.45,[0,1,0])
  }else if(wheel){
   hip=vec(anchor,40,PI/2-.40*s)
   hand=[35+36*s,11,0]
   width=bar?18:11
   sh=ik(hip,hand,51,span(53.7,17-width),[0,1,0])
   if(bar)props.push(['bar',hand,[0,0,1],48,11])
   else props.push(['rod',add(hand,0,0,-4),add(hand,0,0,4),11,'dark'],
    ['rod',add(hand,0,0,-15),add(hand,0,0,15),1.5,'steel'])
  }else if(bear)sh=add(hip,span(51,58-hip[1]),58-hip[1])
  const moving=t<.5?1:-1
  const phase=.5-.5*cos(4*PI*t),ex=bird?phase:s
  const arms=sides.map(i=>{
   const start=add(sh,0,0,i*17)
   if(bird&&i===moving){
    const ang=-PI/2+(PI/2+.16)*ex
    const wrist=vec(start,53.4,ang)
    return [ik(start,wrist,27,27,[sin(ang),-cos(ang),.16*i]),wrist,vec(wrist,10,-.14+.30*ex)]
   }
   const arm=palms(start,add(hand,0,0,width*i),i,.16)
   if(stretch)arm[2]=add(arm[1],3,-1.4,9*i)
   return wheel?arm.slice(0,2):arm
  })
  const legs=sides.map(i=>{
   const kn=add(anchor,0,0,i*z),base=add(hip,0,0,i*8)
   if(bear){
    const toe=[-44,3,i*z],ank=foot(toe,-8)
    return [ik(base,ank,40,39,[1,-1,0]),ank,toe]
   }
   if(id==='bw_hipExtension'&&i===1){
    const ang=-PI+asin((46-15)/79)*(1-ex)
    const ank=vec(base,79,ang)
    return hipLeg(base,ank,add(ank,-11.3,-12))
   }
   if((bird&&i===-moving)||(id==='donkeyKick'&&i===1)){
    const thigh=-PI/2*(1+ex),k=vec(base,40,thigh)
    const shin=bird?-PI-.045-.07*sin(PI*ex)+.045*ex:thigh-PI/2-.045*(1-ex)
    const ank=vec(k,39,shin)
    return [k,ank,vec(ank,16.5,bird?PI+.245:shin+.29-1.84*ex)]
   }
   if(circle&&i===1){
    const q=arc(0,.12,.88,1),ang=2*PI*(t<=.5?on(.12,.5):1-on(.5,.88))
    const delta=mul(unit([-.44-.23*cos(ang),-1,.47+.23*sin(ang)]),40)
    const k=plus(base,mul(unit(lerp([0,-40,0],delta,q)),40))
    const shin=atan2(k[1]-base[1],k[0]-base[0])-PI/2-.045
    const ank=vec(k,39,shin)
    return [k,ank,vec(ank,16.5,shin+.32)]
   }
   const bend=id==='ref_All_Fours_Quad_Stretch'&&i===1?.96*s:0
   const ank=vec(kn,39,PI-.045-bend)
   return [kn,ank,vec(ank,16.5,PI+.245-bend)]
  })
  return pack(sh,hip,arms,legs,circle?-35:bird?14:23,bird?19:14)
 }
 if(is('proneY','proneW','reverseAngel','bw_proneT','bw_latPull','ref_Superman')){
  const sweep=id==='reverseAngel',w=id==='proneW',pull=id==='bw_latPull',fly=id==='ref_Superman'
  const hip=[-11,11.5,0],sh=vec(hip,51,.025+(fly?.07*s:0))
  const legs=sides.map(i=>{
   const start=add(hip,0,0,i*8),ank=vec(start,79,PI+.052-(fly?.16*s:0))
   return hipLeg(start,ank,add(ank,-15.9,-4.3))
  })
  // Sweep across the plane of the back. Bend both elbows symmetrically
  // for the W and the pull, finishing with upper arms by the ribs.
  const arms=sides.map(i=>{
   const start=add(sh,0,0,i*17)
   const theta=sweep?PI-.09-2.80*s:w?2.15:pull?.42+2.21*s:id==='proneY'?.66:fly?.22:PI/2
   const phi=w?.4:pull?.42-.34*s:theta
   const y=sweep?11:5.5+(fly?13:8)*s
   const mid=sweep?12:8.2+(fly?8:7)*s
   const seg=(p,len,h,a)=>add(p,span(len,h-p[1])*cos(a),h-p[1],span(len,h-p[1])*sin(a)*i)
   const elbow=seg(start,27,mid,theta),wrist=seg(elbow,27,y,phi)
   return [elbow,wrist,seg(wrist,10,y-1.5,phi)]
  })
  return pack(sh,hip,arms,legs,16,sweep||pull||w?53:39)
 }
 if(is('ref_Exercise_Ball_Pull_In','ref_Suspended_Reverse_Crunch')){
  const ball=id==='ref_Exercise_Ball_Pull_In'
  const sh=[56,58,0],hip=vec(sh,-51,(ball?-.025:.235)-.55*s)
  const ank=[hip[0]-span(79,hip[1]-(ball?60:28)) + 45*s,ball?60+8*s:28+14*s,0]
  const legs=sides.map(i=>{
   const start=add(hip,0,0,8*i),a=add(ank,0,0,8*i),toe=add(a,-15,-7)
   if(!ball){
    props.push(['rod',a,[-70,127,i*8],1.2,'cable'],
     ['rod',add(a,2,-5),add(toe,-2,-3),2,'accent'])
   }
   return [ik(start,a,40,39,[.3,-1,0]),a,toe]
  })
  if(ball)props.push(['ball',add(ank,10-41*s+34*s*s,-33-8*s),27,'steel'])
  return pack(sh,hip,sides.map(i=>palms(add(sh,0,0,17*i),[56,4.6,i*17],i,.3)),legs,23,16)
 }
 if(id==='ref_Suspended_Push_Up'){
  const ankle=[-49,10,0],theta=.83-.26*s
  const len=51+span(79,15),sh=vec(ankle,len,theta),hip=lerp(sh,ankle,51/len)
  const arms=sides.map(i=>{
   const wrist=[84,79,i*23],start=add(sh,0,0,i*17)
   props.push(['rod',[118,172,17*i],wrist,1.4,'cable'],
    ['rod',add(wrist,0,0,-7),add(wrist,0,0,7),2,'accent'])
   return [ik(start,wrist,27,27,[-1,-1,.54*i]),wrist]
  })
  const legs=sides.map(i=>hipLeg(add(hip,0,0,8*i),add(ankle,0,0,23*i),[-34,3,23*i]))
  return pack(sh,hip,arms,legs)
 }
 if(id==='ref_Alternating_Renegade_Row'){
  const ankle=[-63,17.9,0],legLen=span(79,16)
  const sh=add(ankle,span(51+legLen,75-ankle[1]),75-ankle[1])
  const hip=lerp(sh,ankle,51/(51+legLen))
  const arms=sides.map(i=>{
   const q=i===(t<.5?1:-1)?sin(2*PI*t)**2:0
   const wrist=add(sh,-18*q,-52+42*q,i*(20+5*q))
   props.push(['kb',wrist,[0,-1,0]])
   return [ik(add(sh,0,0,i*17),wrist,27,27,[-1,.6,.26*i]),wrist]
  })
  const legs=sides.map(i=>hipLeg(add(hip,0,0,8*i),add(ankle,0,0,24*i),[-56,3,24*i]))
  return pack(sh,hip,arms,legs,32,16)
 }
 if(id==='ref_Lying_Prone_Quadriceps'){
  const hip=[-11,12,0],sh=vec(hip,51,.026)
  const kn=add(hip,-span(40,3),-3,8),ank=vec(kn,39,1.59-1.04*hold)
  const legs=[hipLeg(add(hip,0,0,-8),[-89.9,7.3,-8],[-105.8,3,-8]),
   [kn,ank,vec(ank,16.5,1.92-1.04*hold)]]
  const start=add(sh,0,0,17),wrist=along(start,unit(sub(ank,start)),53)
  const arms=[palms(add(sh,0,0,-17),add(sh,35,-8,-23),-1,0,[0,0,-1]),
   [ik(start,wrist,27,27,[0,1,.75]),wrist,along(wrist,unit(sub(ank,wrist)),10)]]
  return pack(sh,hip,arms,legs,17,29)
 }
 // Overhead pulls, supported raises and dips. The bar is the fixed
 // reference. The whole body moves relative to the hand contact points.
 if(is('ref_Band_Assisted_Pull_Up','ref_Chin_Up','ref_Pullups','ref_Hanging_Leg_Raise',
  'ref_Scapular_Pull_Up','ref_V_Bar_Pullup','ref_Dips___Chest_Version',
  'ref_Dips___Triceps_Version','ref_Knee_Hip_Raise_On_Parallel_Bars')){
  const knees=id==='ref_Knee_Hip_Raise_On_Parallel_Bars',dip=knees||id.startsWith('ref_Dips_')
  const band=id==='ref_Band_Assisted_Pull_Up',chin=id==='ref_Chin_Up',v=id==='ref_V_Bar_Pullup'
  const raise=id==='ref_Hanging_Leg_Raise',scap=id==='ref_Scapular_Pull_Up'
  const lean=id==='ref_Dips___Chest_Version',q=scap||raise?0:v?sin(2*PI*t)**2:s
  const w=dip?23:v?10:chin?17:24,h=dip?115:212
  const sh=dip?[3+(knees?0:15*q),168-(knees?0:21*q),0]:
   [-5-10*q,159+44*q+(scap?4*s:0),v?10*sin(2*PI*t)*q:0]
  const hip=vec(sh,-51,PI/2+(dip?-(lean?.26+.13*q:knees?0:.13*q):.06*q))
  if(!dip)props.push(['rod',[0,h+(v?10:0),-48],[0,h+(v?10:0),48],2,'steel'])
  const arms=sides.map(i=>{
   const wrist=[0,h,i*w],start=add(sh,0,scap?-4*s:0,i*17)
   if(dip)props.push(['rod',[-33,h,w*i],[28,h,w*i],2.3,'steel'],
    ['rod',[-31,1,w*i],[-31,h,w*i],2.6,'dark'])
   if(v)props.push(['rod',[0,h+10,0],[0,h,10*i],2,'steel'],
    ['rod',[-11,h,i*w],[11,h,i*w],2,'accent'])
   const pole=dip?[-1,-.4,i*(lean?.46:.15)]:[-.32,-1,i*(chin?.19:v?1.6-.92*q:.42)]
   return [ik(start,wrist,27,27,pole),wrist]
  })
  const legs=sides.map(i=>{
   const base=add(hip,0,0,i*8)
   const a=-PI/2+(raise?1.52*s:knees?.45+1.08*s:band?.35:.05)
   const kn=vec(base,40,a),b=a-(raise?.17:knees?1.42:band?1.16:dip?.61:.18)
   const ank=vec(kn,39,b)
   if(band&&i===1){
    for(const j of [-1,1])props.push(['rod',[0,h,9+2*j],add(kn,0,-6,6*j),1.25,'cable'])
    props.push(['rod',add(kn,0,-6,-6),add(kn,0,-6,6),1.35,'cable'])
   }
   return [kn,ank,vec(ank,16.5,b+1.02)]
  })
  const pose=pack(sh,hip,arms,legs,raise||knees?19:band?42:35,6)
  // In a scapular pull the shoulder girdle stays under straight arms.
  if(scap)pose.shoulderRoot=[sh[0],159,0]
  return pose
 }
 if(id==='ref_Dip_Machine'){
  const hip=[-5,54,0],sh=add(hip,0,51)
  props.push(['box',[5,40,0],[47,6,37],'pad'],['box',[-21,79,0],[7,62,29],'pad'],
   ['box',[0,18.5,0],[14,37,27],'dark'])
  const arms=sides.map(i=>{
   const shoulder=add(sh,0,0,17*i),el=add(shoulder,0,-span(27,6),6*i)
   const hand=vec(el,27,-1.29*s)
   props.push(['rod',add(hand,-7),add(hand,8),2,'steel'],['rod',add(hand,8),[42,5,i*23],2,'dark'])
   return [el,hand]
  })
  const legs=sides.map(i=>{
   const base=add(hip,0,0,i*8),ank=[42,7,i*13]
   return [ik(base,ank,40,39,[1,1,0]),ank,add(ank,16,-4)]
  })
  return pack(sh,hip,arms,legs,41)
 }
 if(is('ref_Inverted_Row','ref_Inverted_Row_with_Straps')){
  const straps=id.endsWith('Straps'),ank=[69,7,0],angle=(straps?.54:.285)+.29*s
  const sh=vec(ank,130,PI-angle),hip=lerp(sh,ank,51/130)
  const start=vec(ank,130,PI-(straps?.54:.285))
  // Meet the bar at upper chest height with the torso held rigid.
  const hand=add(start,straps?26:18,straps?46:50)
  if(!straps)props.push(['rod',add(hand,0,0,-54),add(hand,0,0,54),2,'steel'])
  const arms=sides.map(i=>{
   const h=add(hand,0,0,i*21),base=add(sh,0,0,i*17)
   if(straps)props.push(['rod',h,add(h,48,72),1.5,'cable'],['rod',add(h,-8),add(h,8),2,'steel'])
   return [ik(base,h,27,27,[1,-1,.45*i]),h]
  })
  const legs=sides.map(i=>hipLeg(add(hip,0,0,i*8),add(ank,0,0,i*8),add(ank,10.5,12.7,i*8)))
  return pack(sh,hip,arms,legs,24,16)
 }
 if(is('ref_Body_Tricep_Press','ref_Suspended_Fallout')){
  const fallout=id==='ref_Suspended_Fallout',ank=[-59,9,0]
  const theta=fallout?1.16-.28*s:.90+.22*s
  const sh=vec(ank,130,theta),hip=lerp(sh,ank,51/130)
  const anchor=[-57,197,0],hand=fallout?ik(sh,anchor,53.5,124,[1,0,0]):[51,119,0]
  if(!fallout)props.push(['rod',add(hand,0,0,-45),add(hand,0,0,45),2.3,'steel'])
  const arms=sides.map(i=>{
   const wrist=add(hand,0,0,19*i)
   if(fallout)props.push(['rod',add(anchor,0,0,i*19),wrist,1.25,'cable'],
    ['rod',add(wrist,0,0,-8),add(wrist,0,0,8),2,'accent'])
   return [ik(add(sh,0,0,17*i),wrist,27,27,[1,-1,.25*i]),wrist]
  })
  const legs=sides.map(i=>hipLeg(add(hip,0,0,i*8),add(ank,0,0,i*8),add(ank,15.4,-6,i*8)))
  return pack(sh,hip,arms,legs,22,11)
 }
 if(id==='ref_Kettlebell_Halo'){
  const hip=[0,85,0],sh=add(hip,0,51),a=2*PI*ease(t<.5?2*t:2-2*t)
  const circle=sin(a/2),rise=ease(circle*1.75)
  const bell=add(sh,(22-4*circle**2)*cos(a),2+40.5*rise,8.5*sin(a))
  props.push(['kb',bell,[cos(a/2)*cos(a/2),rise,0],.9])
  const arms=sides.map(i=>{
   const hand=add(bell,0,0,5.5*i),base=add(sh,0,0,17*i)
   const lift=ease((bell[1]-142)/24)
   return [ik(base,hand,27,27,[.48*lift,-1+1.1*lift,i*2.17]),hand]
  })
  const legs=sides.map(i=>{
   const base=add(hip,0,0,8*i),ank=[0,7,15*i]
   return [ik(base,ank,40,39,[1,0,.22*i]),ank,add(ank,15.5,-4,i*4)]
  })
  return pack(sh,hip,arms,legs,27,19)
 }
 if(id==='ref_Kettlebell_Figure_8'){
  const hip=[-22.84,58.47,0],sh=vec(hip,51,.14)
  const x=ik(add(hip,0,0,8),[0,7,46.52],40,39,[1,0,.35])[0]
  const a=2*PI*t,bell=[x-24.75*sin(2*a),40.51+8.5*Math.abs(sin(a)),46*sin(a)]
  props.push(['kb',bell,[0,-1,0],.75])
  const arms=sides.map(i=>{
   // Both hands meet between the knees. The free hand circles back
   // outside the thigh while its partner carries the kettlebell.
   const active=i===(t<.5?1:-1),q=(i>0?t:t+.5)%1
   const phi=PI*(q<=.5?2*q:2-2*q)
   const wrist=active?add(bell,0,0,i*4):
    [x-24.75*sin(2*phi),40.51+8.5*sin(phi),i*(4+46*sin(phi))]
   const start=add(sh,0,0,i*17)
   return [ik(start,wrist,27,27,[-1.06,.96,i*(1.1+.13*sin(2*phi))]),wrist]
  })
  const legs=sides.map(i=>{
   const base=add(hip,0,0,8*i),ank=[0,7,i*46.52]
   return [ik(base,ank,40,39,[1,0,.35*i]),ank,add(ank,14,-4,i*7.7)]
  })
  return pack(sh,hip,arms,legs,66,6)
 }
 if(id==='ref_Spider_Crawl'){
  // A tracking view holds the trunk over the same patch of screen
  // while opposing limbs reach ahead in turn.
  const sh=[52,54,0],hip=vec(sh,-51,.18)
  const arms=sides.map(i=>{
   const lift=Math.max(0,sin(2*PI*t)*i)
   const wrist=[52-14*i*cos(2*PI*t),4.6+7*lift,20*i]
   return palms(add(sh,0,0,17*i),wrist,i,.41)
  })
  const legs=sides.map(i=>{
   const reach=(1+i*cos(2*PI*t))/2,lift=Math.max(0,-sin(2*PI*t)*i)
   const ankle=[-71+78*reach,17.9+9*lift,i*(12+19*reach)]
   const base=add(hip,0,0,8*i)
   return [ik(base,ankle,40,39,[.45,-1,.68*i]),ankle,add(ankle,7,-14.9)]
  })
  return pack(sh,hip,arms,legs,36,24)
 }
 if(is('ref_Burpees','ref_Inchworm')){
  const burpee=id==='ref_Burpees',fold=arc(.03,.23,.77,.97)
  const reach=burpee?1-arc(0,.215,.785,1):0
  // Reverse the same supported sequence on the way back.
  const walking=Math.min(t,1-t)
  const advance=i=>ease((walking-(i===1?.24:.35))/.106)
  const handStep=i=>[0,1,2,3,4,5,6,7].reduce((v,j)=>
   v+(j%2===(i===1?0:1)?ease((walking-.235-.032*j)/.031):0),0)/4
  const progress=burpee?advance(1):(handStep(1)+handStep(-1))*.5
  const sh=[-40+40*fold+(burpee?4*advance(-1)**2:92*progress),135-80*fold+progress,0]
  const toe=[-24,3,0],a=foot(toe,-16+9*progress)
  let hip=vec(sh,-51,(PI/2)*(1-fold))
  if(burpee)hip=vec(sh,-51,(PI/2)*(1-fold)+.30*advance(-1)**2)
  else if(fold===1)hip=ik(a,sh,Math.hypot(11,48)+(78.7-Math.hypot(11,48))*progress,51,[0,1,0])
  const arms=sides.map(i=>{
   const start=add(sh,0,0,17*i),step=burpee?0:handStep(i)
   const angle=-PI/2+PI*reach
   const wrist=add(vec(start,52,angle),4*fold+88*step-(burpee?4*advance(-1)**2:92*progress),
    1.6*fold-progress+6*Math.abs(sin(4*PI*step)),i*7)
   const pole=[sin(angle),-cos(angle),i*.48]
   return [ik(start,wrist,27,27,pole),wrist,vec(wrist,10,angle+(PI/2-.14)*fold)]
  })
  const legs=sides.map(i=>{
   const step=burpee?advance(i):progress
   const ball=add(toe,burpee?-89*step:0,burpee?9*sin(PI*step):0,i*(14-5*step))
   const ankle=foot(ball,-16+9*step),base=add(hip,0,0,8*i)
   return [ik(base,ankle,40,39,[1,-.9,.33*i]),ankle,ball]
  })
  return pack(sh,hip,arms,legs,22,12)
 }
})
