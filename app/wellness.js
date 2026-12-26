// Food preferences stay in the local profile. Coach questions stay in memory only.
const diets={vegetarian:'Veg',nonveg:'Non-veg',all:'Mixed',vegan:'Vegan'}
const dietChoices={
 vegetarian:['salad','Includes dairy. No eggs, meat or fish.'],
 nonveg:['fish','Chicken or fish at both lunch and dinner.'],
 all:['cooking-pot','One veg and one non-veg main each day.'],
 vegan:['leaf','Plant foods only, without dairy or eggs.']
}
function chooseDiet(){
 shell('<section class="dietChooser">'+mark('utensils','Food coach')+
 '<h1>What do you eat<span>?</span></h1><p>Pick a preference for your meals and coach tips. You can change it anytime.</p>'+
 '<div class="dietChoices">'+Object.entries(dietChoices).map(([id,[symbol,hint]])=>
 '<button type="button" data-diet="'+id+'"><span class="dietIcon">'+icon(symbol)+'</span>'+
 '<span><b>'+diets[id]+'</b><small>'+hint+'</small></span>'+icon('chevron-right')+'</button>').join('')+
 '</div><p class="dietLocal">'+icon('lock-keyhole')+'Saved on this device</p></section>')
 $('.dietChoices').onclick=e=>{
   const choice=e.target.closest('[data-diet]')
   if(!choice)return
   state.profile.diet=choice.dataset.diet
   state.profile.dietConfirmed=true
   clearCoach();menuSeed=0;save();render()
 }
}
const references={range:'Both tables · show a range',female:'Female reference',male:'Male reference'}
const activities={low:'Inactive · ordinary daily tasks',light:'Low active · some extra movement',moderate:'Active · regular exercise',high:'Very active · demanding daily activity'}
const coachPrompts=['After a workout','How much protein?','Sources of fiber','Vitamin B12','Budget meals']
let menuSeed=0,conversation=[]
function clearCoach(){conversation=[]}
function editFood(setup=false){
 const p=state.profile,adult=p.age>=18
 const select=(key,title,labels)=>'<label>'+title+'<select name="'+key+'">'+selectOptions(labels,p[key])+'</select></label>'
 openDialog(setup?'Daily calories':'Food preferences','<form id="foodOptions">'+select('diet','Meal preference',diets)+
 (adult?'<label class="consent"><input type="checkbox" name="adult" '+(setup||p.nutritionMode==='adult'?'checked':'')+'>Show my daily estimates</label>'+
 '<p class="hint">For healthy adults. Keep this off during pregnancy, while nursing or if you need a medical diet.</p>'+
 '<div id="formula">'+select('reference','Nutrition reference',{'':'Choose a reference',...references})+
 '<p class="hint">This choice is separate from gender. Choose both tables to see a range.</p>'+
 select('activity','Usual activity including workouts',{'':'Choose your activity',...activities})+'</div>':
 '<p class="hint">Growing teens get meal ideas without daily number targets.</p>')+
 '<button type="submit" class="action">Save preferences'+icon('check')+'</button></form>')
 if(adult){
   const form=$('#foodOptions')
   const refresh=()=>{
     $('#formula').hidden=!form.elements.adult.checked
     for(const id of ['reference','activity'])form.elements[id].required=form.elements.adult.checked
   }
   form.elements.adult.onchange=refresh;refresh()
 }
}
function saveFoodOptions(form){
 const p=state.profile
 p.diet=form.elements.diet.value;p.dietConfirmed=true
 p.nutritionMode=p.age>=18&&form.elements.adult.checked?'adult':'general'
 if(p.nutritionMode==='adult'){
   p.reference=form.elements.reference.value;p.activity=form.elements.activity.value
 }else{delete p.reference;delete p.activity}
 clearCoach();menuSeed=0;save();render()
}
const fmt=n=>n.toLocaleString('en-US')
const rangeText=([low,high])=>fmt(low)+(high!==low?'–'+fmt(high):'')
function targetsView(t){
 const p=state.profile
 if(!t.enabled){
  const adult=p.age>=18,requested=p.nutritionMode==='adult'
  const heading=!adult?'Meal ideas for teens':requested?'Daily estimates unavailable':'Set up daily calories'
  const message=adult&&!requested?'See calories, protein, carbs, fat, fiber and vitamins. Food settings are saved separately on each device.':t.reason
  return '<section class="daily general">'+mark(adult?'flame':'salad',adult?'Daily nutrition':'Daily guidance')+
   '<h2>'+heading+'</h2><p>'+esc(message)+'</p>'+
   (adult?cta(requested?'foodEdit':'setupCalories',requested?'Check food settings':'Set up calories','sliders-horizontal')+
    (requested?'<button class="link reviewProfile" data-a="nav:profile">Review profile'+icon('arrow-right')+'</button>':''):'')+
   '<div class="plateTip"><h3>Build a balanced plate</h3><p>'+esc(t.explanation)+'</p></div></section>'
 }
 return '<section class="daily">'+mark('flame','Estimated daily energy')+'<strong>'+rangeText(t.calories)+' <span>kcal</span></strong><div class="macros">'+
 [['protein','Protein',p.diet==='vegan'||p.diet==='vegetarian'?'leaf':'egg-fried'],['carbs','Carbs','wheat'],['fat','Fat','circle-dot'],['fiber','Fiber','leaf']].map(([key,title,i])=>'<div>'+icon(i)+'<span>'+title+'</span><b>'+rangeText(t[key])+' g</b></div>').join('')+
 '</div><p class="hint">'+esc(t.explanation)+'</p></section>'+
 '<details class="micros"><summary>'+icon('apple')+'Vitamins & minerals'+icon('chevron-down')+'</summary>'+
 '<p class="hint">Daily reference amounts from the U.S. and Canadian Dietary Reference Intakes. These values describe usual intake over time.</p>'+
 t.micros.map(m=>'<div><b>'+esc(m.name)+'</b><strong>'+rangeText([m.low,m.high])+' '+esc(m.unit)+'</strong><small>'+esc(currentSources(m,p))+'</small></div>').join('')+'</details>'
}
function sampleMeals(t,diet){
 if(mealChat.active(mealChat.prefs()))return mealChat.sample(menuSeed)
 const rows=foodCoach.menu(t,diet,menuSeed+window.menuEngine.offset(state.profile)*2)
 const sum=k=>fmt(rows.reduce((n,m)=>n+m[k],0))
 return '<div class="between"><h2>Coach sample</h2><button class="link" data-a="nextMenu">'+icon('refresh-ccw')+'New sample</button></div>'+
 '<small>'+diets[diet]+' · Check ingredients for allergens.</small>'+
 rows.map((m,i)=>'<article><span>'+icon(['coffee','sun','moon','apple'][i])+'</span><div><div class="between"><h3>'+esc(m.title)+'</h3>'+(t.enabled?'<b>~'+fmt(m.kcal)+' kcal</b>':'')+'</div><p>'+esc(m.foods)+'</p>'+
 (t.enabled?'<small>'+m.protein+' g protein · '+m.carbs+' g carbs · '+m.fat+' g fat · '+m.fiber+' g fiber</small>':'')+'</div></article>').join('')+
 (t.enabled?'<div class="total"><b>Sample day · ~'+sum('kcal')+' kcal</b><p>'+sum('protein')+' g protein · '+sum('carbs')+' g carbs · '+sum('fat')+' g fat · '+sum('fiber')+' g fiber</p></div>':'')+
 '<p class="hint">These are meal ideas. Vary foods over the week.'+(t.enabled?' Approximate values use USDA food data. The sample may differ from your daily targets.':'')+(diet==='vegan'?' Include reliable sources of vitamin B12 such as fortified foods.':'')+'</p>'
}
function mealsView(t,diet){
 const {meals,foods,plan,active,number,energy,labels,totals}=mealData()
 if(!plan.length)return '<section class="meals">'+sampleMeals(t,diet)+'</section>'
 const hidden=plan.length-active.length
 return '<section class="meals savedMeals"><div class="between"><h2>'+mealWeek.dayName()+' meals</h2>'+mark('check','Saved')+'</div>'+
 '<small>Open Edit meals to change portions or swap foods.</small>'+
 (hidden?'<p class="hint">Foods outside your current preference are hidden and excluded from totals.</p>':'')+
 Object.entries(meals).map(([slot,title],i)=>{
   const rows=active.filter(row=>row.meal===slot)
   return '<article><span>'+icon(['coffee','sun','moon','apple'][i])+'</span><div><div class="between"><h3>'+title+'</h3>'+
     (rows.length?'<b>'+energy(totals(rows).kcal)+'</b>':'')+'</div><p>'+
     (rows.map(row=>esc(foods.get(row.id).name)+' ('+number(row.grams)+' g)').join(' · ')||'Empty')+'</p></div></article>'
 }).join('')+
 (active.length?'<div class="total"><b>Selected foods · '+energy(totals(active).kcal)+'</b>'+
  '<div class="mbNumbers">'+labels(totals(active))+'</div></div>':'')+
 '<p class="hint">These amounts describe the foods you selected. Portions and recipes vary. Check ingredients for allergens.</p>'+
 '<button class="link" id="viewSample">'+icon('book-open')+'Browse coach samples</button></section>'
}
function chatHTML(){
 return conversation.map(([q,a])=>'<div class="question">'+esc(q)+'</div><div class="answer">'+esc(a)+'</div>').join('')
}
function currentSources(m,p){
 if(!mealChat.limited(mealChat.prefs()))return foodCoach.sources(m,p.diet)
 const key=m.name.replace(/^Vitamin /,'')
 return mealData().pantry.filter(f=>f.vitamins.includes(key)).slice(0,3).map(f=>f.name).join(' · ')||'Check labels or ask a dietitian about sources that fit your choices.'
}
function filteredAdvice(q,p){
 const prefs=mealChat.prefs(),targets=nutritionTargets(p)
 if(!mealChat.active(prefs))return foodCoach.ask(q,targets,p.diet||'all')
 const key=/protein/i.test(q)?'protein':/carb/i.test(q)?'carbs':/fib[er]/i.test(q)?'fiber':/\bfats?\b/i.test(q)?'fat':''
 const vitamin=q.match(/\b(?:vitamin\s*|(?=b\d))(b(?:12|[1235679])|[acdek])\b/i)
 if(key||vitamin){
  const list=mealData().pantry.filter(f=>key?f[key]*f.grams/100>=({protein:5,carbs:15,fiber:2,fat:5})[key]:f.vitamins.includes(vitamin[1].toUpperCase()))
  const score=f=>(prefs.prefer.includes(f.id)?5:0)+(f.budget?1:0)
  const foods=list.sort((a,b)=>score(b)-score(a)).slice(0,4)
  if(!foods.length)return 'I couldn’t find a match in your food list. Check nutrition labels or consult a dietitian.'
  return (targets.enabled&&key?'Your daily '+key+' estimate is '+rangeText(targets[key])+' g. ':'')+'Options that match your choices include '+foods.map(f=>f.name).join(' · ')+'. Check ingredients before eating.'
 }
 if(targets.enabled&&/calori|kcal/i.test(q))return 'Your estimated daily energy is '+rangeText(targets.calories)+' kcal. Usual workouts are included.'
 const {plan,error}=mealChat.make(menuSeed)
 if(error)return error
 const slot=/after|dinner/i.test(q)?'dinner':/lunch/i.test(q)?'lunch':/before|snack/i.test(q)?'snack':'breakfast'
 return 'For a '+slot+' idea, try '+plan.filter(r=>r.meal===slot).map(r=>window.foodRules.label(r.id)).join(' · ')+'. Use Plan with chat to change ingredients.'
}
function askCoach(question){
 const q=question.trim().slice(0,300)
 if(!q)return
 const p=state.profile
 const warning=foodCoach.caution(q)
 if(!warning&&/\b(?:can['’]?t|cannot|can eat|avoid|don['’]?t|no|only|allerg\w*|intoleran\w*|exclude|replace|swap|instead|include|prefer|i (?:like|have|eat)|plan (?:a|my|the|for)|(?:more|extra|high) (?:protein|fiber|fibre)|meal plan|build (?:my|a)|without|remove)\b/i.test(q)){
  $('#askForm').reset();mealChat.open(q);return
 }
 conversation.push([q,warning||mealChat.fact(q,mealChat.prefs())||filteredAdvice(q,p)])
 conversation=conversation.slice(-8)
 const box=$('#chatLog')
 box.innerHTML=chatHTML();box.scrollTop=box.scrollHeight
 $('#askForm').reset();$('#clearChat').hidden=false
 box.scrollIntoView({block:'nearest'})
}
function hasDiet(){
 const p=state.profile
 return !!p&&Object.prototype.hasOwnProperty.call(diets,p.diet)&&(p.diet!=='all'||p.dietConfirmed)
}
function food(){
 const p=state.profile
 // Older installations used 'all' even if the user never picked a diet.
 if(!hasDiet())return chooseDiet()
 const diet=p.diet,t=nutritionTargets(p)
 shell('<div class="between foodHead"><h1>Food coach<span>.</span></h1><button class="link" type="button" data-a="foodEdit" aria-label="Edit food preferences">'+icon('sliders-horizontal')+'Edit</button></div>'+
 '<p class="under">'+diets[diet]+' meals · '+(t.enabled?'Daily estimates':p.age>=18?'General guidance':'Meal ideas')+'</p>'+
 mealChat.entry()+mealWeek.controls()+'<div class="foodShortcuts"><button data-a="autoBudget">'+icon('sparkles')+'Auto budget</button>'+
 '<button data-a="nav:builder">'+icon('cooking-pot')+(state.mealPlan?.length?'Edit meals':'Meal builder')+'</button>'+
 '<button data-a="bodyFat">'+icon('ruler')+'Body fat</button></div>'+
 '<p class="hint autoHint">'+(state.mealPlan?.length?'Auto budget previews a new menu for '+mealWeek.dayName()+'.':'Auto budget fills '+mealWeek.dayName()+' with four lower-cost meals.')+'</p>'+
 '<div class="foodGrid"><div>'+targetsView(t)+
 '</div>'+mealsView(t,diet)+
 '<section class="coach"><div class="between"><h2>'+icon('sparkles')+'Ask the coach</h2><button class="link" data-a="chatClear" id="clearChat" '+(!conversation.length?'hidden':'')+'>Clear</button></div>'+
 '<p class="hint">Offline AI matches short food questions to built-in guidance. It can misinterpret questions. For medical advice, ask a clinician.</p>'+
 '<div class="prompts">'+coachPrompts.map((x,i)=>'<button data-a="prompt:'+i+'">'+esc(x)+'</button>').join('')+'</div>'+
 '<div id="chatLog" role="log" aria-live="polite">'+chatHTML()+'</div>'+
 '<form id="askForm"><input name="question" aria-label="Ask a food question" placeholder="What should I eat before training?" maxlength="300" required autocomplete="off"><button type="submit" aria-label="Send question">'+icon('send')+'</button></form></section>'+
 '</div>')
 mealWeek.bind()
 const sample=$('#viewSample')
 if(sample)sample.onclick=()=>{
   openDialog('Meal ideas','<p class="hint">Browsing samples leaves your saved meals unchanged.</p><div class="meals" id="coachExample"></div>')
   const display=$('#coachExample')
   function refresh(){
     display.innerHTML=sampleMeals(t,diet)
     // Keep the saved menu in place while browsing examples in the dialog.
     display.querySelector('[data-a="nextMenu"]').onclick=event=>{
       event.stopPropagation();menuSeed++;refresh()
     }
   }
   refresh()
 }
 const chat=$('#chatLog');chat.scrollTop=chat.scrollHeight
}
