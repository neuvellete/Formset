// Supine training. Shoulder and foot supports stay fixed throughout the lift.
// All coordinates are joint centres in the same space as the other rigs.
;(window.formsetRigs ??= []).push(function floor3d(d,t,R){
 const {s,hold,ease,mix,lerp,add,ik,plus,mul,cross,sub,unit}=R
 const {sin,cos,PI,sqrt,asin}=Math
 const id=d.id, core=d.family==='core'?d.code:-1, flex=d.family==='flex'?d.code:-1
 const bridge=['bridge','singleBridge','dbBridge','bw_heelBridge','ref_Barbell_Glute_Bridge','ref_Barbell_Hip_Thrust','bw_tabletop','ref_Physioball_Hip_Bridge','ref_Platform_Hamstring_Slides'].includes(id)
 if(!bridge&&!['deadBug','heelTap','crunch','reverseCrunch','legRaise','flutterKick','flex_angel','flex_ankles','flex_slide'].includes(id)
    &&![2,62,113,129,130,247,400,492,534,759,760,791,832,0,7,10,126,180,183,188,189,198,203,205,262,274,286,367,420,485,548,622,625,653,673,696,831,842,862].includes(core)
    &&![4,22,70,146,151,154,159,192,330,414,472,513,528,579,620,879,1,5,20,21,142,313,545,150,153,281,308,314,331,335,361,395,416,448,489,523,633,637,645,647,657,670,677,827,849].includes(flex))return
 const props=[],sides=fn=>[-1,1].map(fn),point=(p,v,n)=>plus(p,mul(v,n))
 const polar=(p,r,a)=>add(p,r*cos(a),r*sin(a))
 const phase=2*PI*t, swing=sin(phase)
 const cycle=k=>ease((k*swing>0?k*swing:0)**2)
 let arch,hip=[0,13,0],sh=[-51,13,0],head,arms,legs,face,hipAxis,axis=[0,0,1],yaw=25,pitch=15
 const shoulder=k=>point(sh,axis,17*k),socket=k=>point(hip,hipAxis||axis,8*k)
 const upright=()=>unit(sub(sh,hip)),front=()=>cross(upright(),axis)
 const spine=(a,roll=0,chin=0)=>{
  sh=add(hip,-51*cos(a),51*sin(a))
  axis=[sin(a)*sin(roll),cos(a)*sin(roll),cos(roll)]
  head=point(point(sh,upright(),20*cos(chin)),front(),20*sin(chin))
  face=plus(mul(front(),cos(chin)),mul(upright(),-sin(chin)))
 }
 const reach=(k,w,pole)=>[ik(shoulder(k),w,27,27,pole),w]
 const straight=(k,a,spread=0)=>{
  const v=[cos(a)*cos(spread),sin(a)*cos(spread),k*sin(spread)]
  return [point(shoulder(k),v,27),point(shoulder(k),v,54)]
 }
 const brace=(k,spread=.10)=>{
  const a=shoulder(k),el=add(a,sqrt(27**2-(a[1]-6.5)**2)*cos(spread),6.5-a[1],k*sqrt(27**2-(a[1]-6.5)**2)*sin(spread))
  const w=add(el,sqrt(27**2-4)*cos(spread),-2,k*sqrt(27**2-4)*sin(spread))
  return [el,w,add(w,9*cos(spread),-2,k*9*sin(spread))]
 }
 const foot=(k,ankle,angle=0,pole=[0,1,0])=>[ik(socket(k),ankle,40,39,pole),ankle,polar(ankle,16.5,angle-.245)]
 const planted=(k,x=49,z=10)=>foot(k,[x,7,k*z])
 const bend=(k,thigh,shin,toe=shin+1.32)=>{
  const knee=polar(socket(k),40,thigh),ankle=polar(knee,39,shin)
  return [knee,ankle,polar(ankle,16.5,toe)]
 }
 const extended=k=>foot(k,[78.4,7,k*10],1.37)
 function bench(x,y,w){
  props.push(['box',[x,y-3,0],[w,6,36],'pad'])
  sides(k=>props.push(['box',[x+k*(w/2-6),(y-6)/2,0],[6,y-6,28],'steel']))
 }
 // Fixed supports for standing and kneeling mobility and loaded core work.
 const lateral=a=>[-sin(a),0,cos(a)]
 const stand=(wide=13,turn=0)=>{
  hip=[-2,84,0]
  hipAxis=lateral(turn)
  legs=sides(k=>{
   const ankle=[0,7,k*wide],a=k*turn<0?turn:0
   return [ik(socket(k),ankle,40,39,[cos(a),0,sin(a)]),ankle,add(ankle,16*cos(a),-sqrt(16.5**2-16**2),sin(a)*16)]
  })
 }
 const kneel=(k,x=0,z=k*10)=>{
  const knee=[x,6.5,z],a=add(knee,-39,0)
  return [knee,a,polar(a,16.5,PI+.19)]
 }
 const pulley=(anchor,grip)=>{
  const base=[anchor[0],0,anchor[2]]
  props.push(['rod',base,anchor,2.5,'dark'],['ball',anchor,4,'steel'],['rod',anchor,grip,.84,'cable'])
 }
 const crossed=k=>{
  const w=add(point(point(sh,front(),16),axis,-7*k),0,-7+4*k)
  return reach(k,w,plus(mul(front(),.3),[0,-1,0]))
 }
 if([2,113,130,400,791].includes(core)){
  // The handle moves with the upper torso. The anchor remains in world space.
  const machine=core===2,seat=core===130||machine,standing=core===791
  const q=core===400?sin(phase)**2:s
  if(seat){
   bench(-9,38,39)
   hip=[0,50,0]
   legs=sides(k=>planted(k,40,13))
  }else if(standing)stand()
  else{
   hip=[-10,6.5+sqrt(40**2-10**2-4),0]
   legs=sides(k=>kneel(k))
  }
  hipAxis=[0,0,1]
  spine(PI/2+(seat?.01:standing?.18:.51)+.41*q,core===400?.36*swing*q:0,.18*q)
  if(machine){
   const mount=[-22,60,0]
   props.push(['rod',[-22,0,0],mount,4,'dark'],['rod',mount,[-22,94,0],4,'dark'],
    ['rod',add(mount,0,0,-24),add(mount,0,0,24),2,'steel'])
   arms=sides(k=>{
    const pad=point(point(sh,front(),11),axis,12*k),hand=point(point(pad,front(),11),upright(),-11)
    props.push(['rod',point(pad,axis,-5),point(pad,axis,5),5,'pad'],
     ['rod',add(mount,0,0,24*k),add(pad,0,0,12*k),1.8,'steel'],
     ['rod',pad,add(pad,0,0,12*k),1.5,'steel'],['rod',pad,hand,1.8,'steel'])
    return reach(k,hand,[-.1,-1,k*.14])
   })
  }else{
   const anchor=seat?[-55,142,0]:[90,standing?178:138,0]
   const top=point(head,unit(sub(anchor,head)),32)
   pulley(anchor,top)
   arms=sides(k=>{
    const grip=point(point(head,axis,13*k),upright(),-6)
    const split=point(point(head,axis,13*k),unit(sub(anchor,head)),19)
    props.push(['rod',top,split,1.2,'dark'],['rod',split,grip,1.3,'dark'])
    return reach(k,grip,plus(front(),[0,0,k*.5]))
   })
  }
  yaw=core===400?48:22
 }else if([62,247,492].includes(core)){
  stand()
  const bar=core===62,cable=core===492,a=.25*(bar?swing:s)
  sh=add(hip,0,51*cos(a),51*sin(a))
  axis=[0,-sin(a),cos(a)]
  if(bar){
   const center=add(point(sh,upright(),3),-10)
   props.push(['rod',point(center,axis,-64),point(center,axis,64),1.6,'steel'])
   arms=sides(k=>reach(k,point(center,axis,k*35),[.28,-1,0]))
  }else arms=sides(k=>{
   if(cable&&k<0){
    const grip=add(point(sh,axis,-26),11,5)
    pulley([6,177,-91],grip)
    return reach(k,grip,[0,-1,-.2])
   }
   if(!cable&&k>0){
    const grip=add(shoulder(k),2,-52,11)
    props.push(['db',grip,[1,0,0],.86])
    return reach(k,grip,[-1,0,.1])
   }
   return reach(k,add(hip,9,9,k*15),[-1,.1,k])
  })
  yaw=bar?113:72;pitch=8
 }else if([129,534,759,760].includes(core)){
  const press=core===534,lift=core===759,chop=core===760
  const q=press?ease((s-.38)/.62):s,turn=press?.65*q:1.29*q-.64
  stand(17,.58*turn)
  spine(PI/2,-turn)
  const a=lift?-.88+1.24*s:chop?.4-1.29*s:-.12
  const r=press?19+30*ease(s/.38):48
  const grip=add(point(sh,front(),r*cos(a)),0,r*sin(a))
  pulley([23,lift?12:chop?164:127,-106],grip)
  arms=sides(k=>reach(k,point(grip,axis,4.5*k),[-.25,-1,k*.5]))
  props.push(['rod',point(grip,axis,-7),point(grip,axis,7),2,'steel'])
  yaw=48;pitch=20
 }else if(core===832||[70,154,192,472].includes(flex)){
  hipAxis=[0,0,1]
  if(core===832){
   props.push(['ball',[0,23,0],23,'pad'])
   hip=[0,57,0]
   legs=sides(k=>planted(k,39,25))
  }else if(flex===192){
   legs=[extended(-1),foot(1,[31,8,-21],.04,[0,1,-.18])]
  }else stand()
  spine(PI/2,core===832?-.48*swing:flex===70?0:flex===154?-.3*hold:-.42*hold)
  if(flex===70){
   arms=sides(k=>{
    const w=add(head,1,-5,k*13)
    return [...reach(k,w,[1-.9*s,-.08,k*(.42+.58*s)]),add(w,-6,4,-3*k)]
   })
  }else if(flex===154){
   props.push(['box',[8,92,-49],[15,184,8],'wall'])
   const w=[10,158,-39]
   arms=[[...reach(-1,w,[0,-1,-1]),add(w,0,9)],straight(1,-1.57,.09)]
  }else if(flex===192){
   const target=add(shoulder(1),-5,-Math.sqrt(54**2-25))
   arms=[reach(-1,add(legs[1][0],0,0,-9),[.6,-.6,-.1]),
    [lerp(shoulder(1),target,.5),target,add(target,-4,2-target[1])]]
  }else arms=sides(crossed)
  yaw=flex===154?43:58;pitch=17
 }else if(flex===151||flex===513){
  // Step back from a fixed surface and hinge without changing hand contact.
  const chair=flex===151
  hip=chair?[-13-18*hold,82-4*hold,0]:[-9-13*hold,82-2*hold,0]
  legs=sides(k=>planted(k,0,12))
  spine(PI/2+(chair?.69+.61*hold:.42+.35*hold))
  if(chair){
   props.push(['box',[70,49,0],[5,98,45],'wood'],['box',[88,39,0],[35,5,45],'wood'],
    ['box',[104,19,0],[5,38,42],'wood'],['box',[110,86,0],[5,172,91],'wall'])
   arms=sides(k=>[...reach(k,[69,102,17*k],[0,-1,k*.08]),[76,100,17*k]])
  }else{
   props.push(['box',[63,84,0],[5,168,80],'wall'])
   arms=[reach(-1,[15,76,-16],[-1,0,-.5]),[...reach(1,[56,138,17],[-.15,-.5,1]),[58,147,17]]]
  }
  yaw=chair?-15:-21
 }else if([146,528,620,879,330,159].includes(flex)){
  // Solve one or both thighs from a fixed kneeling contact.
  const runner=flex===620,lunge=flex===879,cat=flex===146,lat=flex===528,hug=flex===330
  const x=runner?17-16*hold:lunge?25:lat?-9-11*hold:cat?-2:0
  hip=[runner?x:lat?x+9:0,6.5+sqrt(40**2-x*x-4),0]
  hipAxis=[0,0,1]
  legs=[kneel(-1,hip[0]-x),runner?foot(1,[68,7,14],.57+.88*hold):
   lunge?foot(1,[34,7,25],0,[1,.3,.47]):kneel(1,hip[0]-x)]
  if(cat){
   spine(PI-.226-.007*s,0,.12+.87*s)
   arch=7*s
   arms=sides(k=>[...reach(k,[51,4.5,17*k],[-1,0,k*.15]),[60,2,17*k]])
   yaw=13;pitch=8
  }else if(runner){
   spine(PI/2+.24+.48*hold)
   arms=sides(k=>reach(k,add(hip,6,8,14*k),[-1,0,k]))
  }else if(lunge){
   spine(PI-.407-.04*hold,-1.16*hold)
   const v=[.12,-cos(2.66*hold),sin(2.66*hold)]
   arms=[[...reach(-1,[50,4.5,-23],[-1,0,-.45]),[59,2,-23]],
    [27,54].map(n=>point(shoulder(1),unit(v),n))]
   pitch=22;yaw=51
  }else if(lat){
   bench(67,34,48)
   props[0][2][2]=52
   spine(PI-.43+.31*hold)
   arms=sides(k=>{
    const w=k>0?[91,38,17]:[58,38,-17]
    return [...reach(k,w,[0,.3,k]),add(w,9,-1)]
   })
  }else if(hug){
   props.push(['ball',[53,33,0],33,'pad'])
   spine(PI-.85+.11*hold,0,.18+.19*hold)
   arms=sides(k=>reach(k,[65,48+2*(1-hold),k*30],[0,.25,k]))
   yaw=31;pitch=22
  }else{
   props.push(['ball',[37,36,-47],36,'pad'],['box',[37,49,-86],[89,98,5],'wall'])
   spine(PI/2+.69,-.26*hold)
   const target=[59,73,-44]
   arms=[[...reach(-1,target,[0,-.29,-1]),add(target,9,-3)],reach(1,[7,52,16],[-1,0,1])]
   yaw=57;pitch=21
  }
 }else if(flex===22){
  // A short roll over the outer shin. The opposite knee remains grounded.
  const x=-3+6*s
  hip=[x,46.5,0]
  spine(PI-.17)
  const knee=[x+sqrt(40**2-29.5**2-7**2),17,15],ankle=add(knee,-39,0)
  legs=[kneel(-1,x,-8),[knee,ankle,polar(ankle,16.5,PI+.26)]]
  const o=lerp(knee,ankle,.51+.077*s),r=5.75
  props.push(['rod',[o[0],r,7],[o[0],r,29],r,'accent'])
  arms=sides(k=>[...reach(k,[50,4.5,17*k],[-1,0,k*.3]),[59,2,17*k]])
  pitch=24
 }else if(flex===579||flex===4){
  // A short pass keeps the body weight supported through the forearms.
  const inner=flex===4,x=(s-.5)*8
  hip=[inner?0:x,21,inner?x:0]
  spine(PI-.21)
  arms=sides(k=>{
   const elbow=add(shoulder(k),0,-26,k*sqrt(27**2-26**2))
   const w=add(elbow,sqrt(27**2-(elbow[1]-4)**2),4-elbow[1])
   return [elbow,w,add(w,9,-2)]
  })
  legs=sides(k=>{
   if(k<0&&inner||k>0&&!inner){
    const knee=polar(socket(k),40,PI+.16),ankle=polar(knee,39,PI+.166)
    return [knee,ankle,polar(ankle,16.5,PI+.23)]
   }
   if(inner){
    const knee=add(socket(k),-3,-5,sqrt(40**2-34))
    const ankle=add(knee,-sqrt(39**2-8**2),-8)
    return [knee,ankle,polar(ankle,16.5,PI+.24)]
   }
   const knee=add(socket(k),-13,-14.5,-sqrt(40**2-13**2-14.5**2))
   const ankle=add(knee,-sqrt(39**2-10**2),0,10)
   return [knee,ankle,polar(ankle,16.5,PI+.19)]
  })
  const c=inner?[-2,5.5,29+x*.5]:[-23+x*.5,5,8]
  const e=inner?[12,0,0]:[0,0,12]
  props.push(['rod',sub(c,e),plus(c,e),c[1],'accent'])
  yaw=inner?49:18;pitch=inner?46:24
 }else if(flex===414){
  const x=(s-.5)*8
  hip=[x,17,0]
  hipAxis=[0,-1,0]
  spine(.31,-PI/2)
  const center=[-36+x*.5,6,0]
  props.push(['rod',add(center,0,0,-28),add(center,0,0,28),6,'accent'])
  arms=[reach(-1,[-34,4.5,24],[1,0,1]),straight(1,PI+.16,.03)]
  legs=sides(k=>k>0?bend(k,0,-.04,.46):foot(k,[40,7,28],.08,[0,.48,1]))
  yaw=-18;pitch=18
 }else if(bridge){
  const thrust=id==='ref_Barbell_Hip_Thrust',table=id==='bw_tabletop',heel=id==='bw_heelBridge'
  const ball=id==='ref_Physioball_Hip_Bridge',slider=id==='ref_Platform_Hamstring_Slides'
  const bar=thrust||id==='ref_Barbell_Glute_Bridge'
  if(thrust)bench(-64,33,34)
  sh=thrust?[-51,46,0]:table?[-45+19*(1-s),4.5+sqrt(53.6**2-(19*(1-s))**2),0]:[-51,13,0]
  const top=table?58.1:sh[1],ankleY=heel?8:7
  // Align shoulder, hip and knee at the top with a vertical supporting shin.
  const slope=ball?.31:asin((ankleY+39-top)/91)
  const y=slider?20:mix(thrust?19:13,top+51*sin(slope),s)
  hip=add(sh,sqrt(51**2-(y-sh[1])**2),y-sh[1])
  const x=(table?-45:-51)+91*cos(slope)
  head=table?point(point(sh,upright(),19),front(),6):thrust?add(sh,-16,12):add(sh,-20,0)
  if(!table)face=thrust?[.44,.898,0]:[0,1,0]
  legs=sides(k=>{
   if(id==='singleBridge'&&k<0)return bend(k,.45+.15*s,.4+.15*s,1.58+.15*s)
   if(slider){
    const a=[mix(71,39,s),10,k*10]
    props.push(['box',[a[0]-1,1.5,a[2]],[17,3,13],'accent'])
    return foot(k,a,1.29)
   }
   if(ball){
    // Keep the calf tangent to a fixed-radius ball at both leg angles.
    const r=22,h=sqrt((r+5)**2-8**2),mid=[64.5,r,8*k]
    const knee=ik(socket(k),mid,40,Math.hypot(22,h),[0,1,0])
    const shin=Math.atan2(r-knee[1],mid[0]-knee[0])+Math.atan2(h,22)
    const ankle=polar(knee,39,shin)
    if(k>0)props.push(['ball',[mid[0],r,0],r,'steel'])
    return [knee,ankle,polar(ankle,16.5,shin+1.18)]
   }
   return foot(k,[x,ankleY,k*9],heel?.83:0)
  })
  if(table){
   arms=sides(k=>{
    const w=[-45,4.5,k*17]
    return [...reach(k,w,[-1,0,k*.2]),add(w,8,-2,k*3)]
   })
  }else if(bar||id==='dbBridge'){
   const center=point(hip,front(),14.4)
   props.push(bar?['bar',center,axis,63,14]:['db',center,axis,1.08])
   if(bar)props.push(['rod',add(center,0,0,-14),add(center,0,0,14),4,'pad'])
   arms=sides(k=>reach(k,add(center,0,0,k*(bar?21:10)),[0,-.2,k]))
  }else arms=sides(k=>brace(k,ball?.57:.17))
  yaw=bar?29:20
 }else if(id==='deadBug'||id==='heelTap'){
  // Alternate only after the active side has returned to tabletop.
  const bug=id==='deadBug'
  const tap=Math.acos((13-7)/Math.hypot(40,39))-Math.atan2(39,40)
  legs=sides(k=>{
   const f=cycle(k)
   return bug?bend(k,PI/2-1.14*f,.26*f,1.32-.32*f):
    bend(k,PI/2-tap*f,-tap*f,1.32-tap*f)
  })
  arms=sides(k=>bug?straight(k,PI/2+1.45*cycle(-k)):brace(k))
  yaw=32;pitch=22
 }else if(id==='legRaise'||id==='flutterKick'||core===625){
  legs=sides(k=>{
   if(core===625){
    const a=.53+.24*k*swing
    const spread=.015+.31*cos(2*phase),v=[cos(a)*cos(spread),sin(a),k*sin(spread)*cos(a)]
    const knee=point(socket(k),v,40),ankle=point(knee,v,39)
    return [knee,ankle,polar(ankle,16.5,a+.47)]
   }
   const a=id==='legRaise'?1.56-.99*s:.49+.19*k*swing
   return bend(k,a+.05,a-.05,a+.54)
  })
  arms=sides(k=>brace(k))
  if(core===625){yaw=37;pitch=36}
 }else if(id==='flex_slide'||id==='flex_angel'||id==='flex_ankles'||flex===645){
  const seated=flex===645||id==='flex_ankles'
  if(seated)spine(flex===645?1.54+.36*hold:1.0)
  legs=sides(k=>{
   const q=id==='flex_slide'&&k>0?s:0
   return foot(k,[78.4-43*q,7,k*10],id==='flex_ankles'?1.49-.98*s:1.37-1.16*q)
  })
  if(id==='flex_angel'){
   arms=sides(k=>straight(k,-.08,.11+2.77*s));pitch=42
  }else if(flex===645)arms=sides(k=>straight(k,-.89-.25*hold,.055))
  else if(seated)arms=sides(k=>reach(k,[-42,4.5,k*20],[-1,0,k*.02]))
  else arms=sides(k=>brace(k))
 }else if(core===7||core===183){
  const bike=core===7
  hipAxis=[0,0,1]
  spine(bike?.29:.3*s,bike?-.38*swing:-.39*s,.21)
  legs=sides(k=>bike?bend(k,1.19+.84*k*swing,-.04-.21*k*swing):
   k<0?planted(k):foot(k,[49-31*s,7+32*s,10],.92*s))
  arms=sides(k=>reach(k,point(point(head,axis,13*k),front(),3),[.8,.3,k]))
  pitch=28;yaw=42
 }else if(core===10){
  const a=.26*swing,b=.18
  sh=[-51*cos(b)*cos(a),13+51*sin(b),51*cos(b)*sin(a)]
  axis=[sin(a),0,cos(a)]
  hipAxis=[0,0,1]
  legs=sides(k=>planted(k,27,14))
  arms=sides(k=>{
   const v=unit(sub([26,6,k*17],shoulder(k)))
   return [27,54,64].map(r=>point(shoulder(k),v,r))
  })
  pitch=46;yaw=13
 }else if(core===548||core===622){
  hipAxis=[0,0,1]
  spine(1.17,.55*swing,.1)
  legs=sides(k=>planted(k,48,14))
  const plate=core===548,c=point(point(sh,front(),plate?21:36),upright(),-10)
  if(plate)props.push(['rod',point(c,front(),-2),point(c,front(),2),11,'steel'])
  arms=sides(k=>reach(k,point(c,axis,k*(plate?11:4)),[0,-1,k*.45]))
  yaw=57;pitch=26
 }else if(core===673){
  // Both legs lift together in the frontal plane.
  hip=[0,16,0]
  hipAxis=[0,-1,0]
  spine(.16+.31*s,-PI/2)
  legs=sides(k=>bend(k,.025+.38*s,.015+.38*s,.11+.38*s))
  const w=add(shoulder(1),-48,5-shoulder(1)[1],10)
  arms=[straight(-1,-.08+.14*s),reach(1,w,[0,-.1,1])]
  yaw=12
 }else if(core===653){
  bench(-15,36,54)
  hip=[0,48,0]
  spine(1.1+.1*s,0,.1)
  arms=sides(k=>reach(k,[-25,44,k*20],[-1,0,k*.3]))
  legs=sides(k=>bend(k,.19+1.31*s,-.39-.61*s,.56-.29*s))
 }else if(id==='reverseCrunch'||[126,180,205,274,420].includes(core)){
  const long=[180,274,420].includes(core),decline=core===205,flat=core===274
  if(flat){bench(-38,36,92);sh[1]+=36}
  if(decline)sh[1]+=42
  hip=polar(sh,51,(decline?-.16:0)+.135*s)
  if(core===180)spine(.3*s,0,.16*s)
  legs=sides(k=>bend(k,mix(long?.09:1.48,2.17,s),-.28*s,1.16-.3*s))
  if(decline){
   const handle=add(sh,-22,7)
   props.push(['rod',add(handle,0,0,-28),add(handle,0,0,28),2,'steel'])
   arms=sides(k=>reach(k,add(handle,0,0,k*20),[-.15,.7,k]))
  }else if(flat)arms=sides(k=>reach(k,[-6,40,k*20],[0,-.24,k]))
  else if(core===180)arms=sides(k=>straight(k,PI-.09-2.62*s,.08))
  else arms=sides(k=>brace(k,.2))
  if(core===126){
   const base=[116,9,0]
   props.push(['box',[124,24,0],[10,48,22],'steel'],['ball',base,5,'dark'])
   for(const [,a] of legs)props.push(['ball',a,6,'accent'],['rod',a,base,.9,'cable'])
  }
 }else if(id==='crunch'||[0,188,189,198,203,262,286,367,485,696,831,842,862].includes(core)||flex===5||flex===448){
  const sit=core===696||core===286,decline=core===198||core===203,jack=core===367
  if(decline)hip=[0,43,0]
  if(core===262){
   hip=[0,49,0]
   props.push(['ball',[-29,21,0],21,'steel'])
  }
  hipAxis=[0,0,1]
  const b=jack?1.13:sit?1.28:core===0?1.04:core===831?.51:.34
  spine((core===262?-.09:decline?-.16:0)+(flex<0?b*s:0),core===203?-.39*s:0,flex<0?.21*s:0)
  legs=sides(k=>{
   if(decline)return foot(k,[48,44,k*10])
   if(core===262)return planted(k,38,20)
   if(core===286||flex===5)return foot(k,[44,8,k*5],1.26,[0,flex===5?1.5-1.03*hold:.5,k])
   if(core===831)return bend(k,1.59,1.48,2.25)
   if(core===842)return bend(k,1.87,-.56,.78)
   if(core===189)return bend(k,1.57,0)
   if(jack)return bend(k,.035+1.2*s,-.075+1.2*s,.36+1.2*s)
   if(flex===448||core===485){
    const turn=flex===448?hold:1
    return foot(k,[44,7+(1-k)*7*turn,k*10+9*turn],.71*turn,[0,1-.73*turn,.97*turn])
   }
   return planted(k)
  })
  if(core===189)props.push(['ball',[23,24,0],24,'steel'])
  if(flex===448){arms=sides(k=>straight(k,-.45,1.31));pitch=38}
  else if(flex===5)arms=sides(k=>brace(k,.4))
  else if(core===188)arms=sides(k=>straight(k,PI-.09-.32*s))
  else if(jack)arms=sides(k=>straight(k,PI-.1-2.59*s))
  else if(core===831)arms=sides(k=>straight(k,.84-.11*s,-.09))
  else if(core===862||decline){
   const c=point(point(sh,front(),decline?16:22),upright(),-12)
   if(core===862)props.push(['ball',c,10,'steel'])
   arms=sides(k=>reach(k,point(c,axis,k*(decline?-6:12)),[.85,.4,k*.5]))
  }else arms=sides(k=>straight(k,.18+(sit||core===0?-.65:.09)*s,.09))
 }else if([1,21,331,395,523,647].includes(flex)){
  const seated=flex===647,figure=flex===21||seated,both=flex===331
  if(seated)spine(1.02+.034*hold)
  const supported=seated?planted(-1,52):bend(-1,flex===1?PI/2:1.4+.66*hold,flex===1?1.42*hold:-.56,.83+(flex===1?1.53*hold:0))
  if(flex===395){
   for(const p of supported)p[2]+=18*hold
   supported[0]=ik(socket(-1),supported[1],40,39,[-1,.6,.67*hold])
  }
  legs=[supported,figure?foot(1,add(lerp(socket(-1),supported[0],.76),7,7,-3),1.8,[.2,.7,1]):
   both?bend(1,1.4+.66*hold,-.56):flex===1?extended(1):planted(1)]
  arms=sides(k=>{
   if(seated)return reach(k,[-34,4.5,k*20],[-1,0,k*.16])
   const side=both?k:-1,target=lerp(socket(side),legs[side<0?0:1][0],.66)
   const tip=add(target,-3,flex===395?4*hold-1:-1,k*6),wrist=point(tip,unit(sub(shoulder(k),tip)),8)
   return [...reach(k,wrist,[.1,-.5,k]),tip]
  })
  yaw=39;pitch=28
 }else if([314,335,416,637].includes(flex)){
  const seated=flex===637,wall=flex===416
  if(seated)spine(1.74)
  const a=.49+.82*hold,crossing=flex===335?-.24*hold:0
  const v=[cos(a)*cos(crossing),sin(a)*cos(crossing),sin(crossing)]
  const ankle=point(socket(1),v,78.6)
  legs=[flex===314?planted(-1):extended(-1),seated?foot(1,[78.4,7,10],1.08+.69*hold):
   wall?foot(1,[10,90+1.2*hold,10],2.69):foot(1,ankle,a+1.04,[-1,1,0])]
  if(wall){
   props.push(['box',[18,55,23],[5,110,45],'wall'])
   arms=sides(k=>brace(k))
   yaw=-24
  }else{
   const end=lerp(legs[1][1],legs[1][2],.82)
   arms=sides(k=>{
    const w=point(shoulder(k),unit(sub(end,shoulder(k))),seated?38:45)
    props.push(['rod',w,add(end,0,0,4*k),1.1,'accent'])
    return reach(k,w,[-.1,-.36,k])
   })
   props.push(['rod',add(end,0,0,-5),add(end,0,0,5),1.2,'accent'])
  }
 }else if(flex===150||flex===153||flex===281){
  // Seated drills use the same edge of the chair as their pivot.
  const ball=flex===281,both=flex===153
  bench(-12,39,42)
  hip=[0,51,0]
  spine(1.58+(ball?.07:both?.78:.41)*hold)
  legs=sides(k=>{
   if(k<0||both)return planted(k,39,both?17:11)
   if(!ball)return foot(k,[64,7,10],1.29)
   const x=31+9*s
   props.push(['ball',[39+x*.1,4,10],4,'accent'])
   return foot(k,[x,15,10])
  })
  arms=sides(k=>both?straight(k,-.18-.52*hold,.035):
   reach(k,[19+9*hold,58+2*k,k*14],[-.5,.03,k*.7]))
 }else if([633,308,657,827,849,20].includes(flex)){
  const straddle=flex===827,hug=flex===849,circles=flex===20
  const lean=straddle?.64+.33*hold:hug?.19+.15*hold:circles?.32:flex===308?.46+.17*hold:0
  spine(PI/2+lean,0,hug?.1+.26*hold:0)
  legs=sides(k=>{
   if(circles){
    if(k<0)return extended(k)
    const [knee,ankle]=foot(k,[56,26,9]),a=2*PI*s
    const v=unit([.36+.27*cos(a),1,.32*sin(a)])
    return [knee,ankle,point(ankle,v,16.5)]
   }
   if(straddle)return foot(k,[59,7,k*59],1.46)
   if(flex===308)return foot(k,[34,8,k*6],1.42,[0,.41,k])
   if(flex===657)return foot(k,[24+8*k,8,-k*15],1.22,[0,.24,k])
   return planted(k,hug?33:51)
  })
  arms=sides(k=>{
   if(straddle)return reach(k,[48+26*hold,5,k*12],[0,.1,k])
   if(flex===633){
    const e=polar(shoulder(k),27,-1.91-.19*hold),w=polar(e,27,-1.54-.56*hold)
    return [e,w,polar(w,8,-1.15-.8*hold)]
   }
   if(flex===308){
    const tip=add(legs[k<0?0:1][1],1,3,k*6)
    return [...reach(k,add(tip,0,7),[-1,0,k]),tip]
   }
   if(flex===657){
    const v=[cos(.49+1.06*hold),sin(.49+1.06*hold),0]
    return reach(k,add(point(sh,v,43+8.7*hold),0,0,k*4),[.12,-.2,k])
   }
   const target=circles?lerp(legs[1][0],legs[1][1],.31):lerp(socket(k),legs[k<0?0:1][0],.71)
   return reach(k,add(target,4,-2,k*(circles?7:1)),[-.23,-.07,k])
  })
  yaw=straddle?59:34;pitch=straddle?32:18
 }else if([361,489,670,677].includes(flex)){
  // The nearer lateral hip supports the stacked pelvis. In the open-book
  // stretch the rib cage rotates while both knees remain on the ground.
  const open=flex===361,quad=flex===489
  hip=[0,16,0]
  hipAxis=[0,-1,0]
  spine(.145,open?-PI/2+1.45*hold:-PI/2)
  const stacked=k=>{
   const start=socket(k)
   const a=quad?.34:.85,b=quad?-.38:-.48
   const knee=add(start,40*cos(a),0,40*sin(a)),ankle=add(knee,39*cos(b),0,39*sin(b))
   return [knee,ankle,add(ankle,5.6,0,15.52)]
  }
  legs=sides(k=>{
   if(k>0)return stacked(k)
   if(quad){
    const a=-2.02-.43*hold,knee=add(socket(k),40*cos(.16),0,40*sin(.16)),ankle=add(knee,39*cos(a),0,39*sin(a))
    return [knee,ankle,add(ankle,16.5*cos(a+1.22),0,16.5*sin(a+1.22))]
   }
   if(flex===677)return foot(k,[53,16,10],.04,[0,.02+1.52*hold,1])
   return stacked(k)
  })
  arms=sides(k=>{
   if(open){
    const v=[0,sin(2.75*hold),cos(2.75*hold)]
    return [27,54].map(r=>point(shoulder(k),k<0?v:[0,0,1],r))
   }
   if(k>0)return straight(k,PI-.04,.03)
   if(quad){
    const v=unit(sub(legs[0][1],shoulder(k)))
    return [27,54,63].map(r=>point(shoulder(k),v,r))
   }
   if(flex===677){
    const tip=lerp(socket(k),legs[0][0],.28)
    return [...reach(k,add(tip,-8,2),[0,1,.2]),tip]
   }
   return reach(k,[-68-10*hold,5,25],[.5,-.2,1])
  })
  yaw=quad?-25:31;pitch=34
 }else if([142,313,545].includes(flex)){
  const seated=flex===545,calf=flex===142
  const shift=8*(s-.5),radius=seated?6.5:calf?5:6
  hip=[shift,seated?24:calf?23:19,0]
  spine((seated?.64:calf?.67:.75)-.008*shift)
  arms=sides(k=>reach(k,[-39,4.5,k*21],[-1,.2,k*.19]))
  legs=sides(k=>{
   if(k<0||seated)return planted(k,44,16)
   return calf?bend(k,0,-.41,1.23):bend(k,0,-.31,1.27)
  })
  const mid=[(seated?0:calf?58:22)+shift*.5,radius,seated?5:9]
  props.push(['rod',add(mid,0,0,-13),add(mid,0,0,13),radius,'accent'])
  yaw=18
 }else return
 if([198,203,205].includes(core)){
  const reverse=core===205
  const tilt=reverse?-.16:.16
  const pad=x=>[x,(reverse?34:31)+x*Math.tan(tilt),0]
  const a=pad(-77),b=pad(reverse?9:56)
  for(let z=-13;z<=13;z+=6.5)props.push(['rod',add(a,0,-4,z),add(b,0,-4,z),4,'pad'])
  for(const p of [a,b])props.push(['box',[p[0],(p[1]-7)/2,0],[6,p[1]-7,28],'steel'])
  if(!reverse)props.push(['rod',[47,54,-21],[47,54,21],5,'dark'])
  else props.push(['rod',a,add(sh,-22,7),2,'steel'])
 }
 head??=point(sh,upright(),20)
 return {sh,hip,head,arms,legs,props,yaw,pitch,arch,axis,hipAxis,face:face||front()}
})
