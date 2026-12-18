  // Calisthenics strength and preparation. Side views keep the support
  // contacts fixed, with an overhead view for the swimmer's arm path.
  const paused=(down,up)=>ease(t/down)*ease((1-t)/up)
  const mat=(left,right)=>box(left,188,right-left,2.5,9)
  const hand=p=>seg(add(p,-1,2),add(p,10,3),2.45,5,1.9)
  if(n===1||n===2){
   // Rotate the feet around the planted toes. In the plus, the shoulder
   // girdle moves relative to the chest while the elbows remain straight.
   const plus=n===2,depth=plus?0:paused(.46,.34)
   const a=1.24+.42*depth
   const ankle=[43-17*cos(a)+7*sin(a),188-17*sin(a)-7*cos(a)]
   const y=129+29*depth+(plus?4-9*s:0)
   const sh=[ankle[0]+Math.sqrt(129*129-(y-ankle[1])**2),y]
   const hip=at(sh,ankle,51/129)
   const axis=Math.atan2(sh[1]-ankle[1],sh[0]-ankle[0])
   const face=[...polar(sh,20,axis+.10),axis+1.67]
   const wrist=[164,183],fixed=[164,129]
   const legs=both([at(hip,ankle,.51),ankle,a])
   const reach=plus?[at(fixed,wrist,.5),wrist]:[joint(sh,wrist,27,27,1),wrist]
   mat(21,212)
   figure(face,sh,hip,legs,both(reach))
   if(plus)arm(fixed,reach,true)
   hand(wrist)
  }else if(n===3||n===6){
   const extend=n===6,q=extend?1:hold
   const hip=[110,175],rise=q*(1-.14*(extend?s:0))
   const sh=polar(hip,51,PI+.02+.37*rise)
   const face=[...polar(sh,20,PI-.24+.89*rise),-1.44+.57*rise]
   const bend=extend?s:0
   const knee=polar(hip,40,-.80-.77*q+1.33*bend)
   const foot=polar(knee,39,1.095*(1-q)-.22*bend)
   const armAngle=(extend?-.08-2.95*s:.15-.23*q)
   mat(1,204)
   figure(face,sh,hip,both([knee,foot,-.58*q+.39*bend]),
     both([polar(sh,27,armAngle),polar(sh,54,armAngle)]))
  }else if(n===4||n===7){
   const seated=n===7,q=paused(.50,.33)
   const ankle=[108,181],hip=at([108,102],seated?[76,132]:[81,141],q)
   const theta=.05+q*(seated?.70:.54)
   const sh=polar(hip,51,theta-PI/2)
   const a=(seated?.60:1.40)*(1-q)+(seated?.10:-.04)*q
   const arms=both([polar(sh,27,a),polar(sh,54,a)])
   const planted=[joint(hip,ankle,40,39,-1),ankle]
   const freeAngle=1.13-1.18*q
   const free=[polar(hip,40,freeAngle),polar(hip,79,freeAngle),freeAngle-PI/2]
   if(seated){
    box(27,82,5,106,9)
    box(32,90,6,98,8);box(80,147,5,41,8)
    box(32,90,10,38,3);box(33,144,56,6,3)
   }
   figure(ahead(sh,theta),sh,hip,seated?[free,planted]:both(planted),arms)
  }else if(n===5){
   if(!bounds)pixels.fill(0)
   box(55,2,102,212,10)
   const sh=[106,62],hip=[106,113]
   const sweep=1-s,angle=1.80+2.74*sweep
   const elbow=polar([89,62],27,angle)
   const arms=sym(elbow,polar(elbow,27,angle-.36*sin(PI*sweep)-.24*s))
   for(const [i,[e,h]] of arms.entries()){
    seg([89+34*i,65],add(e,0,4),6,14)
    seg(add(e,0,4),add(h,0,4),4,14)
   }
   figure([106,43,0],sh,hip,[[[96,153],[94,192],1.43],[[116,153],[118,192],1.43]],arms,true)
   oval(106,42,10,12,2)
   seg([95,69],[117,69],2,7)
  }else if(n===8){
   mat(12,193)
   const knee=[87,182],wrist=[138,183]
   const a=-PI/2+.25*s
   const sh=polar(wrist,52,a),hip=joint(sh,knee,51,42,1)
   const elbow=at(sh,wrist,.5)
   figure([sh[0]+20,sh[1]+2,1.52],sh,hip,both([knee,[48,182],PI]),both([elbow,wrist]))
   hand(wrist)
  }else throw Error('Unknown calisthenics strength guide '+id)
