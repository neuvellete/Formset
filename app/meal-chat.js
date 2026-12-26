'use strict'
// Keep drafts and messages inside the dialog. Only confirmed food IDs and
// the exact menu the user reviewed are saved. A closed dialog discards drafts.
const mealChat=(()=>{
 const rules=window.foodRules, engine=window.menuEngine
 const prefs=()=>rules.clean(state.foodPrefs)
 const active=p=>!!(p.avoid.length||p.prefer.length||p.only.length||p.focus)
 const limited=p=>!!(p.avoid.length||p.only.length)
 const make=(seed,p=prefs())=>engine.make(state.profile,p,seed)
 const pantry=new Map(window.formsetPantry.map(f=>[f.id,f]))
 const titles={breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snack:'Snack'}
 const symbols=['coffee','sun','moon','apple']
 // Answer a serving question without treating it as an instruction to
 // change the user's preferences. Always include the serving basis.
 function fact(q,p){
  const m=q.trim().toLowerCase().replace(/[?.!]$/,'').match(/^(?:(?:how (?:many|much)|what(?:'s| is| are) the)\s+)?(?:calories|kcal|protein|fat|carbs|carbohydrates|fiber|fibre|nutrition|macros)\s+(?:is |are )?(?:in|for|of)\s+(?:(\d+(?:\.\d+)?)\s*(g|grams?)?\s*)?(?:a |an |one )?([a-z ]+)$/)
  if(!m)return ''
  const parsed=rules.parse('I prefer '+m[3])
  if(parsed.blocked||parsed.prefs.prefer.length!==1)return 'Ask about one food at a time, such as “protein in 100 g dal”.'
  const food=pantry.get(parsed.prefs.prefer[0])
  if(!engine.allowed(state.profile,p,food))return 'This food is outside your current choices. I’ll keep it out of your menu.'
  const grams=m[1]?Number(m[1])*(m[2]?1:food.grams):food.grams
  if(grams<0.1||grams>5000)return 'Please check the portion in grams.'
  const amount=k=>Number((food[k]*grams/100).toFixed(1))
  return food.name+' ('+Number(grams.toFixed(1))+' g) has about '+Math.round(amount('kcal'))+' kcal, '+amount('protein')+' g protein, '+amount('carbs')+' g carbs, '+amount('fat')+' g fat and '+amount('fiber')+' g fiber. Actual recipes vary.'
 }
 function entry(){
  const p=prefs()
  return '<button type="button" class="mcLaunch" data-a="mealChat"><span class="mcSpark">'+icon('sparkles')+'</span><span><b>Plan with chat</b><small>'+
    esc(active(p)?rules.summary(p):'Try “I can’t eat eggs, but I like roti”')+'</small></span>'+icon('arrow-right')+'</button>'
 }
 function sample(seed){
  const {plan,warning,error}=make(seed)
  const header='<div class="between"><h2>Your meal ideas</h2><button class="link" data-a="nextMenu">'+icon('refresh-ccw')+'New sample</button></div>'
  if(error||!plan.length)return header+'<p>'+esc(error||'Try changing your food choices.')+'</p>'
  return header+'<small>'+esc(rules.summary(prefs()))+'</small>'+menu(plan)+
   (warning?'<p class="hint">'+esc(warning)+'</p>':'')+'<p class="hint">Check recipes and labels. Food choices cannot screen for allergens.</p>'
 }
 function menu(plan){
  const {number}=mealData(),targets=nutritionTargets(state.profile)
  const sums={kcal:0,protein:0,carbs:0,fat:0,fiber:0}
  const html=Object.entries(titles).map(([key,title],i)=>{
   const rows=plan.filter(r=>r.meal===key)
   let kcal=0
   const text=rows.map(r=>{
    const food=pantry.get(r.id)
    for(const k of Object.keys(sums))sums[k]+=food[k]*r.grams/100
    kcal+=food.kcal*r.grams/100
    return esc(food.name)+' <span>('+number(r.grams)+' g)</span>'
   }).join(' · ')
   return '<article><span>'+icon(symbols[i])+'</span><div><div class="between"><h3>'+title+'</h3>'+
    (targets.enabled?'<b>~'+fmt(Math.round(kcal))+' kcal</b>':'')+'</div><p>'+text+'</p></div></article>'
  }).join('')
  return html+(targets.enabled?'<div class="mcTotals"><b>~'+fmt(Math.round(sums.kcal))+' kcal</b><span>'+
    ['protein','carbs','fat','fiber'].map(k=>Math.round(sums[k])+' g '+k).join(' · ')+'</span></div>':'')
 }
 function open(text=''){
  const original=prefs(),current=mealWeek.selected(),week=mealWeek.snapshot()
  let draft=original,scope='day',seed=mealWeek.nextSeed(),proposed=[],blocked=false
  const names=mealWeek.names
  openDialog('Plan with chat','<section class="mcScroll">'+
    '<p class="mcIntro">'+icon('lock-keyhole')+esc(diets[state.profile.diet])+' · Offline · Food choices stay on this device</p>'+
    '<div id="mcLog" role="log" aria-live="polite"></div><div id="mcChoices"></div><div id="mcReview"></div></section>'+
    '<div class="mcBottom"><form id="mcForm"><input name="request" type="text" aria-label="Describe your food preferences" placeholder="No eggs, include roti…" maxlength="300" autocomplete="off" required>'+
    '<button type="submit" aria-label="Send meal request">'+icon('send')+'</button></form>'+
    '<small>Check labels and recipes for allergens. This tool can miss ingredients.</small></div>')
  const dialog=$('#mcForm').closest('dialog'),log=$('#mcLog'),choices=$('#mcChoices'),review=$('#mcReview')
  dialog.classList.add('mcDialog')
  const form=$('#mcForm'),input=form.elements.request
  function bubble(content,mine=false){
   const row=document.createElement('div')
   row.className=mine?'mcMine':'mcReply'
   row.textContent=content
   log.appendChild(row)
   while(log.children.length>16)log.firstElementChild.remove()
  }
  function showLatest(){log.lastElementChild?.scrollIntoView({block:'nearest'})}
  function renderChoices(){
   const changed=JSON.stringify(draft)!==JSON.stringify(original)
   choices.innerHTML='<div class="mcRules"><span>'+esc(active(draft)?rules.summary(draft):'Using your '+diets[state.profile.diet].toLowerCase()+' diet')+'</span>'+
     (active(draft)?'<button class="link" type="button" id="mcReset">Reset</button>':'')+'</div>'+
     (limited(draft)&&state.mealFoods?.length?'<small>Custom foods are hidden while exclusions or an only-list are active. I can’t check their ingredients.</small>':'')+
     (!blocked&&changed?'<button class="link mcSaveOnly" type="button" id="mcSaveOnly">Save choices without changing meals</button>':'')
   if($('#mcReset'))$('#mcReset').onclick=()=>{
    draft=rules.clean({});blocked=false
    bubble('Reset my food choices',true);bubble('You can save the reset or review a new menu using just your diet.')
    preview();showLatest()
   }
   if($('#mcSaveOnly'))$('#mcSaveOnly').onclick=()=>{
    savePrefs();save();render(true);toast('Saved food choices. Conflicting foods are hidden.')
   }
  }
  function savePrefs(){
   if(active(draft))state.foodPrefs=draft
   else delete state.foodPrefs
   clearCoach();menuSeed=0
  }
  function preview(){
   renderChoices()
   if(blocked){review.innerHTML='';return}
   const full=scope==='week',amount=full?7:1
   const choicesHTML='<div class="mcRange" role="group" aria-label="Menu length">'+
    ['day','week'].map((v,i)=>'<button type="button" data-mc-scope="'+v+'" aria-pressed="'+(scope===v)+'">'+(i?'7 days':names[current])+'</button>').join('')+'</div>'
   proposed=[]
   const warnings=new Set()
   let error=''
   for(let i=0;i<amount;i++){
    const item=make(seed+i,draft)
    if(item.error||!item.plan?.length){error=item.error||'I need more food options for a full menu.';break}
    if(item.warning)warnings.add(item.warning)
    proposed.push({seed:seed+i,plan:item.plan})
   }
   const saved=full?week.filter(w=>w.plan.length).length:week[current].plan.length?1:0
   const note=saved?'This replaces '+(full?saved+' saved day'+(saved>1?'s':''):names[current]+'’s meals')+', including portion edits and hidden foods.':'You can edit portions and swap foods after saving.'
   const apply=(saved?'Replace ':'Save ')+(full?'all 7 days':names[current])
   review.innerHTML=choicesHTML+(error?'<p class="mcNotice" role="alert">'+esc(error)+'</p>':
    '<div class="between mcPreviewHead"><b>Menu preview</b><button class="link" type="button" id="mcMore">'+icon('refresh-ccw')+'Another menu</button></div>'+
    [...warnings].map(t=>'<p class="mcNotice">'+esc(t)+'</p>').join('')+
    proposed.map(({plan},i)=>{
     const body='<div class="mcMeals">'+menu(plan)+'</div>'
     return full?'<details><summary>'+names[i]+'<span>'+esc(pantry.get(plan[0].id).name)+'</span>'+icon('chevron-down')+'</summary>'+body+'</details>':body
    }).join('')+
    '<p class="mcNote">'+note+' Your food choices will also apply to future menus.</p>'+
    '<button id="mcApply" class="action" type="button">'+apply+icon('check')+'</button>')
   for(const b of review.querySelectorAll('[data-mc-scope]'))b.onclick=()=>{scope=b.dataset.mcScope;preview()}
   if(error)return
   $('#mcMore').onclick=()=>{seed+=amount;preview()}
   $('#mcApply').onclick=()=>{
    savePrefs()
    if(full)mealWeek.saveWeek(proposed,current,week)
    else mealWeek.saveDay(proposed[0].plan,proposed[0].seed)
    go('builder');toast(full?'Saved your meal week':'Saved '+names[current]+' meals')
   }
  }
  function send(value){
   const q=value.trim()
   if(!q)return
   form.reset()
   bubble(q,true)
   const caution=foodCoach.caution(q)
   const answer=caution||fact(q,draft)
   if(answer){
    bubble(answer)
    if(caution){blocked=true;renderChoices();review.innerHTML=''}
    input.blur();showLatest();return
   }
   const parsed=rules.parse(q,draft)
   blocked=parsed.blocked
   if(!blocked){
    if(parsed.scope)scope=parsed.scope
    if(!parsed.changed&&proposed.length)seed+=scope==='week'?7:1
    draft=parsed.prefs
   }
   bubble(parsed.changed?(draft.focus?'I’ll favor foods with more '+draft.focus+' while keeping your portion guidance.':'I’ve updated the food choices below. You can adjust them again before saving.'):parsed.message||'Tell me what you would like to change.')
   preview()
   input.blur()
   if(blocked)showLatest()
   else log.lastElementChild.scrollIntoView({block:"start"})
  }
  form.onsubmit=e=>{e.preventDefault();send(input.value)}
  bubble('Tell me what to leave out and what you have at home. I can plan a day or a week, or answer questions like “protein in 2 rotis”.')
  renderChoices()
  review.innerHTML='<div class="mcIdeas">'+['No eggs, include roti','I like dal and rice','No dairy','More protein','More fiber','Plan my week'].map(s=>'<button type="button">'+s+'</button>').join('')+'</div>'+
    '<button id="mcDay" class="action" type="button">Build '+names[current]+' meals'+icon('arrow-right')+'</button>'
  for(const b of review.querySelectorAll('.mcIdeas button'))b.onclick=()=>send(b.textContent)
  $('#mcDay').onclick=()=>{scope='day';preview()}
  if(text)send(text)
 }
 return {prefs,active,limited,make,entry,open,sample,fact}
})()
