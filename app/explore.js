// Join the illustrated guides, reference library and ready-made workout programs.
const genderLabel={man:'Male',woman:'Female',skip:'Skip'}
const equipmentList={...eqLabel,ball:'Exercise ball',other:'Other gear'}
const routineFocus=['All','Home sessions','Full body','Upper body','Lower body','Core','Cardio','Mobility']
const classicFocus=['Mobility','Cardio','Core','Lower body','Upper body','Lower body','Core','Cardio','Upper body','Full body','Full body','Upper body']
routines.forEach((s,i)=>{s.focus=classicFocus[i];s.minutes=estimate(s)})
routines.push(...window.newSessions)
const addedMoves=[...window.bodyweightMoves,...window.mobilityMoves,...window.cardioMoves]
for(const d of [...addedMoves,...window.extraExercises]){
 moves[d.id]=d
 catalog.push(d)
 if(d.each)bySide.add(d.id)
 if(d.timed)timers.add(d.id)
}
const illustratedCount=catalog.filter(d=>thumbnails[d.id]).length
function classicWeek(p){
 return ['home','gym','db'].includes(p.type)?makeProgram(p):
   Array.from({length:p.days},(_,i)=>window.findSession(p,i))
}
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const selectOptions=(labels,selected)=>Object.entries(labels).map(([v,k])=>'<option value="'+v+'" '+(selected===v?'selected':'')+'>'+esc(k)+'</option>').join('')
let maxCards=60,format='all',experience='all',lengthFilter='all'
function library(){
 const isRoutine=libraryMode==='routines',groups=isRoutine?routineFocus:focusGroups
 const gearChoices=isRoutine?Object.fromEntries(Object.entries(eqLabel).map(([type,name])=>[type,name+' · '+routines.filter(s=>s.type===type).length])):equipmentList
 const filters='<div class="filters"><select aria-label="Equipment filter" id="gear">'+selectOptions({all:'All equipment',...gearChoices},gear)+'</select>'+
 (isRoutine?'<select aria-label="Experience" id="experience">'+selectOptions({all:'All levels',...levelLabel},experience)+'</select><select id="lengthFilter" aria-label="Session length">'+selectOptions({all:'Any length',short:'Up to 15 min',middle:'16–25 min',long:'26–59 min',hour:'60 min'},lengthFilter)+'</select>':
 '<select aria-label="Guide format" id="format">'+selectOptions({all:'All guides',steps:'Detailed steps',quick:'Quick cues'},format)+'</select>')+'</div>'
 shell('<div class="between"><h1>Library<span>.</span></h1><div class="segments"><button class="'+on(!isRoutine)+'" data-a="mode:moves">Exercises</button><button class="'+on(isRoutine)+'" data-a="mode:routines">Routines</button></div></div>'+banner()+
 '<button class="calisLink" data-a="nav:calis">'+icon('biceps-flexed')+'Calisthenics · 10 levels'+icon('chevron-right')+'</button>'+
 (isRoutine&&state.profile?'<div id="quickPicks"></div>':'')+
 '<div class="searchRow"><label class="search">'+icon('search')+'<input name="search" type="search" placeholder="Search '+(isRoutine?routines.length+' routines or exercises':catalog.length+' exercises')+'" aria-label="Search library"></label>'+
 (isRoutine?'':xbtn("loved","heart","Show favorites",savedOnly?"loved":""))+'</div><div class="chipRow">'+groups.map((t,i)=>'<button data-a="filter:'+i+'" class="chip'+on(filter===t)+'">'+t+'</button>').join('')+'</div>'+
 '<div class="between subhead"><b id="count" aria-live="polite"></b>'+filters+'</div><div id="cards"></div><div id="pager"></div>')
 $('[name=search]').value=query
 $('.filters').onchange=e=>{
   const id=e.target.id,v=e.target.value
   if(id==='gear')gear=v
   if(id==='experience')experience=v
   if(id==='lengthFilter')lengthFilter=v
   if(id==='format')format=v
   maxCards=60;showCards()
 }
 showCards()
}
function showCards(){
 const host=$('#cards'),words=query.trim().toLowerCase().split(/\s+/),f=focusMap[focusGroups.indexOf(filter)]
 const routine=libraryMode==='routines'
 const picks=$('#quickPicks')
 if(picks){
  picks.hidden=!!query.trim()||filter!=='All'||[gear,experience,lengthFilter].some(value=>value!=='all')
  if(!picks.hidden&&!picks.children.length)routinePicks(picks)
 }
 const matches=values=>{const text=values.join(' ').toLowerCase();return words.every(w=>text.includes(w))}
 // Surface new home sessions while leaving saved routine indexes stable.
 const ordered=routine?[...routines.filter(s=>s.series==='Home sessions'), ...routines.slice(0,12),
   ...routines.filter(s=>s.series==='Training series'),...routines.slice(12).filter(s=>!s.series)]:null
 const arr=routine?ordered.filter(d=>
   (gear==='all'||d.type===gear)&&(experience==='all'||experience===d.skill)&&(filter==='All'||d.focus===filter||d.series===filter)&&
   (lengthFilter==='all'||lengthFilter===(d.minutes<=15?'short':d.minutes<=25?'middle':d.minutes===60?'hour':'long'))&&
   matches([d.title,d.series,d.focus,d.description,d.goal,goalLabel[d.goal],levelLabel[d.skill],eqLabel[d.type],...d.moves.map(m=>moves[m.id].title)])):
 catalog.filter(d=>(gear==='all'||gear==='full'&&(d.equipment!=='other')||gear===d.equipment)&&
   (!f||f===d.category)&&(!savedOnly||state.saved.includes(d.id))&&
   (format==='all'||(format==='steps')===!!d.steps)&&matches([d.title,d.gear,d.category,d.muscles,equipmentList[d.equipment]]))
 $('#count').textContent=arr.length+(routine?' routines':savedOnly?' favorites':' exercises')
 host.className=routine?'rgrid':'egrid'
 host.innerHTML=arr.slice(0,maxCards).map(d=>routine?
 '<button class="routineCard" data-a="routine:'+routines.indexOf(d)+'">'+pic(d.photo)+'<div><small>'+eqLabel[d.type]+' · '+levelLabel[d.skill]+'</small><b>'+esc(d.title)+'</b>'+meta("clock-3","~"+d.minutes+" min · "+d.focus)+'</div></button>':
 '<article class="exercise"><button data-a="guide:'+d.id+'"><img loading="lazy" src="'+thumbnails[d.id]+'" alt=""><div><b>'+esc(d.title)+'</b><small>'+esc(d.gear)+(d.steps?' · '+levelLabel[d.level]:'')+' · 3D + GIF'+'</small></div></button>'+favorite(d.id)+'</article>').join('')||'<div class="empty">No matches. '+(savedOnly?'Tap a heart to save an exercise.':'Try another search.')+'<br><button class="link" data-a="resetFilter">Clear filters</button></div>'
 $('#pager').innerHTML=maxCards<arr.length?cta('more','Show '+Math.min(60,arr.length-maxCards)+' more','chevron-down','subtle'):''
}

// Match a short list to the current profile. Browsing the complete collection
// stays independent of automatic recommendations and the user's saved week.
function routinePicks(host){
 const p=state.profile
 const tiers=['start','regular','advanced'],skill=tiers.indexOf(p.skill)
 const cap=window.trainingPolicy.tier(p.age,skill)
 const low=p.noJump||window.trainingPolicy.lowImpact(p.age,skill,p.kg,p.cm)
 const jumps=/^(jumpingJack|highKnees|fastFeet|cv_(buttKick|line|pogo|seal|ski)|pikePush|closePush|bw_upDown)$/
 const match={lean:'Cardio',endurance:'Cardio',athletic:'Cardio',abs:'Core',mobility:'Mobility',muscle:'Upper body',strength:'Full body'}
 const recent=new Set(state.history.slice(0,8).map(s=>s.title))
 const liked=new Set(state.saved)
 const pool=routines.filter(s=>s.type===p.type&&s.minutes<=p.minutes&&tiers.indexOf(s.skill)<=cap&&
  (p.goal!=='mobility'||s.focus==='Mobility')&&
  s.moves.every(m=>!low||!jumps.test(m.id)))
 if(!pool.length)return
 // Cycle through distinct results in a stable, device-specific order.
 const weight=s=>{
  let n=(p.planSeed||1)^(p.rotation||0)
  for(const x of s.title)n=Math.imul(n^x.charCodeAt(0),16777619)
  const favorites=s.moves.filter(m=>liked.has(m.id)).length
  return ((n>>>0)/4294967296)*2+(s.goal===p.goal?2:0)+(s.focus===match[p.goal]?1.2:0)+
   (tiers[cap]===s.skill?1:0)+s.minutes/p.minutes+Math.min(2,favorites)-(recent.has(s.title)?5:0)
 }
 const ranked=pool.map(s=>[s,weight(s)]).sort((a,b)=>b[1]-a[1]).map(([s])=>s)
 let start=0
 function show(){
  const picks=ranked.slice(start,start+3)
  host.innerHTML='<div class="between"><h2>'+icon('sparkles')+'Picked for you</h2>'+
    (ranked.length>3?'<button type="button" class="link" id="newPicks">'+icon('refresh-ccw')+'More picks</button>':'')+'</div>'+
    '<small>'+esc(eqLabel[p.type])+' · Up to '+p.minutes+' min'+(low?' · Low impact':'')+'</small>'+
    '<div class="pickList">'+picks.map(s=>'<button data-picked data-a="routine:'+routines.indexOf(s)+'"><span><b>'+esc(s.title)+'</b>'+
      '<small>~'+s.minutes+' min · '+esc(levelLabel[s.skill])+'</small></span>'+icon('chevron-right')+'</button>').join('')+'</div>'
  if($('#newPicks'))$('#newPicks').onclick=()=>{start=start+3<ranked.length?start+3:0;show()}
 }
 show()
}
