// Upper-body resistance training. All distances are in atlas units.
// Mirror the same kinematic chain around the sagittal plane for each hand.
;(() => {
  'use strict'
  // Classes share a motion path. Grip, supports, implements, arm direction and
  // unilateral or alternating timing are applied separately below.
  const classes=new Map()
  function family(name,ids){
    for(const key of ids.split(' '))classes.set(key,name)
  }
  family('curl','dbCurl dbHammerCurl bbCurl kbCurl bandCurl 11 176 179 184 254 343 347 348 592 639 765 775 874 885')
  family('shrug','bbShrug dbShrug 668')
  family('raise','dbLateralRaise dbFrontRaise 14 242 295 413 511 660 692')
  family('row','bbRow dbRow kbRow 18 56 490 598 847')
  family('kickback','dbKickback')
  family('rear','dbReverseFly')
  family('press','dbPress shoulderPress 17 26 59 236 375 386 387 663 667 750 787 788 846')
  family('overhead','dbOverheadExtension 382 767 786')
  family('apart','pecDeck bandPullApart 31 185')
  family('horizontal','bandRow bandPress chestPress 362 820')
  family('rotation','266 357')
  family('bench','dbFloorPress 15 44 53 172 173 175 223 224 278 342 346 515 496')
  family('fly','228 344 491')
  family('pullover','77 78 803')
  family('lying','449 519 520')
  family('curl','115 594 755 783')
  family('press','13 132 635')
  family('overhead','127 436 780')
  family('lying','41 122 201 202 251 255 338')
  family('shrug','133')
  family('apart','112 125 435')
  family('raise','131 290')
  family('rotation','119 267')
  family('horizontal','pallof 111 423 425 758')
  family('bench','196 199 340')
  family('fly','200 273 341')
  family('lat','pulldown 177 518 848 855')
  family('cableRow','seatedRow 260 424 426 656 665')
  family('pushdown','123 599 838 839')
  family('sweep','616 804')
  family('landmine','83 84 825')
  family('rear','82 631')
  family('lying','118')
  family('pullover','117')
  family('rope','128 268')
  family('lat','300')
  family('supported','229 232 234 293 339 471 444 461 23 597')
  family('raise','360 675 779')
  family('shrug','428')
  family('kneel','401 403 406')
  family('apart','601 683')
  family('kickback','632')
  family('bench','708 711 715 712 54 230 706')
  family('row','709')
  family('press','718')
  family('plate','144')
  family('side','265 457 493')
  const sides=[-1,1],Z=[0,0,1],X=[1,0,0],Y=[0,1,0]
  const {sin,cos,sqrt,PI}=Math
  ;(window.formsetRigs??=[]).push(function lifts3d(d,t,R){
    const id=d.id,n=id.startsWith('ref_')?d.code:0
    const mode=classes.get(n?String(n):id)
    if(!mode)return
    const {s,ease,mix,lerp,add,ik,unit,plus,mul}=R
    const is=(...ids)=>ids.includes(id)||ids.includes(n)
    const smith=is(706,708,709,711,712,715,718),protract=is(54,230,706)
    const kneel=mode==='kneel',supported=mode==='supported',landmine=mode==='landmine'
    const band=id.startsWith('band')||d.equipment==='bands'
    const bar=smith||id.startsWith('bb')||d.equipment==='barbell'
    const bell=id.startsWith('kb')||d.equipment==='kb'
    const seat=is(601,631,632,718)||mode==='lat'||mode==='cableRow'&&n!==665||is(111,131,423,425,635,'chestPress','shoulderPress','pecDeck','dbOverheadExtension',11,26,59,343,347,348,386,639,660)
    const onFloor=is('dbFloorPress',41,15,278,496)
    const bench=['bench','fly','pullover','lying'].includes(mode)
    const hinge=['rear','row','kickback'].includes(mode)
    const decline=is(712,196,199,200,201,202)
    const incline=is(54,230,706,715,117,118,53,338,340,341,342,344,346)
    const lean=n===360?.2*s:supported?(is(232,234,444,597)?PI/2:1.04):n===401?1.21:landmine?1.15:n===490?1.41:hinge?1.14:bench?-PI/2+(incline?.39:decline?-.18:0):is(11,343,347,348)?-.42:0
    const stagger=is('bandRow','bandPress',31,112,185,665,758,'kbRow')
    const machine=is(423,425,'chestPress','shoulderPress','pecDeck')
    const single=is(82,83,232,406,683,779,119,123,267,426,518,656,665,780,783,'dbOverheadExtension','kbRow',184,236,266,357,375,490,491,496,511,515,519,520,787)
    const alternate=is(13,11,15,17,18,750)
    const active=i=>alternate?(i===(t<.5?1:-1)?ease(.5-.5*cos(4*PI*t)):0):s
    const props=[]
    const box=(p,size,mat='dark')=>props.push(['box',p,size,mat])
    const rod=(a,b,r=2,c='steel')=>props.push(['rod',a,b,r,c])
    const cable=(p,q)=>rod(p,q,1,'accent')
    const db=(p,dir=Z,k=.81)=>props.push(['db',p,unit(dir),k])
    const kb=(p,dir=[0,-1,0],k=.83)=>props.push(['kb',p,unit(dir),k])
    // Side-lying movements rotate both hips and shoulders, including the
    // loaded shoulder's arc relative to the incline and the supporting arm.
    if(mode==='side'){
      const tilted=n===493,a=tilted?.58:.1,spine=[cos(a),sin(a),0],axis=[-sin(a),cos(a),0]
      const local=(p,x,y,z=0)=>add(plus(plus(p,mul(spine,x)),mul(axis,y)),0,0,z)
      const hip=[0,tilted?36:19,0],sh=local(hip,51,0),head=local(hip,71,-3)
      if(tilted){
        const end=local(hip,80,-27),start=local(hip,40,-27)
        for(const z of [-8,0,8]){
          rod(local(hip,-5,-21,z),add(start,0,0,z),5,'pad')
          rod(add(start,0,0,z),add(end,0,0,z),5,'pad')
        }
        for(const point of [local(hip,1,-21),local(hip,64,-27)])post(point[0],point[1]-4,0)
      }
      const legs=sides.map(i=>{
        const h=local(hip,0,i*8),ankle=[tilted?(i<0?-70:-64):-77,i<0?7:23,i*3]
        return [ik(h,ankle,40,39,Z),ankle,add(ankle,-5,0,16)]
      })
      const arms=sides.map(i=>{
        const p=local(sh,0,17*i)
        if(i<0){
          const w=local(p,53,tilted?0:-5,5)
          return [ik(p,w,27,27,Z),w,local(w,8,0,2)]
        }
        if(n===265){
          const b=mix(-.31,1.06,s),e=local(p,-sqrt(713),2,Math.sqrt(12))
          const w=local(e,0,27*sin(b),27*cos(b))
          db(w,spine,.71)
          return [e,w]
        }
        const b=mix(.073,tilted?1.04:1.53,s)
        const bend=(p,b)=>local(p,-sqrt(720)*cos(b),sqrt(720)*sin(b),3)
        const e=bend(p,b+.1),w=bend(e,b-.1)
        db(w,Z,.72)
        return [e,w]
      })
      return {sh,hip,head,arms,legs,props,axis,yaw:-19,pitch:22}
    }
    const hip=[n===360?-11*s:0,n===360?85-9*s:kneel?46:supported?72:landmine?75:onFloor?12:n===490?85:bench?54:seat?53:hinge?75:stagger?81:85,0]
    const spine=[sin(lean),cos(lean),0]
    const sh=plus(hip,mul(spine,51))
    const head=plus(sh,mul(spine,20))
    if(mode==='shrug'||protract||n===471)sh[1]+=4.5*s
    let yaw=35,pitch=10
    const legs=sides.map(i=>{
      const h=add(hip,0,0,i*8)
      // The supported arm/knee are on the same side of a one-arm bench row.
      if(n===490&&i<0){
        const k=[0,45,-8],a=[-39,45,-8]
        return [k,a,[-54,42,-8]]
      }
      if(kneel)return [[0,6,8*i],[-sqrt(1520),7,8*i],[-55,4,8*i]]
      const x=supported?-42:landmine?17:onFloor?52:bench?50:seat?42:hinge?(n===490?1:id==='kbRow'?(i<0?27:-9):20):stagger?(n===665?-i:i)*19:0
      const width=supported?15:landmine?20:is(631,632)?10:bench?(single?23:15):seat?17:hinge?11:13
      const a=[x,decline?22:7,i*width]
      return [ik(h,a,40,39,onFloor?[0,1,i*.22]:[1,.25,i*.09]),a,add(a,16,-4,i*1.5)]
    })
    // Padded uprights and inclined backs follow the user's actual torso axis.
    function post(x,y,z){
      box([x,y/2,z],[5,y,5],'steel')
      box([x,1.5,z],[10,3,33])
    }
    if(supported){
      const base=add(hip,4,-15),end=plus(base,mul(spine,49))
      for(const z of [-7,0,7])rod(add(base,0,0,z),add(end,0,0,z),4,'pad')
      post(5,base[1]-4,0)
      rod([5,23,0],lerp(base,end,.35),3)
    }
    if((bench&&!onFloor)||seat){
      const top=hip[1]-11
      box([7,top-3,0],[35,6,30],'pad')
      post(13,top-6,0)
      if(bench||machine||lean<0){
        const normal=[spine[1],-spine[0],0]
        const base=plus(hip,mul(normal,-15.5)),end=plus(base,mul(spine,79))
        for(const z of [-10,-4,4,10])rod(add(base,0,0,z),add(end,0,0,z),4.5,'pad')
        const point=lerp(base,end,.73)
        if(bench)post(point[0],point[1]-4,0)
        else{
          rod([0,top-10,0],add(base,-3),3)
          rod(add(base,-3),add(end,-3),3)
        }
      }else post(-3,top-6,0)
    }
    if(decline){
      rod([52,29,-22],[52,29,22],5,'pad')
      rod([52,15,-22],[52,15,22],5,'pad')
      rod([14,23,0],[52,23,0],3)
      rod([52,15,0],[52,29,0],3)
    }
    function pulley(w,q){
      const [x,y,z]=q
      box([x,y/2,z],[4,y,4],'steel')
      box([x,2,z],[15,4,11])
      rod(add(q,0,0,-3),add(q,0,0,3),4,'dark')
      cable(q,w)
    }
    function handle(w,axis=Z,r=7){
      rod(plus(w,mul(axis,-r)),plus(w,mul(axis,r)),1.8,'dark')
    }
    function crossbar(arms,extra=6){
      const p=hands(arms)
      handle(p,Z,Math.abs(arms[1][1][2])+extra)
      return p
    }
    const root=i=>add(sh,0,0,17*i)
    const reach=(p,w,pole)=>[ik(p,w,27,27,pole),w]
    const relax=(p,i)=>{
      const w=add(p,3,-53,4*i)
      return reach(p,w,[-1,0,i*.1])
    }
    const hands=arms=>lerp(arms[0][1],arms[1][1],.5)
    function loadBar(arms,rad=12){
      const center=hands(arms)
      if(smith){
        for(const i of sides){
          const stop=n===718?sh[1]+3:n===709?sh[1]-56:sh[1]+17
          post(center[0],sh[1]+66,43*i)
          box([center[0],stop,i*43],[9,4,9],'accent')
          box([center[0],center[1],i*43],[8,7,8])
        }
      }
      if(is(175,176,254)){
        for(const i of sides){
          const at=(z,y)=>add(center,0,y,z*i)
          const edge=n===254?26:14
          rod(at(0,0),at(edge-6,2),1.7)
          rod(at(edge-6,2),at(edge+6,-2),1.7)
          rod(at(edge+6,-2),at(55,-2),1.7)
          rod(at(45,-2),at(50,-2),rad,'dark')
          rod(at(50,-2),at(51,-2),rad*.72,'steel')
        }
      }else props.push(['bar',center,Z,65,rad])
    }
    function strap(w,i){
      cable(add(legs[i>0?1:0][1],6,-5,i*6),w)
    }
    let arms
    if(mode==='plate'){
      yaw=66
      // Turn the plate about its own axle and maintain the same grasp.
      const a=.93*sin(2*PI*t),mid=add(sh,49,-7),axis=[0,sin(a),cos(a)]
      arms=sides.map(i=>reach(root(i),plus(mid,mul(axis,i*13)),[-1,-1,i]))
      rod(add(mid,-2),add(mid,2),13,'dark')
      rod(add(mid,-2.5),add(mid,2.5),4,'steel')
      for(const i of sides){
        const mark=add(mid,2,8*i*cos(a),-8*i*sin(a))
        rod(mark,add(mark,1),1.8,'accent')
      }
    }else if(mode==='rope'){
      const face=n===268
      yaw=38;pitch=15
      arms=sides.map(i=>{
        const p=root(i)
        const w=add(p,mix(48,face?14:20,s),mix(face?16:1,face?20:0,s),mix(-10,face?6:9,s)*i)
        return reach(p,w,[-1,face?-.31:-.18,i])
      })
      const mid=add(hands(arms),sqrt(1024-arms[1][1][2]**2),0)
      for(const [,w] of arms)rod(w,mid,1.75,'dark')
      pulley(mid,[116,sh[1]+(face?38:1),0])
    }else if(landmine){
      yaw=44;pitch=19
      const base=[-95,4,single?32:0],a=mix(.284,n===825?.449:single?.493:.457,s)
      const axis=[cos(a),sin(a),0],at=d=>plus(base,mul(axis,d))
      const grip=at(145)
      box([base[0],2,base[2]],[18,4,28])
      rod(base,at(172),2)
      rod(at(157),at(164),13,'dark')
      rod(at(164),at(166),8,'steel')
      if(n===825)handle(grip,Z,12)
      arms=sides.map(i=>{
        if(single&&i<0)return reach(root(i),[34,56,-17],[-1,0,-1])
        const w=single?grip:n===825?add(grip,0,4,i*8):add(grip,0,0,4*i)
        if(n===825)rod(add(w,0,-5),add(w,0,8),1.8,'dark')
        return reach(root(i),w,[-1,.34,i*.35])
      })
    }else if(kneel){
      yaw=30
      if(n===401){
        for(const i of sides){
          box([75,62,20*i],[25,6,16],'pad')
          box([75,30,20*i],[6,60,7],'steel')
        }
        box([75,2,0],[24,4,56])
        arms=sides.map(i=>{
          const e=add(root(i),sqrt(729-25),5)
          const a=mix(1.32,.34,s)
          return [e,add(e,27*cos(a),27*sin(a))]
        })
        const mid=add(hands(arms),-21,11)
        for(const [,w] of arms)rod(w,mid,1.6,'dark')
        pulley(mid,[-53,143,0])
      }else{
        arms=sides.map(i=>{
          const p=root(i)
          if(single&&i<0)return reach(p,[13,49,-12],[-1,0,-.4])
          const w=add(p,mix(41,17,s),mix(32,-15,s),i*4)
          return reach(p,w,[-1,-1,.35*i])
        })
        if(single){handle(arms[1][1]);pulley(arms[1][1],[75,157,22])}
        else pulley(crossbar(arms),[75,157,0])
      }
    }else if(supported){
      yaw=38;pitch=16
      arms=sides.map(i=>{
        const p=root(i)
        if(is(232,234,597)){
          const a=mix(.14,1.49,single&&i<0?0:s)
          const e=add(p,0,-27*cos(a),i*27*sin(a))
          const w=add(e,8,-sqrt(665)*cos(a),i*sqrt(665)*sin(a))
          const twist=n===597?s*1.45:0
          if(!single||i>0)db(w,[cos(twist),sin(a)*sin(twist),i*cos(a)*sin(twist)])
          return [e,w]
        }
        if(n===293){
          const a=mix(.13,1.99,s)
          const e=add(p,27*sin(a-.08),-27*cos(a-.08))
          const w=add(e,27*sin(a+.08),-27*cos(a+.08))
          db(w,Z)
          return [e,w]
        }
        if(n===23){
          const w=add(p,mix(20,49,s),mix(-20,16,s),i*10)
          return reach(p,w,[-1,-1,i*.71])
        }
        const z=n===444?14:n===461?1:7
        const w=add(p,n===471?1:mix(1,n===444?-17:-8,s),n===471?-53:mix(n===444?-51:-53,n===444?-13:is(339,461)?-32:-24,s),i*z)
        if(!bar&&n!==461)db(w,X)
        return reach(p,w,[-1,.25,i*.35])
      })
      if(n===444){
        const mid=add(hands(arms),0,-12)
        handle(mid,Z,21)
        for(const i of sides){
          rod(add(mid,0,0,21*i),add(mid,0,12,25*i),1.7)
          rod(add(mid,0,12,25*i),add(mid,0,12,61*i),1.7)
          rod(add(mid,0,12,49*i),add(mid,0,12,55*i),11,'dark')
        }
      }else if(n===461){
        const mid=crossbar(arms)
        for(const [,w] of arms)handle(w,X)
        rod([76,4,0],mid,2.3)
        box([76,2,0],[17,4,31])
      }else if(bar)loadBar(arms,10)
    }else if(mode==='curl'){
      yaw=43
      const hammer=is(115,'dbHammerCurl',347,184),wide=is(775,348)
      arms=sides.map(i=>{
        const p=root(i)
        if(single&&i<0)return relax(p,i)
        const q=n===885?ease(t/.37)*ease((.91-t)/.37):active(i)
        const dx=bell?8:n===184?mix(7,15.8,q):bar?5:4
        const dz=bell?-4:n===184?mix(6,-19.5,q):bar?0:is(11,343)?9:4
        const e=add(p,dx,-sqrt(729-dx*dx-dz*dz),i*dz)
        const z=bell?7:is(176,179)?14:n===254?26:n===874?29:bar?18:is(11,343)?26:21
        const ang=mix(bell?.44:bar||seat?.38:.29,seat?.94*PI*.8:2.48,q)
        const azimuth=n===184?mix(0,-.57,q):wide?.47:0
        const dir=[cos(azimuth),0,i*sin(azimuth)]
        const dz2=n===184?0:i*z-e[2],len=sqrt(729-dz2*dz2)
        const w=plus(add(e,0,-len*cos(ang),dz2),mul(dir,len*sin(ang)))
        const neutral=plus(mul(dir,cos(ang)),mul(Y,sin(ang)))
        const twist=n===885?PI*(ease((t-.37)/.17)-ease((t-.91)/.09)):hammer?PI/2:0
        if(band)strap(w,i)
        else if(n===783) {handle(w);pulley(w,[54,6,22])}
        else if(d.equipment!=='gym'&&!bell&&!bar)db(w,plus(mul([-i*sin(azimuth),0,cos(azimuth)],cos(twist)),mul(neutral,i*sin(twist))))
        return [e,w]
      })
      if(is(594,755))pulley(crossbar(arms),[55,5,0])
      if(n===115){
        const end=add(hands(arms),7,-17)
        for(const [,w] of arms)rod(w,end,1.6,'dark')
        pulley(end,[63,5,0])
      }
      if(bar)loadBar(arms,10)
      if(bell)kb(hands(arms),[.23,-1,0])
    }else if(mode==='shrug'){
      yaw=62
      arms=sides.map(i=>{
        const p=root(i),w=add(p,bar||n===133?16:3,bar||n===133?-51:-53,i*(bar?5:7))
        if(id==='dbShrug')db(w,X)
        return reach(p,w,[-1,0,.2*i])
      })
      if(bar)loadBar(arms,12)
      if(n===428){
        post(42,64,0)
        for(const [,w] of arms){
          const hinge=[42,64,w[2]]
          rod([42,64,0],hinge,3);rod(hinge,w,2);handle(w,X)
        }
      }
      if(n===133)pulley(crossbar(arms),[31,6,0])
    }else if(mode==='raise'){
      const front=id==='dbFrontRaise'||is(290,295,692)||n===14&&t<.5
      const phase=2*Math.min(t,1-t)
      const q=n===360?1-ease(phase*1.46):n===675?ease(3*phase)*ease(3*(1-phase)):n===14?(.5-.5*cos(4*PI*t)):s
      const joined=is(295,692)
      yaw=n===779?63:47
      arms=sides.map(i=>{
        const p=root(i)
        if(n===779&&i<0)return relax(p,i)
        if(single&&i<0){
          const w=add(p,25,-18,-31)
          box([w[0],60,w[2]-4],[6,120,6],'steel')
          return reach(p,w,[0,-1,0])
        }
        const az=n===675?mix(1.48,0,ease(3*phase-1)):n===14?mix(.91,front?0:1.48,ease(q*3.5)):front?0:n===242?1.01:1.48
        const dir=[cos(az),0,i*sin(az)]
        const ang=mix(n===675?.16+.23*ease(3*phase-1):front&&n!==14?.32:.16,1.57,q)
        const travel=(a,z)=>plus([0,-cos(a)*sqrt(729-z*z),i*z],mul(dir,sin(a)*sqrt(729-z*z)))
        const e=plus(p,travel(ang-.09,joined?-3:0))
        const w=plus(e,travel(ang+.09,joined?(n===295?-3:-9):0))
        if(band)strap(w,i)
        else if(n===779){handle(w,X);pulley(w,[25,6,-69])}
        else if(n===131){handle(w,X);pulley(w,[34,6,-i*80])}
        else if(!joined&&n!==290)db(w,[sin(az),0,-i*cos(az)])
        return [e,w]
      })
      if(n===290)pulley(crossbar(arms),[-27,5,0])
      if(joined){
        const p=hands(arms)
        if(n===692)db(p,Z)
        else{
          const a=mix(.32,1.57,q),axis=[cos(a),sin(a),0]
          rod(plus(p,mul(axis,-2)),plus(p,mul(axis,2)),11,'dark')
          rod(plus(p,mul(axis,-2.3)),plus(p,mul(axis,2.3)),3,'steel')
        }
      }
    }else if(hinge){
      yaw=26
      if(single&&n!==82){
        const supportedKnee=n===490,h=supportedKnee?39:47
        box([supportedKnee?6:59,h-3,-17],[supportedKnee?136:35,6,29],'pad')
        for(const x of supportedKnee?[-48,59]:[48,70])post(x,h-6,-17)
      }
      arms=sides.map(i=>{
        const p=root(i),q=active(i)
        if(n===82&&i<0)return reach(p,[35,54,-20],[-1,0,-.3])
        if(single&&i<0)return reach(p,[55,n===490?43.5:51.5,-17],[-1,0,-.3])
        if(mode==='row'){
          const wide=n===56
          const w=add(p,smith?-7:mix(2,wide?-5:-17,q),mix(wide?-48:-53,-21,q),i*(wide?23:6))
          if(!bar)bell?kb(w):db(w,X)
          return reach(p,w,[-1,.33,i*(wide?1.6:.22)])
        }
        if(mode==='rear'){
          const a=mix(n===82?-.16:n===631?.22:.12,1.41,q)
          const dx=n===82?10:0,l=sqrt(729-dx*dx)
          const e=add(p,dx,-l*cos(a),i*l*sin(a)),w=add(e,9,-sqrt(648)*cos(a),i*sqrt(648)*sin(a))
          if(n===82){handle(w,X);pulley(w,[64,5,-60])}
          else db(w,[-sqrt(648),-9*cos(a),i*9*sin(a)])
          return [e,w]
        }
        const space=n===632?13:6
        const e=plus(add(p,0,0,i*space),mul(spine,-sqrt(729-space*space)))
        const a=mix(-.35,1.08,q)
        const w=add(e,-27*sin(a),-27*cos(a))
        db(w,[cos(a),-sin(a),0])
        return [e,w]
      })
      if(bar)loadBar(arms)
    }else if(mode==='press'){
      yaw=55
      const arnold=is(26,375)
      if(machine)post(-35,sh[1]+25,0)
      arms=sides.map(i=>{
        const p=root(i)
        if(single&&i<0)return relax(p,i)
        const q=is(387,663)&&i<0?1-s:active(i)
        let e,w
        if(bar){
          // Clear the forehead before drawing the bar over the shoulders.
          w=add(p,smith?18:18-14*ease((q-.6)/.4),mix(6,smith?48:51,q),i*15)
          e=ik(p,w,27,27,[-.25,-1,i])
        }else{
          const angle=mix(2.24,.16,q),az=arnold?mix(-.04,1.17,ease(q*2)):is(787,788)?.73:1.07
          e=add(p,27*sin(angle)*cos(az),27*cos(angle),i*27*sin(angle)*sin(az))
          const tilt=mix(-.1,.03,q)
          w=add(e,0,27*cos(tilt),i*27*sin(tilt))
        }
        if(machine){
          const end=add(w,0,0,i*10)
          rod([-35,sh[1]+20,0],[-35,sh[1]+20,i*50],3)
          rod([-35,sh[1]+20,i*50],end,2.5)
          handle(w,Z,10)
        }else if(band)strap(w,i)
        else if(is(13,132,635)){handle(w);pulley(w,[12,5,65*i])}
        else if(bell)kb(w,[-.82,-.58,i*.9])
        else if(!bar){
          const twist=arnold?PI*(1-q):is(787,788)?PI/2:0
          db(w,[sin(twist),0,i*cos(twist)])
        }
        return [e,w]
      })
      if(bar)loadBar(arms)
    }else if(mode==='overhead'){
      const joined=is(382,767)
      const a=mix(.19,1.96,is(786,127,436,780)?1-s:s)
      arms=sides.map(i=>{
        const p=root(i)
        if(single&&i<0)return relax(p,i)
        const e=add(p,-3,sqrt(720))
        const z=joined?-12:bar?2:3,l=sqrt(729-z*z)
        const w=add(e,-l*sin(a),l*cos(a),i*z)
        if(d.equipment==='gym'){handle(w);pulley(w,[-62,n===127?97:5,30*i])}
        else if(single)db(w,[cos(a),sin(a),0])
        return [e,w]
      })
      if(bar)loadBar(arms,10)
      else if(joined)bell?kb(hands(arms),[-sin(a),cos(a),0]):db(hands(arms),[-sin(a),cos(a),0],.72)
    }else if(mode==='apart'){
      yaw=49;pitch=26
      const reverse=is(601,'bandPullApart',31,125)
      const q=reverse?s:1-s
      const spread=mix(id==='bandPullApart'?.04:-.197,id==='bandPullApart'?1.31:1.415,q)
      const elevation=n===112?mix(-.36,.18,q):n===435?mix(.07,-1,q):-.11
      if(n===601){
        box([15,sh[1]-12,0],[6,28,20],'pad')
        post(40,sh[1]+35,0)
        rod([40,sh[1]-15,0],[15,sh[1]-15,0],2)
      }
      if(machine)post(-27,sh[1]+43,0)
      arms=sides.map(i=>{
        const p=root(i)
        if(n===683&&i<0)return relax(p,i)
        const sweep=(p,a)=>add(p,27*cos(a)*cos(elevation),27*sin(elevation),i*27*sin(a)*cos(elevation))
        const e=sweep(p,spread+.16),w=sweep(e,spread-.16)
        if(machine){
          const end=[w[0],sh[1]+43,w[2]]
          rod([-27,end[1],0],[0,end[1],i*17],3)
          rod([0,end[1],i*17],end,2.5)
          rod(end,w,1.7)
          handle(w,Y)
        }else if(n===601){
          const anchor=add(p,0,35),end=add(w,0,sh[1]+35-w[1])
          rod([40,sh[1]+35,0],anchor,2.5);rod(anchor,end,2.5);rod(end,w,1.7);handle(w,Y)
        }else if(n===683){handle(w,Y);pulley(w,[-13,sh[1]-6,98])}
        else if(id!=='bandPullApart'){
          handle(w,Y)
          pulley(w,n===31?[83,sh[1]-5,8*i]:n===185?[-55,sh[1]-6,49*i]:n===125?[25,sh[1]-6,-87*i]:[-15,n===112?173:6,89*i])
        }
        return [e,w]
      })
      if(id==='bandPullApart')cable(arms[0][1],arms[1][1])
    }else if(mode==='horizontal'||mode==='cableRow'){
      const row=mode==='cableRow'||id==='bandRow',levers=is(424,426)
      const squeeze=is(362,820,'pallof')
      const q=row?1-s:s
      const angle=n===423?-.29:n===425?.29:is(424,260)?.45:0
      yaw=32;pitch=15
      if(levers){
        box([15,89,0],[6,26,19],'pad')
        post(67,135,0)
        rod([15,80,0],[67,80,0],3)
      }else if(machine)post(-36,sh[1]+35,0)
      arms=sides.map(i=>{
        const p=root(i)
        if(n===665&&i<0)return relax(p,i)
        if(single&&i<0)return reach(p,[32,62,-16],[0,-1,-.5])
        const w=squeeze?add(p,n===362?31+q*2:mix(21,50,q),-9,-12*i):
          add(p,mix(row?16:24,52*cos(angle),q),mix(row?-19:-9,-4+52*sin(angle),q),
            i*(row?is('seatedRow',260)?-6:6:mix(15,6,q)))
        if(machine||levers){
          const pivot=levers?[67,131,i*43]:[-36,sh[1]+32,i*49]
          rod([pivot[0],pivot[1],0],pivot,3)
          rod(pivot,add(w,0,0,i*9),2.5)
          handle(w,Z,10)
        }else if(!squeeze&&!is('seatedRow',260)){
          handle(w,Y)
          pulley(w,row?[92,n===656?47:sh[1]-10,i*18]:[-49,sh[1]-10,51*i])
        }
        return reach(p,w,row?[-1,-.89,.28*i]:[-.4,-1,i*(squeeze?.8:1.06)])
      })
      const mid=hands(arms)
      if(is('seatedRow',260))pulley(crossbar(arms),[94,n===260?159:79,0])
      if(n===820)rod(add(mid,0,0,-1.7),add(mid,0,0,1.7),10,'dark')
      if(id==='pallof'){handle(mid,Z,10);pulley(mid,[16,sh[1]-10,-92]);yaw=57}
    }else if(mode==='rotation'){
      yaw=67;pitch=29
      const external=is(266,267),a=mix(-1.03,.72,external?s:1-s)
      arms=sides.map(i=>{
        const p=root(i)
        if(i<0)return relax(p,i)
        const e=add(p,4,-sqrt(697),4),w=add(e,27*cos(a),0,27*sin(a))
        handle(w,Y);pulley(w,[25,e[1],external?-86:86])
        return [e,w]
      })
    }else if(n===300){
      yaw=57;pitch=7
      rod([25,64,-25],[25,64,25],6,'pad')
      rod([25,64,0],[25,32,0],2)
      arms=sides.map(i=>{
        const p=root(i),w=add(p,22+6*i+3*s,mix(38,-4,s),mix(-23,4,s)*i)
        handle(w,X)
        pulley(w,[26,189,-84*i])
        return reach(p,w,[.09,-.45,i])
      })
    }else if(mode==='lat'){
      yaw=50
      rod([25,64,-25],[25,64,25],6,'pad')
      rod([25,64,0],[25,32,0],2)
      const z=is(177,855)?9:n===848?18:31
      arms=sides.map(i=>{
        const p=root(i)
        if(single&&i<0)return reach(p,[25,71,-15],[-.5,-1,-.3])
        const w=add(p,mix(13,20,s),mix(50,-4,s),i*(z-17))
        return reach(p,w,[-.4,-1,i*.61])
      })
      const mid=single?arms[1][1]:hands(arms),end=[23,184,mid[2]]
      if(n===855)for(const [,w] of arms){handle(w,X);rod(w,mid,1.4)}
      else if(single)handle(mid)
      else crossbar(arms)
      post(65,184,0)
      rod([65,184,0],end,3);cable(end,mid)
    }else if(mode==='sweep'||mode==='pushdown'){
      const sweep=mode==='sweep',rope=is(616,839)
      arms=sides.map(i=>{
        const p=root(i)
        if(single&&i<0)return relax(p,i)
        const a=mix(sweep?2.65:1.59,sweep?.34:.19,s)
        const z=sweep?(rope?-3:9):3
        const e=sweep?add(p,sqrt(729-z*z)*sin(a-.1),-sqrt(729-z*z)*cos(a-.1),i*z):add(p,5,-sqrt(695),i*z)
        const w=add(e,27*sin(sweep?a+.1:a),-27*cos(sweep?a+.1:a))
        return [e,w]
      })
      let mid=single?arms[1][1]:hands(arms)
      if(rope){
        mid=add(mid,13,15)
        for(const [,w] of arms)rod(w,mid,1.7,'dark')
      }else if(single)handle(mid)
      else crossbar(arms)
      pulley(mid,[62,209,mid[2]])
    }else if(bench){
      yaw=38;pitch=22
      arms=sides.map(i=>{
        const p=root(i)
        if(single&&i<0){
          if(onFloor)return reach(p,add(p,32,-7,-41),[-1,-.15,-.5])
          return reach(p,add(p,49,4,-6),[0,-.3,-1])
        }
        const q=active(i)
        let e,w
        if(mode==='bench'&&(smith||protract)){
          const z=n===711?18:30
          w=add(p,decline?14:incline?4:8,protract?51:mix(50,22,q),i*(z-17))
          e=ik(p,w,27,27,[1,0,i*(n===711?.3:1.1)])
          if(!bar)db(w,X)
        }else if(mode==='bench'){
          const close=is(172,173,175),neutral=is(173,224,342)
          // Tuck elbows on narrow presses. At the bottom of floor presses
          // the elbows touch down before the hands can descend any farther.
          const a=mix(1.475,onFloor?-.20:incline?.18:decline?-.2:-.095,q)
          const grip=n===173?6.5:n===175?14:n===172?17:bar?33:mix(neutral?11:18,33,q)
          const bottomZ=close?3:16
          const z=mix((grip-17)/2,bottomZ,q)
          const ex=mix(2,sqrt(729-bottomZ*bottomZ),q)
          // Both forearms converge toward a shared bar axis at full reach.
          const upper=unit([ex,27*sin(a),i*z])
          e=plus(p,mul(upper,27))
          const dz=i*grip-e[2]
          w=add(e,0,sqrt(729-dz*dz),dz)
          if(bell)kb(w,[.1,-.69,i])
          else if(n===340){handle(w);pulley(w,[p[0],5,i*74])}
          else if(!bar)db(w,neutral?X:Z)
        }else if(mode==='fly'){
          const a=mix(-.16,1.34,q)
          e=add(p,5,sqrt(704)*cos(a+.19),i*sqrt(704)*sin(a+.19))
          w=add(e,0,27*cos(a-.19),i*27*sin(a-.19))
          if(d.equipment==='gym'){handle(w,X);pulley(w,[p[0],5,i*90])}
          else db(w,X)
        }else if(mode==='pullover'){
          const bend=n===117?.15:n===803?.13:.5,a=n===117?mix(-1.12,.93,q):mix(.16,-1.4,q)
          const z=bar||n===117?1:-3,dz=bar||n===117?1:-9
          const upper=sqrt(729-z*z),lower=sqrt(729-dz*dz)
          e=add(p,upper*sin(a+bend),upper*cos(a+bend),i*z)
          w=add(e,lower*sin(a-bend),lower*cos(a-bend),i*dz)
        }else{
          const a=mix(1.58,.21,q)
          const dz=bar?-3:n===251?7:1
          e=add(p,-5,sqrt(704-dz*dz),i*dz)
          w=add(e,-27*sin(a),27*cos(a))
          if(is(118,122,41)){handle(w);pulley(w,[-105,6,i*25])}
          else if(!bar)db(w,n===251?Z:[cos(a),sin(a),0])
        }
        return [e,w]
      })
      if(bar)loadBar(arms,mode==='bench'?12:9)
      else if(n===117)pulley(crossbar(arms),[-125,158,0])
      else if(mode==='pullover')db(hands(arms),[sin(.16-1.56*s),cos(.16-1.56*s),0],.76)
    }
    if(arms)return {sh,hip,head,arms,legs,props,yaw,pitch}
  })
})()
