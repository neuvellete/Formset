// Join the illustrated guides, reference library and ready-made workout programs.
const illustratedCount=catalog.length
const genderLabel={skip:'Skip',woman:'Woman',man:'Man',nonbinary:'Nonbinary'}
const equipmentList={...eqLabel,ball:'Exercise ball',other:'Other gear'}
const routineFocus=['All','Full body','Upper body','Lower body','Core','Cardio','Mobility']
const classicFocus=['Mobility','Cardio','Core','Lower body','Upper body','Lower body','Core','Cardio','Upper body','Full body','Full body','Upper body']
routines.forEach((s,i)=>{s.focus=classicFocus[i];s.minutes=estimate(s)})
routines.push(...window.newSessions)
for(const d of window.extraExercises){
 moves[d.id]=d
 catalog.push(d)
 if(d.each)bySide.add(d.id)
 if(d.timed)timers.add(d.id)
}
function weeklyPlan(p){
 return ['home','gym','db'].includes(p.type)?makeProgram(p):
   Array.from({length:p.days},(_,i)=>window.findSession(p,i))
}
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const selectOptions=(labels,selected)=>Object.entries(labels).map(([v,k])=>'<option value="'+v+'" '+(selected===v?'selected':'')+'>'+esc(k)+'</option>').join('')
let maxCards=60,format='all',experience='all',lengthFilter='all'
function library(){
 const isRoutine=libraryMode==='routines',groups=isRoutine?routineFocus:focusGroups
 const filters='<div class="filters"><select aria-label="Equipment filter" id="gear">'+selectOptions({all:'All equipment',...(isRoutine?eqLabel:equipmentList)},gear)+'</select>'+
 (isRoutine?'<select aria-label="Experience" id="experience">'+selectOptions({all:'All levels',...levelLabel},experience)+'</select><select id="lengthFilter" aria-label="Session length">'+selectOptions({all:'Any length',short:'Up to 15 min',middle:'16–25 min',long:'Over 25 min'},lengthFilter)+'</select>':
 '<select aria-label="Guide format" id="format">'+selectOptions({all:'All guides',gif:'Animated GIF',text:'Step by step'},format)+'</select>')+'</div>'
 shell('<div class="between"><h1>Library<span>.</span></h1><div class="segments"><button class="'+on(!isRoutine)+'" data-a="mode:moves">Exercises</button><button class="'+on(isRoutine)+'" data-a="mode:routines">Routines</button></div></div>'+banner()+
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
function textArt(d){
 return '<span class="referenceArt">'+icon(({home:'person-standing',bands:'stretch-horizontal',ball:'circle-dot',gym:'weight',db:'dumbbell',barbell:'dumbbell',kb:'weight'})[d.equipment]||'book-text')+
 '<span>'+esc(d.muscles)+'</span></span>'
}
function showCards(){
 const host=$('#cards'),words=query.trim().toLowerCase().split(/\s+/),f=focusMap[focusGroups.indexOf(filter)]
 const routine=libraryMode==='routines'
 const matches=values=>{const text=values.join(' ').toLowerCase();return words.every(w=>text.includes(w))}
 const arr=routine?routines.filter(d=>
   (gear==='all'||d.type===gear)&&(experience==='all'||experience===d.skill)&&(filter==='All'||d.focus===filter)&&
   (lengthFilter==='all'||lengthFilter===(d.minutes<=15?'short':d.minutes<=25?'middle':'long'))&&
   matches([d.title,d.focus,d.description,d.goal,goalLabel[d.goal],levelLabel[d.skill],eqLabel[d.type],...d.moves.map(m=>moves[m.id].title)])):
 catalog.filter(d=>(gear==='all'||gear==='full'&&(d.equipment!=='other')||gear===d.equipment)&&
   (!f||f===d.category)&&(!savedOnly||state.saved.includes(d.id))&&
   (format==='all'||(format==='text')===!!d.steps)&&matches([d.title,d.gear,d.category,d.muscles,equipmentList[d.equipment]]))
 $('#count').textContent=arr.length+(routine?' routines':savedOnly?' favorites':' exercises')
 host.className=routine?'rgrid':'egrid'
 host.innerHTML=arr.slice(0,maxCards).map(d=>routine?
 '<button class="routineCard" data-a="routine:'+routines.indexOf(d)+'">'+pic(d.photo)+'<div><small>'+eqLabel[d.type]+' · '+levelLabel[d.skill]+'</small><b>'+esc(d.title)+'</b>'+meta("clock-3","~"+d.minutes+" min · "+d.focus)+'</div></button>':
 '<article class="exercise"><button data-a="guide:'+d.id+'">'+(d.steps?textArt(d):'<img loading="lazy" src="'+thumbnails[d.id]+'" alt="">')+'<div><b>'+esc(d.title)+'</b><small>'+esc(d.gear)+(d.steps?' · '+levelLabel[d.level]:' · GIF')+'</small></div></button>'+favorite(d.id)+'</article>').join('')||'<div class="empty">No matches. '+(savedOnly?'Tap a heart to save an exercise.':'Try another search.')+'<br><button class="link" data-a="resetFilter">Clear filters</button></div>'
 $('#pager').innerHTML=maxCards<arr.length?cta('more','Show '+Math.min(60,arr.length-maxCards)+' more','chevron-down','subtle'):''
}
