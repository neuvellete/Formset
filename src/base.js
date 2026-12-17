function formsetDemos(){
"use strict";
const PI=Math.PI, sin=Math.sin, cos=Math.cos, tau=2*PI;
const W=384,H=304;
const mix=(a,b,t)=>a+(b-a)*t, lerp=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t));
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
const wave=t=>ease((.5-.5*cos(tau*t)-.02)/.96);
const add=(p,x,y)=>[p[0]+x,p[1]+y], polar=(p,d,a)=>add(p,d*cos(a),d*sin(a));
function joint(p,q,a,b,sign){
 let dx=q[0]-p[0],dy=q[1]-p[1],len=Math.max(.001,Math.hypot(dx,dy));
 let l=(len*len+a*a-b*b)/(2*len),h=sign*Math.sqrt(Math.max(0,a*a-l*l));
 return [p[0]+(dx*l-dy*h)/len,p[1]+(dy*l+dx*h)/len]
}
const colors=["f5f6f3","e1e5dd","191b1f","343a40","525961","8d969c","9fce3d","c0f547","6a777d","abb6b7","d6dedb","ffffff","749834","48513d","bcc6c3","2d3535"].map(v=>[0,2,4].map(i=>parseInt(v.substring(i,i+2),16)));
const catalogue=[],details={};
function item(id,title,category,seconds,tip,cue){
 const e={id,title,category,seconds,tip,cue};catalogue.push(e);details[id]=e;
}

const list=`#Legs and hips
squat|Bodyweight squat|3|Stand with feet about shoulder-width apart. Bend your knees and sit back, then press through your whole foot to stand.|Keep your heels down and knees tracking over your toes.
chairSquat|Chair squat|3|Place a sturdy chair against a wall. Sit back until you lightly touch the seat, then stand.|Lower slowly and avoid dropping onto the chair.
gobletSquat|Goblet squat|3|Hold one light dumbbell at your chest with both hands. Squat to a comfortable depth, then stand.|Keep the weight close and your heels planted.
reverseLunge|Reverse lunge|3|Step back and bend both knees. Push through the front foot to stand, then switch sides.|Keep your feet hip-width apart for balance.
splitSquat|Split squat|3|Set a staggered stance and lift your back heel. Lower straight down, then straighten both legs. Switch legs after the set.|Keep your front heel heavy.
dbLunge|Dumbbell reverse lunge|3|Hold light weights by your sides. Step back, lower gently and press through your front foot to return. Alternate legs.|Start without weights until you feel steady.
dbSplit|Dumbbell split squat|3|Hold dumbbells by your sides in a staggered stance. Bend both knees and rise without moving your feet. Switch sides.|Keep your chest tall and arms relaxed.
lateralLunge|Lateral lunge|4|Take a wide stance. Shift your hips back over one bent knee, return to center and switch sides.|Keep both feet flat with the opposite leg long.
calfRaise|Standing calf raise|3|Stand tall near a stable support. Lift both heels, pause briefly and lower with control.|Keep your weight evenly across the balls of your feet.
goodMorning|Bodyweight good morning|3|Soften your knees and fold at your hips, sending them back. Squeeze your glutes to stand.|Keep a long spine and stop before your back rounds.
warmHinge|Hip hinge|3|Place your hands at your hips. Slide your hips back with a small bend in your knees, then stand tall.|Your hips move backward more than down.
singleHinge|Single-leg hip hinge|4|Balance on one leg. As your torso tips forward, reach the other heel back. Stand tall, then change sides.|Use a wall for support and keep your hips level.
dbRdl|Dumbbell Romanian deadlift|3|Start with weights by your thighs. Push your hips back, sliding the weights close to your legs, then stand.|End the descent when your hamstrings feel stretched.
bridge|Glute bridge|3|Lie on your back with knees bent and feet flat. Drive through your feet to lift your hips, then lower.|Stop at a straight line from shoulders to knees.
singleBridge|Single-leg glute bridge|3|Lie on your back with one knee bent. Extend the other leg and lift your hips using the planted foot. Lower and change sides.|Keep both sides of your pelvis level.
dbBridge|Dumbbell glute bridge|3|Lie down with bent knees. Secure a light padded weight across the hip crease with both hands. Raise and lower your hips.|Keep the weight steady and avoid arching your back.
calfStretch|Standing calf stretch|5|Lean on a wall in a staggered stance. Bend your front knee while keeping the back heel down. Hold, then switch.|Keep the rear foot facing forward. Stretch gently without bouncing.
#Push and core
wallPush|Wall push-up|3|Put your hands on a wall at chest height. Bend your elbows to bring your chest closer, then push away.|Keep your body straight and your feet secure.
inclinePush|Incline push-up|3|Place hands on a fixed counter or sturdy bench. Lower your chest toward the edge and press back up.|Keep your shoulders, hips and ankles in line.
pushup|Push-up|3|Start on your palms and toes. Lower your chest between your hands, then press the floor away.|Angle your elbows slightly back and move your body as one unit.
closePush|Close-grip push-up|3|Place your hands a little inside shoulder width. Lower your chest with elbows close to your ribs, then press up.|Use a stable elevated surface to make it easier.
pikePush|Pike push-up|3|Lift your hips into an inverted V. Bend your elbows to lower your head toward a spot just ahead of your hands, then press up.|Keep weight in your hands and feet. Stop before your head touches down.
plank|Forearm plank|5|Set elbows below shoulders and start on your knees. Extend onto your toes and hold your body straight. Lower gently.|Breathe steadily and keep your hips level.
mountainClimber|Mountain climber|2|Start in a high plank. Bring one knee toward your chest, step back and repeat on the other side.|Keep your shoulders over your wrists and hips steady.
birdDog|Bird dog|4|Start on hands and knees. Reach one arm forward and the opposite leg back. Pause, return and switch sides.|Keep your back flat and hips square to the floor.
bearHold|Bear hover|5|Start on all fours, toes tucked. Brace and lift your knees just off the floor. Hold, then gently lower.|Keep knees below hips and wrists below shoulders.
deadBug|Dead bug|5|Lie on your back with knees bent above hips and arms up. Extend one leg and the opposite arm, return and switch.|Shorten the reach if your lower back lifts.
sidePlank|Side plank|5|Lie on your side, elbow under your shoulder. Lift your hips until your body is straight. Hold, lower and switch sides.|Keep your hips stacked and breathe normally.
dbFloorPress|Dumbbell floor press|3|Lie with knees bent and dumbbells above your chest. Lower until your upper arms gently touch the floor, then press up.|Keep wrists over elbows and use light weights.
#Gym machines
legCurl|Seated leg curl|3|Align your knees with the pivot and put the pad just above your heels. Curl your heels down and back, then slowly return.|Keep your thighs secured and hips on the seat.
legExtension|Leg extension|3|Align your knees to the pivot and place the pad across your lower shins. Lift until your legs are nearly straight, then lower.|Keep your back against the pad and avoid snapping your knees straight.
legPress|Seated leg press|3|Set your feet shoulder-width apart on the platform. Press through your feet and bend your knees slowly to return.|Keep your hips on the seat and a soft bend in your knees.
chestPress|Machine chest press|3|Adjust the seat so the handles are near mid-chest. Press forward and slowly return the handles.|Keep your shoulders against the pad and your wrists straight.
shoulderPress|Machine shoulder press|3|Set the handles around shoulder height. Press upward, then lower slowly to the starting position.|Keep your ribs down and back supported.
seatedRow|Seated cable row|3|Sit tall and pull the handles toward your lower ribs. Slowly reach forward again.|Keep your torso still and shoulders away from your ears.
pulldown|Lat pulldown|3|Secure your thighs and grip the bar slightly wider than your shoulders. Draw it toward your upper chest, then reach up slowly.|Pull your elbows down without swinging backward.
cablePullThrough|Cable pull-through|3|Face away from a low pulley. Hold the rope between your legs, hinge back, then extend your hips to stand.|Keep your arms long and finish standing tall.
bike|Stationary bike|2|Set the saddle so your knee is slightly bent at the bottom. Sit comfortably, grip the bars lightly and pedal smoothly.|Keep knees tracking forward and start with low resistance.
pallof|Pallof press|4|Stand side-on to a chest-height cable. Press the handle from your chest straight forward, pause and draw it back. Switch sides.|Resist the sideways pull and keep your chest facing forward.
#Arms, shoulders and back
armCircles|Arm circles|2|Stand tall with arms out at shoulder height. Make small controlled circles, then reverse direction.|Keep your shoulders relaxed.
dbCurl|Dumbbell curl|3|Stand tall with palms facing forward. Bend your elbows to lift the weights and lower them slowly.|Keep your elbows near your sides and avoid swinging.
dbPress|Dumbbell shoulder press|3|Start with weights at shoulder level. Press overhead and return slowly to shoulder height.|Keep your ribs over your hips and wrists over elbows.
dbRow|Bent-over dumbbell row|3|Hinge forward with your back long and weights hanging down. Pull toward your lower ribs and lower slowly.|Lead with your elbows while keeping your torso still.
dbReverseFly|Dumbbell reverse fly|3|Hinge forward and let light dumbbells hang below your shoulders. Sweep your arms out wide, then return.|Use soft elbows and stop near shoulder height.
proneY|Prone Y raise|3|Lie face down with your arms in a Y and thumbs up. Lift your arms a little, pause and lower.|Keep your forehead supported and neck relaxed.
proneW|Prone W raise|3|Lie face down with elbows bent in a W. Gently draw your shoulder blades together as your arms lift, then lower.|Keep your neck long and lift just a few centimeters.
reverseAngel|Reverse snow angel|4|Lie face down and hover your arms beside your hips. Sweep them wide toward overhead, then reverse.|Work within a comfortable shoulder range.
#Warm-up and cardio
jumpingJack|Jumping jack|1.6|Start with feet together. Jump your feet apart as you lift your arms, then hop back to the starting position.|Land softly with a slight knee bend.
stepJack|Step jack|3|Step one foot out as you raise your arms. Bring it back as your arms lower, then repeat on the other side.|Keep one foot on the ground throughout.
march|March in place|2|Stand tall and lift one knee while bringing the opposite arm forward. Lower and switch sides.|Keep your steps quiet and your torso upright.
warmMarch|Warm-up march|2.4|Walk in place, gently swinging the opposite arm with each step. Gradually raise your knees a little higher.|Choose a pace that lets you speak comfortably.
fastFeet|Fast feet|1.2|Bend your knees a little and alternate quick, low steps in place.|Stay light on your feet and slow down if you lose control.
easyWalk|Easy walk|2|Take short, relaxed steps. Let your arms swing naturally as your weight rolls forward across each foot.|Keep your head up and shoulders loose.
dbCarry|Farmer’s carry|2.4|Stand tall with a weight in each hand. Walk in short, controlled steps and set the weights down carefully.|Keep the weights close to your sides and your trunk steady.
inclineWalk|Incline walk|2.4|Start the treadmill slowly. Use a gentle incline and walk with short, even steps.|Look forward and use the safety clip.
skaterStep|Skater step|3|Step to one side and tap the other foot diagonally behind you. Bend the supporting knee a little, then change sides.|Keep it low impact and control each landing.`;
let group;
for(const line of list.split("\n")){if(line[0]==="#"){group=line.slice(1);continue}
 const [id,title,sec,tip,cue]=line.split("|");
 item(id,title,group,+sec,tip,cue)}


// A single camera per guide encloses its full motion, including any equipment.
// The measuring pass records geometry only. Cache the view to avoid zooming mid-rep.
const views=new Map();
function camera(id){
 if(views.has(id))return views.get(id);
 const b=[Infinity,Infinity,-Infinity,-Infinity];
 for(let i=0;i<24;i++)frame(id,i/24,b);
 const [x,y,right,bottom]=b;
 if(!b.every(Number.isFinite)||right<=x||bottom<=y)throw Error('Invalid motion bounds '+id);
 const k=Math.min(2.38,(W-28)/(right-x),(H-25)/(bottom-y));
 const view=[k,(W-k*(x+right))/2,(H-k*(y+bottom))/2];
 views.set(id,view);return view
}
function frame(id,t,bounds=null){
 if(!details[id])throw Error(id);
 const pixels=bounds?null:new Uint8Array(W*H),floor=188;
 const d=details[id],n=d.code;
 function include(x,y){
  bounds[0]=Math.min(x,bounds[0]);bounds[1]=Math.min(y,bounds[1]);
  bounds[2]=Math.max(x,bounds[2]);bounds[3]=Math.max(y,bounds[3]);
 }
 const floorwork=['pushup','closePush','plank','pikePush','mountainClimber','bearHold','sidePlank','birdDog','deadBug','dbFloorPress','bridge','singleBridge','dbBridge'];
 const flat=floorwork.includes(id);
 const overhead=["dbPress","jumpingJack","stepJack"].includes(id);
 let scale=flat?(['birdDog','deadBug'].includes(id)?1.53:1.81):overhead?1.37:1.49, ox=W/2-106*scale,oy=flat? H/2-(id==='plank'||id==='sidePlank'?149:142)*scale:overhead?30:0;
 if(d.family&&!bounds)[scale,ox,oy]=camera(id);
 function box(x,y,w,h,c){
  if(bounds){include(x,y);include(x+w,y+h);return}
  let a=Math.max(0,Math.round(ox+x*scale)),b=Math.min(W,Math.round(ox+(x+w)*scale));
  if(b<=a)return;
  for(let j=Math.max(0,Math.round(oy+y*scale)),n=Math.min(H,Math.round(oy+(y+h)*scale));j<n;j++)pixels.fill(c,j*W+a,j*W+b);
 }
 function oval(x,y,rx,ry,c){
  if(bounds){include(x-rx,y-ry);include(x+rx,y+ry);return}
  x=x*scale+ox;y=y*scale+oy;rx*=scale;ry*=scale;
  for(let j=Math.max(0,Math.ceil(y-ry));j<Math.min(H,y+ry);j++){
    let d=Math.sqrt(Math.max(0,1-((j-y)/ry)**2))*rx;
    let a=Math.max(0,Math.round(x-d)),b=Math.min(W,Math.round(x+d));
    if(b>a)pixels.fill(c,j*W+a,j*W+b)
  }
 }
 const dot=(p,r,c)=>oval(...p,r,r,c);
 function poly(pts,c){
  if(bounds){for(const point of pts)include(...point);return}
   let lines=pts.map(([x,y])=>[x*scale+ox,y*scale+oy]);
   const yy=lines.map(v=>v[1]), min=Math.max(0,Math.ceil(Math.min(...yy))), max=Math.min(H,Math.ceil(Math.max(...yy)));
   for(let j=min;j<max;j++){
     let xs=[];
     for(let i=0,prev=lines.at(-1);i<lines.length;i++){
       const next=lines[i]; if((prev[1]<=j)!==(next[1]<=j))xs.push(prev[0]+(next[0]-prev[0])*(j-prev[1])/(next[1]-prev[1]));
       prev=next;
     }
     xs.sort((x,y)=>x-y);
     for(let i=1;i<xs.length;i+=2){
       let a=Math.max(0,Math.round(xs[i-1])),b=Math.min(W,Math.round(xs[i]));
       if(b>a)pixels.fill(c,j*W+a,j*W+b)
     }
   }
 }
 function offset(p,q,x,y){
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
   return add(p,x*cos(a)-y*sin(a),x*sin(a)+y*cos(a))
 }
 function seg(p,q,r,c,r2=r){
  if(r>0)dot(p,r,c);if(r2>0)dot(q,r2,c);
  poly([offset(p,q,0,r),offset(q,p,0,-r2),offset(q,p,0,r2),offset(p,q,0,-r)],c)
 }
 function shoe(p,angle=0,flip=false){
   const f=(x,y)=>add(p,(flip?-1:1)*(x*cos(angle)-y*sin(angle)),x*sin(angle)+y*cos(angle));
   poly([f(-5,-2),f(3,-3),f(8,1),f(16,3),f(17,7),f(-5,7)],2);seg(f(-4,6),f(16,6),.9,7)
 }
 function weight(p,side=true){
  if(side){dot(p,10,2);dot(p,7,8);dot(p,3,2)}
  else{seg(add(p,-15,0),add(p,15,0),2,2);for(let r of [-1,1]){
  seg(add(p,r*11,-6),add(p,r*11,6),3.5,2);seg(add(p,r*16,-3),add(p,r*16,3),2,8)}}
 }
 function leg(p,[k,a,r=0],near,flip){
   const color=near?5:4;
   seg(k,a,5.3,color,3);seg(lerp(k,a,.25),a,6.1,color,3.2);
   seg(p,k,9,color,6);
   const u=lerp(p,k,.55);
   seg(p,lerp(p,k,.35),10,near?2:3,9.6);
   poly([offset(p,k,0,10),offset(u,k,0,9),offset(u,k,0,-9),offset(p,k,0,-10)],near?2:3);
   seg(offset(p,k,0,6.8),offset(u,k,-1,6),.85,near?7:12);
   shoe(a,r,flip);
 }
 function arm(p,[e,h],near){
   const color=near?5:4;
   seg(p,e,7,color,4.8);seg(e,h,5.2,color,3.1);
   seg(lerp(e,h,.71),lerp(e,h,.82),3.95,2);
   dot(h,4.65,color);
 }
 function figure(face,sh,hip,legs,arms,front=false){
   const fh=face.slice(0,2),ang=face[2]||0;
   const limb=(i)=>add(sh,front?(i?17:-17):0,0);
   const femur=(i)=>add(hip,front?(i?8:-8):0,0);
   leg(femur(0),legs[0],false,front);
   if(!front)arm(limb(0),arms[0],false);
   seg(fh,sh,6,8);
   const warp=(x,y)=>offset(sh,hip,Math.hypot(hip[0]-sh[0],hip[1]-sh[1])*y,-x*(front?1.21:1));
   const shape=(pts,col)=>poly(pts.map(p=>warp(...p)),col);
   shape([[-15,0],[-8,-.12],[7,-.12],[16,0],[16,.21],[11,.64],[13,.99],[-13,.99],[-11,.64],[-15,.25]],7);
   shape([[-15,0],[-10,-.10],[-8,.28],[-5,.47],[-8,.60],[-4,.9],[-12,.96],[-11,.63]],6);
   shape([[6,.09],[13,.09],[11,.17],[5,.17]],2);
   shape([[-12,.86],[12,.86],[13,1.03],[7,1.17],[-7,1.17],[-13,1.05]],2);
   leg(femur(1),legs[1],true,false);
   const f=(x,y)=>add(fh,x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang));
   if(front){
     oval(...fh,9,11,5);poly([f(-9,0),f(-8,-9),f(-3,-13),f(6,-12),f(10,-9),f(9,1),f(5,-6),f(-6,-5)],2);
   }else{
     poly([f(-8,5),f(-9,-5),f(-4,-11),f(5,-10),f(9,-5),f(9,-2),f(12,2),f(9,3),f(8,9),f(3,10),f(-2,9)],5);
     poly([f(-7,7),f(-10,-1),f(-9,-9),f(-4,-13),f(5,-13),f(11,-8),f(8,-5),f(3,-5),f(1,-1),f(-2,-2),f(-4,4)],2);
     dot(f(-2,1),2.2,5);
   }
   if(front)arm(limb(0),arms[0],false);arm(limb(1),arms[1],true)
 }
 const both=a=>[a,a],mirror=p=>[212-p[0],p[1]];
 const stillLeg=[[104,143],[103,181],0],hang=[[108,79],[110,106]];
 const tall=(a=hang,l=stillLeg)=>figure([108,32,0],[103,52],[103,103],both(l),both(a));
 const frontLegs=[[[94,143],[90,181]],[[118,143],[122,181]]];
 const front=(a,l=frontLegs,y=0)=>figure([106,32+y],[106,52+y],[106,103+y],l,a,true);
 const sym=(e,h)=>[[e,h],[mirror(e),mirror(h)]];
 const s=wave(t),u=wave(2*t),sign=t<.5?1:-1;
 const hold=ease(t/.21)*ease((1-t)/.18);
 const at=(p,q,w=s)=>lerp(p,q,w);
 const one=(...ids)=>ids.includes(id);
 const wall=()=>box(161,12,5,178,9);
 if(!bounds)oval(106,189,95,3,1);
 if(flat)box(7,186,198,3,9);


 const ahead=(sh,theta)=>[...polar(sh,20,theta-PI/2),theta*.72];
 const stand=(hip,theta,legs,arms)=>{const sh=polar(hip,51,theta-PI/2);figure(ahead(sh,theta),sh,hip,legs,arms)};
 if(d.family){
   /* GUIDE_POSES */
 }else if(one("squat","chairSquat","gobletSquat")){
  const chair=one("chairSquat"),db=one("gobletSquat");
  if(chair){
   box(33,86,6,100,8);box(34,141,56,6,8);box(81,146,5,41,8);box(33,139,58,5,3);box(29,82,11,40,3)
  }
  const hip=at([103,103],[73,chair?130:137]),theta=.04+.58*s,
  sh=polar(hip,51,theta-PI/2),ank=[103,181],k=joint(hip,ank,40,39,-1);
  let hand=db?add(sh,19,4):polar(sh,53,1.42*(1-s));
  stand(hip,theta,both([k,ank]),both([joint(sh,hand,27,27,1),hand]));
  if(db)weight(hand)
 }else if(one("reverseLunge","dbLunge","splitSquat","dbSplit")){
  let split=one("splitSquat","dbSplit"),db=one("dbSplit","dbLunge");
  const hip=at(split?[97,112]:[131,103],[93,135]),f=[131,181],b=split?[53,170]:at([127,181],[53,170],ease(2*s));
  if(!split)b[1]-=10*sin(PI*ease(2*s));
  const q=split?1:ease(2*s),theta=.04+.11*s,sh=polar(hip,51,theta-PI/2);
  const hand=db?add(sh,3,53):add(sh,19,6);
  stand(hip,theta,[[joint(hip,b,41,40,-1),b,1.18*q],[joint(hip,f,40,39,-1),f]],both([joint(sh,hand,27,27,1),hand]));
  if(db)weight(hand)
 }else if(one("calfRaise")){
   const a=.82*s,ank=[119-16*cos(a)+7*sin(a),188-16*sin(a)-7*cos(a)];
   const hip=add(ank,0,-78);
   stand(hip,.04,both([add(ank,1,-38),ank,a]),both([add(hip,4,-24),add(hip,6,2)]))
 }else if(one("goodMorning","warmHinge","dbRdl","singleHinge","cablePullThrough","dbRow")){
  const single=one("singleHinge"),row=one("dbRow"),pull=one("cablePullThrough"),db=one("dbRdl","dbRow");
  const r=row?1:s,hip=at(single?[106,103]:[103,103],single?[96,107]:[78,111],r),theta=single?1.27*s:.05+(one("warmHinge")?.69:row?1.08:.94)*r;
  const sh=polar(hip,51,theta-PI/2),ank=[single?106:103,181],leg1=[joint(hip,ank,40,39,-1),ank];
  const rear=polar(hip,77,PI/2+theta);
  const legs=single?[[lerp(hip,rear,.5),rear,theta],leg1]:both(leg1);
  const hand=row?at(add(sh,0,53),add(sh,-14,17)):db?add(sh,5-14*s,52):single?add(sh,0,53):pull?at([114,104],[87,128]):one('goodMorning')?add(sh,11,-3):add(hip,7,-5);
  if(pull){box(16,55,8,132,9);box(7,182,40,5,8);seg([22,163],hand,1.2,8);dot([22,163],6,3);seg(hand,add(hand,6,-1),3,2)}
  stand(hip,theta,legs,both([joint(sh,hand,27,27,1),hand]));if(db)weight(hand)
 }else if(one("bridge","singleBridge","dbBridge","dbFloorPress","deadBug")){
  const press=one("dbFloorPress"),dead=one("deadBug"),db=one("dbBridge");
  const a=press||dead?0:s,sh=[57,174],hip=at([108,176],[101,150],a),ank=[164,181],k=joint(hip,ank,41,40,-1);
  let legs=both([k,ank]),arms=both([[83,180],[110,181]]);
  if(one("singleBridge")){
    const n=at([141,154],[136,130]);legs=[[n,at([175,131],[170,110]),-.84],[k,ank]]
  }
  const hand=press?at([60,120],[78,154]):add(hip,-2,-14);
  if(db||press)arms=both([joint(sh,hand,27,27,1),hand]);
  if(dead){
   legs=[];arms=[];
   for(let i=0;i<2;i++){
    const r=(t<.5)===(i===0)?u:0,ro=u-r;
    let knee=polar(hip,40,-1.57+1.16*r);
    legs.push([knee,polar(knee,38,.17*r),-1.3]);
    const el=polar(sh,27,-1.57-1.42*ro);
    arms.push([el,polar(el,27,-1.57-1.42*ro)])
   }
  }
  figure([36,175,-1.48],sh,hip,legs,arms);
  if(db||press)weight(hand)
 }else if(one("lateralLunge","skaterStep")){
   const skate=one("skaterStep"),r=skate?sin(tau*t):u*sign,dr=Math.abs(r),
   hip=[106+(skate?31:36)*r,(skate?112:123)+(skate?12:14)*dr],sh=add(hip,7*r,-51);
   const legs=[-1,1].map(i=>{
     const lead=i*r>=0,ank=skate?[106+i*24+31*r-i*(lead?0:9)*dr,181-(lead?0:6*dr)]:[106+54*i,181];
     return [[mix(hip[0]+8*i,ank[0],.54)+i*(lead?4:0)*dr,(hip[1]+ank[1])/2],ank,skate&&!lead?.45*dr:0]
   });
   const arms=[-1,1].map(i=>[add(sh,24*i,23),add(sh,4*i,10)]);
   figure([...add(sh,2*r,-20),r*.1],sh,hip,legs,arms,true)
 }else if(one("calfStretch")){
   wall();
   const hip=at([96,118],[106,118],hold),sh=at([111,67],[123,68],hold);
   const k1=joint(hip,[54,181],43,43,-1),k2=joint(hip,[135,181],40,39,-1);
   let h=[157,69];
   figure(ahead(sh,.32),sh,hip,[[k1,[54,181]],[k2,[135,181]]],both([joint(sh,h,27,27,1),h]))
 }


 else if(one("wallPush","inclinePush")){
    let incline=one("inclinePush");
    if(incline){box(155,127,45,7,2);box(160,134,7,53,8);box(190,134,7,53,8)}
    else wall();
    const hand=incline?[164,123]:[157,61],ank=incline?[31,173]:[72,180];
    const theta=incline?.68+.31*s:.26+.24*s;
    const sh=polar(ank,128,theta-PI/2),hip=lerp(sh,ank,.4);
    figure(ahead(sh,theta),sh,hip,both([lerp(hip,ank,.5),ank,incline?.65:0]),both([joint(sh,hand,27,27,1),hand]));
 }else if(one("pushup","closePush","mountainClimber","pikePush","plank","sidePlank")){
   const pike=one("pikePush"),plank=one("plank"),side=one("sidePlank"),climb=one('mountainClimber');
   let ankle=[25,169],sh=at([148,128],[154,158],climb?0:s),hand=one("closePush")?[143,182]:[150,182],hip=lerp(sh,ankle,.4);
   if(pike){
    ankle=[45,169];sh=at([138,131],[158,148]);hand=[150,182];
    hip=joint(ankle,sh,78,53,-1)
   }
   if(plank||side){
    if(side)ankle=[25,180];
    sh=at([144,152],[148,154],hold);hip=at([96,175],lerp(sh,ankle,.4),hold);
   }
   const knee=lerp(hip,ankle,.51),leg=[knee,ankle,side?0:1.34];
   let legs=both(leg),arm=[joint(sh,hand,28,27,1),hand],arms=both(arm);
   if(climb){
     const k=polar(hip,40,2.92-2.12*u),foot=at(ankle,[81,163],u);
     const running=[k,foot,1.25];legs=sign===1?[running,leg]:[leg,running]
   }
   if(plank||side){
      const brace=[[147,181],[175,181]];arms=side?[brace,[[130,138],add(hip,9,-9)]]:both(brace);
      if(plank)legs=both([at([62,180],knee,hold),ankle,1.34])
   }
   const ang=Math.atan2(sh[1]-hip[1],sh[0]-hip[0])+PI/2;
   figure([...polar(sh,20,ang-PI/2),ang],sh,hip,legs,arms);if(side){oval(sh[0]+20,sh[1]+1,11,9,5);oval(sh[0]+27,sh[1]-1,6,9,2);seg(add(sh,18,-7),add(sh,24,-7),2,2)}
 }else if(one('birdDog','bearHold')){
   const bird=one('birdDog'),v=bird?0:6*hold,hip=[85,139-v],sh=[136,134-v*.5],arms=[],legs=[];
   for(let i=0;i<2;i++){
      const r=bird&&((t<.5)===(i===0))?u:0,ro=bird?u-r:0;
      const k=polar(hip,40,PI/2+1.63*r),foot=polar(k,38,PI+.06+.02*r);
      legs.push(bird?[k,foot,PI]:[k,[47,169],1.32]);
      const a=1.56-1.59*ro,e=polar(sh,25,a);
      arms.push([e,polar(e,24+v*.5,a)])
   }
   figure([156,133-v*.5,1.53],sh,hip,legs,arms)
 }


 else if(one('legCurl','legExtension','legPress','chestPress','shoulderPress','seatedRow','pulldown','bike','pallof')){
   const chair=(x,y,back=true)=>{
    box(x-9,y+9,52,6,3);box(x+5,y+15,8,172-y,8);box(x-26,182,67,5,8);
    if(back)box(x-19,y-62,11,73,3)
   }
   if(one("bike")){
     seg([57,185],[144,185],3,8);seg([60,183],[78,111],4,8);seg([73,182],[133,132],5,8);
     seg([70,113],[92,113],5,2);dot([101,154],23,3);dot([101,154],17,8);
     seg([139,182],[151,82],4,8);seg([144,82],[164,82],4,2);
     const hip=[80,102],sh=[108,60],legs=[];
     for(let i=0;i<2;i++){
       const p=polar([101,154],20,tau*t+PI*i),ankle=add(p,-8,-7);
       seg([101,154],p,2,2);seg(add(p,-9,0),add(p,9,0),2,4);
       legs.push([joint(hip,ankle,40,39,-1),ankle])
     }
     figure([120,43,.39],sh,hip,legs,both([joint(sh,[150,80],27,27,1),[150,80]]))
   }else if(one("pallof")){
     box(15,20,7,166,8);box(7,181,30,6,3);dot([21,66],8,3);
     const h=at([114,67],[151,67]);
     const el1=at([84,85],[113,63]),el2=at([129,84],[137,69]);
     front([[el1,add(h,-3,-1)],[el2,add(h,1,1)]],[[[91,142],[81,181]],[[121,142],[131,181]]]);
     seg([20,66],h,1.1,2);seg(add(h,0,-5),add(h,0,5),2.2,2)
   }else if(one('shoulderPress','pulldown')){
     const pull=one("pulldown");
     box(75,53,62,94,9);box(70,143,72,8,2);box(101,151,10,35,8);box(73,181,66,6,3);
     const sh=[106,84],hip=[106,134],r=pull?1-s:s,h=at([68,80],[74,34],r),e=joint([89,84],h,27,26,-1);
     if(pull){box(102,11,8,92,8);seg([106,12],[106,h[1]],1.7,2)}
     else for(let a of [-1,1]){
      let x=106+53*a;box(x-4,45,8,141,9);seg([x,60],[106+a*(106-h[0]),h[1]],4,8)
     }
     figure([106,64,0],sh,hip,[[[88,143],[85,181]],[[124,143],[127,181]]],sym(e,h),true);
     if(pull){seg([55,h[1]],[157,h[1]],2.3,2);seg([76,127],[136,127],6,4)}
     else {seg(add(h,-9,0),add(h,9,0),2.5,2);seg(add(mirror(h),-9,0),add(mirror(h),9,0),2.5,2)}
   }else{
     let press=one('legPress'),row=one('seatedRow'),chest=one('chestPress'),curl=one('legCurl');
     let x=row||press?64:78,hip=[x,136],sh=[x,85],k=[x+40,139],ank=[x+41,181],arms=both([[x+2,112],[x+14,132]]);
     let a=0,h;
     chair(x,136,!row);
     if(press||row){
      const d=press?at([117,142],[139,142]):[135,165];
      k=joint(hip,d,40,39,-1);ank=d;a=-1.36;
      let plateX=ank[0]+7;
      box(plateX,ank[1]-26,6,49,3);seg([110,174],[193,174],4,8);box(plateX+6,ank[1]-10,5,184-ank[1],8)
     }
     if(chest||row){
       h=at(add(sh,18,15),add(sh,53,8),chest?s:1-s);
       box(178,40,8,145,8);box(166,182,32,5,8);
       seg([182,chest?48:98],h,chest?3:1.4,8);arms=both([joint(sh,h,27,27,1),h])
     }
     if(curl||one("legExtension")){
      a=-1.45*(curl?1-s:s);ank=polar(k,41,PI/2+a);
      seg(k,lerp(k,ank,.8),4,9);
      if(curl)seg([86,125],[113,125],6,4)
     }
     figure([x+4,65,0],sh,hip,both([k,ank,a]),arms);
     if(h)seg(add(h,0,-8),add(h,0,8),2.1,2);
     if(curl||one('legExtension')){
      dot(k,4,2);let pad=polar(lerp(k,ank,.78),8,a+(curl?PI:0));dot(pad,8,2);dot(pad,3.5,8);
     }
   }
 }


 else if(one('dbPress','dbCurl','armCircles','dbReverseFly','jumpingJack','stepJack')){
   if(one("dbPress")){
     const h=at([67,49],[77,2]),e=joint([89,52],h,27,26,-1);
     front(sym(e,h));weight(h,false);weight(mirror(h),false)
   }else if(one("dbCurl")){
     const e=[83,78],h=polar(e,26,1.65+3.12*s);
     front(sym(e,h));weight(h,false);weight(mirror(h),false)
   }else if(one("armCircles")){
     const e=[63+2*cos(tau*t),52+5*sin(tau*t)],h=[37+3*cos(tau*t),52+11*sin(tau*t)];
     for(let x of [37,175]){oval(x,52,6,13,10);oval(x,52,4,11,0)}
     front(sym(e,h))
   }else if(one("dbReverseFly")){
     const sh=[106,92],hip=[106,113],h=at([82,142],[37,106]),e=at([82,117],[62,96]);
     figure([106,76,.1],sh,hip,[[[91,144],[83,181]],[[121,144],[129,181]]],sym(e,h),true);weight(h,false);weight(mirror(h),false)
   }else{
     const step=one('stepJack'),r=step?u:.5-.5*cos(tau*t),y=step?0:-8*sin(tau*t)**2;
     const legs=[-1,1].map(i=>{
       const m=step&&sign!==i?0:r;
       return [[106+i*(9+16*m),143+y+3*m],[106+i*(10+31*m),181+y]]
     });
     const a=1.75+2.59*r,e=polar([89,52+y],27,a),h=polar(e,26,a);
     front(sym(e,h),legs,y)
   }
 }else if(one("proneW","proneY","reverseAngel")){
   const angel=one('reverseAngel'),w=one('proneW');
   box(41,8,130,186,10);
   const sh=[106,63],hip=[106,114];
   let e,h;
   if(angel){
     const a=1.74+2.52*s;e=polar([89,63],27,a);h=polar(e,26,a)
   }else if(w){
     e=at([69,84],[65,77]);h=at([58,60],[56,52])
   }else{e=at([73,42],[71,39]);h=at([57,22],[54,18])}
   const limbs=sym(e,h);
   for(const [i,[el,hand]] of limbs.entries()){
    const d=angel?4:7*s;
    seg([89+i*34,63],add(el,0,d),7,14,5);seg(add(el,0,d),add(hand,0,d),5,14)
   }
   figure([106,44,0],sh,hip,[[[94,152],[90,186]],[[118,152],[122,186]]],limbs,true);
   oval(106,43,10,12,2);
   seg([95,70],[117,70],2,7);
   if(!angel)for(const [i,[el,hand]] of limbs.entries()){
    let x=i===0?38:174,y=hand[1];seg([x,y+8],[x,y-5],1.4,12);
    poly([[x-4,y-3],[x+4,y-3],[x,y-9]],12)
   }
 }
 else if(one("warmMarch","march","easyWalk","fastFeet","dbCarry","inclineWalk")){
   const fast=one("fastFeet"),walk=one("easyWalk","dbCarry","inclineWalk"),carry=one("dbCarry"),incline=one("inclineWalk"),march=one("march");
   let v=sin(tau*t),bob=fast?7:2*v*v,hip=[103,103+bob],sh=[fast||incline?112:105,52+bob],legs=[],arms=[];
   if(incline){
     seg([42,196],[169,176],4,8);seg([162,177],[177,83],4,8);seg([158,87],[182,80],5,3)
   }
   for(let i of [-1,1]){
     const z=i*v,f=i*cos(tau*t),lift=Math.max(0,z),stride=walk?20*f:0;
     let ank=walk?[103+stride,180-11*lift-(incline?stride*.16:0)]:[103+lift*(fast?3:march?24:13),181-lift*(fast?10:march?35:22)];
     const knee=joint(hip,ank,40,39,-1);
     legs.push([knee,ank,walk?(incline?-.16:0)+.41*lift:0]);
     const a=carry?1.57+.12*f:1.65+(walk?.42*f:.49*z),e=polar(sh,27,a),h=polar(e,26,carry?a:a-(walk?.44:1.5));
     arms.push([e,h])
   }
   if(carry)weight(arms[0][1]);
   figure([sh[0]+4,sh[1]-20,.08],sh,hip,legs,arms);
   if(carry)weight(arms[1][1])
 }else{throw Error("No poses for "+id)}
 return pixels
}


 function encode(images,delay=8){
  const out=[];
  function word(v){out.push(v&255,v>>8)}
  function chars(s){for(let c of s)out.push(c.charCodeAt(0))}
  chars("GIF89a");word(W);word(H);out.push(0xf3,0,0,...colors.flat());
  out.push(33,255,11);chars("NETSCAPE2.0");out.push(3,1,0,0,0);
  let before=null;
  const look=new Uint16Array(65536);
  for(let img of images){
    let l=0,r=W-1,top=0,bot=H-1;
    if(before){
      l=W;r=-1;top=H;bot=-1;
      for(let j=0;j<H;j++){
        let start=j*W;
        for(let i=0;i<W;i++)if(before[start+i]!==img[start+i]){
          if(i<l)l=i;if(i>r)r=i;if(j<top)top=j;bot=j
        }
      }
      if(r<0)l=r=top=bot=0;
    }
    out.push(33,249,4,4);word(delay);out.push(0,0,44);word(l);word(top);word(r-l+1);word(bot-top+1);out.push(0,4);
    let bits=5,buf=0,n=0,idx=18,sub=[],p=-1;
    function emit(code){
      buf|=code<<n;n+=bits;
      while(n>=8){sub.push(buf&255);buf>>>=8;n-=8}
    }
    look.fill(0);emit(16);
    for(let y=top;y<=bot;y++)for(let x=l;x<=r;x++){
      const a=img[y*W+x];
      if(p===-1){p=a;continue}
      let key=(p<<4)+a;
      if(look[key])p=look[key];
      else{
        emit(p);
        if(idx<4096){
          look[key]=idx++;
          if(idx>1<<bits&&bits<12)bits++
        }else{
          emit(16);look.fill(0);bits=5;idx=18
        }
        p=a
      }
    }
    emit(p);if(idx===1<<bits&&bits<12)bits++;
    emit(17);if(n)sub.push(buf&255);
    for(let a=0;a<sub.length;a+=255)out.push(Math.min(255,sub.length-a),...sub.slice(a,a+255));
    out.push(0);before=img
  }
  out.push(59);return Uint8Array.from(out)
 }
 function frames(id){
  const count=2*Math.round(details[id].seconds*6);
  return Array.from({length:count},(_,i)=>frame(id,i/count))
 }
 function gif(id){return encode(frames(id))}

return {catalogue,details,W,H,colors,frame,gif,encode,frames};}
