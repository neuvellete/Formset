// Calisthenics skill demonstrations. All rotations happen in world space.
// Supports are fixed to the floor or wall, with alternating contact during climbs.
;(window.formsetRigs ??= []).push(function skill3d(d,t,R){
 if(!d.id.startsWith('cal_'))return
 const {s,hold,ease,mix,lerp,add,ik,sub,plus,mul,cross,unit}=R
 const {sqrt,sin,cos,PI}=Math
 const sides=fn=>[-1,1].map(fn)
 const span=(length,delta)=>sqrt(Math.max(0,length*length-delta*delta))
 const point=(p,dir,r)=>plus(p,mul(dir,r))
 const polar=(p,r,a)=>add(p,r*cos(a),r*sin(a))
 const pause=(a,b)=>ease(t/a)*ease((1-t)/b)
 const props=[]
 const box=(x,y,w,h,z,color)=>props.push(['box',[x,y,0],[w,h,z],color])
 const wall=(x,h)=>box(x-2,h/2,4,h,73,'wall')
 let sh,hip,head,shoulderRoot,face,arms,legs,yaw=26,pitch=11,arch=0
 const root=(k)=>add(shoulderRoot||sh,0,0,k*17)
 const socket=k=>add(hip,0,0,k*8)
 const palm=(k,w,bend=.30)=>{
  const start=root(k)
  return [ik(start,w,27,27,[-1,.05,k*bend]),w,add(w,10,-1.6,k*.6)]
 }
 const straight=(k,dir)=>[point(root(k),dir,27),point(root(k),dir,54),point(root(k),dir,63)]
 const palms=(x,w=17)=>sides(k=>palm(k,[x,4.5,k*w]))
 const leg=(k,a,toe,pole)=>[ik(socket(k),a,40,39,pole),a,toe]
 const foot=(k,x,y,spread=8)=>[x,y,k*spread]
 const kneePole=(h,a)=>[h[1]-a[1],a[0]-h[0],0]
 const chin=(a)=>{
  const u=unit(sub(sh,hip)),f=cross(u,[0,0,1])
  head=point(point(sh,u,20*cos(a)),f,20*sin(a))
  face=plus(mul(f,cos(a)),mul(u,-sin(a)))
 }
 switch(d.id){
  case 'cal_press':
  case 'cal_plus': {
   const plusOnly=d.id==='cal_plus',q=plusOnly?0:pause(.47,.35)
   // Rotate around both forefeet. Find the shoulder with straight legs and trunk.
   const footAngle=1.13+.48*q
   const a=polar([-65,3,0],16.5,PI-footAngle)
   const reach=plusOnly?54:span(54,Math.hypot(4,5))
   const wx=-65-(plusOnly?0:5)-16.5*cos(1.13)+span(130,4.5+reach-3-16.5*sin(1.13))
   const h=4.5+reach-27*q
   sh=[a[0]+span(130,h-a[1]),h,0]
   hip=lerp(sh,a,51/130)
   if(plusOnly){
    // The shoulder girdle stays over the palms while the ribcage moves.
    const spread=ease(t/.26)-2*ease((t-.26)/.39)+ease((t-.68)/.32)
    shoulderRoot=sh
    const y=sh[1]-3.8*spread
    sh=[hip[0]+span(51,y-hip[1]),y,0]
    chin(-.08)
   }
   legs=sides(k=>[lerp(socket(k),add(a,0,0,k*8),40/79),add(a,0,0,k*8),foot(k,-65,3)])
   arms=sides(k=>palm(k,[wx,4.5,k*(plusOnly?17:21)],.73))
   yaw=plusOnly?25:32;pitch=plusOnly?24:15
   break
  }
  case 'cal_tuck':
  case 'cal_extend': {
   const extend=d.id==='cal_extend',q=extend?s:0
   const up=extend?1:hold
   hip=[0,13,0]
   sh=polar(hip,51,PI-(.32-.06*q)*up)
   arch=(5.45-1.1*q)*up
   chin(.36*up)
   legs=sides(k=>{
    const knee=polar(socket(k),40,PI/2-1.23*q)
    const a=polar(knee,39,.27*q)
    return [knee,a,polar(a,16.5,1.28-.64*q)]
   })
   const a=-.13+.16*up+3.015*q
   arms=sides(k=>straight(k,[cos(a),sin(a),0]))
   yaw=21;pitch=16
   break
  }
  case 'cal_squat':
  case 'cal_single': {
   const chair=d.id==='cal_single',q=pause(.5,.35)
   hip=[-(chair?28:29)*q,mix(chair?85.6:85.45,chair?56:45,q),chair?7:0]
   sh=polar(hip,51,PI/2-.055-(chair?.76:.56)*q)
   const angle=mix(chair?-.55:-1.42,.04,q)
   arms=sides(k=>straight(k,[cos(angle),sin(angle),0]))
   legs=sides(k=>{
    if(chair&&k<0){
     const dir=unit([sin(.46+.9*q),-cos(.46+.9*q),-.15])
     const knee=point(socket(k),dir,40),a=point(knee,dir,39)
     return [knee,a,polar(a,16.5,.47+.84*q)]
    }
    const a=foot(k,0,7,chair?8:16)
    return leg(k,a,add(a,chair?16:15.65,-4,chair?0:k*3.3),[1,0,chair?-.1:k*.19])
   })
   if(chair){
    wall(-66,109)
    box(-38,42,47,6,50,'pad')
    box(-61,67,5,54,50,'dark')
    for(const x of [-58,-18])for(const z of [-21,21])props.push(['box',[x,19.5,z],[4,39,4],'steel'])
   }
   yaw=chair?34:39
   break
  }
  case 'cal_swim': {
   hip=[-9,11.5,0];sh=[42,11.5,0]
   head=add(sh,20,1.6)
   legs=sides(k=>{
    const knee=add(socket(k),-39.65,-5.2,0),a=add(knee,-39,0,0)
    return [knee,a,add(a,-span(16.5,3.3),-3.3)]
   })
   const lift=ease(t/.16)*ease((1-t)/.16)
   const a=.11+2.87*ease((s-.045)/.955)
   const tilt=-.106+.15*lift
   arms=sides(k=>straight(k,[cos(a)*cos(tilt),sin(tilt),k*sin(a)*cos(tilt)]))
   yaw=8;pitch=63
   break
  }
  case 'cal_wrist': {
   sh=polar([36,4.5,0],54,PI/2-.145*s)
   const knee=[-15,6.2,0],a=add(knee,-39,0)
   hip=ik(sh,knee,51,40,[0,1,0])
   arms=palms(36)
   legs=sides(k=>[add(knee,0,0,k*8),add(a,0,0,k*8),add(a,-16.2,-3.2,k*8)])
   yaw=32;pitch=14
   break
  }
  case 'cal_lean':
  case 'cal_shrug':
  case 'cal_box':
  case 'cal_boxPress': {
   const onBox=d.id.startsWith('cal_box'),press=d.id==='cal_boxPress',shrug=d.id==='cal_shrug'
   const wx=onBox?23.4:40
   const toe=[onBox?-39:-41,onBox?51:3,0]
   const fx=onBox?-5:shrug?-9:mix(-12,-5,s)
   const a=add(toe,fx,span(16.5,fx))
   const dx=press?9*s:shrug?-17:onBox?0:mix(-27,0,s)
   sh=[wx+dx,4.5+span(54,dx)-(press?8*s:0),0]
   if(onBox&&!press){
    // Enter by walking the palms in. One hand supports the body throughout
    // each transfer. Reverse the same short steps to unload the shoulders.
    const phase=4*Math.min(1,Math.min(t,1-t)/.34)
    const step=Math.min(3,Math.floor(phase)),p=ease(phase-step)
    const wrists=sides(k=>{
     const moving=(step%2===0)===(k===1)
     const at=moving?mix(Math.max(0,step-1),Math.min(3,step+1),p):step
     return [wx+11*(3-at),4.5+(moving?2.7*sin(PI*p):0),17*k]
    })
    const x=(wrists[0][0]+wrists[1][0])/2
    sh=[x,4.5+span(54,x-wrists[0][0]),0]
    arms=sides(k=>palm(k,wrists[k===1?1:0]))
   }
   if(shrug){
    shoulderRoot=sh
    sh=add(sh,0,-2.5*ease(t/.23)+5*ease((t-.23)/.42)-2.5*ease((t-.68)/.32))
   }
   hip=ik(a,sh,onBox?78.90:78.7,51,[0,1,0])
   legs=sides(k=>leg(k,add(a,0,0,8*k),add(toe,0,0,8*k),kneePole(hip,a)))
   if(!arms)arms=palms(wx)
   chin(-.18)
   if(onBox){
    wall(-72,92)
    box(-49,22,46,44,63,'dark')
    box(-49,46,46,4,63,'pad')
   }
   yaw=23
   break
  }
  case 'cal_wallL': {
   wall(-55,137)
   sh=[31,58.5,0];arms=palms(31)
   // Five short foot transfers, with both hands kept on the floor.
   const p=Math.min(1,Math.min(t,1-t)/.425)
   const start=ik(sh,[-12,6.4,0],51,40,[0,1,0])
   const a=Math.atan2(sh[1]-start[1],sh[0]-start[0])+PI
   const phase=5*p
   const step=Math.min(4,Math.floor(phase)),f=ease(phase-step)
   const positions=sides(k=>{
    const moving=(step%2===0)===(k===1)
    const h=(moving?mix(Math.max(0,step-1),Math.min(4,step+1),f):step)/4
    const lift=moving?sin(PI*f):0
    const tilt=Math.asin(4/16.5)+.20*sin(PI*h)
    const ankle=foot(k,-52+16.5*sin(tilt)+3*lift,mix(3+span(16.5,4),109.5,h))
    return {ankle,toe:add(ankle,-16.5*sin(tilt),-16.5*cos(tilt))}
   })
   const rise=[0,.455,.68,.822,.96,1]
   const angle=mix(a,PI/2,mix(rise[step],rise[step+1],f))
   hip=polar(sh,51,angle)
   legs=positions.map(({ankle,toe},i)=>leg(i*2-1,ankle,toe,kneePole(hip,ankle)))
   chin(-.22)
   yaw=24
   break
  }
  case 'cal_walk':
  case 'cal_handstand': {
   const full=d.id==='cal_handstand',steps=full?18:10
   wall(-65,full?213:174)
   // Move one limb at a time. A hand steps towards the wall before
   // the opposite foot advances. Reverse the sequence on the way down.
   const phase=Math.min(1,Math.min(t,1-t)/.42)*(steps+1)
   const i=Math.min(steps,Math.floor(phase)),progress=phase-i
   const initial=3+span(16.5,4)-58.5
   const start=Math.asin(initial/130),end=full?1.455:.79
   const arc=u=>{
    const angle=mix(start,end,u)
    const toeAngle=mix(Math.asin(4/16.5),1.93,ease((angle+.2)/1.57))
    const length=130-1.6*sin(PI*u)
    const ax=-62+16.5*sin(toeAngle)
    return {ax,ay:58.5+length*sin(angle),toeAngle,
     wx:Math.min(-58+span(130,initial),ax+length*cos(angle))}
   }
   const from=Math.max(0,i-1),to=Math.min(steps,i+1)
   const wristAt=step=>arc(Math.min(1,(step+1)/steps)).wx
   const stride=Math.abs(wristAt(from)-wristAt(to))
   // Allocate time in proportion to stride length. Near vertical
   // the hands travel further than the feet, so allow them more time.
   const distance=arc(to/steps).ay-arc(from/steps).ay
   const transfer=stride?Math.max(.19,Math.min(.62,stride/(stride+distance+3))):0
   const hand=transfer?ease(progress/transfer):0
   const footstep=ease((progress-transfer)/(1-transfer))
   const positions=sides(k=>{
    const moving=(i%2===0)===(k===1)
    const u=(moving?mix(from,to,footstep):i)/steps
    const lift=moving?sin(PI*footstep):0
    const {ax,ay,toeAngle}=arc(u)
    const ankle=foot(k,ax+2.5*lift,ay)
    const toe=add(ankle,-16.5*sin(toeAngle),-16.5*cos(toeAngle))
    const wx=moving?mix(wristAt(from),wristAt(to),hand):wristAt(i)
    const wy=4.5+(moving?3.7*transfer*sin(PI*hand):0)
    return {ankle,toe,wrist:[wx,wy,-17*k]}
   })
   const x=(positions[0].wrist[0]+positions[1].wrist[0])/2
   sh=[x,Math.min(...positions.map(({wrist:w})=>w[1]+span(54,x-w[0]))),0]
   // Intersect the two arcs on which each leg can reach its foot placement.
   let low=-PI,high=PI
   for(const {ankle:[ax,ay]} of positions){
    const r=Math.hypot(sh[0]-ax,ay-sh[1])
    const a=Math.atan2(ay-sh[1],sh[0]-ax)
    const margin=Math.acos(Math.min(1,(r*r+51*51-79*79)/(2*r*51)))
    low=Math.max(low,a-margin);high=Math.min(high,a+margin)
   }
   const u=(phase-.5)/steps
   const desired=mix(start,end,u)+(.09+(full?.51:0)*ease((u-.54)/.29))*sin(PI*u)
   hip=polar(sh,51,PI-Math.max(low,Math.min(high,desired)))
   legs=positions.map(({ankle:a,toe},j)=>leg(2*j-1,a,toe,kneePole(hip,a)))
   arms=sides(k=>palm(k,positions[k===1?0:1].wrist))
   chin(-.24)
   yaw=23
   break
  }
  case 'cal_line': {
   wall(-17,205)
   hip=[0,85.75,0];sh=[0,136.75,0]
   const a=mix(-1.45,1.51,pause(.44,.4))
   arms=sides(k=>straight(k,[cos(a),sin(a),0]))
   legs=sides(k=>leg(k,foot(k,5,7,10),foot(k,21,3,10),[1,0,0]))
   break
  }
  default:return
 }
 const u=unit(sub(sh,hip))
 return {sh,shoulderRoot,hip,arch,head:head||point(sh,u,20),face:face||cross(u,[0,0,1]),arms,legs,props,yaw,pitch}
})
