// Share the player and dose helpers. These IDs are deliberately absent from
// catalog, the normal workout picker, the routine generator and the weekly plan.
for(const d of window.calisDrills){
 if(moves[d.id])throw Error('Duplicate exercise '+d.id)
 moves[d.id]=d
 if(d.timed)timers.add(d.id)
 if(d.each)bySide.add(d.id)
}
// Day A introduces the level's skill. Day B develops its supporting strength.
// In each row the entries are exercise, sets and reps (seconds for holds).
const calisLevels=[
 {
  name:'Wall foundations',gear:'A clear wall, a firm chair braced against it and space on the floor.',
  focus:['Learn a straight-body press and a quiet chair landing.','Build hip strength and practise moving one limb at a time.'],
  cue:'Can you press for 8 smooth reps and stand up from the chair without using your hands?',
  scale:'Step closer to the wall and use a higher seat. Keep both feet flat.',
  work:[['wallPush',2,6],['chairSquat',2,6],['proneW',1,6],['bridge',2,6],['birdDog',1,4]],
  support:[['chairSquat',2,8],['wallPush',2,8],['bw_proneT',1,6],['calfRaise',2,8],['deadBug',1,4]]
 },
 {
  name:'Incline press',gear:'Use a fixed, waist-high counter with a dry surface and secure footing.',
  focus:['Learn to lower your chest and hips together.','Keep your trunk still while your arms and legs move.'],
  cue:'Can you lower for two counts on each incline press and keep your hips level in a knee plank?',
  scale:'Choose a higher fixed support or return to the wall. Squat only as deep as you can control.',
  work:[['inclinePush',2,6],['squat',2,8],['bw_latPull',2,6],['bridge',2,8],['bw_kneePlank',2,12]],
  support:[['bw_kneePlank',2,15],['inclinePush',2,7],['proneW',2,8],['goodMorning',2,8],['birdDog',2,4]]
 },
 {
  name:'Floor strength',gear:'Clear floor space. Use a mat under your knees if needed.',
  focus:['Lower in a straight line from knees to head.','Bridge the gap to full push-ups with a steady plank and slow presses.'],
  cue:'Can you finish 8 knee push-ups and a 20-second plank without your hips dropping?',
  scale:'Switch back to the incline level if your shoulders shrug or your lower back arches.',
  work:[['kneePush',2,6],['splitSquat',2,5],['bw_latPull',2,8],['bridge',2,10],['plank',2,15]],
  support:[['plank',2,20],['kneePush',2,8],['reverseAngel',2,6],['bw_heelBridge',2,8],['deadBug',2,5]],
  bar:['ref_Inverted_Row',2,5],setup:'Use a fixed, load-rated waist-high bar. Start closer to upright and check your footing.'
 },
 {
  name:'First full reps',gear:'Clear floor space and a fixed counter for Day B.',
  focus:['Practise low-rep full push-ups before you tire.','Accumulate easier presses and steady single-leg work.'],
  cue:'Can you finish three sets of three full push-ups with a straight body and steady speed?',
  scale:'If you lose alignment, use the Day B incline press. Build back up one controlled rep at a time.',
  work:[['pushup',3,3],['reverseLunge',2,5],['bw_proneT',2,8],['singleBridge',2,5],['plank',2,20]],
  support:[['inclinePush',3,8],['lateralLunge',2,5],['bw_latPull',2,8],['bearHold',2,12],['birdDog',2,6]],
  bar:['ref_Scapular_Pull_Up',2,4],setup:'Use a rated pull-up bar only if you can hang comfortably. Keep your elbows straight and the movement small.'
 },
 {
  name:'Stable shoulders',gear:'Clear, non-slip floor with room to reach to either side.',
  focus:['Narrow your grip slightly and resist rolling sideways.','Pause between shoulder taps. Keep the supporting arm straight.'],
  cue:'Can you do 5 close-grip presses and 4 taps on each side with level hips?',
  scale:'Widen your stance for taps. Return to level 4 if you cannot keep your elbows comfortable.',
  work:[['closePush',2,5],['reverseLunge',2,7],['reverseAngel',2,8],['singleHinge',2,5],['sidePlank',2,15]],
  support:[['bw_shoulderTap',2,4],['pushup',3,4],['bw_latPull',2,10],['bw_squatCalf',2,8],['bearHold',2,15]],
  bar:['ref_Band_Assisted_Pull_Up',2,4],setup:'Use a rated pull-up bar and intact assistance band. Have a coach check the anchor and your first reps.'
 },
 {
  name:'Pause and brace',gear:'Non-slip floor with space to lie down.',
  focus:['Pause just above the floor. Keep the ribs and hips moving together.','Move only the shoulder blades during the straight-arm push.'],
  cue:'Can you pause above the floor on every press and keep your back down for a 15-second hollow hold?',
  scale:'Shorten the pause or tuck your knees closer to your chest. Keep breathing.',
  work:[['cal_press',3,4],['cal_squat',2,8],['cal_swim',2,6],['cal_plus',2,6],['cal_tuck',2,12]],
  support:[['cal_plus',2,8],['cal_squat',2,10],['cal_swim',2,8],['cal_press',2,4],['cal_extend',2,4],['cal_tuck',2,15]],
  bar:['ref_Pullups',2,2],setup:'Choose full pull-ups only if you already have several controlled reps on a rated bar. Otherwise use the assisted option at level 5.'
 },
 {
  name:'Pike balance',gear:'A non-slip floor and a firm chair braced against a wall.',
  focus:['Shift toward your hands without bending your elbows.','Press the floor away with your shoulders. Use the chair to control squat depth.'],
  cue:'Can you shift toward your wrists 6 times without bending your elbows or losing control as you move back?',
  scale:'Bend the knees and shorten the shift. Use a higher seat or light support for single-leg work.',
  work:[['cal_lean',2,6],['cal_single',2,4],['cal_swim',2,8],['cal_shrug',2,5],['cal_extend',2,5]],
  support:[['cal_shrug',2,6],['cal_single',2,5],['cal_swim',2,8],['cal_press',2,5],['cal_tuck',2,18]]
 },
 {
  name:'Box pike',gear:'Low fixed training box, wall, dry floor and qualified spotter. Practise stepping down first.',
  focus:['Stack your hips over straight arms in short, steady holds.','Try a shallow press only after steady holds and a controlled step-down.'],
  cue:'Can you hold a box pike for 10 seconds, step down calmly and press without your head touching the ground?',
  scale:'Repeat the supported hold before trying a press. Choose floor practice if you lack equipment or a spotter.',
  work:[['cal_box',3,10],['cal_squat',2,8],['cal_swim',2,8],['cal_plus',2,6],['cal_tuck',2,15]],
  support:[['cal_boxPress',2,3],['cal_squat',2,8],['cal_swim',2,8],['cal_shrug',2,6],['cal_extend',2,5]],
  floor:[['cal_lean',2,6],['cal_squat',2,8],['cal_swim',2,8],['cal_shrug',2,6],['cal_tuck',2,15]],
  floorB:[['cal_plus',2,8],['cal_squat',2,8],['cal_swim',2,8],['cal_press',2,5],['cal_extend',2,5]]
 },
 {
  name:'Wall control',gear:'Clear wall, non-slip floor and qualified spotter. Practise a low exit first.',
  focus:['Place one foot at a time and build a stable L with a spotter.','Walk up only partway. Keep three contact points while one hand or foot moves.'],
  cue:'Can you hold the L for 8 seconds and reverse each short walk smoothly with three points of contact?',
  scale:'Stay low and shorten the walk. Return to the box or floor if your arms bend or you lose your exit.',
  work:[['cal_wallL',3,8],['cal_squat',2,8],['cal_swim',2,8],['cal_shrug',2,6],['cal_extend',2,6]],
  support:[['cal_walk',2,2],['cal_squat',2,9],['cal_swim',2,8],['cal_plus',2,8],['cal_tuck',2,18]],
  floor:[['cal_shrug',2,7],['cal_squat',2,9],['cal_swim',2,8],['cal_lean',2,6],['cal_extend',2,6]],
  floorB:[['cal_lean',2,7],['cal_squat',2,8],['cal_swim',2,8],['cal_press',2,5],['cal_tuck',2,18]]
 },
 {
  name:'Wall handstand',gear:'Clear wall, non-slip floor and qualified spotter. Only after controlled wall walks and a practised exit.',
  focus:['Walk up with your spotter. Stop at a stable angle and hold for up to 5 seconds.','Return to shorter wall walks to polish each hand placement and the descent.'],
  cue:'Can you breathe with straight arms, use light foot contact and walk down smoothly before fatigue?',
  scale:'Hold a lower angle or go back to the L. Ask your spotter to check every ascent and descent.',
  work:[['cal_handstand',2,5],['cal_squat',2,8],['cal_swim',2,8],['cal_plus',2,8],['cal_tuck',2,18]],
  support:[['cal_walk',3,1],['cal_squat',2,10],['cal_swim',2,9],['cal_shrug',2,6],['cal_extend',2,6]],
  floor:[['cal_lean',2,8],['cal_squat',2,8],['cal_swim',2,8],['cal_plus',2,6],['cal_tuck',2,15]],
  floorB:[['cal_shrug',2,8],['cal_squat',2,9],['cal_swim',2,9],['cal_press',2,5],['cal_extend',2,6]]
 }
]
function calisSession(level,withBar=false,floorOnly=false,day='A'){
 const plan=calisLevels[level-1],second=day==='B'
 const bar=!!(withBar&&plan.bar),floor=!!(floorOnly&&plan.floor)
 const rest=level<=2?45:level<=4?60:level<8?75:90
 const block=floor?(second?plan.floorB:plan.floor):(second?plan.support:plan.work)
 const strength=block.map((entry,i)=>{
  const replace=bar&&i===2
  const [id,sets,amount]=replace?plan.bar:entry
  const m=dose(id,sets,amount,replace?90:rest,i===0?'Skill':'Strength')
  if(id.startsWith('cal_')&&!m.seconds)m.repSeconds=moves[id].seconds
  return m
 })
 const warm=[dose('warmMarch',1,90,10,'Warm-up'),dose('armCircles',1,30,10,'Warm-up'),dose('warmHinge',1,8,15,'Warm-up')]
 if(level>=2)warm.push(level<6?dose('flex_prayer',1,20,10,'Warm-up'):dose('cal_wrist',1,6,20,'Warm-up'))
 if(level>=8&&!floor)warm.push(dose('cal_line',1,5,30,'Warm-up'))
 return {
  title:'Level '+level+' · '+(floor?'Floor practice':plan.name)+' · '+day,
  calisLevel:level,calisBar:bar,calisFloor:floor,calisDay:day,type:'home',
  moves:[...warm,...strength,dose('easyWalk',1,60,0,'Cool-down'),dose('shoulderRoll',1,25,0,'Cool-down')]
 }
}
// Only complete, unskipped sessions reach this hook. Keep the old totals.
// Older saved workouts carry no day label, so they do not earn an A/B date.
function completeCalis(session){
 const n=session.calisLevel
 if(!Number.isInteger(n)||n<1||n>calisLevels.length)return
 const progress=state.calis??={}
 progress.selected=n
 const record=key=>{
  const bucket=progress[key]??={}
  bucket[n]=(bucket[n]||0)+1
 }
 if(session.calisFloor){record('floor');return}
 record('done')
 if(session.calisBar)record('withBar')
 const letter=session.calisDay
 if(letter!=='A'&&letter!=='B')return
 const days=progress.days??={},log=days[n]??={},now=new Date()
 log[letter]=[now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-')
 // YYYY-MM-DD is already the device's local day. Compare at UTC midnight
 // so changes in daylight saving time cannot shorten a calendar interval.
 if(Math.abs(Date.parse(log.A)-Date.parse(log.B))>=2*86400000){
  const spaced=progress.spaced??={}
  spaced[n]=true
 }
}
// Reuse the same rig as the full viewer. A still keeps the session list quiet.
const calisStills=new Map()
function renderCalisStill(button,id,hero){
 const d=moves[id],rig=guideRig(d)
 if(!rig)return
 const key=id+(hero?'@2':'@1')
 let image=calisStills.get(key)
 if(!image){
  const fn=t=>rig(d,t,window.rigTools(t)),pose=fn(({cal_walk:.48,cal_boxPress:.45,cal_handstand:.5,cal_wallL:.5,cal_line:.5,cal_swim:.26})[id]??.48)
  const {camera,studio,envelope}=window.formStudio
  const el=document.createElement('canvas'),ground=document.createElement('canvas')
  el.width=hero?368:158;el.height=hero?372:122
  // Frame the selected pose rather than all the positions in its walk-in.
  const cam=camera(envelope(()=>pose),pose.yaw??28,pose.pitch??9,el.width,el.height)
  studio(el,ground).draw(pose,cam)
  image=el
  calisStills.set(key,image)
 }
 const canvas=document.createElement('canvas')
 canvas.width=image.width;canvas.height=image.height
 canvas.getContext('2d').drawImage(image,0,0)
 canvas.setAttribute('aria-hidden','true')
 button.querySelector('img, canvas').replaceWith(canvas)
}
function calisthenics(){
 const saved=state.calis||{},done=saved.done||{},levels=calisLevels.length
 const selected=calisLevels[saved.selected-1]?saved.selected:1
 const stage=calisLevels[selected-1],count=done[selected]||0,barCount=saved.withBar?.[selected]||0
 const floorCount=saved.floor?.[selected]||0
 const passed=calisLevels.filter((_,i)=>done[i+1]).length
 const dates=saved.days?.[selected]||{},spaced=!!saved.spaced?.[selected]
 let letter=dates.A&&(!dates.B||dates.A>dates.B)?'B':'A'
 const tabs=calisLevels.map((v,i)=>{
  const n=i+1
  return '<button type="button" data-calis-level="'+n+'" aria-pressed="'+(n===selected)+'" aria-label="Level '+n+' · '+esc(v.name)+(done[n]?' · Completed':'')+'">'+
   pad(n)+(done[n]?icon('circle-check'):'')+'</button>'
 }).join('')
 const title=state.profile?'My plan':'Library'
 const intro='<div class="calisIntro"><button class="link" data-a="nav:'+(state.profile?'plan':'library')+'">'+icon('arrow-left')+title+
  '</button><span>'+icon('trophy')+passed+' of '+levels+' completed</span></div>'+
  '<h1>Calisthenics<span>.</span></h1><p class="under">From your first wall push-up to a supported handstand. Alternate A and B with at least one rest day between sessions.</p>'+banner()+
  '<div class="calisTabs" role="group" aria-label="Choose a level">'+tabs+'</div>'
 const stageCard='<section class="calisCard" aria-label="Level '+selected+'">'+
  '<div class="calisLead"><div>'+mark('layers','Level '+pad(selected)+' · '+(selected<4?'Foundation':selected<7?'Strength':'Balance'))+'<h2></h2>'+
  '<div class="calisDuration">'+icon('clock-3')+'<span id="calisTime"></span></div></div>'+
  '<button class="calisPreview"><img alt=""><span>'+icon('play')+'3D</span></button></div>'+
  '<div class="calisMode" role="group" aria-label="Training day">'+['A','B'].map((key,i)=>
   '<button type="button" data-calis-day="'+key+'">'+key+' · '+(i?'Strength':'Technique')+(dates[key]?icon('circle-check'):'')+'</button>').join('')+'</div>'+
  '<p class="calisFocus" aria-live="polite"></p>'+
  '<p class="calisGear"></p>'+
  (stage.floor?'<label class="calisBar floorOption"><input type="checkbox" data-calis-floor><span>Use floor alternatives<small>No equipment or inversions. Tracked separately.</small></span></label>':'')+
  (stage.bar?'<label class="calisBar"><input type="checkbox" data-calis-bar><span>Include bar work<small class="barSwap"></small></span></label>'+
   '<p class="calisSetup" hidden>'+esc(stage.setup)+'</p>':'')+
  (stage.floor?'<p class="spotterNote">Only with a qualified spotter and a practised exit. Never kick up or rest on your head. If unsure, choose floor practice.</p>':'')+
  '<p class="calisSafety">Stop for pain or dizziness. Rest longer if needed.'+
  (!state.profile||state.profile.age<18?' Train with qualified adult supervision.':'')+'</p>'+
  '<button type="button" class="action" data-calis-start></button></section>'
 const check='<section class="calisCheck"><h3>'+icon('target')+'<span></span></h3>'+
  '<p class="calisCriteria"></p><p class="scaleTip"></p>'+
  '<div class="calisMilestones"><span>Day A <b>'+(dates.A?esc(dates.A):'To do')+'</b></span><span>Day B <b>'+(dates.B?esc(dates.B):'To do')+'</b></span></div>'+
  '<p class="readiness"></p>'+
  (count?'<div class="calisComplete">'+icon('circle-check')+count+' full session'+(count===1?'':'s')+(barCount?' · '+barCount+' with bar':'')+'</div>':'')+
  (floorCount?'<small class="floorCount">Floor sessions · '+floorCount+'</small>':'')+
  (selected<levels&&count?'<button class="link" data-calis-next>Preview level '+(selected+1)+icon('arrow-right')+'</button>':'')+'</section>'
 shell('<div class="calis">'+intro+'<div class="twoCol"><div>'+stageCard+check+'</div>'+
  '<div class="calisList"><h2>Session guide</h2><p>Tap a move for the 3D demonstration and form cues.</p><div id="calisRows"></div></div></div></div>')
 const picker=level=>{
  const progress=state.calis??={}
  progress.selected=level
  save()
  calisthenics()
  const tab=$('[data-calis-level="'+level+'"]')
  tab.focus({preventScroll:true})
  tab.scrollIntoView({block:'nearest'})
 }
 for(const button of document.querySelectorAll('[data-calis-level]'))button.onclick=()=>picker(+button.dataset.calisLevel)
 const next=$('[data-calis-next]'),bar=$('[data-calis-bar]'),floor=$('[data-calis-floor]')
 if(next)next.onclick=()=>picker(selected+1)
 const dayButtons=document.querySelectorAll('[data-calis-day]')
 let session
 function refresh(){
  session=calisSession(selected,bar?.checked,floor?.checked,letter)
  const alt=session.calisFloor,second=letter==='B',id=session.moves.find(m=>m.phase==='Skill').id
  for(const b of dayButtons)b.setAttribute('aria-pressed',String(b.dataset.calisDay===letter))
  $('.calisLead h2').textContent=alt?'Floor practice':stage.name
  $('.calisFocus').textContent=alt?(second?'Build trunk and pressing strength with your feet on the floor.':'Practise pushing tall through your shoulders with both feet grounded.'):stage.focus[+second]
  $('.calisGear').textContent=alt?'Use clear, non-slip floor space.':stage.gear
  if(floor) $('.spotterNote').hidden=alt
  $('.calisCheck h3 span').textContent=alt?'Floor practice':selected===levels?'Technique check':'Ready to move up?'
  $('.calisCriteria').textContent=alt?'Can you push the floor away with steady shoulders and keep breathing?':stage.cue
  $('.scaleTip').textContent=alt?'Reduce the weight on your hands if needed.':stage.scale
  $('.readiness').textContent=alt?'Floor sessions build strength but do not count toward the supported skill.':
   spaced?'Both days logged with a rest day between. Repeat until each set feels controlled and pain-free.':
   'Complete A and B with at least one rest day between them. Repeat until you can pass the form check without pain.'
  $('.calisMilestones').hidden=alt
  if(next)next.hidden=alt
  const preview=$('.calisPreview')
  preview.dataset.a='guide:'+id
  preview.setAttribute('aria-label','Watch '+moves[id].title+' in 3D')
  renderCalisStill(preview,id,true)
  $('[data-calis-start]').innerHTML=icon('play')+(alt?'Start floor practice':(dates[letter]?'Repeat':'Start')+' day '+letter)
  if(bar){
   $('.calisSetup').hidden=!bar.checked
   $('.barSwap').textContent=moves[stage.bar[0]].title+' replaces '+moves[(second?stage.support:stage.work)[2][0]].title
  }
  $('#calisRows').innerHTML=list(session)
  const thumbs=document.querySelectorAll('#calisRows .thumb')
  session.moves.forEach((m,i)=>renderCalisStill(thumbs[i],m.id,false))
  $('#calisTime').textContent='~'+estimate(session)+' min · '+session.moves.length+' moves'
 }
 for(const b of dayButtons)b.onclick=()=>{letter=b.dataset.calisDay;refresh()}
 if(bar)bar.onchange=refresh
 if(floor)floor.onchange=refresh
 refresh()
 $('[data-calis-start]').onclick=()=>startCalis(session)
}
