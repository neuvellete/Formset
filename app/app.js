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
const blank={gender:'skip',nutritionMode:'general',diet:'all',hideBurn:false,age:'',kg:'',cm:'',type:'home',goal:'fitness',skill:'start',days:3,minutes:25}
if(state.profile&&!state.profile.planSeed){
 state.profile.planSeed=planSeed()
 if(state.swaps?.key||state.active?.planIndex!=null)state.profile.keepPlan=true
 save()
}
let draft={...blank,...state.profile},units='metric',page=state.profile?'plan':'setup',step=0,prior='',modal='',filter='All',query='',gear='all',savedOnly=false,libraryMode='moves',activeRoutine=null,restore=0
let program=state.profile?applySwaps(weeklyPlan(state.profile),state.profile):[],day=state.day%Math.max(program.length,1)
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
 (step===0?'<h1>Your starting point<span>.</span></h1><p>Tell us about yourself to tailor your workouts.</p><div class="between subsection"><h3>Body measurements</h3>'+unitSwitch()+'</div><div class="inputs">'+input("age","Age","yr",13,99,25)+input("kg","Weight",metric?"kg":"lb",20,450,metric?70:154)+input("cm","Height",metric?"cm":"in",100,250,metric?175:69)+'</div><h3 class="subsection">Gender <small>Optional</small></h3>'+pills("gender",genderLabel)+'<p class="hint">This varies the exercise mix. Your experience and goals set the difficulty.</p><h3 class="subsection">What’s your main goal?</h3>'+goalChoices():
 '<h1>Training preferences<span>.</span></h1><p>Choose what works for your space and schedule.</p><h3 class="subsection">Equipment</h3>'+(['mobility','calisthenics'].includes(draft.goal)?'<p class="planEquipment">Bodyweight · This goal uses equipment-free sessions.</p>':'<div class="gearOptions">'+pills("type",eqLabel)+'</div>')+'<h3 class="subsection">Experience</h3>'+pills("skill",levelLabel)+'<h3 class="subsection">Workouts per week</h3>'+pills("days",{2:'2 days',3:'3 days',4:'4 days',5:'5 days'})+'<h3 class="subsection">Session length</h3>'+pills("minutes",{15:'15 min',25:'25 min',40:'40 min',60:'60 min'})+impactSetting())+
 '<div class="formActions">'+(step?xbtn('prevStep','arrow-left','Previous step'):'')+'<button type="submit" class="action">'+(step?(editing?'Update plan':'Build my plan'):'Continue')+icon("arrow-right")+'</button></div><div class="privacy">'+icon('lock-keyhole')+'Saved on this device. <button type="button" data-a="privacy">Privacy policy</button></div></form></div>'+
 '<aside class="cover">'+pic(step?'row':'lift')+'<div class="poster"><div class="slashes"><i></i><i></i><i></i></div><strong>'+(step?'Make it<br><em>yours.</em>':'Train on<br><em>your terms.</em>')+'</strong><div class="coverMeta">'+meta("list-video",catalog.length+" exercises")+meta("layers",routines.length+" routines")+'</div></div></aside></div>'
}
function readFields(){
 const f=$('#setup')
 if(f&&!step)for(let k of ['age','kg','cm']){
   const el=f.elements[k],v=Number(el.value)
   draft[k]=el.value===''?'':units==='metric'||k==='age'?v:k==='cm'?v*2.54:v/2.2046226
 }
}
root.addEventListener('input',e=>{
 if(e.target.name==='search'){query=e.target.value;maxCards=60;showCards()}
})
root.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='askForm'){askCoach(e.target.elements.question.value);return}
 if(e.target.id==='foodOptions'){saveFoodOptions(e.target);return}
 if(e.target.id!=='setup')return
 readFields()
 if(!step){
  if(draft.age<13||draft.age>99||draft.cm<99.8||draft.cm>250.2||draft.kg<19.95||draft.kg>450.05){toast('Check your measurements and try again.');return}
  if(['mobility','calisthenics'].includes(draft.goal))draft.type='home'
  step=1;render();return
 }
 draft.kg=+draft.kg.toFixed(1);draft.cm=+draft.cm.toFixed(1)
 if(draft.age<18){draft.nutritionMode='general';delete draft.reference;delete draft.activity}
 clearCoach()
 const samePlan=state.profile&&planSettings(draft)===planSettings(state.profile)
 if(!samePlan){delete draft.weekMix;delete draft.keepPlan;draft.rotation=0;delete state.swaps;if(state.active)state.active.planIndex=null}
 draft.planSeed=draft.planSeed||planSeed()
 state.profile={...draft};program=applySwaps(weeklyPlan(state.profile),state.profile)
 state.day=day=samePlan?day:0;save();go('plan')
})
const tabs=[['plan','home','My plan'],['library','book-open','Library'],['food','utensils','Food'],['progress','chart-no-axes-column','Progress'],['profile','user-round','Profile']]
function shell(content){
 const top=state.profile?'<nav>'+tabs.map(([id,i,label])=>'<button class="'+on(id===page||['routine','calis'].includes(page)&&id==='library'||page==='builder'&&id==='food')+'" data-a="nav:'+id+'">'+icon(i)+label+'</button>').join('')+'</nav>':''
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
 return '<div class="sessionHero">'+pic(s.photo||({home:'floor',gym:'power',db:'row'})[type])+'<div class="heroText">'+mark("",s.customized?"Custom workout":eqLabel[type])+'<h1>'+esc(s.title)+'</h1><div class="inline">'+meta('clock-3','~'+minutes+' min')+meta('list-checks',s.moves.length+' exercises')+'</div>'+cta("start","Start workout","play")+'</div></div>'
}
function banner(){
 return state.active?'<button class="resume" data-a="resume">'+icon('circle-play')+'<span>Resume '+esc(state.active.session.title)+'</span>'+icon('arrow-right')+'</button>':''
}
function estimateTools(){
 const adult=state.profile.age>=18
 const tools=[]
 if(page==='plan')tools.push(['nav:calis','biceps-flexed','Calisthenics'])
 tools.push(['nav:builder','cooking-pot','Meal builder'],['bodyFat','ruler','Body fat'])
 if(adult)tools.push(['dailyCalories','flame','Daily calories'])
 tools.push(['height','scale',adult?'Ideal weight':'Height & growth'])
 return '<div class="estimateTools'+(page==='plan'?' planTools':'')+(adult?'':' youthTools')+'">'+tools.map(([key,symbol,label])=>
  '<button data-a="'+key+'">'+icon(symbol)+'<span>'+label+'</span></button>').join('')+'</div>'
}
function plan(){
 const p=state.profile,s=program[day]
 const days=program.map((item,i)=>'<button class="day'+on(day===i)+'" data-a="day:'+i+'"><small>DAY '+pad(i+1)+'</small><b>'+esc(item.title)+'</b></button>').join('')
 shell('<div class="between"><h1>My plan<span>.</span></h1><button class="link" data-a="edit">'+icon("sliders-horizontal")+'Edit plan</button></div><p class="under">'+goalLabel[p.goal]+' · '+levelLabel[p.skill]+' · '+p.days+' days a week</p>'+estimateTools()+banner()+(!p.gender?'<button class="resume" data-a="edit">'+icon('user-round')+'Update your plan with optional gender details'+icon('chevron-right')+'</button>':'')+weekControls(p,s)+'<div class="days">'+days+'</div><div class="twoCol"><div><div class="sticky">'+sessionHero(s)+'<p class="note">'+(s.description?esc(s.description)+' ':'')+'Space harder sessions apart. Start with a comfortable effort and stop if you feel pain.'+(p.age<18?' Train with qualified adult supervision.':'')+'</p><button class="route" data-a="routines">'+icon('layers')+'Explore '+routines.length+' routines'+icon('arrow-right')+'</button></div></div><div class="lineup"><h2>Workout overview</h2><button class="link customizeLink" data-a="customize">'+icon('sliders-horizontal')+'Customize workout</button>'+list(s)+'</div></div>')
}
function routine(){
 const s=routines[activeRoutine]
 shell('<button class="link backlink" data-a="routines">'+icon('arrow-left')+'All routines</button><div class="twoCol"><div><div class="sticky">'+sessionHero(s)+'<p class="note">'+levelLabel[s.skill]+' · '+s.focus+'. '+esc(s.description||'')+' Choose an easy starting effort. Rest longer if needed and stop if you feel pain.</p></div></div><div class="lineup"><h2>Workout overview</h2>'+list(s)+'</div></div>')
}
function favorite(id){
 const love=state.saved.includes(id)
 return xbtn("fav:"+id,"heart",love?"Remove favorite":"Save favorite",love?"loved":"")
}
function progress(){
 const all=state.history,secs=all.reduce((n,s)=>n+s.time,0)
 shell('<h1>Progress<span>.</span></h1><p class="under">Your activity on this device.</p>'+estimateTools()+banner()+
 '<div class="stats">'+[['Workouts',all.length,'trophy'],['Active minutes',Math.round(secs/60),'clock-3'],['Sets finished',all.reduce((n,s)=>n+s.sets,0),'check-check']].map(([k,n,i])=>'<article>'+icon(i)+'<b>'+n+'</b><small>'+k+'</small></article>').join('')+'</div>'+trainingXP.panel(all)+'<h2>Workout history</h2>'+
 (all.length?all.map(s=>'<article class="log">'+icon('circle-check')+'<div><b>'+esc(s.title)+'</b><small>'+new Date(s.at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})+' · '+s.sets+' sets · '+s.skips+' skipped'+(s.estimated?' · Time estimated':'')+'</small>'+(s.burn&&burnAllowed()?'<small class="burnLabel">~'+s.burn.kcal+' active kcal</small>':'')+'</div><b>'+clock(s.time)+'</b></article>').join(''):'<div class="empty">'+icon("activity")+'<h2>Ready when you are</h2><p>Complete a workout to see it here.</p>'+cta('nav:plan','View my plan')+'</div>'))
}
function profile(){
 const p=state.profile
 shell('<div class="between"><h1>Profile<span>.</span></h1><button class="link" data-a="edit">'+icon("settings-2")+'Edit details</button></div><div class="profile">'+
 [['Age',p.age+' years'],['Gender',p.gender&&p.gender!=='skip'?(genderLabel[p.gender]||(p.gender==='nonbinary'?'Nonbinary':'Not specified')):'Not specified'],['Weight',p.kg+' kg'],['Height',p.cm+' cm'],['Goal',goalLabel[p.goal]],['Equipment',eqLabel[p.type]],['Experience',levelLabel[p.skill]],['Schedule',p.days+' days per week'],['Session length',p.minutes+' min']].map(([k,v])=>'<div class="between"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'+bodyFatRoute()+'<button class="route" data-a="height">'+icon('scale')+(p.age>=18?'Ideal weight by height':'Height and growth')+icon('arrow-right')+'</button>'+(p.age>=18?'<button class="route" data-a="burnToggle" aria-pressed="'+!p.hideBurn+'">'+icon('flame')+'Workout calorie estimates'+(p.hideBurn?' · Off':' · On')+icon('refresh-ccw')+'</button>':'')+'<button class="route" data-a="nav:food">'+icon('utensils')+'Food preferences'+icon('arrow-right')+'</button><p class="note">Your profile, favorites and history are stored only on this device. They don’t sync with other devices.</p><div class="between">'+cta("privacy","Privacy policy","shield-check","subtle")+'<button class="link danger" data-a="erase">Clear my data</button></div>')
}
function openDialog(label,body,id=''){
 closeDialog()
 const el=document.createElement('dialog')
 el.setAttribute('aria-label',label)
 el.innerHTML='<div class="modalTop"><h2>'+esc(label)+'</h2>'+xbtn("close","x","Close")+'</div>'+body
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
 openDialog('About Formset','<p>Formset 1.6.0 runs offline. Library has 980 ready-made routines across seven equipment setups. Use Plan with chat in Food to describe food choices and preview a day or week. Choose one of 12 goals and train for up to 60 minutes. Try New week for a fresh exercise mix. Progress tracks practice points earned from completed sets. Use Customize workout in My plan to swap exercises from the 584-move library. Calisthenics has its own skill drills in levels 6–10. In Calisthenics, alternate day A and day B with at least one rest day between sessions. In any 3D guide, use Full body to zoom in on a body area. Drag to rotate, slow the movement down or turn on Joints to check alignment. Tap a highlighted step to study the pose where available. Use GIF for the original drawing. Models and equipment are simplified. Read the directions for details such as grip and equipment setup. Follow the prescribed repetitions or time at your own pace.</p><p>Start with a comfortable load. Use stable supports, stop if you feel pain and ask a qualified trainer to check unfamiliar equipment. Under 18? Train with qualified adult supervision. Formset provides general fitness guidance. It is not a medical device and does not diagnose, treat, cure or prevent medical conditions. Consult a qualified healthcare professional for medical advice.</p><p>In Food, tap Auto budget to build an editable day of meals from budget ingredients. Prices and availability vary locally. My plan includes calisthenics levels, a meal builder and a body fat estimate that uses a separate method for teens. Adults can opt into daily calorie estimates. Set up daily estimates separately on each device. Use a tape measure for body fat. Workout calories are rough estimates of energy above rest. Individual results will vary.</p><p>Profile and history stay on this device. Removing app data will erase them.</p><small>Photos from Unsplash · Manrope and Barlow Condensed · Lucide icons. Licenses included with the app.</small>'+cta("privacy","Privacy policy","shield-check","subtle"))
}
function player(){
 return '<div class="media"><img data-art width="384" height="304" alt=""><div class="mediaBar"><button data-play>Pause</button><button data-step>Next frame</button><a data-save download '+(/Android/i.test(navigator.userAgent)?'hidden':'')+'>'+icon('download')+'GIF</a><small data-status></small></div></div>'
}
function cues(d){
 const lines=d.steps||d.tip.replace(/([.!?])\s+(?=[A-Z])/g,"$1\n").split("\n")
 const steps='<ol>'+lines.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>'
 return '<div class="instructions"><h3>How to do it</h3>'+steps+'<div class="cue">'+icon("target")+'<div><b>Form check</b><p>'+esc(d.steps?d.tip:d.cue)+'</p></div></div></div>'
}
function guide(id){
 const d=moves[id],standalone=page==='library'&&!d.calisOnly
 openDialog(d.title,'<div class="between guideMeta">'+meta('layers',esc(d.gear))+(d.calisOnly?'<small>Calisthenics only</small>':favorite(id))+'</div>'+
 (d.steps?'<div class="referenceMeta">'+esc(d.muscles)+' · '+levelLabel[d.level]+'</div>':'')+player()+cues(d)+
 (standalone?cta('practice:'+id,'Practice one set','play'):'')+
 (standalone?'<small>Warm up first. Use a comfortable effort. Ask a trainer to check unfamiliar movements.</small>':''),id)
 playGuide(demo,$('dialog'),id)
}
let pendingPractice=null,pendingCalis=null
function startCalis(session){
 pendingPractice=null
 pendingCalis=session
 requestWorkout()
}
function requestWorkout(){
 if(state.active)openDialog('Workout in progress','<p>Resume '+esc(state.active.session.title)+' or replace it with this session?</p>'+cta("resume","Resume workout","play")+cta("replace","Replace workout","refresh-ccw","subtle"))
 else startWorkout()
}
function activeSession(){
 if(pendingCalis)return pendingCalis
 if(pendingPractice){
   const d=moves[pendingPractice]
   return {title:d.title,moves:[dose(d.id,1,null,0)]}
 }
 return page==='routine'?routines[activeRoutine]:program[day]
}
function startWorkout(){
 const s=activeSession()
 if(!s)return
 pendingPractice=pendingCalis=null
 state.active={session:s,planIndex:page==='plan'?day:null,index:0,set:1,side:0,done:0,skips:0,time:0,remaining:s.moves[0].seconds,resting:false,
   secondsInSet:0,segments:[],weight:state.profile?.kg||null}
 save();go("workout")
}
function burnAllowed(){return state.profile?.age>=18&&!state.profile.hideBurn}
function trackSet(w,m,skip){
 // New sessions snapshot body weight. Preserve older saved timers without inventing elapsed time.
 if(!w.segments)return
 let seconds=w.secondsInSet
 if(!skip&&seconds===0){
  seconds=m.seconds||m.reps*(m.repSeconds||3)
  w.estimated=true
  w.time+=seconds
 }
 if(seconds>0)w.segments.push({id:m.id,seconds,met:moves[m.id].met})
 w.secondsInSet=0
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
 $('#timerBtn').innerHTML=icon(playing?'pause':'play')+(playing?'Pause timer':(w.resting||m.seconds?w.remaining===(w.resting?m.rest:m.seconds):!w.secondsInSet)?'Start timer':'Resume timer')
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
 if(!w.resting){w.time+=delta;w.secondsInSet=(w.secondsInSet||0)+delta}
 if((m.seconds||w.resting)&&w.remaining<=0){
   playing=false
   if(w.resting){advance();return}
   completeSet(false,true);return
 }
 if(now-lastSave>3000){save();lastSave=now}
 paintClock()
}
setInterval(updateClock,250)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',()=>{pause();save()})
function completeSet(skip,automatic=false){
 const w=state.active,m=moveNow()
 if(playing&&!automatic){
  const last=w.index,side=w.side,set=w.set
  pause()
  if(w!==state.active||w.resting||last!==w.index||side!==w.side||set!==w.set)return
 }
 trackSet(w,m,skip)
 playing=false
 if(!skip&&m.each&&!w.side){w.side=1;w.remaining=m.seconds;save();render();return}
 if(!skip){w.done++;trainingXP.record(w,m)}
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
  if(w.estimated)result.estimated=true
  if(w.done&&w.segments&&w.weight&&burnAllowed()){
    const burn=formsetEnergy.estimate(w.segments,{...state.profile,kg:w.weight})
    if(burn)result.burn=burn
  }
  if(w.session.calisLevel){
    result.calisLevel=w.session.calisLevel
    if(w.done>0&&!w.skips&&w.done===w.session.moves.reduce((n,item)=>n+item.sets,0))completeCalis(w.session)
  }
  if(w.done&&w.xp)result.xp=w.xp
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
 const title=rest?'Catch your breath':esc(d.title)
 const prefix=w.done+w.skips,total=s.moves.reduce((acc,m)=>acc+m.sets,0)
 root.innerHTML='<main class="train"><div class="between">'+xbtn("leave","arrow-left","Save and leave")+'<b>'+esc(s.title)+'</b><small>'+(w.index+1)+' / '+s.moves.length+'</small></div>'+
 '<div class="track"><i style="width:'+Math.round(prefix*100/total)+'%"></i></div><div class="training"><section class="trainInfo">'+mark('',status)+'<h1>'+title+'</h1><div class="dose">'+
 (rest?'Next up · '+(after?esc(moves[after.id].title):'Finish'):'Set '+w.set+' of '+m.sets+' · '+(m.seconds?duration(m.seconds):m.reps+' reps')+(m.each?' · Side '+(w.side+1)+' of 2':''))+
 '</div><div class="timer"><div><small>'+(rest||m.seconds?'Time left':w.estimated?'Est. active time':'Active time')+'</small><b id="clock">00:00</b></div><button id="timerBtn" class="link" data-a="timer"></button></div>'+
 cta(rest?"skipRest":"done",rest?'Skip rest':m.each&&!w.side?'Change sides':'Finish set',rest?'skip-forward':'check')+
 (!rest?'<button class="link skip" data-a="skip">Skip exercise '+icon("skip-forward")+'</button>':'<p>Take more time if needed. Start the next set when you’re ready.</p>')+'</section><section class="trainDemo">'+(rest?'<div class="restArt">'+icon('wind')+'</div>':player())+'</section>'+(!rest?cues(d):'')+'</div></main>'
 if(!rest)playGuide(demo,root,d.id)
 paintClock()
}
function finish(){
 const log=result.sets>0,burn=result.burn
 const energy=burn?'<div class="energy"><span class="over">'+icon('flame')+'Estimated active calories</span><strong>~'+burn.kcal+' kcal</strong><p>About '+burn.low+'–'+burn.high+' kcal at different effort levels. Your actual burn can fall outside that range.</p><small>Based on body weight, exercise type and active time. Rest is excluded.</small></div>':''
 root.innerHTML='<main class="finish">'+icon(log?'trophy':'activity')+'<h1>'+(log?'Workout logged':'Workout ended')+'<span>.</span></h1><p>'+esc(result.title)+' · '+clock(result.time)+(result.estimated?' estimated active time':' active time')+'</p><p>'+result.sets+' sets finished · '+result.skips+' skipped</p>'+energy+trainingXP.summary(result,state.history)+
 (result.estimated?'<p class="hint">For sets you finished without the timer, we used the planned duration or three seconds per rep. Start the timer to record your actual time.</p>':'')+
 (result.calisLevel?cta('nav:calis','Back to calisthenics'):cta(state.profile?'nav:plan':'routines',state.profile?'Back to my plan':'Browse routines'))+'</main>'
}
function go(to){
 if(page==='workout')pause()
 prior=page;page=to;render()
}
function render(keep=false){
 document.title=page==="workout"?"Formset • Workout":"Formset"
 const y=window.scrollY, scrollX=$('.chipRow')?.scrollLeft||0
 closeDialog()
 ;({setup,plan,library,routine,progress,profile,food,workout,finish,calis:()=>calisthenics(),builder:()=>hasDiet()?mealBuilder():chooseDiet()})[page]()
 if(keep&&$('.chipRow'))$('.chipRow').scrollLeft=scrollX
 if($('.day.selected')){const el=$('.day.selected'), parent=$('.days'); parent.scrollLeft=el.getBoundingClientRect().left-parent.getBoundingClientRect().left-(parent.clientWidth-el.offsetWidth)/2}
 window.scrollTo(0,keep?y:0)
}
function leaveWorkout(){
 pause()
 if(!state.active)return
 openDialog('Leave workout?','<p>Save your place to resume later on this device.</p>'+cta("saveLeave","Save and leave","check")+'<button data-a="discard" class="link danger">Discard workout</button>')
}
function leave(discard){
 if(discard)state.active=null
 playing=false;save();go(state.profile?'plan':'library')
}
function resetFilters(){maxCards=60;format=experience=lengthFilter='all';query='';savedOnly=false;filter='All';gear='all'}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const [a,v,k]=b.dataset.a.split(':')
 switch(a){
 case 'select':readFields();draft[v]=['days','minutes'].includes(v)?+k:k;render(true);$('[data-a="select:'+v+':'+k+'"]')?.focus({preventScroll:true});break
 case 'unit':readFields();units=v;render(true);break
 case 'prevStep':step=0;render();break
 case 'browse':readFields();libraryMode='moves';resetFilters();go('library');break
 case 'returnSetup':go('setup');break
 case 'nav':go(v);break
 case 'day':state.day=day=+v;save();render(true);break
 case 'edit':draft={...blank,...state.profile};step=0;go('setup');break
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
 case 'filter':maxCards=60;filter=(libraryMode==='routines'?routineFocus:focusGroups)[+v];render(true);break
 case 'mode':libraryMode=v;resetFilters();render();break
 case 'routines':libraryMode='routines';resetFilters();go('library');break
 case 'routine':activeRoutine=+v;restore=window.scrollY;go('routine');break
 case 'more':maxCards+=60;showCards();break
 case 'burnToggle':state.profile.hideBurn=!state.profile.hideBurn;save();render(true);break
 case 'height':openHeight();break
 case 'bodyFat':openBodyFat();break
 case 'dailyCalories':go('food');break
 case 'autoBudget':openAutoBudget();break
 case 'remix':previewWeek();break
 case 'useWeek':useWeek();break
 case 'customize':customizeWorkout();break
 case 'setupCalories':editFood(true);break
 case 'foodEdit':editFood();break
 case 'mealChat':mealChat.open();break
 case 'nextMenu':menuSeed++;render(true);break
 case 'prompt':askCoach(coachPrompts[+v]);break
 case 'chatClear':clearCoach();render(true);break
 case 'start':
 case 'practice':
   pendingCalis=null
   pendingPractice=a==='practice'?v:null
   requestWorkout()
   break
 case 'replace':startWorkout();break
 case 'resume':pendingCalis=pendingPractice=null;go('workout');break
 case 'leave':leaveWorkout();break
 case 'discard':leave(true);break
 case 'saveLeave':leave(false);break
 case 'timer':toggleTimer();break
 case 'done':completeSet(false);break
 case 'skip':completeSet(true);break
 case 'skipRest':advance();break
 case 'erase':openDialog("Clear my data?",'<p>This permanently removes your profile, saved exercises and workout history from this device.</p>'+cta('eraseYes','Clear everything','trash-2','warning')+cta('close','Cancel','','subtle'));break
 case 'eraseYes':clearCoach();menuSeed=0;pendingCalis=pendingPractice=null;result=null;state={profile:null,history:[],saved:[],day:0,active:null};save();draft={...blank};program=[];step=0;day=0;resetFilters();go('setup');break
 }
})
window.formsetBack=()=>{
 if(modal){closeDialog();return true}
 if(page==='workout')leaveWorkout()
 else if(page==='setup'&&step){step=0;render()}
 else if(page==='setup'&&state.profile)go('profile')
 else if(page==='builder')go('food')
 else if(page==='calis')go(prior==='library'||!state.profile?'library':'plan')
 else if(page==='routine'){go('library');window.scrollTo(0,restore)}
 else if(page!=='setup'&&page!=='plan')go(state.profile?'plan':'setup')
 else return false
 return true
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal)window.formsetBack()})
render()
