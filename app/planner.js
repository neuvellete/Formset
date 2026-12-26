'use strict'
// Save one draw per installation. The recipe stays identical on a reload, and
// every change of week is explicit, so workouts and manual edits remain stable.
function planSeed(){return Math.floor(Math.random()*2147483646)+1}
function planSettings(p){
 return JSON.stringify([p.type,p.days,p.minutes,p.skill,p.goal,p.age,p.kg,p.cm,p.gender,!!p.noJump])
}
function impactSetting(){
 return '<label class="impactChoice"><input type="checkbox" id="noJump" '+(draft.noJump?'checked':'')+'><span>Low impact<small>Keep jumps out of my plan</small></span></label>'+
  '<p class="hint">Sessions include warm-up, rests and cool-down. Some profiles automatically use low impact. Take extra breaks as needed.</p>'
}
if(typeof document!=='undefined')document.addEventListener('change',e=>{if(e.target.id==='noJump')draft.noJump=e.target.checked})

// Each recipe starts with its goal-specific patterns. Fill the longer sessions
// with complementary movements, and use a lighter day in longer training weeks.
const designWeek=(()=>{
 const recipes={
  lean: [0,'Active circuit','Alternate resistance exercises with short bouts of cardio.','squat pace pull hip push trunk agility core'],
  muscle:[1,'Muscle builder','Use controlled reps and choose resistance you can move smoothly.','pull squat push hip assist trunk legs core'],
  strength:[2,'Strength sets','Practise the main lifts with deliberate reps and generous rest.','squat pull hip push trunk legs assist balance'],
  endurance:[3,'Stamina','Settle into a sustainable rhythm. Slow down if you cannot speak in short sentences.','steady pace squat trunk agility pull hip push'],
  maintain:[0,'Steady routine','Combine easy conditioning, strength and balance at a comfortable effort.','steady hip pull balance push trunk squat reach'],
  gain:[1,'Resistance base','Prioritize resistance and recovery. Build the habit before adding load.','hip push pull legs squat assist trunk stretch'],
  recomp:[1,'Strength & cardio','Pair full-body resistance work with moderate movement intervals.','push squat steady pull hip core pace trunk'],
  mobility:[0,'Move freely','Explore a comfortable range. Keep breathing and never force a stretch.','reach stretch balance flow reach flow stretch trunk'],
  athletic:[2,'Athletic skills','Practise quick, precise footwork. Recover fully and keep landings quiet.','agility squat balance pull hip pace push trunk'],
  abs:[0,'Core control','Train your trunk to resist movement and keep breathing. Definition varies.','trunk pull core hip balance push squat pace'],
  fitness:[0,'Everyday fitness','Build a balanced mix of strength, balance and comfortable cardio.','hip push pace squat pull balance trunk steady'],
  calisthenics:[2,'Body control','Build bodyweight foundations here. Use Calisthenics for the separate ten-level skill path.','push trunk pull squat balance hip core legs']
 }
 const groups={
  squat:'chairSquat squat sumoSquat bw_squatCalf splitSquat reverseLunge lateralLunge forwardLunge',
  hip:'bridge goodMorning bw_heelBridge bw_hipExtension donkeyKick singleBridge singleHinge',
  push:'wallPush inclinePush kneePush pushup bw_release pikePush closePush ref_Isometric_Chest_Squeezes',
  pull:'bw_proneT bw_latPull proneW proneY reverseAngel',
  legs:'calfRaise sideLegRaise hamCurl bw_singleCalf wallSit bw_hipExtension',
  assist:'bw_proneT proneW reverseAngel proneY bw_latPull bw_tabletop',
  trunk:'birdDog deadBug bw_kneePlank plank bearHold sidePlank bw_shoulderTap bw_upDown',
  core:'heelTap deadBug birdDog crunch reverseCrunch flutterKick bw_sideDip legRaise ref_Cross_Body_Crunch',
  balance:'flex_toe flex_balance flex_weight birdDog singleHinge bw_singleCalf',
  pace:'cv_heelDig cv_backTap cv_sideTap cv_kick crossKnee stepJack cv_buttKick cv_seal jumpingJack',
  agility:'cv_slip cv_doubleStep cv_vStep skaterStep cv_line cv_pogo fastFeet highKnees cv_ski',
  steady:'march cv_heelDig cv_sideTap cv_doubleStep stepJack',
  reach:'flex_goalpost flex_arc flex_angel flex_swing flex_prayer ref_Shoulder_Stretch ref_Upper_Back_Stretch ref_Dynamic_Chest_Stretch',
  stretch:'flex_kneel flex_ankles flex_slide ref_Seated_Glute ref_Kneeling_Hip_Flexor ref_90_90_Hamstring ref_Ankle_Circles',
  flow:'flex_rock flex_slide flex_weight flex_angel flex_balance ref_Cat_Stretch ref_Childs_Pose ref_Standing_Hip_Circles'
 }
 const gear={
  db:{squat:'gobletSquat dbSplit dbLunge ref_Dumbbell_Squat',hip:'dbBridge dbRdl',push:'dbFloorPress dbPress',pull:'dbRow dbReverseFly',assist:'dbHammerCurl dbCurl dbLateralRaise dbShrug dbKickback ref_Dumbbell_Scaption',legs:'ref_Standing_Dumbbell_Calf_Raise',trunk:'dbCarry'},
  gym:{squat:'legPress ref_Hack_Squat',hip:'legCurl cablePullThrough ref_Standing_Leg_Curl',legs:'legExtension calfPress ref_Thigh_Abductor',push:'chestPress shoulderPress pecDeck ref_Cable_Chest_Press',pull:'seatedRow pulldown ref_Leverage_High_Row ref_Leverage_Iso_Row',assist:'ref_Cable_Rear_Delt_Fly ref_Triceps_Pushdown ref_Machine_Bicep_Curl',trunk:'pallof',steady:'bike inclineWalk ref_Recumbent_Bike ref_Elliptical_Trainer'},
  kb:{squat:'kbGoblet kbSplit',hip:'kbDeadlift',push:'ref_One_Arm_Kettlebell_Floor_Press',pull:'kbRow',trunk:'kbCarry',assist:'kbCurl'},
  bands:{squat:'bandSquat',hip:'ref_Band_Good_Morning ref_Seated_Band_Hamstring_Curl',legs:'bandSideStep',push:'bandPress',pull:'bandRow bandPullApart',assist:'bandCurl ref_External_Rotation_with_Band'},
  barbell:{squat:'bbFrontSquat',hip:'bbRdl bbDeadlift ref_Barbell_Glute_Bridge',pull:'bbRow',assist:'bbCurl bbShrug',legs:'ref_Standing_Barbell_Calf_Raise'}
 }
 const words=t=>t?t.split(' '):[]
 const impact=new Set(words('jumpingJack highKnees fastFeet cv_buttKick cv_line cv_pogo cv_seal cv_ski'))
 const regular=new Set(words('pushup splitSquat reverseLunge forwardLunge lateralLunge singleHinge singleBridge sidePlank legRaise reverseCrunch flutterKick dbRdl dbSplit dbLunge dbPress kbSplit bbRdl bbRow cablePullThrough'))
 const advanced=new Set(words('bbFrontSquat bbDeadlift closePush pikePush'))
 const steady=new Set(words('march bike inclineWalk ref_Recumbent_Bike ref_Elliptical_Trainer'))
 const technical=new Set(words('closePush pikePush bw_release bw_sideDip bw_upDown bbFrontSquat bbDeadlift'))
 const supports=new Set(words('wallPush inclinePush chairSquat hamCurl wallSit calfStretch'))
 const hints={bands:'Check bands and rated anchors.',db:'Choose controllable weights.',kb:'Use a light bell and a stable setup.',barbell:'Use a light training bar with coaching and rack safeties.',gym:'Adjust machines before adding resistance.',full:'Check the required equipment before each set.'}
 const cost=m=>((m.seconds||m.reps*3)*(m.each?2:1)+m.rest)
 function randomFor(key){
  let seed=2166136261
  for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619)
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 }
 const levelOf=id=>advanced.has(id)||moves[id].level==='advanced'?2:regular.has(id)||impact.has(id)||moves[id].level==='regular'?1:0
 function week(p){
  const policy=window.trainingPolicy
  const size=[15,25,40,60].indexOf(p.minutes),skill=['start','regular','advanced'].indexOf(p.skill)
  if(!Object.hasOwn(recipes,p.goal)||!Object.hasOwn(eqLabel,p.type)||!Number.isInteger(p.days)||p.days<2||p.days>5||size<0||skill<0)throw RangeError('Invalid plan settings')
  const level=policy.tier(p.age,skill)
  const low=p.noJump||!!policy.lowImpact(p.age,skill,p.kg,p.cm)
  const type=['calisthenics','mobility'].includes(p.goal)?'home':p.type
  const [base,title,why,order]=recipes[p.goal]
  const uses=new Map(),days=[],signatures=new Set()
  let retry=0
  const mix=p.weekMix
  const prior=new Set(mix?.previous||[]),likes=new Set(mix?.likes||[])
  const seed=[planSettings(p),p.planSeed||1,p.rotation||0].join('/')+
    (mix?'/'+mix.mode+'/'+mix.draw:'')
  for(let index=0;index<p.days;index++){
   const light=p.days>=4&&index===2
   const mobility=p.goal==='mobility'
   const side=light?'easy':p.days===2?'full':p.days===3?['full','upper','lower'][index]:['lower','upper','easy',p.days===4?'full':'lower','upper'][index]
   const rand=randomFor(seed+'-'+index+'-'+retry)
   const used=new Set(),main=[]
   const pick=(role,phase='Workout')=>{
    const pool=words(groups[role])
    const equipment=type==='full'?Object.values(gear):[gear[type]]
    if(!light&&phase==='Workout')for(const list of equipment)pool.push(...words(list?.[role]))
    const eligible=pool.filter(id=>!used.has(id)&&levelOf(id)<=level&&
      !(impact.has(id)&&(low||light||main.some(r=>impact.has(r.m.id))))&&
      !(low&&['pikePush','closePush','bw_upDown'].includes(id)))
    // Prefer matching equipment and avoid repeating the same movements across days.
    // Small random differences select equally suitable alternatives.
    const scores=eligible.map(id=>{
     const gearBonus=moves[id].equipment!=='home'?1.35:0
     const fit=levelOf(id)===level?.36:0
     const power=role==='agility'&&p.goal==='athletic'&&impact.has(id)?.8:0
     // Choices are snapshotted when the week is accepted. Editing favorites
     // later must never change an in-progress plan or invalidate saved swaps.
     const familiarity=prior.has(id)?(mix.mode==='repeat'?.58:-.64):0
     const favorite=likes.has(id)?(mix.mode==='favorites'?2.1:.22):0
     const score=rand()+gearBonus+fit+power+familiarity+favorite-(uses.get(id)||0)*.86
     return {id,score}
    })
    scores.sort((a,b)=>b.score-a.score)
    return scores[0]?.id
   }
   function take(id){used.add(id);uses.set(id,(uses.get(id)||0)+1)}
   function single(id,n,phase){take(id);return dose(id,1,n,0,phase)}
   const warm=[single('warmMarch',[85,125,155,180][size],'Warm-up'),
    single(index%2?'armSwings':'armCircles',[30,45,60,60][size],'Warm-up')]
   if(size>=2)warm.push(single('warmHinge',8,'Warm-up'),single('shoulderRoll',30,'Warm-up'))
   if(size===3)warm.push(single('sideReach',60,'Warm-up'))
   const cool=[single('easyWalk',[65,95,125,155][size],'Cool-down')]
   for(const role of (size<2?['stretch']:['stretch','reach'])){
    const id=pick(role,'Cool-down')
    cool.push(single(id,Math.floor([40,60,60,80][size]/(bySide.has(id)?2:1)),'Cool-down'))
   }
   let remaining=p.minutes*60-[...warm,...cool].reduce((n,m)=>n+cost(m),0)
   let sequence=words(order)
   if(light)sequence=words('flow steady balance reach pace stretch trunk flow reach stretch balance steady')
   else if(mobility)sequence.push(...words('balance stretch reach flow'))
   else {
    // Keep a goal-specific lead, then bias the other patterns toward this training day.
    const target=side==='upper'?['pull','push','assist','trunk','core']:side==='lower'?['squat','hip','legs','balance']:[]
    if(target.length){
     const first=sequence.filter(r=>target.includes(r))
     const other=sequence.filter(r=>!target.includes(r))
     const specialty=sequence.find(r=>['pace','steady','agility','core','trunk'].includes(r))
     const lead=['abs','endurance','athletic','lean','calisthenics'].includes(p.goal)?specialty:first[0]
     sequence=[...new Set([lead,...first,...other,...target].filter(Boolean))]
    }
    if(index===1&&p.days===2)sequence=[sequence[1],sequence[0],sequence[3],sequence[2],...sequence.slice(4)]
   }
   const extra=mobility?'reach stretch flow balance':light?'balance reach flow stretch steady':
    ['muscle','strength','gain'].includes(p.goal)?'legs assist balance reach steady stretch pace':
    p.goal==='endurance'?'pace steady balance reach legs stretch':'legs assist pace balance steady reach stretch'
   sequence.push(...words(extra),...words(extra))
   const limit=[5,7,10,13][size]
   function add(role){
    const id=pick(role)
    if(!id)return
    const timed=timers.has(id),each=bySide.has(id)
    const kind=technical.has(id)?6:steady.has(id)?5:
     timed&&['agility','pace','steady'].includes(role)?4:timed?3:
     ['trunk','core'].includes(role)?2:['assist','legs','balance'].includes(role)?1:0
    const packed=policy.dose(level,base,kind,+each,+light)
    const m=dose(id,1,timed?(packed>>>8)&255:packed&255,(packed>>>16)&255)
    let cap=packed>>>24
    if(['reach','stretch','flow'].includes(role)||id.startsWith('flex_')){
     m.seconds=(each?[15,20,25,30]:[25,35,40,50])[size]
     m.rest=20;cap=3
    }else if(impact.has(id)){
     m.seconds=level===2?20:15;m.rest=60;cap=2
    }else if(role==='steady'||steady.has(id)){
     m.seconds=[45,60,90,120][size];m.rest=30;cap=3
    }else if(technical.has(id))cap=Math.min(cap,2)
    if(cost(m)>remaining)return
    take(id);remaining-=cost(m);main.push({m,cap})
   }
   for(const role of sequence){
    if(main.length>=limit)break
    add(role)
   }
   // Whole sets only. Round-robin scheduling avoids filling long sessions with one exercise.
   function expand(){
    for(let pass=0;pass<3;pass++)for(const {m,cap} of main){
     if(m.sets<cap&&remaining>=cost(m)){remaining-=cost(m);m.sets++}
    }
   }
   expand()
   for(const role of words('steady reach stretch flow balance pace reach stretch')){
    if(remaining<100)break
    add(role);expand()
   }
   // Compare actual exercise sets, ignoring order, reps and warm-up variations.
   // A rejected draw still counts toward the rotation penalty on the next draw.
   const signature=()=>main.map(r=>r.m.id).sort().join(',')
   if(signatures.has(signature())){
    if(retry++<6){index--;continue}
    // A very small equipment pool can force the same combination. Replace
    // one slot with a safe mobility movement, charging its actual time.
    const last=main.pop().m
    remaining+=cost(last)*last.sets
    for(const role of words('reach stretch flow reach stretch flow reach stretch')){
     const count=main.length
     add(role)
     if(main.length===count)continue
     if(!signatures.has(signature()))break
     remaining+=cost(main.pop().m)
    }
    expand()
   }
   signatures.add(signature())
   retry=0
   // Distribute the sub-set remainder across the opening and closing walks.
   warm[0].seconds+=Math.floor(remaining/2)
   cool[0].seconds+=Math.ceil(remaining/2)
   const body=main.map(row=>row.m)
   const focus=light?'Easy movement':mobility?['Shoulders & hips','Spine & posture','Balance & reach','Hips & ankles','Full mobility'][index]:
    side==='full'&&index===0?title:side==='full'?'Total body':side==='upper'?(index>2?'Upper & core':'Upper body'):(index>2?'Legs & hips':'Lower body')
   const cue=light?'Take this day at an easy pace and move through a comfortable range.':why
   const setup=type==='home'?(body.some(m=>supports.has(m.id))?'Check the guides for a stable support.':'Clear a non-slip space.'):hints[type]
   days.push({title:focus,type,goal:p.goal,minutes:p.minutes,skill:p.skill,lowImpact:!!low,light,
    description:cue+' '+setup,photo:light||mobility?'floor':type==='gym'?'gym':type!=='home'?(index%2?'lift':'row'):
      ['endurance','athletic','lean'].includes(p.goal)?'run':index%2?'power':'floor',
    moves:[...warm,...body,...cool]})
  }
  return days
 }
 return week
})()
function weeklyPlan(p){return p.keepPlan?classicWeek(p):designWeek(p)}
function weekControls(p,s){
 const label=p.keepPlan?'Saved plan':'Week '+((p.rotation||0)+1)
 return '<div class="weekBar"><span>'+icon('calendar-days')+label+(s.lowImpact?' · Low impact':'')+'</span><button class="link" data-a="remix">'+icon('refresh-ccw')+'New week</button></div>'
}
function nextProfile(mode='fresh',draw=0){
 const previous=[...new Set(program.flatMap(s=>s.moves.filter(m=>m.phase==='Workout').map(m=>m.id)))]
 return {...state.profile,keepPlan:false,rotation:(state.profile.rotation||0)+1,
  weekMix:{previous,mode,draw,likes:[...state.saved]}}
}
function previewWeek(){
 openDialog('Preview week '+((state.profile.rotation||0)+2),
  '<p class="weekIntro">Keep your equipment, level and schedule. Choose which exercises to favor in your next week.</p>'+
  '<label class="mixSelect">Workout mix<select id="mixSelect">'+
  '<option value="fresh">More variety</option><option value="repeat">Familiar movements</option>'+
  '<option value="favorites" '+(state.saved.length?'':'disabled')+'>Favorites first'+(state.saved.length?'':' · Save a move first')+'</option></select></label>'+
  '<div class="mixSummary"><span role="status" id="mixCount"></span><button type="button" class="link" id="mixAgain">'+icon('refresh-ccw')+'Mix again</button></div>'+
  '<div class="weekPreview"></div>'+
  '<p class="hint">Your history, meals and active workout stay saved. Only suitable exercises are considered.</p>'+
  (state.swaps?'<p class="swapNotice">Starting a new week resets your manual exercise swaps.</p>':'')+
  cta('useWeek','Start new week','check')+cta('close','Keep current plan','','subtle'))
 const dialog=$('#mixSelect').closest('dialog')
 let draw=0
 function refresh(){
  const next=nextProfile($('#mixSelect').value,draw),week=designWeek(next)
  const ids=[...new Set(week.flatMap(s=>s.moves.filter(m=>m.phase==='Workout').map(m=>m.id)))]
  const fresh=ids.filter(id=>!next.weekMix.previous.includes(id)).length
  const liked=ids.filter(id=>next.weekMix.likes.includes(id)).length
  $('#mixCount').textContent=fresh+' new to this week · '+liked+' favorite'+(liked===1?'':'s')
  $('.weekPreview').innerHTML=week.map((s,i)=>'<details><summary><b>Day '+(i+1)+' · '+esc(s.title)+'</b><span>'+estimate(s)+' min</span></summary><p>'+s.moves.filter(m=>m.phase==='Workout').map(m=>esc(moves[m.id].title)).join(' · ')+'</p></details>').join('')
  dialog.preview={next,week}
 }
 $('#mixAgain').onclick=()=>{draw++;refresh()}
 $('#mixSelect').onchange=()=>{draw=0;refresh()}
 refresh()
}
function useWeek(){
 const preview=$('dialog')?.preview
 if(!preview)return
 const {next,week}=preview
 state.profile=next
 delete state.swaps
 if(state.active)state.active.planIndex=null
 day=state.day=0;program=week;save();go('plan')
}
