// Rhythmic conditioning and mobility. Planted feet are anchors in world space.
// A two-part demonstration shows both sides of an alternating movement.
;(() => {
 const ids=new Set((
  'ref_Battling_Ropes ref_Kneeling_Arm_Drill ref_Backward_Drag ref_Sled_Push ref_Linear_Acceleration_Wall_Drill ref_Stairmaster ref_Step_Mill ref_Rowing_Stationary ref_Rowing_On_Water ref_Rope_Jumping ref_Lateral_Bound ref_Alternate_Leg_Diagonal_Bound ref_Swimming_Backstroke ref_Swimming_Freestyle ref_Kickboard_Swimming ref_Swimming_Breaststroke ref_Skating ref_Carioca_Quick_Step ref_Standing_Long_Jump ref_Medicine_Ball_Chest_Pass ref_Aqua_Jogging ref_Fast_Skipping '+
  'armSwings armCircles shoulderRoll sideBend sideReach crossKnee highKnees fastFeet skaterStep '+
  'jumpingJack stepJack march warmMarch easyWalk inclineWalk dbCarry kbCarry bike '+
  'flex_weight flex_balance flex_toe flex_kneel flex_swing flex_arc flex_goalpost flex_prayer '+
  'cv_heelDig cv_sideTap cv_backTap cv_doubleStep cv_slip cv_vStep cv_kick cv_line cv_buttKick cv_seal cv_pogo cv_ski '+
  'ref_Bicycling ref_Fan_Bike ref_Recumbent_Bike ref_Elliptical_Trainer ref_Trail_Running_Walking ref_Running_Treadmill '+
  'ref_Shadow_Boxing ref_Lateral_Cone_Hops ref_Kneeling_Hip_Flexor ref_Standing_Hip_Circles ref_Overhead_Stretch '+
  'ref_Upper_Back_Stretch ref_Side_Neck_Stretch ref_Elbow_Circles ref_Dynamic_Chest_Stretch ref_Dynamic_Back_Stretch '+
  'ref_Chin_To_Chest_Stretch ref_Shoulder_Stretch ref_Wrist_Circles ref_Overhead_Triceps'
 ).split(' '))
 ;(window.formsetRigs ??= []).push(function cardio3d(d,t,R){
  const id=d.id
  if(!ids.has(id))return
  const {add,plus,mul,lerp,ik,ease,s,hold}=R
  const {sin,cos,abs,PI,max,min,sqrt}=Math
  const one=(...list)=>list.includes(id)
  const pair=f=>[-1,1].map(f)
  const tau=2*PI, a=t*tau, swing=sin(a), step=swing*swing, side=t<.5?1:-1
  const bothTurns=tau*(.5-.5*cos(a))
  const props=[]
  const rod=(a,b,r=2,c='steel')=>props.push(['rod',a,b,r,c])
  const box=(p,size,c='pad')=>props.push(['box',p,size,c])
  const move=(p,u,n)=>plus(p,mul(u,n))
  const forward=[1,0,0]
  // Angle positive = heel contact, negative = pivot about the ball of the foot.
  const shoe=(ank,angle=0)=>[ank,add(ank,16*cos(angle)+4*sin(angle),16*sin(angle)-4*cos(angle))]
  const foot=(x,z,h=0,angle=0)=>{
   const height=angle>0?7+4*sin(angle):3-16*sin(angle)+4*cos(angle)
   return shoe([x,height+h,z],angle)
  }
  let hip=[0,84,0], lean=0, bend=0, yaw=58, pitch=9, face, head
  let feet=pair(k=>foot(0,11*k)), specialLeg, armAction
  let shoulderShift=[0,0,0]
  const fly=(p,k,h,v=h)=>{
   const elbow=add(p,0,-27*cos(h),k*27*sin(h))
   return [elbow,add(elbow,0,-27*cos(v),k*27*sin(v))]
  }
  const reach=(p,k,h,v=h,out=.1)=>{
   const dy=sqrt(1-out*out)
   const elbow=add(p,27*sin(h)*dy,-27*cos(h)*dy,k*27*out)
   return [elbow,add(elbow,27*sin(v)*dy,-27*cos(v)*dy,k*27*out)]
  }
  const grasp=(p,w,pole=[-1,-.35,0])=>[ik(p,w,27,27,pole),w]
  const onHip=(p,k)=>grasp(p,add(hip,7,5,k*15),[-.6,0,k])
  const open=(p,k)=>fly(p,k,.62,.48)
  const loose=(p,k)=>reach(p,k,-.045,.17,.12)
  const pump=(p,k,x)=>reach(p,k,-.32+x,1.04+x,.09)
  const goal=(p,k,x)=>{
   const h=PI*.5+.93*x,v=PI-.26*x
   return fly(p,k,h,v)
  }
  const chest=(p,k,x)=>{
   const b=.04+1.68*x, c=-.43+1.82*x
   const e=add(p,26.93*cos(b),-1.9,k*26.93*sin(b))
   return [e,add(e,27*cos(c),0,k*27*sin(c))]
  }
  if(id==='ref_Battling_Ropes'){
   feet=pair(k=>foot(0,19*k))
   hip=[-13,72,0];lean=.38;yaw=32
   rod([157,4,-15],[157,4,15],3,'dark')
   armAction=(p,k)=>{
    const w=add(p,39,-18+18*k*swing,4*k)
    rod(add(w,-7,0),add(w,6,0),2,'dark')
    // Each crest travels toward the fixed anchor as the next hand rises.
    let prev=add(w,6,0)
    for(let j=1;j<=23;j++){
     const f=j/23
     const r=[prev[0]+(157-prev[0])/(24-j),4+(1-f)*(p[1]-22+18*k*sin(a-9*f)),k*(21-12*f)]
     rod(prev,r,1.65,'cable')
     prev=r
    }
    return grasp(p,w,[-1,-1,.55*k])
   }
  }else if(id==='ref_Kneeling_Arm_Drill'){
   hip=[0,49,0]
   box([-20,1,0],[60,2,41],'pad')
   specialLeg=(k,h)=>[[0,9,8*k],[-39,9,8*k],[-55,5,8*k]]
   armAction=(p,k)=>reach(p,k,-.47+.84*k*swing,1.1+.84*k*swing,.102)
   yaw=28
  }else if(one('ref_Backward_Drag','ref_Sled_Push','ref_Linear_Acceleration_Wall_Drill')){
   const drag=id==='ref_Backward_Drag',wall=id==='ref_Linear_Acceleration_Wall_Drill'
   const x=drag?85:wall?94:91
   hip=drag?[-5,79,0]:[16,77,0]
   lean=drag?-.10:.52
   yaw=wall?-21:22
   if(wall)box([101,76,0],[5,152,85],'wall')
   else{
    box([x+21,5,0],[57,7,54],'dark')
    rod([x+21,7,0],[x+21,45,0],2)
    rod([x+21,9,0],[x+21,18,0],17,'pad')
    for(const k of [-1,1]){
     box([x+21,1,k*22],[63,2,5],'steel')
     if(!drag)rod([x,7,20*k],[x,126,20*k],2.4)
    }
   }
   feet=pair(k=>{
    const f=max(0,-k*swing)
    if(wall)return foot(0,10*k,0,-.79)
    return foot(k*(drag?-11:12)*cos(a),10*k,9*f,drag?-.23*f:-.66+.23*k*cos(a))
   })
   if(wall) specialLeg=(k,h)=>{
    const f=k===side?step:0
    const [ank]=foot(0,10*k,0,-.79)
    const w=add(ank,55*f,34*f)
    return [ik(h,w,40,39,forward),...shoe(w,-.79+.61*f)]
   }
   armAction=(p,k)=>{
    if(drag){
     const w=add(p,47,-24,6*k)
     rod(w,[x,9,k*22],1.25,'cable')
     return grasp(p,w)
    }
    const w=[x,112,k*20]
    const arm=grasp(p,w,[-1,-1,.45*k])
    return wall?[...arm,add(w,2.5,11)]:arm
   }
  }else if(one('ref_Stairmaster','ref_Step_Mill')){
   const mill=id==='ref_Step_Mill'
   hip=[0,108+swing*swing,0];lean=.073;yaw=31
   box([3,5,0],[90,10,47],'dark')
   box([47,92,0],[7,164,11],'steel')
   box([45,159,0],[13,14,39],'pad')
   for(const k of [-1,1]){
    rod([47,119,24*k],[3,119,24*k],2.1,'dark')
    rod([47,119,24*k],[47,119,0],2.1)
   }
   armAction=(p,k)=>grasp(p,[25,119,24*k],[-1,-.55,.55*k])
   if(mill){
    // As the belt descends one riser, the free foot passes the stance foot.
    const phase=t===1?1:(t*2)%1
    for(let j=-1;j<=2;j++){
     const n=j-phase,y=max(10,39+16*n)
     box([5+28*n,(y+10)/2,0],[28,y-10,44],'pad')
     if(y>10)box([-8+28*n,y,0],[2,1,44],'accent')
    }
    feet=pair(k=>{
     const swingLeg=k===side
     const n=-phase+(swingLeg?2*ease(phase)-1:0)
     return foot(28*n,10*k,39+16*n+(swingLeg?16*step:0))
    })
   }else{
    feet=pair(k=>{
     const y=33+10*k*cos(a)
     box([5,y-2,11*k],[32,4,14],'pad')
     rod([5,y-3,11*k],[39,12,11*k],2)
     return foot(0,k*11,y)
    })
   }
  }else if(one('ref_Rowing_Stationary','ref_Rowing_On_Water')){
   const water=id==='ref_Rowing_On_Water'
   const drive=t<.45?t/.45:(1-t)/.55
   const leg=ease(drive/.69),trunk=ease((drive-.39)/.42),draw=ease((drive-.66)/.34)
   hip=[24-50*leg,42,0];lean=.28-.49*trunk
   yaw=water?38:25;pitch=water?26:12
   box([0,19,0],[127,7,11],'steel')
   box([hip[0],27,0],[24,8,31],'dark')
   if(water){
    box([0,9,0],[213,9,49],'pad')
    for(const k of [-1,1])rod([-101,16,23*k],[101,16,23*k],3,'dark')
   }else{
    for(const x of [-56,59]){
     rod([x,5,0],[x,19,0],4)
     rod([x,4,-23],[x,4,23],4,'dark')
    }
    rod([93,39,-6],[93,39,6],20,'dark')
    rod([56,19,0],[93,39,0],4)
    rod([100,41,0],[110,72,0],2)
    box([110,74,0],[7,10,18])
   }
   feet=pair(k=>{
    const ankle=[49,24,10*k]
    const f=shoe(ankle,.98)
    rod([50,18,10*k],[65,40,10*k],4,'pad')
    rod(add(f[1],-4,0,-6),add(f[1],-4,0,6),1.5,'accent')
    return f
   })
   specialLeg=(k,h)=>[ik(h,feet[k>0?1:0][0],40,39,[0,1,0]),...feet[k>0?1:0]]
   armAction=(p,k)=>{
    const w=add(p,50.2-30*draw,-14+3*draw+(water?3*sin(a):0),-k*3)
    if(water){
     const out=[0,0,k]
     const oar=move(w,out,-1)
     const lock=[39,49,67*k]
     const axle=R.unit(R.sub(lock,w))
     rod(oar,move(w,axle,109),1.55)
     rod(move(w,axle,109),move(w,axle,131),4.3,'accent')
     rod([39,18,k*21],lock,2,'dark')
    }else if(k===1){
     rod(add(w,0,0,-33),add(w,0,0,5),1.9,'steel')
     rod([w[0],w[1],0],[93,58,0],1,'cable')
    }
    return grasp(p,w,[-.9,-.36,k*.69])
   }
  }else if(id==='ref_Rope_Jumping'){
   const b=a-PI*.52
   const h=ease((-.42-cos(b))/.58)
   feet=pair(k=>foot(0,k*8,9*h,-.28*h))
   hip=[0,82+11*h,0];yaw=25
   armAction=(p,k)=>{
    const w=[9+3*sin(b),93+4*cos(b)+6*h,27*k]
    const tip=add(w,0,0,k*6)
    rod(add(w,0,0,-4*k),tip,1.4,'steel')
    let prev=tip
    for(let i=1;i<=17;i++){
     const f=i*PI/34, point=add(tip,90*sin(f)*sin(b),(89+4*cos(b)+6*h)*sin(f)*cos(b),33*k*(cos(f)-1))
     rod(prev,point,.94,'cable');prev=point
    }
    return grasp(p,w,[-1,0,k*.1])
   }
  }else if(one('ref_Lateral_Bound','ref_Alternate_Leg_Diagonal_Bound')){
   const diag=id==='ref_Alternate_Leg_Diagonal_Bound'
   const u=t===1?1:(t*2)%1, travel=ease((u-.15)/.70), height=sin(PI*travel)
   const z=side*(2*travel-1),x=diag?(travel-u)*36:0
   hip=[x-10+9*height,67+24*height,z*23]
   feet=pair(k=>{
    const f=.5-.5*k*z
    return foot(x-31*f,30*z+k*7,9*height+10*f,-.63*f-.18*height)
   })
   lean=.4-.21*height;yaw=diag?57:72
   armAction=(p,k)=>pump(p,k,-k*z*.76)
  }else if(one('ref_Swimming_Backstroke','ref_Swimming_Freestyle','ref_Kickboard_Swimming','ref_Swimming_Breaststroke')){
   const back=id==='ref_Swimming_Backstroke',board=id==='ref_Kickboard_Swimming',breast=id==='ref_Swimming_Breaststroke'
   const dir=back?-1:1, breathe=breast?s:board?0:max(0,swing)**2
   const roll=breast||board?0:.37*swing
   const axis=[0,sin(roll),cos(roll)]
   hip=[0,60,0]
   const tilt=breast?.20*breathe:board?.085:0
   const sh=add(hip,51*dir*cos(tilt),51*sin(tilt))
   head=add(sh,dir*19,board?5:8*tilt)
   face=back?[0,1,0]:board?[.42,-.91,0]:breast?[.6*breathe,-1,0]:[0,-cos(1.32*breathe),sin(1.32*breathe)]
   const tuck=ease((t-.05)/.45)-ease((t-.52)/.32)
   const sweep=sin(PI*ease((t-.48)/.36))
   const legs=pair(k=>{
    const h=move(hip,axis,8*k)
    if(breast){
     const thigh=R.unit([-1,-.72*tuck,k*(.56*tuck+.29*sweep)])
     const q=move(h,thigh,40)
     const b=1.74*tuck
     const shin=R.unit([-cos(b),sin(b),k*(.15*tuck+.58*sweep)])
     const f=move(q,shin,39)
     return [q,f,move(f,R.unit([-1,-.16,k*1.65*tuck]),16)]
    }
    const kick=k*sin(3*a),lag=k*sin(3*a-.95)
    const u=.17*kick-.075,v=.24*lag+.10
    const q=add(h,-dir*40*cos(u),dir*40*sin(u))
    const f=add(q,-dir*39*cos(v),dir*39*sin(v))
    return [q,f,add(f,-dir*16,dir*2.5)]
   })
   if(board)box([112,61,0],[30,4,45])
   const arms=pair(k=>{
    const p=move(sh,axis,17*k)
    if(board)return grasp(p,[101,65,15*k],[0,-1,k*.36])
    if(breast){
     const pull=sin(PI*ease((t-.01)/.75))**2
     const spread=sin(PI*ease((t-.01)/.45))**2
     const w=add(p,51-46*pull,-6-19*pull,k*(35*spread-13))
     return [...grasp(p,w,[-1,0,k]),add(w,10,-2)]
    }
    const phase=a+(k===1?0:PI)
    const angle=phase+.18*sin(2*phase)
    const bend=back?-.83*max(0,sin(angle))**2:.98*max(0,-sin(angle))**2
    const hand=angle+bend
    const path=b=>R.unit([dir*cos(b),-sin(b),k*.45*abs(sin(b))])
    const e=move(p,path(angle),27),w=move(e,path(hand),27)
    return [e,w,move(w,path(hand),10)]
   })
   // A floating lane line marks the water level while keeping the limbs visible.
   for(let j=-5;j<=5;j++)rod([20*j,66,-66],[20*j+20,66,-66],2.5,j%2?'pad':'steel')
   return {sh,hip,head,face,axis,legs,arms,props,yaw:back?-20:19,pitch:breast?48:21}
  }else if(id==='ref_Skating'){
   const shift=step*side
   hip=[-1,77-6*step,-18*shift]
   lean=.42;yaw=54
   feet=pair(k=>{
    const f=side===k?step:0
    const lift=f*(1-f)*14*(cos(a)*k<0?1:0)
    const ank=[-28*f,12+lift,k*(12+12*f)]
    const dir=R.unit([1,0,k*(.19+.38*f)])
    const tip=add(move(ank,dir,16),0,-4)
    rod(add(move(ank,dir,-4),0,-9),add(tip,0,-5),2.7,'steel')
    return [ank,tip]
   })
   armAction=(p,k)=>pump(p,k,.77*k*shift)
  }else if(id==='ref_Carioca_Quick_Step'){
   // Cross in front, clear the trailing leg, then repeat behind. Retrace on return.
   const dance=[
    [[0,-36],[0,-18]],[[0,-36],[0,4]],[[36,20],[0,4]],[[36,20],[0,45]],
    [[-36,61],[0,45]],[[36,20],[0,45]],[[36,20],[0,4]],[[0,-36],[0,4]],[[0,-36],[0,-18]]
   ]
   const i=min(7,Math.floor(8*t)),f=t*8-i, lift=sin(PI*f)**2
   feet=pair((k,j)=>{
    const from=dance[i][j],to=dance[i+1][j]
    const [x,z]=i===3||i===4?[
      from[0]+(to[0]-from[0])*ease(i===3?f*1.58:1.58*f-.58),
      from[1]+(to[1]-from[1])*ease(i===3?1.58*f-.58:f*1.58)
     ]:lerp(from,to,ease(f))
    return foot(x,z,from[1]===to[1]?0:5*lift)
   })
   const center=lerp(feet[0][0],feet[1][0],.5)
   hip=[center[0]-1,80+2*lift,center[2]]
   specialLeg=(k,h)=>{
    const [ank,toe]=feet[k>0?1:0]
    const away=.42*abs(feet[0][0][0])/36
    return [ik(h,ank,40,39,[1,0,k*away]),ank,toe]
   }
   armAction=(p,k)=>fly(p,k,1.34,1.14)
   yaw=59;pitch=20
  }else if(id==='ref_Standing_Long_Jump'){
   const drive=ease((t-.15)/.205),land=ease((t-.55)/.19)
   const crouch=ease(t/.15)-drive+land-ease((t-.75)/.2)
   const air=ease((t-.285)/.345),height=sin(PI*air)
   // Track forward with the jumper. Two lines make takeoff and landing visible.
   const follow=ease((t-.3)/.66)
   const x=42*(air-follow)
   for(let j=-1;j<=2;j++){
    const marker=42*(j-follow)
    box([marker+19,.2,0],[2,.4,36*min(1,max(.001,2-abs(j-follow)))],'accent')
   }
   hip=[x-17*crouch+6*sin(2*PI*air),84-24*crouch+15*height,0]
   lean=.65*crouch+.14*height
   feet=pair(k=>foot(x,k*12,16*height,-.4*height))
   const reachOut=1.59*(drive-ease((t-.69)/.3))-.80*(ease(t/.14)-drive)
   armAction=(p,k)=>reach(p,k,reachOut,reachOut+.14,.16)
   yaw=19
  }else if(id==='ref_Medicine_Ball_Chest_Pass'){
   const press=ease((t-.15)/.19), flight=ease((t-.34)/.27)
   const release=press-ease((t-.57)/.28),stride=ease(t/.26)-ease((t-.65)/.28)
   feet[1]=foot(36*stride,11,36*stride*(1-stride))
   hip=[15*stride,83-5*stride,0]
   lean=.13*stride
   armAction=(p,k)=>{
    const w=add(p,18+34*release,-8+7*release,k*(-6+5*flight*release))
    return grasp(p,w,[-1,-1,.59*k])
   }
   const x=hip[0]+51*sin(lean)+27+34*release
   const y=hip[1]+51*cos(lean)-8+7*release
   if(t<.34)props.push(['ball',[x,y,0],12,'cable'])
   else if(t<.94)props.push(['ball',[82.6+51.4*flight,127.6+5*sin(PI*flight)-115.6*min(1,max(0,(t-.61)/.26))**2,0],12,'cable'])
   else props.push(['ball',[x,y,0],12,'cable'])
   box([149,82,0],[6,164,83],'wall')
   yaw=-23
  }else if(one('ref_Aqua_Jogging','ref_Fast_Skipping')){
   const swim=id==='ref_Aqua_Jogging'
   if(swim){
    for(const x of [-39,39])rod([x,1,-44],[x,107,-44],2.1,'steel')
    rod([-39,107,-44],[39,107,-44],2.1,'steel')
    for(let i=0;i<7;i++)rod([-56+16*i,81,-46],[-40+16*i,81,-46],3.7,i%2?'pad':'steel')
   }
   const flight=swim?0:7*step**2
   hip=[0,82+flight,-6*side*step]
   feet=pair(k=>foot(0,k*9,flight,-(swim?0:.34)*step))
   specialLeg=(k,h)=>{
    if(k!==side)return
    const u=.21+(swim?.91:1.19)*step,v=-.23-.21*step
    const q=add(h,40*sin(u),-40*cos(u)),f=add(q,39*sin(v),-39*cos(v))
    const ankle=lerp(feet[k>0?1:0][0],f,ease(step*5))
    const angle=-.28*step
    ankle[1]=max(ankle[1],3-16*sin(angle)+4*cos(angle))
    return [ik(h,ankle,40,39,[1,0,k*.04]),...shoe(ankle,angle)]
   }
   armAction=(p,k)=>pump(p,k,-k*side*.83*step)
   yaw=swim?32:41
  }else if(one('cv_heelDig','flex_balance','cv_sideTap','cv_backTap','stepJack','sideReach','skaterStep')){
   const heel=one('cv_heelDig','flex_balance'), back=one('cv_backTap'), skate=one('skaterStep')
   const width=skate?16:10
   const x=heel?(id==='flex_balance'?20:28):back?-28:skate?-29:0
   const z=heel||back?0:skate?-28:id==='sideReach'?21:24
   const toe=heel?.41:back?-.72:skate?-.86:id==='cv_sideTap'?-.42:0
   const mid=step*(1-step)
   feet=pair(k=>k===side?foot(x*step,k*(width+z*step),14*mid,toe*step):foot(0,width*k))
   const shift=skate?-14*step:one('sideReach','stepJack')?7*step-20*mid:-7*step
   hip=[skate?-6*step:0,84-(skate?10:heel?3.8:3)*step,side*shift]
   if(heel){
    yaw=35
    armAction=id==='flex_balance'?open:(p,k)=>grasp(p,add(p,52-36*step,-5-14*step,4*k),[-.64,-1,.13*k])
   }else if(back){
    yaw=31
    armAction=(p,k)=>reach(p,k,2.86*step,.13+2.76*step,.14)
   }else if(skate){
    lean=.08+.37*step
    armAction=(p,k)=>pump(p,k,.72*step*k*side)
   }else if(id==='stepJack'){
    armAction=(p,k)=>fly(p,k,.14+2.61*step,.16+2.84*step)
   }else if(id==='sideReach'){
    armAction=(p,k)=>{
     const f=k===-side?step:0
     return grasp(p,add(p,15+14*f,-36*(1-f),k*(4-45*f)),[-.45+1.38*f,-1,.44*k])
    }
   }else armAction=onHip
   if(!heel&&!back)yaw=72
  }else if(one('cv_doubleStep','cv_vStep')){
   // Only one foot advances at a time. Reverse the lead after four contacts.
   const v=id==='cv_vStep'
   const keys=v?[
    [[0,-9],[0,9]],[[23,-23],[0,9]],[[23,-23],[23,23]],[[0,-9],[23,23]],[[0,-9],[0,9]],
    [[0,-9],[23,23]],[[23,-23],[23,23]],[[23,-23],[0,9]],[[0,-9],[0,9]]
   ]:[
    [[0,-29],[0,-11]],[[0,-29],[0,9]],[[0,-9],[0,9]],[[0,-9],[0,29]],[[0,11],[0,29]],
    [[0,-9],[0,29]],[[0,-9],[0,9]],[[0,-29],[0,9]],[[0,-29],[0,-11]]
   ]
   const n=min(7,Math.floor(8*t)), f=t*8-n, lift=sin(PI*f)**2
   const moving=keys[n][0].some((v,i)=>v!==keys[n+1][0][i])?0:1
   feet=pair((k,i)=>{
    const [x,z]=lerp(keys[n][i],keys[n+1][i],ease(f))
    return foot(x,z,moving===i?7*lift:0)
   })
   const center=lerp(feet[0][0],feet[1][0],.5)
   hip=[center[0],82+1.7*lift,center[2]+(moving===0?6:-6)*lift]
   armAction=(p,k)=>pump(p,k,(moving===0?1:-1)*k*.36*lift)
   yaw=v?50:74
   pitch=v?23:12
  }else if(one('cv_kick','crossKnee','march','warmMarch','highKnees','cv_buttKick','fastFeet')){
   const kick=id==='cv_kick', heel=id==='cv_buttKick', jog=heel||one('highKnees','fastFeet')
   const lift=one('highKnees','crossKnee')?1.38:kick?.86:heel?.22:id==='fastFeet'?.31:id==='march'?1.05:.66
   const flight=jog?2.8*(1-step)**4:0
   hip=[0,84+flight-(jog?1.8:0)*step,-side*step*(jog?3:6)]
   feet=pair(k=>foot(0,10*k,flight))
   specialLeg=(k,h)=>{
    if(k!==side)return
    // Rotate the thigh first. The shin extends only after the knee has cleared the floor.
    const fold=kick?.81*ease((step-.57)/.43):0
    const upper=.16+lift*step
    const lower=-.16-(heel?1.35:kick?.16:.31)*step+fold*1.31
    const knee=add(h,40*sin(upper),-40*cos(upper))
    const ankle=add(knee,39*sin(lower),-39*cos(lower),2*k)
    const blend=ease(step*4)
    const ank=lerp(feet[k>0?1:0][0],ankle,blend)
    const angle=(heel?-.97:kick?.11:-.16)*step*blend
    ank[1]=max(ank[1],7,3-16*sin(angle)+4*cos(angle))
    const [f,toe]=shoe(ank,angle)
    return [ik(h,f,40,39,[1,0,k*.04]),f,toe]
   }
   yaw=kick||heel?26:46
   if(id==='crossKnee')lean=.16*step
   armAction=(p,k)=>{
    if(id==='crossKnee'){
     const f=k===-side?step:0
     const hand=add(p,12+16*f,-49+10*f,k*(5-26*f))
     return [...grasp(p,hand,[-.67,-.5,.4*k]),add(hand,4,-9,-4*k*f)]
    }
    return pump(p,k,-k*side*step*(jog?.71:.49))
   }
  }else if(one('easyWalk','dbCarry','kbCarry','inclineWalk','ref_Running_Treadmill','ref_Trail_Running_Walking')){
   const belt=one('inclineWalk','ref_Running_Treadmill'), run=id.startsWith('ref_')
   const incline=id==='inclineWalk'?.06:0, stride=run?18:12, deck=belt?14:0
   if(belt){
    rod([-70,8,0],[69,8,0],5)
    for(let j=-4;j<=4;j++)rod([-65,deck-3-65*incline,j*6],[65,deck-3+65*incline,j*6],3.2,'dark')
    for(const k of [-1,1]){
     rod([45,8,28*k],[53,111,28*k],2.2)
     rod([53,105,28*k],[20,105,28*k],2.8,'dark')
    }
    box([53,113,0],[12,8,57])
    box([51,117,0],[7,.6,28],'accent')
   }
   const gait=cos(a)
   feet=pair(k=>{
    const lift=max(0,-k*swing)
    const x=k*stride*gait-7*lift
    return foot(x,k*9,deck+x*incline+(run?23:6)*lift*lift,incline-.52*lift*(1-.82*k*gait))
   })
   hip=[0,deck+(run?81:83)+2*step,-swing*4]
   lean=run?.16:.06
   armAction=(p,k)=>{
    if(id==='dbCarry'||(id==='kbCarry'&&k===1)){
     const limb=reach(p,k,-.14,.03,.23)
     props.push(id==='kbCarry'?['kb',limb[1], [0,-1,0],.92]:['db',limb[1],forward,.92])
     return limb
    }
    return run?pump(p,k,-k*gait*.65):reach(p,k,-.14-k*gait*.37,.27-k*gait*.37)
   }
   yaw=id==='kbCarry'?57:30
  }else if(one('cv_ski','ref_Lateral_Cone_Hops','cv_line','cv_pogo','cv_seal','jumpingJack')){
   const ski=one('cv_ski','ref_Lateral_Cone_Hops'), line=id==='cv_line', jack=id==='jumpingJack'
   const f=t===1?1:(t*2)%1, u=ease((f-.18)/.64)
   const travel=t<.5?u:1-u, lift=sin(PI*u), z=ski?(travel-.5)*38:0, x=line?(travel-.5)*32:0
   const spread=jack||id==='cv_seal'?7+22*travel:id==='cv_pogo'?10:7
   const pogo=id==='cv_pogo', spring=sin(PI*f)**2
   feet=pair(k=>foot(x,z+k*spread,(pogo?3.4:7.4)*lift,-(pogo?.34:.21)*spring))
   hip=[x-(ski?10:3)*(1-spring), (ski?70:pogo?83:79)+(ski?22:pogo?9:13)*spring,z]
   lean=(ski?.38:.12)*(1-spring)
   if(line)box([8,.15,0],[2,.3,44],'accent')
   if(id==='ref_Lateral_Cone_Hops')box([5,.15,0],[37,.3,2],'accent')
   if(jack)armAction=(p,k)=>fly(p,k,.16+2.61*travel,.13+2.98*travel)
   else if(id==='cv_seal')armAction=(p,k)=>chest(p,k,travel)
   else if(pogo)armAction=onHip
   else armAction=(p,k)=>pump(p,k,-.38+1.22*spring)
   yaw=line?27:71
  }else if(one('bike','ref_Bicycling','ref_Recumbent_Bike','ref_Fan_Bike','ref_Elliptical_Trainer')){
   const recline=id==='ref_Recumbent_Bike',fan=id==='ref_Fan_Bike',standing=id==='ref_Elliptical_Trainer',road=id==='ref_Bicycling'
   const crank=recline?[41,34,0]:[9,31,0]
   yaw=26
   hip=recline?[-29,45,0]:standing?[0,99,0]:[-9,102,0]
   lean=recline?-.11:standing?.04:.30
   if(road){
    // Two spoked wheels, a frame triangle, fork and crank.
    for(const x of [-53,65]){
     const pt=b=>[x+27*sin(b),29+27*cos(b),0]
     for(let i=0;i<24;i++){
      const angle=i*PI/12+a
      rod(pt(angle),pt(angle+PI/12),2,'dark')
      if(i%4===0)rod([x,29,0],pt(angle),.7)
     }
    }
    rod([-53,29,0],crank)
    rod([-53,29,0],[-7,72,0],1.6)
    rod([-7,72,0],[51,75,0])
    rod(crank,[51,75,0],2.4,'accent')
    rod([65,29,0],[45,115,0])
   }else{
    rod([-53,5,0],[65,5,0],3,'dark')
    for(const x of [-47,60])rod([x,3,-24],[x,3,24],3)
    if(!standing){
     rod([crank[0],5,0],crank,4)
     rod([crank[0],crank[1],-4],[crank[0],crank[1],4],16,'dark')
    }
    if(fan){
     const rim=b=>[47+18*sin(b),27+18*cos(b),0]
     for(let j=0;j<20;j++){
      const b=a+j*PI/10
      rod(rim(b),rim(b+PI/10),2,'dark')
      if(j%4===0)rod([47,27,0],rim(b),1.7)
     }
     rod([47,27,0],crank,2)
     rod([47,27,-22],[47,27,22],2.4)
    }else if(!recline)rod([51,5,0],standing?[44,131,0]:[45,115,0],3)
   }
   if(standing){
    rod([44,131,-22],[44,131,22],2.5,'dark')
    feet=pair(k=>{
     const x=k*18*cos(a), y=23-k*6*sin(a)
     box([x,y-2,11*k],[29,4,12])
     rod([x+12,y-2,k*11],[49,9,k*11],2)
     return foot(x-7,11*k,y)
    })
    armAction=(p,k)=>grasp(p,[44,131,k*20])
   }else{
    const seatY=hip[1]-13,x=hip[0]
    box([x,seatY,0],[recline?35:21,5,22])
    rod([x,seatY,0],recline?[x,6,0]:crank,2.5)
    if(recline){
     box([-43,59,0],[5,49,30])
     armAction=(p,k)=>{
      rod([-38,45,k*22],[0,45,k*22],2.1,'dark')
      return grasp(p,[-21,45,k*22])
     }
    }else{
     if(!fan)rod([45,115,-22],[45,115,22],2.4,'dark')
     armAction=(p,k)=>{
      const h=fan?[42+8*k*sin(a),122,k*22]:[45,115,k*21]
      if(fan)rod([47,27,k*22],h,1.9)
      return grasp(p,h,[-1,-1,k*.38])
     }
    }
    feet=pair(k=>{
     const pedal=add(crank,k*15*sin(a),k*15*cos(a),11*k)
     rod(add(crank,0,0,k*8),pedal,1.3)
     box(pedal,[11,2.4,10],'accent')
     const b=recline?.65-.13*k*cos(a):-.11+.09*k*cos(a)
     // The ball of the shoe stays on the platform throughout the rotation.
     return shoe(add(pedal,-10*cos(b)-4*sin(b),4.2-10*sin(b)+4*cos(b)),b)
    })
   }
  }else if(one('cv_slip','ref_Shadow_Boxing')){
   const slip=id==='cv_slip'
   feet=pair(k=>foot(slip?0:-13*k,17*k,0,!slip&&k===1?-.25*side*step*(side===1?1:0):0))
   hip=[0,slip?80-5*step:79,slip?4*swing:0]
   bend=slip?.25*swing:0
   lean=.091+.08*step
   yaw=59
   armAction=(p,k)=>{
    const f=!slip&&k===side?step:0
    return grasp(p,add(p,16+36*f,12-12*f,k*(-5-3*f)),[-.55,-1,k*.31])
   }
  }else if(one('flex_kneel','ref_Kneeling_Hip_Flexor')){
   const slide=id==='flex_kneel'?s:hold
   hip=[10*slide,6.7+sqrt(1600-100*slide*slide),0]
   feet=[null,foot(40,8)]
   // The rear knee never leaves the ground. The foot lies long behind it.
   feet[0]=[[-39,6.7,-8],[-55,3,-8]]
   specialLeg=k=>k<0?[[0,6.7,-8],...feet[0]]:null
   armAction=onHip
   yaw=26
  }else if(one('flex_arc','ref_Chin_To_Chest_Stretch')){
   hip=[0,12,0]
   // Sit cross-legged, with one lower leg in front of the other.
   specialLeg=(k,h)=>{
    const knee=add(h,29,2,k*sqrt(1600-29**2-4))
    const z=knee[2]-k*sqrt(39**2-(k===1?8:21)**2-(knee[1]-7)**2)
    const ankle=[k===1?37:50,7,z]
    return [knee,ankle,add(ankle,3,-3,-16*k)]
   }
   if(id==='flex_arc'){
    bend=.31*s
    armAction=(p,k)=>k===1?[...grasp(p,[3,13-7*s,32],[-.71,0,1]),[4,2.5,39]]:fly(p,k,.28+2.63*s,.41+2.84*s)
   }else{
    head=[20*sin(.24*hold),63+20*cos(.24*hold),0]
    face=[cos(.24*hold),-sin(.24*hold),0]
    armAction=(p,k)=>grasp(p,[29,24,34*k],[-1,0,.34*k])
   }
   yaw=id==='flex_arc'?70:27
  }else if(id==='flex_swing'){
   feet=pair(k=>foot(-21*k,15*k))
   hip=[-4,75,0]; lean=.8; yaw=32
   armAction=(p,k)=>{
    if(k===1)return reach(p,k,.28*swing,.1+.28*swing,.09)
    const knee=ik(add(hip,0,0,-8),feet[0][0],40,39,forward)
    return grasp(p,add(lerp(hip,knee,.82),3,8,-3),[-1,0,-1])
   }
  }else if(id==='flex_toe'){
   const i=min(Math.floor(3*t),2),u=sin(PI*(t*3-i))**2
   const [x,z]=[[22,11],[0,30],[-23,21]][i]
   hip=[0,83-4*u,-6]
   feet[1]=foot(x*u,11+(z-11)*u,14*u*(1-u),-.42*u)
   armAction=open
   yaw=49; pitch=19
  }else if(id==='flex_weight'){
   feet=pair(k=>foot(0,19*k))
   hip=[-2,80,13*swing]
   armAction=open; yaw=79
  }else if(id==='ref_Standing_Hip_Circles'){
   hip=[7*sin(bothTurns),81,7*cos(bothTurns)]
   lean=-.13*sin(bothTurns)
   bend=-.13*cos(bothTurns)
   armAction=onHip
  }else if(id==='flex_goalpost'){
   armAction=(p,k)=>goal(p,k,s); yaw=76
  }else if(id==='flex_prayer'){
   armAction=(p,k)=>{
    const w=add(p,22,-12-11*s,-k*14)
    return [...grasp(p,w,[-.16,-.41,k]),add(w,0,12,-.4*k)]
   }
  }else if(id==='shoulderRoll'){
   shoulderShift=[3*sin(bothTurns),2.2-2.2*cos(bothTurns),0]
   head=[0,155,0]
   yaw=37
  }else if(id==='armSwings'){
   armAction=(p,k)=>reach(p,k,.22+1.02*k*swing,.46+1.13*k*swing,.17)
   yaw=35
  }else if(id==='sideBend'){
   feet=pair(k=>foot(0,17*k)); yaw=78
   bend=.28*swing
   armAction=(p,k)=>fly(p,k,.16-.15*k*swing,.06-.06*k*swing)
  }else if(id==='armCircles'){
   armAction=(p,k)=>{
    const dir=[.26*sin(bothTurns),-.26*cos(bothTurns),k*sqrt(1-.26**2)]
    return [move(p,dir,27),move(p,dir,54)]
   }
  }else if(id==='ref_Elbow_Circles'){
   armAction=(p,k)=>{
    const x=.53+.22*sin(bothTurns), y=-.53+.22*cos(bothTurns)
    const e=add(p,27*x,27*y,k*27*sqrt(1-x*x-y*y))
    const w=ik(p,e,12,27,[.48,1,0])
    return [e,w,lerp(w,p,.86)]
   }
  }else if(id==='ref_Side_Neck_Stretch'){
   const b=.22*hold
   head=[0,135+20*cos(b),20*sin(b)]
   yaw=78
  }else if(id==='ref_Dynamic_Chest_Stretch'){
   armAction=(p,k)=>chest(p,k,s)
  }else if(id==='ref_Dynamic_Back_Stretch'){
   feet=pair(k=>foot(11*k,12*k))
   armAction=(p,k)=>grasp(p,add(p,17+36*s,-18+14*s,2*k),[-.64,-1,.13*k])
   yaw=32
  }else if(id==='ref_Overhead_Stretch'){
   armAction=(p,k)=>reach(p,k,.06+2.99*hold,.13+2.98*hold,.08)
  }else if(id==='ref_Overhead_Triceps'){
   armAction=(p,k)=>{
    if(k<0)return loose(p,k)
    const b=2.48*hold
    const e=add(p,0,26.9,2)
    return [e,add(e,-27*sin(b),27*cos(b),0)]
   }
  }else if(id==='ref_Upper_Back_Stretch'){
   armAction=(p,k)=>grasp(p,add(p,29+22*hold,-14+5*hold,-14*k),[-.23,-1,k*.2])
   yaw=34
  }else if(id==='ref_Shoulder_Stretch'){
   armAction=(p,k)=>{
    if(k===1){
     const e=add(p,27*cos(.56+.48*hold),-4,-sqrt(729*sin(.56+.48*hold)**2-16))
     return [e,add(e,-4,5,-sqrt(729-41))]
    }
    return grasp(p,add(p,25-5*hold,-6,19-6*hold),[-.15,-1,-.69])
   }
   yaw=63
  }else if(id==='ref_Wrist_Circles'){
   armAction=(p,k)=>{
    const e=add(p,0,-27),w=add(e,27,0)
    return [e,w,add(w,9,4*cos(bothTurns),4*sin(bothTurns))]
   }
   yaw=32
  }else return

  const axis=[0,-sin(bend),cos(bend)],spine=[sin(lean),cos(lean)*cos(bend),cos(lean)*sin(bend)]
  if(!one('flex_kneel','ref_Kneeling_Hip_Flexor','flex_arc','ref_Chin_To_Chest_Stretch')){
   // Keep both targets within the reach of the femur and shin, even at the
   // widest part of a lateral stride. The standing foot cannot skate along.
   for(const [i,[p]] of feet.entries()){
    const dz=p[2]-hip[2]-axis[2]*(i?8:-8),dx=p[0]-hip[0]
    hip[1]=min(hip[1],p[1]-axis[1]*(i?8:-8)+sqrt(max(0,78.86**2-dx*dx-dz*dz)))
   }
  }
  const sh=plus(move(hip,spine,51),shoulderShift)
  const arms=pair(k=>(armAction||loose)(move(sh,axis,17*k),k))
  const legs=pair((k,i)=>{
   const h=move(hip,axis,k*8)
   const special=specialLeg?.(k,h)
   if(special)return special
   const [f,toe]=feet[i]
   const pole=id==='ref_Recumbent_Bike'?[0,1,0]:[1,0,k*.04]
   return [ik(h,f,40,39,pole),f,toe]
  })
  return {sh,hip,head:head||move(sh,spine,20),arms,legs,axis,face,yaw,pitch,props}
 })
})()
