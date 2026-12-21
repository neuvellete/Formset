// Wrist and forearm work. The grip moves independently from the wrist joint,
// with the elbow and forearm resting on a fixed support where prescribed.
;(window.formsetRigs??=[]).push(function wrist3d(d,t,R){
 const n=+d.code
 if(![662,134,233,235,272,535,536,537,538,881,882].includes(n)||!d.id.startsWith('ref_'))return
 const {s,add,ik,lerp}=R,{cos,sin,sqrt}=Math,signs=[-1,1],Z=[0,0,1],props=[]
 const pad=(c,w)=>props.push(['box',c,w,'pad'])
 const rod=(a,b,r=1.6,color='steel')=>props.push(['rod',a,b,r,color])
 let sh,hip,head,legs,arms,axis=Z,yaw=33,pitch=14
 if(n===233||n===235){
  axis=[0,1,0];hip=[0,20,0];sh=[0,20,-51];head=[0,20,-71]
  legs=signs.map(i=>[[10,20+8*i,38.73],[-8,20+8*i,73.33],[8,20+8*i,77.33]])
  const e=[2,37,-24.075],h=add(e,27),angle=(n===233?1:-1)*s*1.39
  arms=[[[26,5,-57.99],[46,5,-76.13]],[e,h]]
  props.push(['db',add(h,1),[0,cos(angle),sin(angle)],.71])
  pad([0,4,-71],[26,8,23])
  yaw=60;pitch=26
 }else if(n===881||n===882){
  hip=[0,85.95,0];sh=[0,136.95,0];head=[0,156.95,0]
  legs=signs.map(i=>[[0,46,10*i],[0,7,10*i],[16,3,10*i]])
  const grip=[33,105,0]
  arms=signs.map(i=>{
   const a=i*.47*sin(t*4*Math.PI),h=add(grip,-5*cos(a),5*sin(a),i*14)
   return [ik(add(sh,0,0,i*17),h,27,27,[-1,-.4,0]),h,add(grip,2,0,i*14)]
  })
  rod(add(grip,0,0,-25),add(grip,0,0,25),2)
  const a=s*4*Math.PI
  rod(add(grip,0,0,-25),add(grip,3*cos(a),3*sin(a),-25),1.5,'accent')
  if(n===881){
   const weight=[33,24+57*s,0]
   rod(grip,weight,.9,'cable');rod(weight,add(weight,0,-7),8,'dark')
  }
 }else{
  const cable=n===662||n===134,db=n===535||n===538,fingers=n===272
  let e
  if(cable){
   hip=[0,46,0];sh=[32,46+sqrt(51**2-32**2),0];head=add(sh,10,17)
   legs=signs.map(i=>[[sqrt(40**2-9**2),46,i*17],[39,7,i*17],[55,3,i*17]])
   pad([-3,32,0],[29,7,43])
   props.push(['box',[-3,14,0],[11,28,27],'dark'])
   e=[32,sh[1]-27,0]
   if(n===662){
    // A cross pad on top of the thighs.
    pad([37,e[1]-6.3,0],[36,3,54])
   }
  }else{
   hip=[-15,6+sqrt(40**2-15**2),0]
   sh=add(hip,33,sqrt(51**2-33**2));head=add(sh,13,15)
   legs=signs.map(i=>[[0,6,i*10],[-39,7,i*10],[-55,3,i*10]])
   e=add(sh,7,-sqrt(27**2-7**2))
   pad([34,e[1]-8,0],[29,6,50])
   for(const i of signs)props.push(['box',[33,(e[1]-11)/2,21*i],[8,e[1]-11,5],'dark'])
  }
  const angle=fingers?-.18:(s-.5)*1.13
  const g=add(e,27+cos(angle)*(fingers?5+3*s:6),sin(angle)*6)
  arms=signs.map(i=>{
   const elbow=add(e,0,0,17*i),h=add(elbow,27)
   const tip=add(g,1.5,(n===535||n===536)?-1:1,17*i)
   if(db)props.push(['db',add(g,0,0,17*i),Z,.68])
   return [elbow,h,tip]
  })
  if(!db)rod(add(g,0,0,-28),add(g,0,0,28))
  if(cable){
   rod(g,[94,6,0],.8,'cable')
   rod([94,6,-3],[94,6,3],6,'dark')
  }
  yaw=25
 }
 return {sh,hip,head,legs,arms,axis,props,yaw,pitch}
})
