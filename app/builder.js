'use strict'

// Both Food and the editor read the same saved rows and hide incompatible items.
function mealData(){
 const meals={breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snack:'Snack'}
 const macros={protein:'Protein',carbs:'Carbs',fat:'Fat',fiber:'Fiber'}
 const diet=state.profile.diet||'all'
 const custom=Array.isArray(state.mealFoods)?state.mealFoods.filter(f=>f&&/^custom[0-9]+$/.test(f.id)&&
   typeof f.name==='string'&&Array.isArray(f.vitamins)&&['kcal',...Object.keys(macros)].every(k=>Number.isFinite(f[k]))):[]
 const choices=mealChat.prefs()
 const allowed=f=>window.menuEngine.allowed(state.profile,choices,f)
 const pantry=[...custom,...window.formsetPantry].filter(allowed)
 const foods=new Map(pantry.map(f=>[f.id,f]))
 const vitamins=[...new Set(pantry.flatMap(f=>f.vitamins))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
 const valid=g=>Number.isFinite(g)&&g>=0.1&&g<=5000
 // Keep foods from a different diet out of the view and all sums, but preserve them for later.
 const plan=Array.isArray(state.mealPlan)?state.mealPlan.filter(row=>row&&Object.prototype.hasOwnProperty.call(meals,row.meal)&&valid(row.grams)):[]
 const number=n=>Number(n.toFixed(1)).toLocaleString('en-US')
 const energy=n=>Math.round(n).toLocaleString('en-US')+' kcal'
 const labels=(values)=>Object.keys(macros).map(k=>'<span>'+macros[k]+' <b>'+number(values[k])+' g</b></span>').join('')
 function totals(rows){
   const sum={kcal:0,protein:0,carbs:0,fat:0,fiber:0}
   for(const row of rows){
     const food=foods.get(row.id)
     for(const key of Object.keys(sum))sum[key]+=food[key]*row.grams/100
   }
   return sum
 }
 const active=plan.filter(row=>foods.has(row.id))
 return {diet,meals,macros,custom,allowed,pantry,foods,vitamins,valid,plan,active,number,energy,labels,totals}
}

function openAutoBudget(){
 if(!hasDiet())return go('builder')
 const {meals,plan,foods}=mealData()
 let seed=mealWeek.nextSeed()
 const generate=()=>mealChat.make(seed)
 let {plan:rows,error,warning}=generate()
 if(error||!rows.length)return openDialog('Check food choices','<p>'+esc(error||'Try changing your choices.')+'</p>'+cta('mealChat','Plan with chat','sparkles'))
 function accept(){
   mealWeek.saveDay(rows,seed)
   go('builder')
 }
 if(!plan.length&&!warning)return accept()
 // A replacement requires confirmation, including when all old rows are hidden by a diet change.
 openDialog((plan.length?'Replace ':'Preview ')+mealWeek.dayName()+'?',
  (plan.length?'<p>This will replace all four meals, including hidden items and portion edits. Your custom food labels stay saved.</p>':'')+
  '<p id="mbWarning" class="mcNotice"></p>'+
  '<div id="mbCandidate" aria-live="polite"></div>'+
  '<button type="button" id="mbReroll" class="link">'+icon('refresh-ccw')+'Different menu</button>'+
  '<button type="button" id="mbReplace" class="action">Replace meals'+icon('check')+'</button>'+
  cta('close','Keep my meals','','subtle'))
 function showMenu(){
   $('#mbWarning').textContent=error||warning||''
   $('#mbReplace').textContent=plan.length?'Replace meals':'Save meals'
   $('#mbReplace').disabled=!!error||!rows.length
   $('#mbCandidate').innerHTML=Object.entries(meals).map(([id,title])=>
    '<div><b>'+title+'</b><p>'+rows.filter(row=>row.meal===id).map(row=>esc(foods.get(row.id).name)).join(' · ')+'</p></div>').join('')
 }
 $('#mbReroll').onclick=()=>{seed++;({plan:rows,error,warning}=generate());showMenu()}
 $('#mbReplace').onclick=accept
 showMenu()
}

function mealBuilder(){
 const {diet,meals,macros,custom,allowed,pantry,foods,vitamins,valid,plan,number,energy,labels,totals}=mealData()
 const groups={all:'All',...macros,vitamins:'Vitamins'}
 const minimum={protein:5,carbs:15,fat:5,fiber:3}
 let meal='breakfast',group='all',cheap=plan.length>0&&Number.isSafeInteger(state.budgetSeed),show=12
 const vitaminText=f=>f.vitamins.length?'Vitamin'+(f.vitamins.length>1?'s ':' ')+esc(f.vitamins.join(', ')):''
 shell('<div id="mealBuilder"><div class="between mbHead"><button class="link" data-a="nav:food">'+icon('arrow-left')+'Food coach</button>'+
 '<span>'+icon('utensils')+esc(diets[diet]||'Mixed')+'</span></div><h1>Meal builder<span>.</span></h1>'+
 mealChat.entry()+mealWeek.controls()+'<div class="mbLayout"><div class="mbPlan"><div class="mbAuto"><button type="button" data-a="autoBudget">'+icon('sparkles')+'Auto budget</button>'+
 '<span id="mbAutoHint"></span></div><section class="mbSummary" id="mbDay" aria-live="polite"></section>'+
 '<div class="mbTabs" role="group" aria-label="Choose a meal">'+Object.entries(meals).map(([k,v])=>
 '<button data-meal="'+k+'">'+v+'<small></small></button>').join('')+'</div>'+
 '<div id="mbSelected"></div></div>'+
 '<section class="mbBrowse"><div class="between"><h2 id="mbTarget"></h2>'+
 '<button data-affordable aria-pressed="false">'+icon('check')+'Budget</button></div>'+
 '<div class="mbSearchRow"><label class="search">'+icon('search')+'<input id="mbSearch" type="search" aria-label="Search foods" placeholder="Find a food…" autocomplete="off"></label>'+
 '<button data-custom-food '+(mealChat.limited(mealChat.prefs())?'hidden':'')+' aria-label="Add custom food from a label">'+icon('plus')+'Custom food</button></div>'+
 '<div class="mbFilters" role="group" aria-label="Choose a nutrient">'+Object.entries(groups).map(([k,v])=>
 '<button data-nutrient="'+k+'">'+v+'</button>').join('')+'</div>'+
 '<select id="mbVitamin" aria-label="Choose a vitamin" hidden><option value="">All vitamins</option>'+
 vitamins.map(v=>'<option value="'+esc(v)+'">Vitamin '+esc(v)+'</option>').join('')+'</select>'+
 '<div class="between mbGuide"><small id="mbCount" role="status"></small>'+
 '<button class="link" data-food-info>'+icon('info')+'How it works</button></div>'+
 '<div id="mbResults"></div></section></div></div>')

 mealWeek.bind()
 const container=$('#mealBuilder'),search=$('#mbSearch'),vitamin=$('#mbVitamin')
 function renderPlan(){
   const active=plan.filter(r=>foods.has(r.id))
   $('#mbAutoHint').textContent=plan.length?'Preview a new menu for '+mealWeek.dayName()+'.':'Fill '+mealWeek.dayName()+' with four budget meals.'
   const sources=vitamins.filter(v=>active.some(r=>foods.get(r.id).vitamins.includes(v)))
   const whole=totals(active),selected=active.filter(r=>r.meal===meal),part=totals(selected)
   $('#mbDay').innerHTML='<div class="between">'+mark('flame',mealWeek.dayName())+
     (plan.length?'<button data-clear-menu>Clear day</button>':'')+'</div>'+
     '<strong>'+energy(whole.kcal)+'</strong><div class="mbNumbers">'+labels(whole)+'</div>'+
     (plan.length&&Number.isSafeInteger(state.budgetSeed)?'<small>Example portions. Adjust to suit your needs and check for allergens. Local prices vary.</small>':'')+
     (sources.length?'<details class="mbSources"><summary>Vitamin sources · '+sources.length+'</summary>'+
       sources.map(v=>'<p><b>'+esc(v)+'</b> '+[...new Set(active.map(r=>foods.get(r.id)).filter(f=>f.vitamins.includes(v)).map(f=>esc(f.name)))].join(' · ')+'</p>').join('')+
       '<small>These foods contain the listed vitamins. Amounts depend on the portion and preparation.</small></details>':'')+
     (plan.length>active.length?'<small>Your diet or food choices hide some foods from totals.</small>':'')
   for(const button of container.querySelectorAll('[data-meal]')){
     button.setAttribute('aria-pressed',button.dataset.meal===meal)
     const rows=active.filter(r=>r.meal===button.dataset.meal)
     button.querySelector('small').textContent=rows.length?energy(totals(rows).kcal):'Empty'
   }
   $('#mbTarget').textContent='Add to '+meals[meal].toLowerCase()
   $('#mbSelected').innerHTML=selected.length?
    '<div class="mbPlate"><div class="between"><h3>'+meals[meal]+'</h3><b>'+energy(part.kcal)+'</b></div>'+
    '<div class="mbNumbers">'+labels(part)+'</div>'+
    selected.map(r=>{
     const f=foods.get(r.id),i=plan.indexOf(r)
     const swap=availableSwaps(i).length
     return '<div class="mbItem"><button data-edit-food="'+i+'" aria-label="Edit '+esc(f.name)+'">'+
       '<span><b>'+esc(f.name)+'</b><small>'+number(r.grams)+' g · '+energy(r.grams*f.kcal/100)+'</small></span>'+icon('settings-2')+'</button>'+
       (swap?'<button data-swap-food="'+i+'" aria-label="Swap '+esc(f.name)+'">'+icon('refresh-ccw')+'Swap</button>':'')+
       '<button data-remove-food="'+i+'" aria-label="Remove '+esc(f.name)+'">'+icon('trash-2')+'</button></div>'
    }).join('')+'</div>':''
 }
 function renderFoods(){
   for(const button of container.querySelectorAll('[data-nutrient]'))
     button.setAttribute('aria-pressed',button.dataset.nutrient===group)
   container.querySelector('[data-affordable]').setAttribute('aria-pressed',cheap)
   vitamin.hidden=group!=='vitamins'
   const words=search.value.trim().toLowerCase().split(/\s+/)
   const rows=pantry.filter(f=>{
     if(cheap&&!f.budget)return false
     if(group==='vitamins'&&(!f.vitamins.length||vitamin.value&&!f.vitamins.includes(vitamin.value)))return false
     if(minimum[group]&&(f[group]<minimum[group]||f[group]*f.grams/100<minimum[group]/2))return false
     const text=(f.name+' '+f.aliases+' '+vitaminText(f)).toLowerCase()
     return words.every(w=>text.includes(w))
   })
   if(minimum[group])rows.sort((a,b)=>b[group]*b.grams-a[group]*a.grams)
   else rows.sort((a,b)=>Number(b.budget)-Number(a.budget))
   $('#mbCount').textContent=rows.length+' food'+(rows.length===1?'':'s')+' · per portion'
   $('#mbResults').innerHTML=rows.slice(0,show).map(f=>{
     const v=totals([f])
     const detail=group==='vitamins'?vitaminText(f):minimum[group]?number(v[group])+' g '+groups[group].toLowerCase():
       number(v.protein)+' g protein · '+number(v.carbs)+' g carbs'
     return '<button class="mbPick" data-add-food="'+esc(f.id)+'"><span><b>'+esc(f.name)+'</b>'+
       '<small>'+esc(f.portion)+' · '+number(f.grams)+' g</small><small>'+energy(v.kcal)+' · '+detail+'</small></span>'+
       '<span aria-label="Add">'+icon('plus')+'</span></button>'
   }).join('')+(rows.length>show?'<button class="action subtle" data-more-food>Show more foods'+icon('chevron-down')+'</button>':'')||
    '<p class="mbEmpty">No matching foods. <button data-reset-food>Clear filters</button></p>'
 }
 function refresh(){show=12;renderFoods()}
 function savePlan(){
   mealWeek.saveDay(plan,state.budgetSeed)
   renderPlan()
 }
 function availableSwaps(index){
   const options=[],seen=new Set()
   // Seeds cycle through the available alternatives. Stop when the list repeats.
   for(let seed=0;seed<window.formsetPantry.length&&options.length<5;seed++){
     const next=window.budgetMeals.swap(state.profile,plan,index,seed)
     if(!next||seen.has(next.id))break
     seen.add(next.id)
     if(foods.has(next.id))options.push(next)
   }
   return options
 }
 function swapFood(index){
   const current=plan[index],old=foods.get(current.id)
   const options=availableSwaps(index)
   if(!options.length)return
   let selected=0
   openDialog('Swap food',
    '<p>'+meals[meal]+' · '+esc(old.name)+' · '+number(current.grams)+' g</p>'+
    '<div class="mbSummary" id="mbSwapPreview" aria-live="polite"></div>'+
    (options.length>1?'<button type="button" class="link" id="mbAnother">'+icon('refresh-ccw')+'Another option</button>':'')+
    '<button type="button" class="action" id="mbSwap">Use this food'+icon('check')+'</button>'+
    cta('close','Cancel','','subtle'))
   function preview(){
     const row=options[selected],food=foods.get(row.id),values=totals([row])
     $('#mbSwapPreview').innerHTML=mark('cooking-pot','Budget option')+
      '<h3>'+esc(food.name)+'</h3><p>'+number(row.grams)+' g · '+energy(values.kcal)+'</p>'+
      '<div class="mbNumbers">'+labels(values)+'</div>'
   }
   if(options.length>1)$('#mbAnother').onclick=()=>{selected=(selected+1)%options.length;preview()}
   $('#mbSwap').onclick=()=>{
     plan[index]=options[selected]
     closeDialog();savePlan()
     toast('Updated '+meals[meal].toLowerCase())
   }
   preview()
 }
 function portion(food,index){
   const entry=plan[index],editing=!!entry
   openDialog(food.name,'<form id="mealPortion">'+
     '<div class="mbServing"><p>'+esc(food.portion)+' · about '+number(food.grams)+' g'+(food.budget?' · Budget':'')+'</p>'+
     '<small>'+vitaminText(food)+'</small></div>'+
     '<div class="mbAmounts"><label>Meal<select name="slot">'+selectOptions(meals,meal)+'</select></label>'+
     '<label>Grams<input type="number" name="grams" min="0.1" max="5000" step="0.1" inputmode="decimal" value="'+(entry?.grams??food.grams)+'" required></label></div>'+
     '<div class="mbQuick" role="group" aria-label="Portion size">'+
     '<button type="button" data-step-grams="-1" aria-label="Remove half a portion">'+icon('minus')+'</button>'+
     ['½ portion','1 portion','2 portions'].map((v,i)=>
       '<button type="button" data-factor="'+[.5,1,2][i]+'">'+v+'</button>').join('')+
     '<button type="button" data-step-grams="1" aria-label="Add half a portion">'+icon('plus')+'</button></div>'+
     '<div class="mbSummary" id="mbPreview" aria-live="polite"></div>'+
     '<p class="hint">Approximate nutrition for this portion. Recipes vary. Check ingredients for allergens.</p>'+
     '<button class="action" type="submit">'+(editing?'Save changes':'Add food')+icon('check')+'</button>'+
     (custom.includes(food)?'<button data-forget type="button">Delete custom food</button>':'')+'</form>')
   const form=$('#mealPortion'),grams=form.elements.grams
   form.closest('dialog').classList.add('mbDialog')
   function preview(){
     const n=grams.valueAsNumber,ok=valid(n)&&grams.validity.valid
     for(const button of form.querySelectorAll('[data-step-grams]'))
       button.disabled=!ok||!valid(n+Number(button.dataset.stepGrams)*food.grams/2)
     for(const b of form.querySelectorAll('[data-factor]'))
       b.setAttribute('aria-pressed',n===Number((food.grams*b.dataset.factor).toFixed(1)))
     if(!ok){$('#mbPreview').textContent='Enter a portion from 0.1 to 5,000 grams with up to one decimal place.';return}
     const value=totals([{id:food.id,grams:n}])
     $('#mbPreview').innerHTML='<strong>'+energy(value.kcal)+'</strong><div class="mbNumbers">'+labels(value)+'</div>'
   }
   form.onclick=e=>{
     if(e.target.closest('[data-forget]')){forget(food);return}
     const step=e.target.closest('[data-step-grams]')
     if(step){
       grams.value=Number((grams.valueAsNumber+Number(step.dataset.stepGrams)*food.grams/2).toFixed(1))
       preview();return
     }
     const b=e.target.closest('[data-factor]');if(!b)return
     grams.value=Number((food.grams*b.dataset.factor).toFixed(1));preview()
   }
   grams.oninput=preview;preview()
   form.onsubmit=e=>{
     e.preventDefault()
     if(!form.reportValidity())return
     meal=form.elements.slot.value
     const row={id:food.id,grams:grams.valueAsNumber,meal}
     if(editing)plan[index]=row
     else plan.push(row)
     closeDialog();savePlan()
     toast((editing?'Updated ':'Added to ')+meals[meal].toLowerCase()+' · '+number(row.grams)+' g')
   }
 }
 function customFood(){
   if(mealChat.limited(mealChat.prefs()))return
   const kinds={plant:'Plant',dairy:'Dairy',egg:'Egg',meat:'Meat',fish:'Fish'}
   const choices=Object.fromEntries(Object.entries(kinds).filter(([type])=>allowed({type})))
   const facts={kcal:'Calories (kcal)',protein:'Protein (g)',carbs:'Carbs (g)',fat:'Fat (g)',fiber:'Fiber (g)'}
   openDialog('Custom food','<form id="mbCustom">'+
    '<p>Copy the values per 100 g from a package. Use a matching food type for your diet.</p>'+
    '<label>Food name<input name="foodName" required maxlength="64" autocomplete="off" placeholder="e.g. Roasted chana"></label>'+
    '<div class="mbAmounts"><label>Food type<select name="kind">'+selectOptions(choices,'plant')+'</select></label>'+
    Object.entries(facts).map(([k,v])=>'<label>'+v+'<input name="'+k+'" required type="number" min="0" max="'+(k==='kcal'?1000:100)+'" step="any" inputmode="decimal"></label>').join('')+
    '</div><label class="mbCheck"><input type="checkbox" name="budget">Budget food</label>'+
    '<button class="action" type="submit">Save and choose portion'+icon('arrow-right')+'</button></form>')
   const form=$('#mbCustom'),fields=form.elements
   fields.foodName.oninput=()=>fields.foodName.setCustomValidity('')
   form.onsubmit=e=>{
     e.preventDefault()
     const name=fields.foodName.value.trim()
     if(!name)fields.foodName.setCustomValidity('Enter a food name.')
     if(!form.reportValidity())return
     const food={id:'custom'+Date.now(),name,type:fields.kind.value,budget:fields.budget.checked,
       aliases:'custom',grams:100,portion:'Custom',vitamins:[]}
     for(const k of Object.keys(facts))food[k]=fields[k].valueAsNumber
     custom.push(food);state.mealFoods=custom;save()
     pantry.unshift(food);foods.set(food.id,food)
     group='all';vitamin.value='';cheap=false;search.value='';refresh()
     portion(food)
   }
 }
 function forget(food){
   openDialog('Delete custom food?','<p>This removes '+esc(food.name)+' from your foods and every saved day of the week.</p>'+
    '<button id="mbForget" class="action warning">Delete food</button>'+cta('close','Cancel','','subtle'))
   $('#mbForget').onclick=()=>{
     mealWeek.forget(food.id)
     custom.splice(custom.indexOf(food),1);state.mealFoods=custom
     pantry.splice(pantry.indexOf(food),1);foods.delete(food.id)
     for(let i=plan.length-1;i>=0;i--)if(plan[i].id===food.id)plan.splice(i,1)
     closeDialog();savePlan();refresh()
   }
 }
 container.onclick=e=>{
   const button=e.target.closest('button');if(!button)return
   const d=button.dataset
   if(d.meal){meal=d.meal;renderPlan()}
   if(d.nutrient){group=d.nutrient;vitamin.value='';refresh()}
   if('affordable' in d){cheap=!cheap;refresh()}
   if('resetFood' in d){cheap=false;group='all';search.value='';vitamin.value='';refresh()}
   if('moreFood' in d){show+=12;renderFoods()}
   if('customFood' in d)customFood()
   if(d.addFood)portion(foods.get(d.addFood))
   if('swapFood' in d)swapFood(Number(d.swapFood))
   if('editFood' in d)portion(foods.get(plan[d.editFood].id),Number(d.editFood))
   if('removeFood' in d){plan.splice(Number(d.removeFood),1);savePlan()}
   if('clearMenu' in d){
     openDialog('Clear '+mealWeek.dayName()+'?','<p>Remove all four meals, including foods hidden by your diet. Your preferences will stay the same.</p>'+
      '<button id="mbClear" class="action warning">Clear meals</button>'+cta('close','Cancel','','subtle'))
     $('#mbClear').onclick=()=>{plan.length=0;closeDialog();savePlan()}
   }
   if('foodInfo' in d)openDialog('Choosing foods',
    '<p>Pick a weekday. A bright dot marks a saved menu. Plan week can fill just your empty days. Shopping list totals foods across a day or the week.</p>'+
    '<p>Auto budget suggests a full day using affordable staples. Tap a food to edit its portion or Swap to review a lower-cost alternative. Replacing your day requires confirmation.</p>'+
    '<p>Tap a meal and pick a food. Set the portion or enter grams. Tap a saved food to change it or move it to another meal. Use Custom food to enter a package label.</p>'+
    '<p>Budget highlights common, lower-cost foods. Local prices vary. The nutrient filters use at least 5 g protein, 15 g carbs, 5 g fat or 3 g fiber per 100 g. A default portion must also supply at least half that amount. Results show the amount in each portion. Vitamin tags identify sources without measuring vitamin intake.</p>'+
    '<p>These estimates describe your selected foods only. They are approximate and do not set an intake goal. Check ingredients for allergens.</p>'+
    '<p>Your menu stays on this device until you change or clear it. Switching diets hides other foods and excludes them from the totals. Change your diet in Food coach.</p>')
 }
 search.oninput=refresh;vitamin.onchange=refresh
 renderPlan();renderFoods()
}
