'use strict'
// The normal catalog is the only source of IDs for plan changes. Calisthenics
// drills share the player but never enter this set.
function swapKey(week,p){
 return JSON.stringify([p.type,p.goal,p.skill,p.days,p.minutes,p.age<18?'teen':p.age>=65?'senior':'adult',
  week.map(s=>s.moves.map(m=>[m.id,m.sets,m.reps,m.seconds,m.rest]))])
}
function swapMovement(original,id){
 if(original.id===id)return {...original}
 // Use the replacement's own timer and side flags. Begin with a single
 // practice set instead of inheriting the old exercise's load or duration.
 return dose(id,1,null,Math.max(45,original.rest),original.phase)
}
function applySwaps(week,profile){
 const saved=state.swaps
 if(!saved)return week
 if(saved.key!==swapKey(week,profile)||!saved.days){
  delete state.swaps
  return week
 }
 const ids=new Set(catalog.map(d=>d.id))
 return week.map((s,dayIndex)=>{
  const choices=saved.days[dayIndex]
  if(!choices)return s
  let changed=false
  const rows=s.moves.map((m,i)=>{
   const id=choices[i]
   if(!ids.has(id)||m.phase!=='Workout'||id===m.id)return m
   changed=true
   return swapMovement(m,id)
  })
  if(!changed||new Set(rows.map(m=>m.id)).size!==rows.length)return s
  const gear=[...new Set(rows.map(m=>moves[m.id].gear))].join(', ')
  const result={...s,customized:true,title:'Custom · Day '+(dayIndex+1),moves:rows,description:'Check your setup for these exercises. '+gear+'.'}
  result.minutes=estimate(result)
  return result
 })
}

function customizeWorkout(){
 const p=state.profile,week=weeklyPlan(p),current=program[day],base=week[day]
 const slots=current.moves.map((m,i)=>[i,m]).filter(([,m])=>m.phase==='Workout')
 if(!slots.length)return
 const occupied=new Set(current.moves.map(m=>m.id))
 const quickRegular=new Set('pushup splitSquat highKnees fastFeet jumpingJack mountainClimber singleBridge singleHinge sidePlank dbRdl dbSplit dbLunge kbSplit bbRdl bbRow'.split(' '))
 const quickAdvanced=new Set('bbDeadlift bbFrontSquat closePush pikePush'.split(' '))
 const levels=['start','regular','advanced']
 const skill=p.age<18||p.age>=65?'start':p.skill
 const level=d=>d.level||(quickAdvanced.has(d.id)?'advanced':quickRegular.has(d.id)?'regular':'start')
 const impact=/jump|\bhops?\b|skipping|plyo|burpee|bounding|sprint|tuck jump|running/i
 const quickImpact=new Set('highKnees fastFeet cv_buttKick cv_line cv_pogo cv_seal cv_ski'.split(' '))
 const excludesImpact=d=>current.lowImpact&&(quickImpact.has(d.id)||impact.test(d.title))
 const fits=d=>!excludesImpact(d)&&(d.equipment==='home'||d.equipment===p.type||p.type==='full'&&d.equipment!=='other')&&
    levels.indexOf(level(d))<=levels.indexOf(skill)
 const tags=d=>esc(d.gear)+' · '+levelLabel[level(d)]
 const active=state.active?.planIndex===day?'<p class="swapNotice">A workout is in progress. Changes apply next time you start this day.</p>':''
 openDialog('Customize workout','<div id="swaps">'+
  '<div id="swapPicker">'+active+'<label for="swapSlot">Day '+(day+1)+' · Exercise to replace</label>'+
  '<select id="swapSlot">'+slots.map(([i,m])=>'<option value="'+i+'">'+esc(moves[m.id].title)+'</option>').join('')+'</select>'+
  '<label class="search">'+icon('search')+'<input id="swapSearch" type="search" aria-label="Search replacements" placeholder="Exercise, muscle or gear"></label>'+
  '<div class="segments"><button id="swapFit" aria-pressed="true">My gear & level</button><button id="swapAll" aria-pressed="false">All '+catalog.length+'</button></div>'+
  '<div class="between"><small id="swapCount" role="status"></small>'+
  (current.customized?'<button class="link" id="swapReset">'+icon('rotate-ccw')+'Reset day</button>':'')+'</div>'+
  '<div id="swapResults"></div></div><div id="swapPreview" hidden></div></div>')
 const picker=$('#swapPicker'),review=$('#swapPreview'),slot=$('#swapSlot'),search=$('#swapSearch'),results=$('#swapResults')
 let matching=true,limit=12
 function showRows(){
  const words=search.value.trim().toLowerCase().replace(/-/g,'').split(/\s+/)
  const category=moves[current.moves[slot.value].id].category
  const options=catalog.filter(d=>{
   if(matching&&!fits(d))return false
   const text=[d.title,d.gear,d.category,d.muscles,equipmentList[d.equipment]].join(' ').toLowerCase().replace(/-/g,'')
   return words.every(word=>text.includes(word))
  })
  // Show comparable movements first and leave existing selections visible.
  const rank=d=>occupied.has(d.id)?2:d.category===category?0:1
  options.sort((a,b)=>rank(a)-rank(b))
  $('#swapCount').textContent=options.length+' '+(options.length===1?'result':'results')
  results.innerHTML=options.slice(0,limit).map(d=>
   '<button class="moveRow" data-swap="'+esc(d.id)+'" '+(occupied.has(d.id)?'disabled':'')+'>'+
   '<span class="thumb"><img loading="lazy" src="'+thumbnails[d.id]+'" alt=""></span>'+
   '<span class="moveCopy"><b>'+esc(d.title)+'</b><small>'+tags(d)+(occupied.has(d.id)?' · Already on this day':'')+'</small></span>'+icon('chevron-right')+'</button>'
  ).join('')||'<p>No matches. Try a shorter search or browse all exercises.</p>'
  if(options.length>limit)results.insertAdjacentHTML('beforeend','<button class="link" id="swapMore">Show more'+icon('chevron-down')+'</button>')
 }
 const refresh=()=>{limit=12;showRows()}
 slot.onchange=refresh
 search.oninput=refresh
 function filterByPlan(value){
  matching=value
  $('#swapFit').setAttribute('aria-pressed',String(value))
  $('#swapAll').setAttribute('aria-pressed',String(!value))
  refresh()
 }
 $('#swapFit').onclick=()=>filterByPlan(true)
 $('#swapAll').onclick=()=>filterByPlan(false)
 function commit(id){
  const saved=state.swaps||{key:swapKey(week,p),days:{}}
  const choices={...saved.days[day]}
  if(!id)delete saved.days[day]
  else{
   if(base.moves[slot.value].id===id)delete choices[slot.value]
   else choices[slot.value]=id
   if(Object.keys(choices).length)saved.days[day]=choices
   else delete saved.days[day]
  }
  if(Object.keys(saved.days).length)state.swaps=saved
  else delete state.swaps
  program=applySwaps(week,p)
  save();render(true)
  toast('Day '+(day+1)+(id?' updated':' restored'))
 }
 function preview(d){
  const dialog=$('dialog'),previous=dialog.scrollTop,from=current.moves[slot.value]
  const candidate=d?swapMovement(base.moves[slot.value],d.id):null
  picker.hidden=true;review.hidden=false
  const details=d?'<h3>'+esc(d.title)+'</h3><p>'+tags(d)+'</p>'+
   '<img src="'+thumbnails[d.id]+'" alt=""><b>'+detail(candidate)+' · '+candidate.rest+'s rest</b>'+
   '<p>'+esc(d.steps?d.steps[0]:d.tip)+'</p>'+
   (excludesImpact(d)?'<p class="swapNotice">This exercise may include impact. Choose a different movement to keep the session low impact.</p>':!fits(d)?'<p class="swapNotice">Outside your equipment or experience settings. Check that you have the gear and training for this exercise.</p>':'')+
   '<p>Review the guide before starting. Ask a trainer about unfamiliar movements.'+(p.age<18?' Train with adult supervision.':'')+'</p>':
   '<h3>Reset day '+(day+1)+'?</h3><p>This restores the original exercises and sets for this day.</p>'
  review.innerHTML='<button class="link" id="swapBack">'+icon('arrow-left')+'Back</button>'+
   (d?'<small>Replace '+esc(moves[from.id].title)+' with</small>':'')+details+active+
   '<button class="action" id="swapConfirm">'+(d?'Use this exercise':'Reset day')+icon('check')+'</button>'
  dialog.scrollTop=0
  $('#swapBack').focus({preventScroll:true})
  $('#swapBack').onclick=()=>{
   picker.hidden=false;review.hidden=true
   const target=d?results.querySelector('[data-swap="'+d.id+'"]'):$('#swapReset')
   target.focus({preventScroll:true})
   dialog.scrollTop=previous
  }
  $('#swapConfirm').onclick=()=>commit(d?.id)
 }
 results.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(b.id==='swapMore'){limit+=24;showRows();return}
  const d=catalog.find(item=>item.id===b.dataset.swap)
  if(d)preview(d)
 }
 if(current.customized)$('#swapReset').onclick=()=>preview(null)
 showRows()
}
