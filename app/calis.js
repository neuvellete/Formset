// Share the player and dose helpers. These IDs are deliberately absent from
// catalog, the normal workout picker, the routine generator and the weekly plan.
for(const d of window.calisDrills){
 if(moves[d.id])throw Error('Duplicate exercise '+d.id)
 moves[d.id]=d
 if(d.timed)timers.add(d.id)
 if(d.each)bySide.add(d.id)
}
const calisLevels = [
 {
  name:'Wall basics',gear:'A wall and a firm chair against it.',
  cue:'Keep a straight line from shoulders to heels during wall push-ups. Sit down slowly and stand without pushing off.',
  work:[['wallPush',2,6],['chairSquat',2,6],['proneW',1,6],['bridge',1,8],['birdDog',1,4]]
 },
 {
  name:'Incline strength',gear:'A sturdy fixed counter.',
  cue:'Lower your chest to the same height every time. Keep your feet planted through each squat.',
  work:[['inclinePush',2,6],['squat',2,8],['proneW',2,8],['bridge',2,8],['deadBug',2,4]]
 },
 {
  name:'Floor control',gear:'Clear floor space. Pad your knees if needed.',
  cue:'Move shoulders and hips together on knee push-ups. Breathe through both planks without sagging.',
  work:[['kneePush',2,8],['splitSquat',2,5],['reverseAngel',2,6],['bridge',2,10],['plank',2,15]],
  bar:['ref_Inverted_Row',2,5],setup:'Use a fixed, load-rated waist-high bar. Check your grip and footing before leaning back.'
 },
 {
  name:'Full push-up',gear:'Clear floor space.',
  cue:'Lower in control without flaring your elbows. Keep your hips level in the single-leg bridge.',
  work:[['pushup',2,4],['reverseLunge',2,6],['proneY',2,8],['singleBridge',2,5],['plank',2,20]],
  bar:['ref_Scapular_Pull_Up',2,4],setup:'Use a rated pull-up bar only if you can hang comfortably. Keep your elbows straight.'
 },
 {
  name:'Close grip',gear:'Clear floor space.',
  cue:'Keep your elbows close on the press. Hold a straight side plank on both sides without twisting.',
  work:[['closePush',2,5],['reverseLunge',2,8],['reverseAngel',2,8],['singleHinge',2,5],['sidePlank',2,15]],
  bar:['ref_Band_Assisted_Pull_Up',2,4],setup:'Use a rated pull-up bar and an intact assistance band. Have a coach check the band setup and your first reps.'
 },
 {
  name:'Push-up control',gear:'Non-slip floor with room to lie down.',
  cue:'Hold a straight line through every paused push-up. Move your shoulder blades with straight elbows during the scapular push-ups.',
  work:[['cal_press',2,6],['cal_squat',2,8],['cal_swim',2,6],['cal_plus',2,6],['cal_tuck',2,12]],
  bar:['ref_Pullups',2,2],setup:'Use a rated pull-up bar only if you can already do several smooth pull-ups. Otherwise repeat the assisted version in level 5.'
 },
 {
  name:'Pike balance',gear:'Clear floor and a fixed chair against a wall.',
  cue:'Shift your weight toward your palms and back without bending the elbows. Lower the squat under control on both sides.',
  work:[['cal_lean',2,6],['cal_single',2,4],['cal_swim',2,8],['cal_shrug',2,6],['cal_extend',2,5]]
 },
 {
  name:'Box pike',gear:'A low, fixed training box on a non-slip floor. Practise stepping down first.',
  cue:'Hold a steady pike for each set before you try a shallow press. Keep your head clear of the floor.',
  work:[['cal_box',2,10],['cal_squat',2,8],['cal_swim',2,8],['cal_boxPress',2,3],['cal_tuck',2,15]],
  floor:[['cal_lean',2,6],['cal_squat',2,8],['cal_swim',2,8],['cal_shrug',2,6],['cal_tuck',2,15]]
 },
 {
  name:'Wall control',gear:'Clear wall and non-slip floor. Practise a controlled exit before moving higher.',
  cue:'Breathe evenly with your feet on the wall. Reverse each short walk smoothly before considering a higher position.',
  work:[['cal_wallL',2,8],['cal_squat',2,8],['cal_swim',2,8],['cal_walk',2,2],['cal_extend',2,6]],
  floor:[['cal_shrug',2,6],['cal_squat',2,8],['cal_swim',2,8],['cal_lean',2,6],['cal_extend',2,6]]
 },
 {
  name:'Wall handstand',gear:'Clear wall, non-slip floor and a qualified spotter. Only attempt after controlled wall walks and a practised exit.',
  cue:'Use light foot contact with the wall. Walk down with control before fatigue. A short, stable hold is enough.',
  work:[['cal_handstand',2,5],['cal_squat',2,8],['cal_swim',2,8],['cal_line',2,6],['cal_tuck',2,15]],
  floor:[['cal_lean',2,8],['cal_squat',2,8],['cal_swim',2,8],['cal_plus',2,6],['cal_tuck',2,15]]
 }
]
function calisSession(level,withBar=false,floorOnly=false){
 const plan=calisLevels[level-1]
 const bar=!!(withBar&&plan.bar),floor=!!(floorOnly&&plan.floor)
 const rest=level<=2?45:level<=4?60:level<8?75:90
 const strength=(floor?plan.floor:plan.work).map((entry,i)=>{
  const replace=bar&&i===2
  const [id,sets,amount]=replace?plan.bar:entry
  return dose(id,sets,amount,replace?90:rest,i===0&&level>=6?'Skill':'Strength')
 })
 const warm=[dose('warmMarch',1,90,10,'Warm-up'),dose('armCircles',1,30,10,'Warm-up'),dose('warmHinge',1,8,15,'Warm-up')]
 if(level>=6)warm.push(dose('cal_wrist',1,6,20,'Warm-up'))
 if(level>=8&&!floor)warm.push(dose(level===10?'cal_lean':'cal_line',1,5,30,'Warm-up'))
 return {
  title:'Level '+level+' · '+(floor?'Floor practice':plan.name),calisLevel:level,calisBar:bar,calisFloor:floor,type:'home',
  moves:[...warm,...strength,dose('easyWalk',1,60,0,'Cool-down'),dose('shoulderRoll',1,25,0,'Cool-down')]
 }
}
// The shared workout player calls this only after every set and side is finished.
function completeCalis(session){
 const n=session.calisLevel
 if(!Number.isInteger(n)||n<1||n>calisLevels.length)return
 const progress=state.calis??={}
 progress.selected=n
 if(session.calisFloor){
  progress.floor??={}
  progress.floor[n]=(progress.floor[n]||0)+1
  return
 }
 progress.done??={}
 progress.done[n]=(progress.done[n]||0)+1
 if(session.calisBar){
  progress.withBar??={}
  progress.withBar[n]=(progress.withBar[n]||0)+1
 }
}
function calisthenics(){
 const saved=state.calis||{},done=saved.done||{},levels=calisLevels.length
 const selected=calisLevels[saved.selected-1]?saved.selected:1
 const stage=calisLevels[selected-1],count=done[selected]||0,barCount=saved.withBar?.[selected]||0
 const floorCount=saved.floor?.[selected]||0
 const passed=calisLevels.filter((_,i)=>done[i+1]).length
 const tabs=calisLevels.map((v,i)=>{
  const n=i+1
  return '<button type="button" data-calis-level="'+n+'" aria-pressed="'+(n===selected)+'" aria-label="Level '+n+' · '+esc(v.name)+(done[n]?' · Completed':'')+'">'+
   pad(n)+(done[n]?icon('circle-check'):'')+'</button>'
 }).join('')
 const move=stage.work[0][0]
 const title=state.profile?'My plan':'Library'
 const intro='<div class="calisIntro"><button class="link" data-a="nav:'+(state.profile?'plan':'library')+'">'+icon('arrow-left')+title+
  '</button><span>'+icon('trophy')+passed+' of '+levels+' completed</span></div>'+
  '<h1>Calisthenics<span>.</span></h1><p class="under">Build the basics in levels 1–5. Train toward a supported handstand in levels 6–10.</p>'+banner()+
  '<div class="calisTabs" role="group" aria-label="Choose a level">'+tabs+'</div>'
 const stageCard='<section class="calisCard" aria-label="Level '+selected+'">'+
  '<div class="calisLead"><div>'+mark('layers','Level '+pad(selected))+'<h2>'+esc(stage.name)+'</h2>'+
  '<div class="calisDuration">'+icon('clock-3')+'<span id="calisTime"></span></div></div>'+
  '<button class="calisPreview" data-a="guide:'+move+'" aria-label="Watch '+esc(moves[move].title)+'">'+
  '<img alt="" src="'+thumbnails[move]+'"><span>'+icon('play')+'</span></button></div>'+
  (count?'<div class="calisComplete">'+icon('circle-check')+'Finished '+count+(count===1?' time':' times')+(barCount?' · '+barCount+' with bar':'')+'</div>':'')+
  (floorCount?'<small class="floorCount">Floor sessions · '+floorCount+'</small>':'')+
  '<p class="calisGear">'+esc(stage.gear)+'</p>'+
  (stage.floor?'<label class="calisBar floorOption"><input type="checkbox" data-calis-floor><span>Use floor alternatives<small>Practise without a box, wall or spotter. Tracked separately.</small></span></label>':'')+
  (stage.bar?'<label class="calisBar"><input type="checkbox" data-calis-bar><span>Include bar work<small>'+esc(moves[stage.bar[0]].title)+' replaces '+esc(moves[stage.work[2][0]].title)+'</small></span></label>'+
   '<p class="calisSetup" hidden>'+esc(stage.setup)+'</p>':'')+
  (stage.floor?'<p class="spotterNote">Use a qualified spotter for inverted drills. Never kick up or rest on your head. Choose floor alternatives if unsure.</p>':'')+
  '<p class="calisSafety">Stop for pain or dizziness. Rest longer if needed.'+
  (!state.profile||state.profile.age<18?' Train with qualified adult supervision.':'')+'</p>'+
  '<button type="button" class="action" data-calis-start>'+icon('play')+(count?'Repeat':'Start')+' level '+selected+'</button></section>'
 const check='<section class="calisCheck"><h3>'+icon('target')+(selected===levels?'Technique check':'Ready to move up?')+'</h3>'+
  '<p>'+esc(stage.cue)+'</p><p>Leave a rest day between strength sessions. Repeat until all sets feel smooth and pain-free on two separate days.</p>'+
  (selected<levels&&count?'<button class="link" data-calis-next>Preview level '+(selected+1)+icon('arrow-right')+'</button>':'')+'</section>'
 shell('<div class="calis">'+intro+'<div class="twoCol"><div>'+stageCard+check+'</div>'+
  '<div class="calisList"><h2>Session guide</h2><p>Tap an exercise for 3D steps, form tips and a GIF.</p><div id="calisRows"></div></div></div></div>')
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
 let session
 function refresh(){
  session=calisSession(selected,bar?.checked,floor?.checked)
  if(floor){
   const alt=floor.checked,id=(alt?stage.floor:stage.work)[0][0]
   $('.calisGear').textContent=alt?'Non-slip floor. Focus on shoulder control with both feet on the floor.':stage.gear
   $('.spotterNote').hidden=alt
   $('.calisCheck h3').innerHTML=icon('target')+(alt||selected===levels?'Technique check':'Ready to move up?')
   $('.calisCheck p').textContent=alt?'Keep your elbows straight during shoulder shifts. Come back to the full level with your coach.':stage.cue
   $('.calisLead h2').textContent=alt?'Floor practice':stage.name
   const preview=$('.calisPreview')
   preview.dataset.a='guide:'+id
   preview.setAttribute('aria-label','Watch '+moves[id].title)
   $('.calisPreview img').src=thumbnails[id]
   $('[data-calis-start]').innerHTML=icon('play')+(alt?'Start floor practice':(count?'Repeat':'Start')+' level '+selected)
  }
  if(bar)$('.calisSetup').hidden=!bar.checked
  $('#calisRows').innerHTML=list(session)
  $('#calisTime').textContent='~'+estimate(session)+' min · '+session.moves.length+' moves'
 }
 if(bar)bar.onchange=refresh
 if(floor)floor.onchange=refresh
 refresh()
 $('[data-calis-start]').onclick=()=>startCalis(session)
}
