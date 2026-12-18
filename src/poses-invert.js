  // All inverted positions use the same hand plane and a side view.
  const ground=188,edge=40;
  const lowBox=n===3||n===4,feetOnWall=n>=5&&n<=7;
  const support=n===8?84:edge;
  if(feetOnWall||n===8){
   const top=n===5?52:n===6?8:-15;
   box(support-6,top,6,ground-top,9);
   box(support-2,top,2,ground-top,8);
   box(support-6,ground-10,6,10,8)
  }
  if(lowBox){
   box(38,138,62,50,9);box(38,138,12,50,8);
   box(38,134,62,6,3);box(62,149,22,4,8);
   box(38,184,62,4,3)
  }
  if(n===8){
   // Straight-arm overhead reaches with the spine stacked against the wall.
   const sh=[99,52-2*s],hip=[98,103];
   const reach=(a,len)=>[polar(sh,len/2,a),polar(sh,len,a)];
   const angle=1.33-2.97*s;
   figure([98,32-2*s,-.07],sh,hip,
    [[[105,144],[106,181]],[[102,143],[98,181]]],
    [reach(angle+.10,52),reach(angle,54)])
  }else if(n>=1&&n<=7){
   let sh,hip,legs,arms;
   // Project the far limbs slightly back, keeping both hand contacts visible.
   const fingers=(hand,color)=>{
    seg(add(hand,-1,2),add(hand,10,3),2,color,1.5);
    seg(add(hand,3,1),add(hand,6,2),1.6,color)
   };
   const pair=fn=>[-1,1].map(fn);
   if(n<=5){
    const press=n===4;
    const shift=n===3||n===5?hold:s;
    const hand=[n===5?125:151,183];
    const lean=[0,-31+31*s,-20,-18+17*shift,-5+16*s,-20+19*shift][n];
    const length=n===2?49+6*s:53;
    sh=add(hand,lean,press?-52+10*s:-Math.sqrt(length*length-lean*lean));
    const r=feetOnWall?1.57:lowBox?1.12:.52+(n===1?.84*s:.33);
    const toe=[lowBox?77:60,lowBox?134:ground];
    const foot=feetOnWall?[edge+7,79]:add(toe,-17*cos(r)+7*sin(r),-17*sin(r)-7*cos(r));
    hip=joint(foot,sh,78,51,-1);
    legs=pair(k=>{
     const a=add(foot,feetOnWall?0:3*k,feetOnWall?2*k:0);
     return [add(lerp(hip,a,.51),0,1),a,r]
    });
    arms=pair(k=>{
     const h=add(hand,k*3,0);
     return [press?joint(sh,h,27,26,1):lerp(sh,h,.51),h]
    })
   }else{
    // Out and back along a fixed wall. Alternate limbs on each step.
    const full=n===7;
    const clock=full?ease(t/.33)*ease((1-t)/.33):ease(1-Math.abs(2*t-1));
    const steps=full?3:5;
    const phase=clock*steps,index=Math.min(steps-1,Math.floor(phase));
    const step=k=>{
     const swing=(k===1?1:0)===index%2;
     const start=Math.max(0,index-1)/(steps-1),end=Math.min(steps-1,index+1)/(steps-1);
     const progress=ease(phase-index);
     if(swing)return [mix(start,end,progress),sin(progress*PI)];
     return [index/(steps-1),0]
    };
    const point=v=>{
     const theta=full?1.13+.34*v:-.18+.94*v;
     const foot=Math.max(0,theta);
     const a=[edge+17*sin(foot)+7*cos(foot),130-129*sin(theta)];
     return {a,r:PI/2+foot,h:[a[0]+129*cos(theta),183]}
    };
    const path=point((step(1)[0]+step(-1)[0])*.5);
    const push=full?3*ease((t-.33)/.14)*ease((.67-t)/.14):0;
    sh=add(path.h,0,-53-push);
    hip=lerp(sh,path.a,51/129);
    legs=pair(k=>{
     const [z,lift]=step(k);
     const {a,r}=point(z);
     const ankle=add(a,lift*7,k*1.2);
     return [joint(hip,ankle,40,38,-1),ankle,r]
    });
    arms=pair(k=>{
     const [z,lift]=step(-k);
     const hand=add(point(z).h,k*4,-4*lift);
     return [add(lerp(sh,hand,.5),-lift*6,0),hand]
    })
   }
   const tilt=Math.atan2(sh[1]-hip[1],sh[0]-hip[0])+PI/2;
   const gaze=Math.min(2.52,tilt-.12);
   const face=[...polar(sh,20,tilt-PI/2-.22),gaze];
   figure(face,sh,hip,legs,arms);
   fingers(arms[0][1],4);fingers(arms[1][1],5)
  }else throw Error("Unknown inversion "+n)
