// Preacher benches and supported curls. Working elbows remain fixed
// against the support. Each forearm turns on a circular arc about its elbow.
;(window.formsetRigs ??= []).push(function curls3d(d,t,R){
 const n=d.family==='press'?d.code:0
 if(![561,124,182,593,464,465,467,516,562,638,762,784,843,886].includes(n))return
 const {add,ik,ease,s,mix,lerp}=R
 const {sqrt,sin,cos,PI}=Math
 const sides=[-1,1],props=[]
 const rod=(a,b,r=1.8,c='steel')=>props.push(['rod',a,b,r,c])
 const box=(a,size,c='pad')=>props.push(['box',a,size,c])
 const concentration=[182,638,762].includes(n)
 const standing=n===762||n===784
 const machine=[464,465,467].includes(n)
 const single=[516,562,784,182,762].includes(n)
 const incline=n===784
 const tilt=concentration?(standing?1.39:1.09):incline?.68:.36
 const hip=standing?(incline?[0,82,0]:[-18,62,0]):[0,52,0]
 const sh=add(hip,51*sin(tilt),51*cos(tilt))
 const head=add(sh,20*sin(tilt),20*cos(tilt))
 const yaw=concentration?(single?66:34):incline?17:32
 const pitch=concentration?13:10
 if(!standing){
  box([-4,39,0],[32,6,40])
  box([-6,21,0],[9,34,11],'steel')
  box([-6,2,0],[28,4,44],'dark')
 }
 const legs=sides.map(i=>{
  const a=concentration?.68:.11
  const thigh=add(hip,0,0,8*i)
  const knee=add(thigh,sqrt(40**2-36)*cos(a),-6,i*sqrt(40**2-36)*sin(a))
  let ankle=add(knee,0,-39)
  if(standing)ankle=[incline?12*i:0,7,i*(incline?14:33)]
  const k=standing?ik(thigh,ankle,40,39,[1,0,i*(incline?.15:.86)]):knee
  const toe=add(ankle,16*cos(a*.72),-4,i*16*sin(a*.72))
  return [k,ankle,toe]
 })
 // The forearm rotates only at the ends of a Zottman curl. A stripe
 // near the hand makes pronation visible even with symmetric plates.
 const turn=n===886?PI*(ease((t-.41)/.13)-ease((t-.91)/.09)):n===562?PI/2:n===593?PI:0
 const effort=n===886?ease(t/.41)*ease((.91-t)/.37):n===467?1-s:s
 const slope=incline?1.03:n===464?.53:.75
 const arms=sides.map((i,j)=>{
  const shoulder=add(sh,0,0,17*i)
  if(i===-1&&single){
   const h=incline?add(hip,0,14,-17):add(legs[j][0],-3,7,-3)
   return [ik(shoulder,h,27,27,[-1,-.3,-.65]),h]
  }
  let elbow,angle,dz
  if(concentration){
   // A wide stance leaves space for the load inside the knees.
   const dx=standing?-17:-14,offset=5*i
   elbow=add(shoulder,dx,-sqrt(27**2-dx**2-offset**2),offset)
   angle=mix(n===638?-1.00:-1.66,.30,effort)
   dz=(single?-13:-12)*i
  }else{
   elbow=add(shoulder,27*cos(slope),-27*sin(slope))
   angle=-slope+.16+effort*(n===467?1.41:2.02)
   dz=0
   // Rounded pads sit beneath the upper arm along its true incline.
   const support=len=>add(shoulder,len*cos(slope)-9*sin(slope),-len*sin(slope)-9*cos(slope))
   const end=support(incline?57:30)
   for(let z=-7;z<=7;z+=3.5)rod(add(support(12),0,0,z),add(end,0,0,z),3.5,'pad')
   const post=add(end,-4,-6,8*i)
   rod(end,post,3)
   rod(post,[post[0],3,post[2]],2.6)
   box([post[0],2,post[2]],[38,4,9],'dark')
   if(machine){
    const pivot=add(elbow,0,0,14*i)
    rod(post,pivot,2.6)
    rod(add(pivot,0,0,-4),add(pivot,0,0,4),5,'dark')
    rod(add(pivot,0,0,-4.4),add(pivot,0,0,4.4),2.3,'accent')
   }
  }
  const length=sqrt(27**2-dz**2)
  const hand=add(elbow,length*cos(angle),length*sin(angle),dz)
  if(machine){
   const end=add(hand,0,0,14*i)
   rod(add(elbow,0,0,14*i),end,2.4)
   rod(end,add(hand,0,0,-6*i),1.8,'dark')
  }else if(n===124){
   if(i===1){
    const mid=add(hand,0,0,-17),pulley=[91,7,0]
    rod(add(mid,0,0,-23),add(mid,0,0,23))
    rod(mid,pulley,1.1,'cable')
    box([91,4,0],[14,8,17],'dark')
    rod(add(pulley,0,0,-4),add(pulley,0,0,4),5)
   }
  }else if([561,593,638].includes(n)){
   if(i===1)props.push(['bar',[hand[0],hand[1],0],[0,0,1],43,9])
  }else{
   const db=[-sin(angle)*sin(turn),cos(angle)*sin(turn),i*cos(turn)]
   props.push(['db',hand,db,concentration?.66:.83])
  }
  const mark=lerp(elbow,hand,.76)
  const side=add(mark,-3.5*sin(angle)*cos(turn),3.5*cos(angle)*cos(turn),-3.5*i*sin(turn))
  rod(side,add(side,3*cos(angle),3*sin(angle)),1.3,'accent')
  return [elbow,hand]
 })
 return {sh,hip,head,arms,legs,props,yaw,pitch}
})
