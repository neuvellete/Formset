  // Beginner mobility. Static floor contacts and opposing limbs provide
  // reference points for the range of each animated movement.
  const mat=()=>box(9,187,195,2,9)
  const longArm=(p,a)=>[polar(p,27,a),polar(p,54,a)]
  const bent=(p,wrist,side=1)=>[joint(p,wrist,27,27,side),wrist]
  const planted=(p,ankle,angle=0)=>[joint(p,ankle,40,39,-1),ankle,angle]
  const sweep=.5-.5*cos(tau*t)
  const stay=ease(t/.43)*ease((1-t)/.43)
  if(n===1){
    // Overhead view, face up on the mat, hands travelling just above it.
    if(!bounds)pixels.fill(0)
    box(55,3,102,210,10)
    const a=1.94+2.48*s
    const legs=[[[96,153],[95,192],1.36],[[116,153],[117,192],1.36]]
    const e=polar([89,62],27,a),h=polar(e,27,a+.12)
    const arms=sym(e,h)
    for(const [i,[elbow,hand]] of arms.entries()){
      seg([89+34*i,65],add(elbow,0,3),5.5,14)
      seg(add(elbow,0,3),add(hand,0,3),4,14)
    }
    figure([106,42],[106,62],[106,113],legs,arms,true)
  }else if(n===2){
    const elbow=polar([89,52],27,PI-.16+1.19*s)
    front(sym(elbow,polar(elbow,27,-1.53-.43*s)))
  }else if(n===3){
    const wrist=[103,63+17*stay]
    const elbow=joint([89,52],wrist,27,24,1)
    front(sym(elbow,wrist))
    for(const dir of [-1,1]){
      const p=[106+dir*2.5,wrist[1]-2]
      seg(p,add(p,-dir,-10),2.5,dir<0?4:5,1.6)
    }
  }else if(n===4){
    const hip=[87,176],sh=polar(hip,51,-1.87)
    const a=-.77-1.03*sweep
    const ankle=[165,188-(-5*sin(a)+7*cos(a))]
    mat()
    figure(ahead(sh,-.11),sh,hip,both(planted(hip,ankle,a)),both(bent(sh,[52,182])))
  }else if(n===5){
    const knee=[90,181],palm=[141,183]
    const hip=polar(knee,41,-PI/2-.56*stay)
    const sh=joint(hip,palm,51,53,-1)
    const theta=Math.atan2(sh[1]-hip[1],sh[0]-hip[0])
    mat()
    figure([...polar(sh,20,theta),theta+1.53],sh,hip,both([knee,[51,182],PI]),
      both([at(sh,palm,.5),palm]))
    seg(add(palm,-1,2),add(palm,10,3),2.3,5,1.8)
  }else if(n===6||n===12){
    const reach=n===12?wave(3*t):0
    const shift=n===6?13*sin(tau*t):-5-2*reach
    const hip=[106+shift,n===6?108+2*Math.abs(shift)/13:108+reach],sh=add(hip,0,-51)
    const arms=[-1,1].map(dir=>longArm(add(sh,17*dir,0),PI/2-dir*.76+.06*reach))
    function balancedLeg(dir,p){
      const upper=add(hip,8*dir,0)
      return [add(at(upper,p,.51),dir*1.5,0),p]
    }
    const base=n===6?[127,181]:[112,181]
    let tip=base, toeAngle=0
    if(n===12){
      // From a slightly elevated view, the toe points down to make contact
      // with each target. Keep the shoe's toe fixed as the heel rises.
      const points=[[124,194],[153,188],[141,176]],part=Math.floor(t*3)%3
      for(const [i,p] of points.entries())oval(p[0],p[1],8,2.4,i===part?6:9)
      const toe=at(add(base,17,7),points[part],reach)
      toeAngle=.38*reach
      tip=add(toe,-17*cos(toeAngle)+7*sin(toeAngle),
        -17*sin(toeAngle)-7*cos(toeAngle)-4*sin(PI*reach))
    }
    figure(add(sh,0,-20),sh,hip,[balancedLeg(-1,[n===6?85:92,181]),
      [...balancedLeg(1,tip),toeAngle]],arms,true)
  }else if(n===7){
    const hip=[102,104],sh=add(hip,0,-51)
    const a=-.63*u
    const raised=[102+24*u,188-(-5*sin(a)+7*cos(a))-6*sin(PI*u)]
    const legs=[planted(hip,[102,181]),planted(hip,raised,a)]
    figure(ahead(sh,0),sh,hip,sign===1?legs:legs.reverse(),both(bent(sh,[108,99])))
  }else if(n===8){
    const hip=[103,175],ankle=[181-41*s,181]
    const theta=-1.39+1.39*s
    ankle[1]=188-(-5*sin(theta)+7*cos(theta))
    mat()
    figure([31,175,-1.48],[52,175],hip,[[[143,176],[182,181],-1.39],planted(hip,ankle,theta)],
      both([[77,180],[104,183]]))
  }else if(n===9){
    const shin=[75,181],hip=polar(shin,40,-1.47+.34*stay)
    const sh=polar(hip,51,-1.49)
    mat()
    figure(ahead(sh,.06),sh,hip,[[shin,[36,182],PI],planted(hip,[119,181])],
      both(bent(sh,add(hip,11,-4))))
  }else if(n===10){
    const hip=[106,177],sh=polar(hip,48,-PI/2+.05+.33*stay)
    const knees=[[[71,165],[115,184],-PI],[[141,165],[97,184],-PI]]
    const palm=[148,182],a=2.27+2.90*s
    mat()
    figure([...polar(sh,20,-PI/2+.31*stay),.31*stay],sh,hip,knees,
      [longArm(add(sh,-17,0),a),[joint(add(sh,17,0),palm,29,29,-1),palm]],true)
  }else if(n===11){
    const hip=[95,116],sh=polar(hip,51,-.66)
    const rear=planted(hip,[62,181]),frontLeg=planted(hip,[131,181])
    const hand=at(hip,frontLeg[0],.75)
    figure(ahead(sh,1.01),sh,hip,[frontLeg,rear],[bent(sh,hand,-1),
      longArm(sh,1.32+.27*cos(tau*t))])
  }else throw Error('Unknown mobility guide '+id)
