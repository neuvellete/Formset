// Curls with supported torsos, cable paths, free weights and plate holds.
;(() => {
 const exercises=new Set([
  'Barbell_Curls_Lying_Against_An_Incline','Dumbbell_Prone_Incline_Curl','Lying_High_Bench_Barbell_Curl',
  'Spider_Curl','High_Cable_Curls','Lying_Cable_Curl','Lying_Close_Grip_Bar_Curl_On_High_Pulley',
  'Lying_Supine_Dumbbell_Curl','Drag_Curl','Plate_Pinch','Reverse_Plate_Curls'
 ].map(x=>'ref_'+x))
 ;(window.formsetRigs ??= []).push(function arms3d(d,t,R){
  if(!exercises.has(d.id))return
  const id=d.id.slice(4)
  const {s,ik,add}=R
  const {cos,sin,sqrt,PI}=Math
  const props=[],pair=f=>[-1,1].map(f)
  const rod=(a,b,r,c='steel')=>props.push(['rod',a,b,r,c])
  const box=(a,size,c='pad')=>props.push(['box',a,size,c])
  const bar=(p,r=8)=>props.push(['bar',p,[0,0,1],37,r])
  const wire=(a,b)=>rod(a,b,1.1,'cable')
  const post=(x,z,y)=>{
   rod([x,0,z],[x,y,z],2.7)
   rod([x-13,2,z],[x+13,2,z],2.4,'dark')
   props.push(['ball',[x,y,z],3.6,'pad'])
   return [x,y,z]
  }
  const axis=[0,0,1]
  let hip=[0,84,0],tilt=0,leg,arm,yaw=35
  const foot=(h,x,z,dir=[1,0,0])=>{
   const ankle=[x,7,z]
   return [ik(h,ankle,40,39,dir),ankle,add(ankle,16,-4)]
  }
  if(id==='High_Cable_Curls'){
   hip=[0,82,0];yaw=74
   leg=(p,k)=>foot(p,0,19*k)
   arm=(p,k)=>{
    const angle=.14+2.13*s
    const e=add(p,0,-2,26.926*k)
    const w=add(e,0,27*sin(angle),27*k*cos(angle))
    rod(add(w,-6,0),add(w,6,0),1.4,'dark')
    wire(w,post(0,k*93,136))
    return [e,w]
   }
  }else if(id==='Drag_Curl'){
   yaw=24
   arm=(p,k)=>{
    const w=add(p,18,-49+42*s,2*k)
    if(k===1)bar([w[0],w[1],0])
    return [ik(p,w,27,27,[-1,-1,.12*k]),w]
   }
  }else if(id==='Plate_Pinch'){
   const lift=R.hold
   yaw=55
   hip=[-9+9*lift,67+17*lift,0]
   tilt=.25*(1-lift)
   // A low block allows the plate to come to rest before the grip opens.
   box([4,15.73,32],[39,31.46,20],'dark')
   arm=(p,k)=>{
    const e=add(p,0,-sqrt(729-64),k*8),w=add(e,0,-sqrt(729-49),7*k)
    if(k===1){
     const center=add(w,0,-17.2)
     rod(add(center,0,0,-1.9),add(center,0,0,1.9),16,'steel')
     rod(add(center,0,0,-2),add(center,0,0,2),11,'dark')
     rod(add(center,0,0,-2.1),add(center,0,0,2.1),3,'accent')
    }
    return [e,w]
   }
  }else if(id==='Reverse_Plate_Curls'){
   yaw=47
   arm=(p,k)=>{
    const e=add(p,3,-sqrt(711),-3*k),angle=.62+1.54*s
    const w=add(e,25.456*sin(angle),-25.456*cos(angle),-9*k)
    if(k===1){
     const center=[w[0],w[1]-10.4,0]
     rod(add(center,-1.7,0),add(center,1.7,0),12,'steel')
     rod(add(center,-2,0),add(center,2,0),7,'dark')
     rod(add(center,-2.2,0),add(center,2.2,0),2,'accent')
    }
    return [e,w]
   }
  }else if(['Lying_Supine_Dumbbell_Curl','Lying_Cable_Curl','Lying_Close_Grip_Bar_Curl_On_High_Pulley'].includes(id)){
   const floor=id==='Lying_Cable_Curl',high=id==='Lying_Close_Grip_Bar_Curl_On_High_Pulley'
   tilt=-PI/2;hip=[0,floor?12:54,0];yaw=23
   if(floor){
    leg=(p,k)=>{
     const q=add(p,40,0),b=add(q,sqrt(39*39-25),-5)
     return [q,b,add(b,5,16)]
    }
   }else{
    box([-36,40,0],[96,6,26])
    for(const x of [-70,3]){
     rod([x,4,0],[x,38,0],3.1)
     rod([x,3,-21],[x,3,21],3,'dark')
    }
    leg=(p,k)=>foot(p,46,k*15,[0,1,0])
   }
   arm=(p,k)=>{
    if(high){
     const a=1.04+1.88*s
     const e=add(p,15,sqrt(729-234),-3*k)
     const w=add(e,sqrt(693)*cos(a),sqrt(693)*sin(a),-6*k)
     if(k===1){
      rod(add(w,0,0,-24),add(w,0,0,8),1.5,'steel')
      wire(add(w,0,0,-8),post(73,0,158))
     }
     return [e,w]
    }
    const z=floor?3:12
    const e=add(p,sqrt(729-z*z),0,k*z)
    const angle=floor?.61+1.72*s:-.58+2.63*s
    const length=floor?27:sqrt(729-36)
    const w=add(e,length*cos(angle),length*sin(angle),floor?0:k*6)
    if(!floor)props.push(['db',w,[0,0,1],.75])
    else if(k===1){
     rod(add(w,0,0,-46),add(w,0,0,6),1.5,'steel')
     wire(add(w,0,0,-20),post(103,0,29))
    }
    return [e,w]
   }
  }else{
   const flat=id==='Lying_High_Bench_Barbell_Curl',spider=id==='Spider_Curl',db=id==='Dumbbell_Prone_Incline_Curl'
   tilt=flat?PI/2:spider?.59:.88
   hip=flat?[0,91,0]:[-11,spider?76:69,0];yaw=27
   if(flat){
    box([-15,77,0],[99,6,26])
    for(const x of [-52,14]){
     rod([x,4,0],[x,74,0],3.3)
     rod([x,3,-22],[x,3,22],3,'dark')
    }
    leg=(p,k)=>{
     const q=add(p,-40,0),b=add(q,-36,-15)
     return [q,b,add(b,-13,-9)]
    }
   }else{
    const pad=u=>add(hip,16*cos(tilt)+u*sin(tilt),-16*sin(tilt)+u*cos(tilt))
    for(const k of [-1,0,1])rod(add(pad(0),0,0,k*8),add(pad(39),0,0,k*8),5.4,'pad')
    const base=pad(18)
    rod(base,[base[0],3,0],3)
    rod([base[0]-29,3,0],[base[0]+18,3,0],3,'dark')
    for(const x of [base[0]-29,base[0]+18])rod([x,3,-12],[x,3,12],2.7)
    leg=(p,k)=>foot(p,-33,k*18)
   }
   arm=(p,k)=>{
    const angle=.13+(flat?1.97:2.16)*s
    const e=add(p,spider?9:2,-sqrt(729-(spider?81:4)-9),3*k)
    const w=add(e,27*sin(angle),-27*cos(angle))
    if(db)props.push(['db',w,[0,0,1],.8])
    else if(k===1)bar(add(w,0,0,-20))
    return [e,w]
   }
  }
  const sh=add(hip,51*sin(tilt),51*cos(tilt)),head=add(sh,20*sin(tilt),20*cos(tilt))
  const arms=pair(k=>arm(add(sh,0,0,k*17),k))
  const legs=pair(k=>(leg||((p,k)=>foot(p,0,k*11)))(add(hip,0,0,k*8),k))
  return {sh,hip,head,legs,arms,props,axis,yaw,pitch:10}
 })
})()
