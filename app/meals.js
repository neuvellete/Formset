'use strict'

// The active day keeps its original storage keys, so existing single-day menus
// and saved portions are preserved. Other days are keyed Monday (0) to Sunday (6).
const mealWeek=(()=>{
 const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
 function today(){return (new Date().getDay()+6)%7}
 function selected(){
   if(Number.isInteger(state.mealDay)&&names[state.mealDay])return state.mealDay
   return today()
 }
 function snapshot(){
   const day=selected()
   return names.map((_,i)=>{
     const entry=i===day?{plan:state.mealPlan,seed:state.budgetSeed}:state.mealWeek?.[i]
     return {plan:Array.isArray(entry?.plan)?entry.plan:[],seed:entry?.seed}
   })
 }
 function store(week,day){
   state.mealDay=day
   state.mealWeek={}
   week.forEach((entry,i)=>{
     if(i!==day&&entry.plan.length)state.mealWeek[i]=entry
   })
   const {plan,seed}=week[day]
   state.mealPlan=plan
   if(plan.length&&Number.isSafeInteger(seed))state.budgetSeed=seed
   else delete state.budgetSeed
   save()
 }
 function nextSeed(){
   return Math.max(-1,...snapshot().map(entry=>Number.isSafeInteger(entry.seed)?entry.seed:-1))+1
 }
 // Aggregate tenths of a gram to match the portion input's precision.
 function quantities(rows){
   const amounts=new Map()
   for(const row of rows){
     if(!row?.id||!Number.isFinite(row.grams)||row.grams<.1||row.grams>5000)continue
     amounts.set(row.id,(amounts.get(row.id)||0)+Math.round(row.grams*10))
   }
   return amounts
 }
 function saveDay(plan,seed){
   const week=snapshot(),day=selected()
   week[day]={plan,seed}
   for(const scope of [day,'week']){
     const checks=state.mealChecked?.[scope]
     if(!checks)continue
     const amounts=quantities(scope==='week'?week.flatMap(entry=>entry.plan):plan)
     for(const id of Object.keys(checks))if(checks[id]!==amounts.get(id))delete checks[id]
   }
   store(week,day)
   const strip=$('.mwStrip')
   if(strip)strip.innerHTML=stripHTML()
 }
 function forget(id){
   for(const entry of Object.values(state.mealWeek||{})){
     if(Array.isArray(entry?.plan))entry.plan=entry.plan.filter(r=>r?.id!==id)
   }
   if(state.mealChecked){
     for(const checks of Object.values(state.mealChecked))delete checks[id]
   }
 }
 function stripHTML(){
   const day=selected(),week=snapshot(),{foods}=mealData()
   return '<div class="mwHead"><b>'+names[day]+'</b><small>'+week.filter(e=>e.plan.length).length+' of 7 days saved</small></div>'+
    '<div class="mwDays" role="group" aria-label="Choose a meal day">'+
    week.map(({plan},i)=>{
      const filled=plan.length>0,hidden=filled&&!plan.some(row=>foods.has(row?.id))
      return '<button type="button" data-meal-day="'+i+'" aria-label="'+names[i]+(hidden?', hidden foods':filled?', saved meals':', empty')+'" aria-pressed="'+(day===i)+'">'+
       names[i].slice(0,3)+'<i class="'+(hidden?'mwHidden':filled?'mwFilled':'')+'"></i></button>'
    }).join('')+'</div>'
 }
 function controls(){
   return '<section class="mwWeek" aria-label="Meal planner"><div class="mwStrip">'+stripHTML()+'</div>'+
    '<div class="mwTools"><button type="button" data-plan-week>'+icon('calendar-days')+'Plan week</button>'+
    '<button type="button" data-shopping-list>'+icon('list-checks')+'Shopping list</button></div></section>'
 }
 function bind(){
   // Assign an existing single-day menu to the weekday of its first opening.
   if(state.mealDay!==selected()&&state.mealPlan?.length){state.mealDay=selected();save()}
   $('.mwStrip').onclick=e=>{
     const button=e.target.closest('[data-meal-day]')
     if(!button)return
     const day=Number(button.dataset.mealDay)
     if(day===selected())return
     store(snapshot(),day)
     render(true)
     $('[data-meal-day="'+day+'"]').focus({preventScroll:true})
   }
   $('[data-plan-week]').onclick=planWeek
   $('[data-shopping-list]').onclick=shopping
 }
 function saveWeek(proposed,day,week){
   // Only invalidate checkmarks for the replaced menus.
   if(state.mealChecked){
     delete state.mealChecked.week
     week.forEach((entry,i)=>{if(entry!==proposed[i])delete state.mealChecked[i]})
   }
   store(proposed,day)
 }
 function planWeek(){
   const week=snapshot(),day=selected(),{meals,foods,number}=mealData()
   const saved=week.filter(e=>e.plan.length).length
   const partial=saved>0&&saved<7
   let next=nextSeed(),replace=saved===7
   openDialog('Plan your week',
    '<div class="mwDialog"><p>'+esc(diets[state.profile.diet])+' · Three budget meals and a snack each day. Tap a day to preview the foods.</p>'+
    (partial?'<label class="mwChoice"><input type="checkbox" id="mwOverwrite">Replace saved days too</label>':'')+
    '<p id="mwDecision" aria-live="polite"></p>'+
    '<div id="mwMenu"></div>'+
    '<button type="button" class="link" id="mwReroll">'+icon('refresh-ccw')+'Different menu</button>'+
    '<p class="hint">Example portions. Prices vary. Check ingredients for allergens and adjust meals to suit your needs.</p>'+
    '<div class="mwActions"><button type="button" class="action" id="mwApply"></button>'+
    cta('close','Cancel','','subtle')+'</div></div>')
   let proposed
   function preview(){
     let seed=next,problem=""
     const notes=new Set()
     proposed=week.map(entry=>{
       if(entry.plan.length&&!replace)return entry
       const {plan,error,warning}=mealChat.make(seed)
       if(error||!plan.length)problem=error||'Adjust your food choices first.'
       if(warning)notes.add(warning)
       return {plan,seed:seed++}
     })
     $('#mwApply').disabled=!!problem
     if(problem){
       $('#mwDecision').textContent=problem
       $('#mwMenu').innerHTML='<button type="button" class="link" data-a="mealChat">Review food choices</button>'
       return
     }
     $('#mwDecision').textContent=replace?
      'This will replace every saved day, including portion edits and hidden foods. Custom labels stay saved.':
      partial?'Only empty days will change. Days with saved or hidden foods stay as they are.':'Save seven editable menus from Monday to Sunday.'
     if(notes.size)$('#mwDecision').textContent+=' '+[...notes].join(' ')
     $('#mwDecision').classList.toggle('mwWarning',replace||!!notes.size)
     $('#mwApply').textContent=replace?'Replace all 7 days':partial?'Fill empty days':'Save week'
     $('#mwMenu').innerHTML=proposed.map((entry,i)=>{
       const keep=entry===week[i]
       const rows=entry.plan.filter(row=>foods.has(row?.id))
       const summary=rows.filter(r=>r.meal==='breakfast').slice(0,2)
       return '<details><summary><span>'+names[i]+'</span><small>'+
        (keep?'Keep saved':summary.map(r=>esc(foods.get(r.id).name)).join(' · '))+
        '</small>'+icon('chevron-down')+'</summary>'+
        Object.entries(meals).map(([slot,title])=>'<p><b>'+title+'</b> '+
          (rows.filter(r=>r.meal===slot).map(r=>number(r.grams)+' g '+esc(foods.get(r.id).name)).join(', ')||'—')+'</p>').join('')+
        (rows.length<entry.plan.length?'<p>Hidden foods stay saved.</p>':'')+'</details>'
     }).join('')
   }
   if(partial)$('#mwOverwrite').onchange=e=>{replace=e.target.checked;preview()}
   $('#mwReroll').onclick=()=>{next++;preview()}
   $('#mwApply').onclick=()=>{
     saveWeek(proposed,day,week)
     closeDialog();go('builder');toast('Saved your meal week')
   }
   preview()
 }
 function shopping(){
   const week=snapshot(),day=selected(),{foods,number}=mealData()
   let scope='week'
   openDialog('Shopping list','<div class="mwDialog">'+
     '<div class="mwRange" role="group" aria-label="Shopping period">'+
     '<button type="button" data-shop-range="week">Full week</button>'+
     '<button type="button" data-shop-range="'+day+'">'+names[day]+'</button></div>'+
     '<p class="hint">Amounts match the foods as listed, including cooked weights. Check what you already have before buying.</p>'+
     '<div class="between mwProgress"><b id="mwCount" aria-live="polite"></b>'+
     '<button class="link" type="button" id="mwReset">Uncheck all</button></div>'+
     '<div id="mwList"></div>'+cta('close','Done','check')+'</div>')
   const list=$('#mwList'),count=$('#mwCount')
   function update(){
     const checked=list.querySelectorAll('input:checked').length,total=list.querySelectorAll('input').length
     count.textContent=total?checked+' of '+total+' checked':'No items'
     $('#mwReset').hidden=!checked
   }
   function show(){
     for(const button of document.querySelectorAll('[data-shop-range]'))
       button.setAttribute('aria-pressed',scope===button.dataset.shopRange)
     const rows=scope==='week'?week.flatMap(entry=>entry.plan):week[day].plan
     const hidden=rows.some(row=>!foods.has(row?.id))
     const amounts=quantities(rows.filter(row=>foods.has(row?.id)))
     const checks=state.mealChecked?.[scope]||{}
     const entries=[...amounts].sort(([a],[b])=>foods.get(a).name.localeCompare(foods.get(b).name,'en'))
     list.innerHTML=(hidden?'<p>Foods hidden by your choices are excluded.</p>':'')+
       (entries.length?entries.map(([id,amount])=>{
         const food=foods.get(id)
         return '<label><input type="checkbox" data-shopping-id="'+esc(id)+'" value="'+amount+'"'+
           (checks[id]===amount?' checked':'')+'><span>'+esc(food.name)+'</span><b>'+number(amount/10)+' g</b></label>'
       }).join(''):'<p>Add a food or use Auto budget to start your list.</p>')
     update()
   }
   for(const button of document.querySelectorAll('[data-shop-range]'))
     button.onclick=()=>{scope=button.dataset.shopRange;show()}
   list.onchange=e=>{
     const input=e.target,id=input.dataset.shoppingId
     if(!id)return
     state.mealChecked??={}
     const checks=state.mealChecked[scope]??={}
     if(input.checked)checks[id]=Number(input.value)
     else delete checks[id]
     save();update()
   }
   $('#mwReset').onclick=()=>{delete state.mealChecked[scope];save();show()}
   show()
 }
 return {saveDay,saveWeek,selected,snapshot,names,controls,bind,forget,nextSeed,dayName:()=>names[selected()]}
})()
