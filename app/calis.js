// Calisthenics sessions use the shared exercise IDs, dose helpers, GIFs and workout timer.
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
  name:'Pike strength',gear:'Clear floor space.',
  cue:'Keep weight in your hands and feet during pike push-ups. Keep your head clear of the floor. Repeat the level to refine control.',
  work:[['pikePush',2,4],['splitSquat',3,8],['proneY',3,8],['singleBridge',2,8],['sidePlank',2,20]],
  bar:['ref_Pullups',2,2],setup:'Use a rated pull-up bar only if you can already do several smooth pull-ups. Otherwise repeat the assisted version in level 5.'
 }
]
function calisSession(level,withBar=false){
 const plan=calisLevels[level-1]
 const bar=!!(withBar&&plan.bar)
 const rest=level<=2?45:level<=4?60:75
 const strength=plan.work.map((entry,i)=>{
  const replace=bar&&i===2
  const [id,sets,amount]=replace?plan.bar:entry
  return dose(id,sets,amount,replace?90:rest,'Strength')
 })
 return {
  title:'Level '+level+' · '+plan.name,calisLevel:level,calisBar:bar,type:'home',
  moves:[
   dose('warmMarch',1,90,10,'Warm-up'),dose('armCircles',1,30,10,'Warm-up'),dose('warmHinge',1,8,15,'Warm-up'),
   ...strength,
   dose('easyWalk',1,60,0,'Cool-down'),dose('shoulderRoll',1,25,0,'Cool-down')
  ]
 }
}
// The shared workout player calls this only after every set and side is finished.
function completeCalis(session){
 const n=session.calisLevel
 if(!Number.isInteger(n)||n<1||n>calisLevels.length)return
 const progress=state.calis??={}
 progress.selected=n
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
  '<h1>Calisthenics<span>.</span></h1><p class="under">Begin at level 1 or choose a level you can do with control.</p>'+banner()+
  '<div class="calisTabs" role="group" aria-label="Choose a level">'+tabs+'</div>'
 const stageCard='<section class="calisCard" aria-label="Level '+selected+'">'+
  '<div class="calisLead"><div>'+mark('layers','Level '+pad(selected))+'<h2>'+esc(stage.name)+'</h2>'+
  '<div class="calisDuration">'+icon('clock-3')+'<span id="calisTime"></span></div></div>'+
  '<button class="calisPreview" data-a="guide:'+move+'" aria-label="Watch '+esc(moves[move].title)+'">'+
  '<img alt="" src="'+thumbnails[move]+'"><span>'+icon('play')+'</span></button></div>'+
  (count?'<div class="calisComplete">'+icon('circle-check')+'Finished '+count+(count===1?' time':' times')+(barCount?' · '+barCount+' with bar':'')+'</div>':'')+
  '<p>'+esc(stage.gear)+'</p>'+
  (stage.bar?'<label class="calisBar"><input type="checkbox" data-calis-bar><span>Include bar work<small>'+esc(moves[stage.bar[0]].title)+' replaces '+esc(moves[stage.work[2][0]].title)+'</small></span></label>'+
   '<p class="calisSetup" hidden>'+esc(stage.setup)+'</p>':'')+
  '<p class="calisSafety">Keep a few reps in reserve. Stop if you feel pain. Rest longer if needed.'+
  (!state.profile||state.profile.age<18?' Train with qualified adult supervision.':'')+'</p>'+
  '<button type="button" class="action" data-calis-start>'+icon('play')+(count?'Repeat':'Start')+' level '+selected+'</button></section>'
 const check='<section class="calisCheck"><h3>'+icon('target')+(selected===levels?'Technique check':'Ready to move up?')+'</h3>'+
  '<p>'+esc(stage.cue)+'</p><p>Leave a rest day between strength sessions. Repeat until all sets feel smooth and pain-free on two separate days.</p>'+
  (selected<levels&&count?'<button class="link" data-calis-next>Preview level '+(selected+1)+icon('arrow-right')+'</button>':'')+'</section>'
 shell('<div class="calis">'+intro+'<div class="twoCol"><div>'+stageCard+check+'</div>'+
  '<div class="calisList"><h2>Session guide</h2><p>Tap any exercise for the GIF and form tips.</p><div id="calisRows"></div></div></div></div>')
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
 const next=$('[data-calis-next]'),bar=$('[data-calis-bar]')
 if(next)next.onclick=()=>picker(selected+1)
 let session
 function refresh(){
  session=calisSession(selected,bar?.checked)
  if(bar)$('.calisSetup').hidden=!bar.checked
  $('#calisRows').innerHTML=list(session)
  $('#calisTime').textContent='~'+estimate(session)+' min · '+session.moves.length+' moves'
 }
 if(bar)bar.onchange=refresh
 refresh()
 $('[data-calis-start]').onclick=()=>startCalis(session)
}
