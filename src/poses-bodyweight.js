  // Bodyweight strength and stability. The support points stay on the mat.
  const phase=(a,b)=>ease((t-a)/(b-a))
  const cycle=(a,b,c,d)=>phase(a,b)*(1-phase(c,d))
  const mat=(l,r)=>box(l,188,r-l,2,9)
  const sole=(x,y,angle,u=17,v=7)=>[x-u*cos(angle)+v*sin(angle),y-u*sin(angle)-v*cos(angle)]
  const palm=(wrist,dir=1,c=5)=>seg(add(wrist,-dir,2),add(wrist,9*dir,3),2.2,c,1.9)
  const proneHead=(sh,hip)=>{const a=Math.atan2(sh[1]-hip[1],sh[0]-hip[0]);return [...polar(sh,20,a+.07),a+PI/2+.03]}
  if(n===1){
    const a=-.95,ankle=sole(166,188,a,-5)
    const sh=[76,172],k=joint(sh,ankle,91,39,-1)
    const angle=Math.atan2(k[1]-sh[1],k[0]-sh[0])
    const hip=polar(sh,51,mix(.065,angle,cycle(.01,.43,.57,.99)))
    mat(40,191)
    figure([55,176,-1.42],sh,hip,both([joint(hip,ankle,40,39,-1),ankle,a]),
      both([[100,182],[127,183]]))
    palm([127,183])
  }else if(n===2||n===7){
    const single=n===7,drop=single?0:cycle(0,.28,.34,.61)
    const rise=single?cycle(.01,.42,.55,.99):cycle(.64,.77,.82,.99)
    const r=.67*rise,foot=sole(122,188,r)
    const hip=add(foot,1-29*drop,-78+37*drop)
    const fixed=[joint(hip,foot,40,39,-1),foot,r]
    const k=add(hip,4,40),free=[k,polar(k,39,2.53),.97]
    const lean=.04+.58*drop,sh=polar(hip,51,lean-PI/2)
    const swing=theta=>[polar(sh,26,theta),polar(sh,53,theta)]
    const arms=single?[[add(sh,-18,6),add(sh,-35,9)],[add(sh,15,6),add(sh,32,9)]]:
       both(swing(1.41-1.44*drop))
    mat(58,160)
    figure(ahead(sh,lean),sh,hip,single?[free,fixed]:both(fixed),arms)
  }else if(n===3||n===4){
    // Overhead view. The gap between the arm and its projected shadow
    // illustrates the short lift of the T raise without a shoulder shrug.
    if(!bounds)pixels.fill(0)
    box(55,3,102,212,10)
    const pull=n===4,v=cycle(.09,.47,.54,.94),lift=pull?cycle(0,.13,.9,1):v
    const sh=[106,64],hip=[106,115]
    const elbow=pull?polar([89,64],27,-2.18-2.20*v):[62,64-4*v]
    const hand=pull?polar(elbow,27,-2.18-.27*v):[35+v,64-8*v]
    const arms=sym(elbow,hand)
    for(const [i,[e,h]] of arms.entries()){
      const a=[89+34*i,67],b=add(e,0,2+6*lift),c=add(h,0,2+(pull?6:12)*lift)
      seg(a,b,6,14,5);seg(b,c,5,14,4)
    }
    figure([106,44,0],sh,hip,[[[97,155],[95,194],1.5],[[115,155],[117,194],1.5]],arms,true)
    oval(106,43,10,12,2)
    seg([94,70],[118,70],2,7)
    if(!pull)for(const [,h] of arms)seg(h,add(h,0,-6),1.8,5)
  }else if(n===5){
    const sh=[154,134],hip=[103,142],v=cycle(.02,.43,.53,.99)
    const r=1.81+.12*v,a=PI-Math.asin((sole(0,188,r)[1]-hip[1])/79)*(1-v)
    const fixed=[[104,182],[65,182],PI],lift=[polar(hip,40,a),polar(hip,79,a),r]
    const hand=[154,183]
    mat(7,192)
    figure(proneHead(sh,hip),sh,hip,[fixed,lift],both([[154,159],hand]))
    palm(hand)
  }else if(n===6){
    const el=[149,182],hand=[176,183],k=[62,182]
    const sh=polar(el,27,-PI/2-.5*(1-hold))
    const hip=joint(sh,k,51,40,1)
    mat(1,200)
    const tilt=.12-.35*hold
    figure([...polar(sh,20,tilt),tilt+PI/2],sh,hip,both([k,[23,182],PI]),both([el,hand]))
    palm(hand)
  }else if(n===8){
    // Front-oblique view from the head end. The crossing palm stays
    // visible as it approaches the opposite shoulder.
    if(!bounds)pixels.fill(0)
    box(50,14,112,175,10)
    const reach=cycle(.08,.43,.57,.94),lean=cycle(0,.21,.8,1)
    const sh=[106-4*lean,111],hip=[106-1.5*lean,76]
    const a=add(sh,-21,0),b=add(sh,21,0),left=[84,164]
    const right=at([128,164],add(a,3,5),reach)
    const elbow=joint(b,right,27,27,-1)
    for(const side of [-1,1]){
      const ank=add(hip,side*21,-47)
      leg(add(hip,side*8,0),[add(hip,side*15,-23),ank,-1.58],side===1,side===-1)
    }
    seg(hip,sh,12,6,21);seg(add(hip,0,3),sh,11,7,19)
    seg(add(hip,-10,0),add(hip,10,0),7,2)
    arm(a,[at(a,left,.5),left],false);seg(left,add(left,-2,8),4,4,3)
    seg(b,a,7,7)
    arm(b,[elbow,right],true)
    seg(right,add(right,-3*reach,7-9*reach),3.7,5,3)
    oval(sh[0],sh[1]-5,11,13,5)
    oval(sh[0],sh[1]-8,11,12,2)
  }else if(n===9){
    const v=cycle(.01,.42,.55,.99),hand=[50,183],ankle=[149,181]
    const sh=at([71,135],[59,141],v)
    const hip=polar(sh,51,.92*(1-v))
    const face=[...polar(sh,20,PI+.95-.78*v),-.56-.91*v]
    mat(20,187)
    figure(face,sh,hip,both([joint(hip,ankle,40,39,-1),ankle]),both([at(sh,hand,.5),hand]))
    palm(hand,-1)
  }else if(n===10){
    const down=cycle(.02,.35,.65,.99),release=cycle(.39,.47,.53,.61)
    const a=1.21+.49*down,ankle=sole(37,188,a)
    const sy=129+43*down
    const sh=[ankle[0]+Math.sqrt(129*129-(sy-ankle[1])**2),sy]
    const hip=at(sh,ankle,51/129)
    const hand=[157-2*release,183-10*release]
    const elbow=joint(sh,hand,27,27,1)
    const arms=both([at(elbow,add(sh,-23,-15-3*release),ease((down-.54)/.46)),hand])
    mat(15,211)
    figure(proneHead(sh,hip),sh,hip,both([at(hip,ankle,.51),ankle,a]),arms)
    palm(hand)
  }else if(n===11){
    const ankle=[34,181],height=140
    const sh=[ankle[0]+Math.sqrt(130*130-(height-ankle[1])**2)-2.3*s,height+1.2*s]
    const hip=joint(sh,ankle,51,79,-1)
    const limb=[at(hip,ankle,.51),ankle,0]
    const top=add(sh,-4,-12),bottom=add(sh,4,13),wrist=add(hip,7,-10)
    const low=[[161,182],[188,183]],high=[joint(top,wrist,27,26,1),wrist]
    mat(11,209)
    figure(proneHead(sh,hip),sh,hip,[[add(limb[0],-3,-8),add(ankle,-3,-9)],limb],[low,high])
    arm(bottom,low,false)
    palm(low[1],1,4)
    arm(top,high,true)
    const face=polar(sh,20,Math.atan2(sh[1]-hip[1],sh[0]-hip[0]))
    oval(...face,12,10,5);oval(face[0]+6,face[1]-2,7,10,2)
  }else if(n===12){
    const near=cycle(.04,.20,.54,.70),far=cycle(.21,.38,.71,.88)
    const high=cycle(.205,.40,.53,.705)
    const sy=155-25*high,a=1.44-.18*high,ankle=sole(33,188,a)
    const sh=[ankle[0]+Math.sqrt(129*129-(sy-ankle[1])**2),sy],hip=at(sh,ankle,51/129)
    const hands=[]
    const arms=[far,near].map((q,i)=>{
      const x=i?155:165
      const hand=[x+27*(1-q),183-6*sin(PI*q)]
      hands.push(hand)
      return [joint(sh,hand,27,27,1),hand]
    })
    mat(10,211)
    for(const [i,h] of hands.entries())palm(h,1,i?5:4)
    const k=at(hip,ankle,.51)
    figure(proneHead(sh,hip),sh,hip,[[add(k,-5,0),add(ankle,-8,0),a],[k,ankle,a]],arms)
  }else throw Error('Unknown bodyweight guide '+id)
