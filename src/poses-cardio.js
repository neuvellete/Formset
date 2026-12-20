  // Each loop returns to the starting stance. Alternate legs in the same
  // timer, keeping the supporting foot planted until weight has transferred.
  const sides = [-1,1]
  const pair = (fn)=>sides.map(fn)
  const facing=(hip,legs,arms,lean=0)=>{
    const sh=add(hip,lean,-51)
    figure([...add(sh,lean*.15,-20),lean/58],sh,hip,legs,arms,true)
  }
  const akY=a=>floor-7*cos(a)-(a<0?-5:17)*sin(a)
  const tucked=(sh,r)=>{
    const e=polar(sh,27,1.82+r)
    return [e,polar(e,26,.14+r)]
  }
  const waist=hip=>pair(i=>[add(hip,35*i,-29),add(hip,13*i,-9)])
  const frontFoot=(hip,i,x,y,a=0,k=0)=>[
    [mix(hip[0]+i*8,x,.52)+k*i,mix(hip[1],y,.51)], [x,y],a
  ]
  // A short flight, followed by a longer landing and push-off interval.
  function flight(v,ratio){
    const q=Math.max(0,Math.min(1,(v-(1-ratio)*.5)/ratio))
    const h=4*q*(1-q)
    const settle=1-Math.min(1,Math.min(v,1-v)*2/(1-ratio))
    return {q,h,sink:ease(settle)}
  }
  if(n===1||n===3){
    const back=n===3
    const hip=[106,104+(back?1:4)*u],sh=add(hip,1,-51)
    const legs=pair(i=>{
      const q=i===sign?u:0,a=(back?.82:-.5)*q
      const foot=[106+i*3+(back?-34:24)*q,akY(a)-4*sin(PI*q)]
      return [joint(hip,foot,40,39,-1),foot,a]
    })
    const arms=pair(i=>{
      if(back){
        const a=1.48-2.88*u+i*.06,e=polar(sh,27,a)
        return [e,polar(e,26,a-.14)]
      }
      const e=polar(sh,27,.07+2.46*u)
      return [e,polar(e,26,-.05-.35*u)]
    })
    figure(ahead(sh,.06),sh,hip,legs,arms)
  }else if(n===2){
    const hip=[106-8*u*sign,105+1.5*u]
    const legs=pair(i=>{
      const r=i===sign?u:0,angle=r*.58
      return frontFoot(hip,i,106+i*(13+22*r),akY(angle)-3*sin(PI*r),angle,1.5)
    })
    facing(hip,legs,waist(hip))
  }else if(n===4||n===6){
    // The V step uses an oblique floor projection. A dot marks each landing.
    const v=n===6,phase=t*8,step=Math.floor(phase),p=phase-step
    const first=v?106:71,dx=v?0:35
    const x0=first-11,x1=first+11
    const paths=v?[
      [95,117],[95,138],[74,138],[74,117],[95,117],
      [74,117],[74,138],[95,138],[95,117]
    ]:[
      [x0,x1],[x0,x1+dx],[x0+dx,x1+dx],[x0+dx,x1+2*dx],
      [x0+2*dx,x1+2*dx],[x0+dx,x1+2*dx],[x0+dx,x1+dx],[x0,x1+dx],[x0,x1]
    ]
    const point=x=>v?((x===74||x===138)?8:-7):0
    if(v)for(const i of sides){
      const a=[106+11*i,181],b=[106+32*i,196]
      seg(a,b,1.7,14);dot(a,3,9);dot(b,3,9)
    }
    const feet=paths[step].map((x,k)=>{
      const target=paths[step+1][k],q=ease(p)
      return [mix(x,target,q),181+mix(point(x),point(target),q)-(target!==x?8*sin(p*PI):0)]
    })
    // Shift toward the bearing leg before the other foot leaves the floor.
    const centers=paths.map(([a,b],k)=>{
      const next=paths[(k+1)%8],bearing=next[0]===a?1:-1
      return [(a+b)*.5-bearing*(v?5:3),105+(point(a)+point(b))*.48]
    })
    const hip=at(centers[step],centers[step+1],ease(p))
    hip[1]-=1.5*sin(PI*p)
    const legs=feet.map(([x,y],k)=>frontFoot(hip,k?1:-1,x,y,0,2))
    const r=cos(PI*phase)
    const arms=pair(i=>{
      const a=r*i,e=add(hip,i*(24-3*a),-27+2*a)
      return [e,add(e,-i*(7+4*a),-11-12*a)]
    })
    facing(hip,legs,arms)
  }else if(n===5){
    const move=u*sign,hip=[106+5*move,107+7*u],lean=12*move,sh=add(hip,lean,-51)
    const legs=pair(i=>frontFoot(hip,i,106+i*21,181,0,3+4*u))
    const arms=pair(i=>[add(sh,i*22-lean*.45,19),add(sh,i*14,-7)])
    for(let y=11;y<55;y+=8)box(105,y,2,4,9)
    facing(hip,legs,arms,lean)
  }else if(n===7){
    const hip=[99,105],sh=add(hip,1,-51),phase=(2*t)%1
    const load=ease(phase/.35)*ease((1-phase)/.35),kick=ease((phase-.23)/.27)*ease((.77-phase)/.27)
    const legs=pair(i=>{
      const foot=add(hip,2*i,76)
      if(i!==sign)return [joint(hip,foot,40,39,-1),foot]
      const knee=at(joint(hip,foot,40,39,-1),polar(hip,40,.50),load)
      const angle=1.85-.18*load-1.03*kick
      return [knee,at(foot,polar(knee,39,angle),load),-.32*load-.17*kick]
    })
    figure(ahead(sh,.04),sh,hip,legs,pair(i=>tucked(sh,i*load*sign*.47)))
  }else if(n===8||n===11){
    const pogo=n===11,{q,h,sink}=flight(2*t%1,pogo?.31:.4)
    const x=106+(pogo?0:sign*(q-.5)*42)
    const hip=[x-(pogo?1:10)*sink,103+(pogo?2:11)*sink-(pogo?10:13)*h]
    const theta=.04+(pogo?.03:.31)*sink,sh=polar(hip,51,theta-PI/2)
    const legs=pair(i=>{
      const a=(pogo?.56:.37)*h,ank=[x+2*i,akY(a)-(pogo?5:10)*h]
      return [joint(hip,ank,40,39,-1),ank,a]
    })
    if(!pogo)seg([104,182],[118,194],2,8)
    const arms=pogo?both([add(hip,-16,-27),add(hip,5,-9)]):both(tucked(sh,.67*sink-.45*h))
    figure(ahead(sh,theta),sh,hip,legs,arms)
  }else if(n===9){
    const z=sin(tau*t),air=cos(tau*t)**4
    const hip=[103,106-8*air],sh=add(hip,5,-51)
    const legs=pair(i=>{
      const lift=Math.max(0,z*i)
      const foot=[103+3*i,181-7*air]
      const knee=at(joint(hip,foot,40,39,-1),polar(hip,40,1.49),lift)
      const a=1.8+1.86*lift
      return [knee,at(foot,polar(knee,39,a),Math.min(1,lift*2)),1.63*lift+.1*air]
    })
    figure(ahead(sh,.1),sh,hip,legs,pair(i=>tucked(sh,.72*z*i)))
  }else if(n===10||n===12){
    const seal=n===10,{q,h,sink}=flight(2*t%1,seal?.34:.39)
    const open=sign>0?q:1-q
    const x=seal?106:106+(open-.5)*46
    const hip=[x,104+(seal?4:12)*sink-(seal?13:16)*h+4*open*+seal]
    const legs=pair(i=>{
      const a=.24*h
      return frontFoot(hip,i,x+i*(10+(seal?20*open:0)),akY(a)-11*h,a,sink*(seal?3:4))
    })
    const arms=pair(i=>{
      if(seal){
        const spread=sin(PI*open/2)
        const e=add(hip,i*(15+29*spread),-47-3*open)
        return [e,add(hip,i*(5+65*spread),-44-5*open)]
      }
      const e=add(hip,i*(23+6*sink),-31+3*sink)
      return [e,add(e,-i*(10+4*h),8+8*sink-27*h)]
    })
    facing(hip,legs,arms)
  }else throw Error('Unknown cardio guide '+id)
