'use strict';
const root=document.getElementById('app'),$=s=>document.querySelector(s)
const icon=name=>icons[name]||''
const pad=n=>String(n).padStart(2,'0'),clock=s=>pad(Math.floor(s/60))+':'+pad(s%60)
const defaults={profile:null,history:[],saved:[],day:0,active:null}
let state=defaults
try{state={...defaults,...JSON.parse(localStorage.getItem('formset_v1'))}}catch{}
function save(){
 try{localStorage.setItem('formset_v1',JSON.stringify(state))}
 catch{toast('Storage unavailable. Changes may be lost on close.')}
}
let toastId
function toast(msg){
 const el=$('#announce');el.textContent=msg;el.className='up';clearTimeout(toastId)
 toastId=setTimeout(()=>el.className='',2700)
}
const blank={age:'',kg:'',cm:'',type:'home',goal:'lean',skill:'start',days:3,minutes:25}
let draft={...blank,...state.profile},units='metric',page=state.profile?'plan':'setup',step=0,prior='',modal='',filter='All',query='',gear='all',savedOnly=false,libraryMode='moves',activeRoutine=null,restore=0
let program=state.profile?makeProgram(state.profile):[],day=state.day%Math.max(program.length,1)
const brand='<span class="brand"><svg viewBox="0 0 350 285" aria-hidden="true"><path fill="currentColor" d="M121 0H347L316 75H170L83 285H0Z M193 105H302L271 180H162Z"/></svg>Formset</span>'
const xbtn=(a,i,title,c='')=>'<button type="button" data-a="'+a+'" aria-label="'+title+'" class="round '+c+'">'+icon(i)+'</button>'
const meta=(i,t)=>'<span class="meta">'+icon(i)+t+'</span>'
const mark=(i,t)=>'<span class="over">'+icon(i)+t+'</span>'
const cta=(a,t,i='arrow-right',css='')=>'<button type="button" class="action '+css+'" data-a="'+a+'">'+t+icon(i)+'</button>'
const pic=(name)=>'<img src="'+name+'.jpg" alt="" class="photo">'
const on=v=>v?' selected':''
const duration=n=>n<60?n+' sec':n%60?clock(n):n/60+' min'
const detail=(m,short=false)=>(!short?m.sets+' × ':'')+(m.seconds?duration(m.seconds):m.reps+' reps')+(m.each?' / side':'')
const unitSwitch=()=>'<div class="unit">'+['metric','imperial'].map(v=>'<button type="button" class="'+on(units===v)+'" data-a="unit:'+v+'">'+(v==='metric'?'kg / cm':'lb / in')+'</button>').join('')+'</div>'
function pills(key,labels){
 return '<div class="pills">'+Object.keys(labels).map(k=>'<button type="button" class="'+on(draft[key]==k)+'" aria-pressed="'+(draft[key]==k)+'" data-a="select:'+key+':'+k+'">'+labels[k]+'</button>').join('')+'</div>'
}
function choices(key,labels,art){
 return '<div class="choices">'+Object.keys(labels).map((k,i)=>'<button type="button" class="choice'+on(draft[key]==k)+'" aria-pressed="'+(draft[key]==k)+'" data-a="select:'+key+':'+k+'">'+icon(art[i])+labels[k]+'<i></i></button>').join('')+'</div>'
}
function input(key,name,unit,min,max,placeholder){
 const factor=units==='metric'||key==='age'?1:key==='cm'?1/2.54:2.2046226
 return '<label>'+name+'<span class="measure"><input name="'+key+'" aria-label="'+name+'" type="number" required inputmode="'+(key==='age'?'numeric':'decimal')+'" min="'+(min*factor).toFixed(1)+'" max="'+(max*factor).toFixed(1)+'" step="'+(key==='age'?1:'any')+'" placeholder="'+placeholder+'" value="'+(draft[key]?+(draft[key]*factor).toFixed(1):'')+'"><small>'+unit+'</small></span></label>'
}
function setup(){
 const metric=units==='metric',editing=!!state.profile
 root.innerHTML='<div class="setup"><div class="setupLeft"><header>'+brand+(editing?xbtn("cancelEdit","x","Cancel editing"):'<button class="link" data-a="browse">'+icon('book-open')+'Exercises</button>')+'</header><form id="setup"><div class="steps"><b>STEP 0'+(step+1)+' / 02</b><span><i class="done"></i><i class="'+(step?'done':'')+'"></i></span></div>'+
 (step===0?'<h1>Your starting point<span>.</span></h1><p>Tell us about yourself to tailor your workouts.</p><div class="between subsection"><h3>Body measurements</h3>'+unitSwitch()+'</div><div class="inputs">'+input("age","Age","yr",13,99,25)+input("kg","Weight",metric?"kg":"lb",20,450,metric?70:154)+input("cm","Height",metric?"cm":"in",100,250,metric?175:69)+'</div><h3 class="subsection">What’s your main goal?</h3>'+choices("goal",goalLabel,['flame','biceps-flexed','dumbbell','heart-pulse']):
 '<h1>Training preferences<span>.</span></h1><p>Choose what works for your space and schedule.</p><h3 class="subsection">Equipment</h3>'+pills("type",eqLabel)+'<h3 class="subsection">Experience</h3>'+pills("skill",levelLabel)+'<h3 class="subsection">Workouts per week</h3>'+pills("days",{2:'2 days',3:'3 days',4:'4 days',5:'5 days'})+'<h3 class="subsection">Session length</h3>'+pills("minutes",{15:'15 min',25:'25 min',40:'40 min'}))+
 '<div class="formActions">'+(step?xbtn('prevStep','arrow-left','Previous step'):'')+'<button type="submit" class="action">'+(step?(editing?'Update plan':'Build my plan'):'Continue')+icon("arrow-right")+'</button></div><div class="privacy">'+icon('lock-keyhole')+'Saved on this device. <button type="button" data-a="privacy">Privacy policy</button></div></form></div>'+
 '<aside class="cover">'+pic(step?'row':'lift')+'<div class="poster"><div class="slashes"><i></i><i></i><i></i></div><strong>'+(step?'Make it<br><em>yours.</em>':'Train on<br><em>your terms.</em>')+'</strong><div class="coverMeta">'+meta("list-video",catalog.length+" exercises")+meta("layers","12 routines")+'</div></div></aside></div>'
}
function readFields(){
 const f=$('#setup')
 if(f&&!step)for(let k of ['age','kg','cm']){
   const el=f.elements[k],v=Number(el.value)
   draft[k]=el.value===''?'':units==='metric'||k==='age'?v:k==='cm'?v*2.54:v/2.2046226
 }
}
root.addEventListener('input',e=>{
 if(e.target.name==='search'){query=e.target.value;showCards()}
})
root.addEventListener('submit',e=>{
 e.preventDefault();if(e.target.id!=='setup')return
 readFields()
 if(!step){
  if(draft.age<13||draft.age>99||draft.cm<99.8||draft.cm>250.2||draft.kg<19.95||draft.kg>450.05){toast('Check your measurements and try again.');return}
  step=1;render();return
 }
 draft.kg=+draft.kg.toFixed(1);draft.cm=+draft.cm.toFixed(1)
 state.profile={...draft};program=makeProgram(state.profile);state.day=day=0;save();go('plan')
})
const tabs=[['plan','home','My plan'],['library','book-open','Library'],['progress','chart-no-axes-column','Progress'],['profile','user-round','Profile']]
function shell(content){
 const top=state.profile?'<nav>'+tabs.map(([id,i,label])=>'<button class="'+on(id===page||page==='routine'&&id==='library')+'" data-a="nav:'+id+'">'+icon(i)+label+'</button>').join('')+'</nav>':''
 root.innerHTML='<div class="top"><header>'+brand+top+(state.profile?xbtn("help","circle-help","About Formset"):'<button class="link" data-a="returnSetup">'+icon("arrow-left")+'Setup</button>')+'</header></div><main>'+content+'</main>'
}
function rowMove(m,i){
 const d=moves[m.id]
 return '<button data-a="guide:'+d.id+'" class="moveRow"><span class="thumb"><img src="'+thumbnails[d.id]+'" alt=""></span><span class="moveCopy"><b>'+d.title+'</b><small>'+detail(m)+(m.rest?' · '+m.rest+'s rest':'')+'</small></span>'+icon('chevron-right')+'</button>'
}
function list(s){
 let last=''
 return s.moves.map((m,i)=>{let h=last!==m.phase?'<div class="phase">'+m.phase+'</div>':'';last=m.phase;return h+rowMove(m,i)}).join('')
}
function sessionHero(s){
 const p=state.profile,minutes=estimate(s),type=s.type||p.type
 return '<div class="sessionHero">'+pic(s.photo||({home:'floor',gym:'power',db:'row'})[type])+'<div class="heroText">'+mark("",""+eqLabel[type])+'<h1>'+s.title+'</h1><div class="inline">'+meta('clock-3','~'+minutes+' min')+meta('list-checks',s.moves.length+' exercises')+'</div>'+cta("start","Start workout","play")+'</div></div>'
}
function banner(){
 return state.active?'<button class="resume" data-a="resume">'+icon('circle-play')+'<span>Resume '+state.active.session.title+'</span>'+icon('arrow-right')+'</button>':''
}
function plan(){
 const p=state.profile,s=program[day]
 const days=program.map((item,i)=>'<button class="day'+on(day===i)+'" data-a="day:'+i+'"><small>DAY '+pad(i+1)+'</small><b>'+item.title+'</b></button>').join('')
 shell('<div class="between"><h1>My plan<span>.</span></h1><button class="link" data-a="edit">'+icon("sliders-horizontal")+'Edit plan</button></div><p class="under">'+goalLabel[p.goal]+' · '+levelLabel[p.skill]+' · '+p.days+' days a week</p>'+banner()+'<div class="days">'+days+'</div><div class="twoCol"><div><div class="sticky">'+sessionHero(s)+'<p class="note">Space harder sessions apart. Start with a comfortable effort and stop if you feel pain.'+(p.age<18?' Train with qualified adult supervision.':'')+'</p><button class="route" data-a="routines">'+icon('layers')+'Explore 12 routines'+icon('arrow-right')+'</button></div></div><div class="lineup"><h2>Workout overview</h2>'+list(s)+'</div></div>')
}
function routine(){
 const s=routines[activeRoutine]
 shell('<button class="link backlink" data-a="routines">'+icon('arrow-left')+'All routines</button><div class="twoCol"><div><div class="sticky">'+sessionHero(s)+'<p class="note">'+levelLabel[s.skill]+' routine. Choose an easy starting effort. Rest longer if needed and stop if you feel pain.</p></div></div><div class="lineup"><h2>Workout overview</h2>'+list(s)+'</div></div>')
}
function favorite(id){
 const love=state.saved.includes(id)
 return xbtn("fav:"+id,"heart",love?"Remove favorite":"Save favorite",love?"loved":"")
}
function library(){
 shell('<div class="between"><h1>Library<span>.</span></h1><div class="segments"><button class="'+on(libraryMode==='moves')+'" data-a="mode:moves">Exercises</button><button class="'+on(libraryMode==='routines')+'" data-a="mode:routines">Routines</button></div></div>'+banner()+
 (libraryMode==='moves'?'<div class="searchRow"><label class="search">'+icon('search')+'<input name="search" type="search" placeholder="Search '+catalog.length+' exercises" aria-label="Search exercises"></label>'+xbtn("loved","heart","Show favorites",savedOnly?"loved":"")+'</div><div class="chipRow">'+focusGroups.map((t,i)=>'<button data-a="filter:'+i+'" class="chip'+on(filter===t)+'">'+t+'</button>').join('')+'</div>':'<p class="under">Ready-to-follow sessions for home and the gym.</p>')+
 '<div class="between subhead"><b id="count"></b><select aria-label="Equipment filter" id="gear">'+Object.entries({all:'All equipment',...eqLabel}).map(([v,k])=>'<option value="'+v+'" '+(gear===v?'selected':'')+'>'+k+'</option>').join('')+'</select></div><div id="cards"></div>')
 if($('[name=search]'))$('[name=search]').value=query
 $('#gear').onchange=e=>{gear=e.target.value;showCards()}
 showCards()
}
function showCards(){
 const host=$('#cards'),q=query.trim().toLowerCase(),f=focusMap[focusGroups.indexOf(filter)]
 const routine=libraryMode==='routines'
 const arr=routine?routines.filter(d=>gear==='all'||d.type===gear):catalog.filter(d=>(gear==='all'||gear===d.equipment)&&(!f||f===d.category)&&(!savedOnly||state.saved.includes(d.id))&&[d.title,d.gear,d.category].join(' ').toLowerCase().includes(q))
 $('#count').textContent=arr.length+(routine?' routines':savedOnly?' favorites':' exercises')
 host.className=routine?'rgrid':'egrid'
 host.innerHTML=arr.map(d=>routine?
 '<button class="routineCard" data-a="routine:'+routines.indexOf(d)+'">'+pic(d.photo)+'<div><small>'+eqLabel[d.type]+' · '+levelLabel[d.skill]+'</small><b>'+d.title+'</b>'+meta("clock-3","~"+estimate(d)+" min")+'</div></button>':
 '<article class="exercise"><button data-a="guide:'+d.id+'"><img loading="lazy" src="'+thumbnails[d.id]+'" alt=""><div><b>'+d.title+'</b><small>'+d.gear+(d.fresh?' · New':'')+'</small></div></button>'+favorite(d.id)+'</article>').join('')||'<div class="empty">No matches. '+(savedOnly?'Tap a heart to save an exercise.':'Try another search.')+'<br><button class="link" data-a="resetFilter">Clear filters</button></div>'
}
function progress(){
 const all=state.history,secs=all.reduce((n,s)=>n+s.time,0)
 shell('<h1>Progress<span>.</span></h1><p class="under">Your activity on this device.</p>'+banner()+
 '<div class="stats">'+[['Workouts',all.length,'trophy'],['Active minutes',Math.round(secs/60),'clock-3'],['Sets finished',all.reduce((n,s)=>n+s.sets,0),'check-check']].map(([k,n,i])=>'<article>'+icon(i)+'<b>'+n+'</b><small>'+k+'</small></article>').join('')+'</div><h2>Workout history</h2>'+
 (all.length?all.map(s=>'<article class="log">'+icon('circle-check')+'<div><b>'+s.title+'</b><small>'+new Date(s.at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})+' · '+s.sets+' sets · '+s.skips+' skipped</small></div><b>'+clock(s.time)+'</b></article>').join(''):'<div class="empty">'+icon("activity")+'<h2>Ready when you are</h2><p>Complete a workout to see it here.</p>'+cta('nav:plan','View my plan')+'</div>'))
}
function profile(){
 const p=state.profile
 shell('<div class="between"><h1>Profile<span>.</span></h1><button class="link" data-a="edit">'+icon("settings-2")+'Edit details</button></div><div class="profile">'+
 [['Age',p.age+' years'],['Weight',p.kg+' kg'],['Height',p.cm+' cm'],['Goal',goalLabel[p.goal]],['Equipment',eqLabel[p.type]],['Experience',levelLabel[p.skill]],['Schedule',p.days+' days per week'],['Session length',p.minutes+' min']].map(([k,v])=>'<div class="between"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div><p class="note">Your profile, favorites and history are stored only on this device. They don’t sync with other devices.</p><div class="between">'+cta("privacy","Privacy policy","shield-check","subtle")+'<button class="link danger" data-a="erase">Clear my data</button></div>')
}
function openDialog(label,body,id=''){
 closeDialog()
 const el=document.createElement('dialog')
 el.setAttribute('aria-label',label)
 el.innerHTML='<div class="modalTop"><h2>'+label+'</h2>'+xbtn("close","x","Close")+'</div>'+body
 root.append(el);modal=id||label
 el.oncancel=e=>{e.preventDefault();closeDialog()}
 el.onclick=e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}}
 el.showModal();document.body.classList.add('overlay')
}
function closeDialog(){
 const el=$('dialog');if(el){el.close();el.remove()}
 modal='';document.body.classList.remove('overlay')
}
function privacyPolicy(){
 openDialog('Privacy policy',privacySections.map(([heading,body])=>'<h3 class="policyHead">'+heading+'</h3><p class="policyText">'+body+'</p>').join('')+'<button type="button" data-a="erase" class="link danger">Clear my data</button>')
}
function help(){
 openDialog('About Formset','<p>Formset 1.0.1 runs offline. Use My plan for your weekly schedule, or choose a ready-made routine in Library. The animated illustrations show the movement. Follow the prescribed repetitions or time at your own pace.</p><p>Start with a comfortable load. Use stable supports, stop if you feel pain and ask a qualified trainer to check unfamiliar equipment. Under 18? Train with qualified adult supervision. Formset provides general fitness guidance. It is not a medical device and does not diagnose, treat, cure or prevent medical conditions. Consult a qualified healthcare professional for medical advice.</p><p>Profile and history stay on this device. Removing app data will erase them.</p><small>Photos from Unsplash · Manrope and Barlow Condensed · Lucide icons. Licenses included with the app.</small>'+cta("privacy","Privacy policy","shield-check","subtle"))
}
function player(){
 return '<div class="media"><img data-art width="384" height="304" alt=""><div class="mediaBar"><button data-play>Pause</button><button data-step>Next frame</button><a data-save download '+(/Android/i.test(navigator.userAgent)?'hidden':'')+'>'+icon('download')+'GIF</a><small data-status></small></div></div>'
}
function cues(d){
 return '<div class="instructions"><h3>How to do it</h3><p>'+d.tip+'</p><div class="cue">'+icon("target")+'<div><b>Form check</b><p>'+d.cue+'</p></div></div></div>'
}
function guide(id){
 const d=moves[id]
 openDialog(d.title,'<div class="between guideMeta">'+meta('layers',d.gear)+favorite(id)+'</div>'+player()+cues(d),id)
 motionPlayer(demo,$('dialog'),id)
}
function activeSession(){
 return page==='routine'?routines[activeRoutine]:program[day]
}
function startWorkout(){
 const s=activeSession()
 if(!s)return
 state.active={session:s,planIndex:page==='plan'?day:null,index:0,set:1,side:0,done:0,skips:0,time:0,remaining:s.moves[0].seconds,resting:false}
 save();go("workout")
}
let tickAt=0,playing=false,lastSave=0,result=null
const moveNow=()=>state.active.session.moves[state.active.index]
function pause(){
 if(!playing)return
 updateClock();playing=false;save();paintClock()
}
function toggleTimer(){
 if(playing){pause();return}
 playing=true;tickAt=Date.now();lastSave=tickAt;paintClock()
}
function paintClock(){
 const w=state.active
 if(!w||!$('#timerBtn'))return
 const m=moveNow(),t=w.resting||m.seconds?w.remaining:w.time
 $('#clock').textContent=clock(Math.ceil(t))
 $('#timerBtn').innerHTML=icon(playing?'pause':'play')+(playing?'Pause timer':w.remaining===(w.resting?m.rest:m.seconds)?'Start timer':'Resume timer')
}
function updateClock(){
 if(page!=='workout'||!playing||!state.active)return
 const w=state.active,m=moveNow(),now=Date.now()
 let delta=Math.max(0,(now-tickAt)/1000)
 tickAt=now
 if(m.seconds||w.resting){
   delta=Math.min(delta,w.remaining)
   w.remaining=Math.max(0,w.remaining-delta)
 }
 if(!w.resting)w.time+=delta
 if((m.seconds||w.resting)&&w.remaining<=0){
   playing=false
   if(w.resting){advance();return}
   completeSet(false);return
 }
 if(now-lastSave>3000){save();lastSave=now}
 paintClock()
}
setInterval(updateClock,250)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',()=>{pause();save()})
function completeSet(skip){
 const w=state.active,m=moveNow()
 playing=false
 if(!skip&&m.each&&!w.side){w.side=1;w.remaining=m.seconds;save();render();return}
 if(!skip)w.done++
 else w.skips+=m.sets-w.set+1
 if(!skip&&m.rest&&!(w.set===m.sets&&w.index===w.session.moves.length-1)){
   w.resting=true;w.remaining=m.rest;save();render();toggleTimer();return
 }
 advance(skip)
}
function advance(skip=false){
 const w=state.active,m=moveNow()
 playing=false
 if(!skip&&w.set<m.sets)w.set++
 else{w.index++;w.set=1}
 w.side=0;w.resting=false
 if(w.index>=w.session.moves.length){
  result={title:w.session.title,at:Date.now(),time:Math.round(w.time),sets:w.done,skips:w.skips}
  if(w.done)state.history.unshift(result)
  if(w.done&&w.planIndex!=null&&program.length){day=(w.planIndex+1)%program.length;state.day=day}
  state.active=null;save();go('finish');return
 }
 w.remaining=moveNow().seconds;save();render()
}
function workout(){
 const w=state.active,m=moveNow(),d=moves[m.id],rest=w.resting,s=w.session
 const after=w.set<m.sets?m:s.moves[w.index+1]
 const status=rest?'Rest':m.phase
 const title=rest?'Catch your breath':d.title
 const prefix=w.done+w.skips,total=s.moves.reduce((acc,m)=>acc+m.sets,0)
 root.innerHTML='<main class="train"><div class="between">'+xbtn("leave","arrow-left","Save and leave")+'<b>'+s.title+'</b><small>'+(w.index+1)+' / '+s.moves.length+'</small></div>'+
 '<div class="track"><i style="width:'+Math.round(prefix*100/total)+'%"></i></div><div class="training"><section class="trainInfo">'+mark('',status)+'<h1>'+title+'</h1><div class="dose">'+
 (rest?'Next up · '+(after?moves[after.id].title:'Finish'):'Set '+w.set+' of '+m.sets+' · '+(m.seconds?duration(m.seconds):m.reps+' reps')+(m.each?' · Side '+(w.side+1)+' of 2':''))+
 '</div><div class="timer"><div><small>'+(rest||m.seconds?'Time left':'Active time')+'</small><b id="clock">00:00</b></div><button id="timerBtn" class="link" data-a="timer"></button></div>'+
 cta(rest?"skipRest":"done",rest?'Skip rest':m.each&&!w.side?'Change sides':'Finish set',rest?'skip-forward':'check')+
 (!rest?'<button class="link skip" data-a="skip">Skip exercise '+icon("skip-forward")+'</button>':'<p>Take more time if needed. Start the next set when you’re ready.</p>')+'</section><section class="trainDemo">'+(rest?'<div class="restArt">'+icon('wind')+'</div>':player())+'</section>'+(!rest?cues(d):'')+'</div></main>'
 if(!rest)motionPlayer(demo,root,d.id)
 paintClock()
}
function finish(){
 const log=result.sets>0
 root.innerHTML='<main class="finish">'+icon(log?'trophy':'activity')+'<h1>'+(log?'Workout logged':'Workout ended')+'<span>.</span></h1><p>'+result.title+' · '+clock(result.time)+' active</p><p>'+result.sets+' sets finished · '+result.skips+' skipped</p>'+cta(state.profile?'nav:plan':'routines',state.profile?'Back to my plan':'Browse routines')+'</main>'
}
function go(to){
 if(page==='workout')pause()
 prior=page;page=to;render()
}
function render(keep=false){
 document.title=page==="workout"?"Formset • Workout":"Formset"
 const y=window.scrollY, scrollX=$('.chipRow')?.scrollLeft||0
 closeDialog()
 ;({setup,plan,library,routine,progress,profile,workout,finish})[page]()
 if(keep&&$('.chipRow'))$('.chipRow').scrollLeft=scrollX
 if($('.day.selected')){const el=$('.day.selected'), parent=$('.days'); parent.scrollLeft=el.getBoundingClientRect().left-parent.getBoundingClientRect().left-(parent.clientWidth-el.offsetWidth)/2}
 window.scrollTo(0,keep?y:0)
}
function leaveWorkout(){
 pause()
 openDialog('Leave workout?','<p>Save your place to resume later on this device.</p>'+cta("saveLeave","Save and leave","check")+'<button data-a="discard" class="link danger">Discard workout</button>')
}
function leave(discard){
 if(discard)state.active=null
 playing=false;save();go(state.profile?'plan':'library')
}
function resetFilters(){query='';savedOnly=false;filter='All';gear='all'}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const [a,v,k]=b.dataset.a.split(':')
 switch(a){
 case 'select':readFields();draft[v]=['days','minutes'].includes(v)?+k:k;render(true);break
 case 'unit':readFields();units=v;render(true);break
 case 'prevStep':step=0;render();break
 case 'browse':readFields();libraryMode='moves';resetFilters();go('library');break
 case 'returnSetup':go('setup');break
 case 'nav':go(v);break
 case 'day':state.day=day=+v;save();render(true);break
 case 'edit':draft={...state.profile};step=0;go('setup');break
 case 'cancelEdit':go(prior==='profile'?'profile':'plan');break
 case 'close':closeDialog();break
 case 'privacy':privacyPolicy();break
 case 'help':help();break
 case 'guide':guide(v);break
 case 'fav':{
  const set=new Set(state.saved)
  if(set.has(v))set.delete(v);else set.add(v)
  state.saved=[...set];save();b.outerHTML=favorite(v)
  if(page==='library')showCards();break
 }
 case 'loved':savedOnly=!savedOnly;render(true);break
 case 'resetFilter':resetFilters();render();break
 case 'filter':filter=focusGroups[+v];render(true);break
 case 'mode':libraryMode=v;resetFilters();render();break
 case 'routines':libraryMode='routines';resetFilters();go('library');break
 case 'routine':activeRoutine=+v;restore=window.scrollY;go('routine');break
 case 'start':
   if(state.active)openDialog('Workout in progress','<p>Resume '+state.active.session.title+' or replace it with this session.</p>'+cta("resume","Resume workout","play")+cta("replace","Replace workout","refresh-ccw","subtle"))
   else startWorkout()
   break
 case 'replace':startWorkout();break
 case 'resume':go('workout');break
 case 'leave':leaveWorkout();break
 case 'discard':leave(true);break
 case 'saveLeave':leave(false);break
 case 'timer':toggleTimer();break
 case 'done':completeSet(false);break
 case 'skip':completeSet(true);break
 case 'skipRest':advance();break
 case 'erase':openDialog("Clear my data?",'<p>This permanently removes your profile, saved exercises and workout history from this device.</p>'+cta('eraseYes','Clear everything','trash-2','warning')+cta('close','Cancel','','subtle'));break
 case 'eraseYes':state={profile:null,history:[],saved:[],day:0,active:null};save();draft={...blank};program=[];step=0;day=0;resetFilters();go('setup');break
 }
})
window.formsetBack=()=>{
 if(modal){closeDialog();return true}
 if(page==='workout')leaveWorkout()
 else if(page==='setup'&&step){step=0;render()}
 else if(page==='setup'&&state.profile)go('profile')
 else if(page==='routine'){go('library');window.scrollTo(0,restore)}
 else if(page!=='setup'&&page!=='plan')go(state.profile?'plan':'setup')
 else return false
 return true
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal)window.formsetBack()})
render()
