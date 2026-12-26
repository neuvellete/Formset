// Build editable meals from the offline pantry. A restriction always takes
// precedence over a preference, including during a diet change or a reroll.
;(() => {
  'use strict'
  const pantry = new Map(window.formsetPantry.map(f => [f.id, f]))
  const words = s => s.split(' ')
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']
  const meat = words('chicken thigh drumstick carp tilapia sardines chickenCurry fishCurry goat beef mackerel tuna salmon cod prawns mussels clams catfish chickenBiryani')
  const beans = words('lentils chickpeas soybeans soyChunks moong rajma toor lobia urad splitPeas lima dal lentilCurry sambar peas blackBeans whiteBeans pinto edamame tofu paneer palakPaneer cottage')
  const eggs = words('egg omelette scrambled eggWhite friedEgg')
  const grains = words('rice roti brownRice parboiled millet barley bulgur amaranth pasta riceNoodles quinoa couscous paratha pita naan vegBiryani')
  const morning = words('idli dosa upma porridge oats wheatBread whiteBread')
  const roots = words('potato sweetPotato yam taro plantain cassava corn')
  const vegetables = words('palak tomato cucumber carrot beetroot radish cabbage cabbageCooked cauliflower greenBeans okra eggplant lauki torai karela pumpkin moringa moringaLeaves mustardGreens spinach greenPepper redPepper mushrooms broccoli zucchini lettuce butternut sprouts vegCurry')
  const fruit = words('banana guava papaya watermelon cantaloupe orange mandarin mango apple pineapple jackfruit sugarApple sapodilla pomegranate grapes pear peach plum kiwi blueberries strawberries')
  const drinks = words('milk milkLow buttermilk buffalo soyMilk')
  const curds = words('curd yogurt greek')
  const nuts = words('peanuts sunflower almonds cashews walnuts pistachios pumpkinSeeds')
  const spreads = words('peanutButter sesame flax coconut tahini avocado hummus mozzarella cheddar')
  const oils = words('sunflowerOil peanutOil mustardOil oliveOil sesameOil coconutOil ghee butter')
  const extras = words('raisins dates figs popcorn murmura')
  const seasonings = words('onion garlic ginger coriander chilli tamarind lemon lemonJuice limeJuice mint cumin turmeric pepper methi mustard corianderSeeds cardamom chilliPowder curryPowder cinnamon')
  const proteins = [...beans,...eggs,...curds]
  const light = [...drinks,...curds,...nuts]
  const staple = [...grains,...roots,...morning]
  const portions = new Map()
  // Initial, minimum, maximum and increment in edible grams. Unit portions
  // stay whole for foods such as chapatis, idlis and eggs.
  function serve(ids,initial,min,max,step=10){
    for(const id of ids) portions.set(id,{initial,min,max,step})
  }
  serve(staple,220,100,350)
  serve(roots,160,90,260)
  serve(['oats'],60,35,100,5)
  serve(['roti'],80,40,160,40)
  serve(['idli'],120,80,240,40)
  serve(['dosa'],160,80,240,80)
  serve(['pita'],60,60,180,60)
  serve(['wheatBread'],90,60,150,30)
  serve(['whiteBread'],100,50,150,25)
  serve(['paratha'],70,70,140,70)
  serve(['naan'],90,90,180,90)
  serve(beans,140,80,200)
  serve(['soyChunks'],40,20,60,5)
  serve(['paneer'],80,50,120)
  serve(meat,100,60,170)
  serve(['chickenBiryani'],250,180,350)
  serve(['chickenCurry','fishCurry'],180,140,250)
  serve(['egg'],100,50,150,50)
  serve(['eggWhite'],99,66,165,33)
  serve(['friedEgg'],92,46,138,46)
  serve(['omelette','scrambled'],130,65,195,65)
  serve(vegetables,120,80,180)
  serve(['spinach','lettuce','moringaLeaves'],60,40,100)
  serve(fruit,140,80,220)
  serve(drinks,200,125,300,25)
  serve(curds,140,90,220)
  serve(nuts,25,15,40,5)
  serve(spreads,15,10,25,5)
  serve(['peanutButter'],25,15,40,5)
  serve(['avocado'],70,50,100)
  serve(['mozzarella','cheddar','hummus'],30,20,50,5)
  serve(oils,10,5,15,5)
  serve(extras,25,15,40,5)
  // Recipe additions only appear on explicit request. Use a fixed pantry
  // serving so the portion optimiser cannot increase spices or sweeteners.
  for(const id of [...seasonings,...words('samosa pakora coconutMilk coconutWater blackTea blackCoffee sugar fruitChutney anchovies')]){
    const grams=pantry.get(id).grams
    serve([id],grams,grams,grams,grams)
  }

  function offset(profile){
    const p=profile||{}
    // The saved installation seed can differ for otherwise identical profiles.
    // No measurements are used as random inputs.
    let hash = 2166136261
    for(const c of [p.planSeed,p.diet,p.goal].join('/')) hash = Math.imul(hash^c.charCodeAt(0),16777619)
    return (hash>>>0)%100000000
  }
  function allowed(p,prefs,food){
    const f = typeof food==='string'?pantry.get(food):food
    if(!f) return false
    if(f.type!=='plant' && p?.diet!=='all' && p?.diet!=='nonveg' && !(p?.diet==='vegetarian' && f.type==='dairy')) return false
    // The command interpreter has already expanded each excluded food into
    // pantry IDs for its known preparations. Keep exact per-item overrides.
    const {avoid=[],only=[]}=prefs||{}
    if(!Array.isArray(avoid)||!Array.isArray(only)) return false
    if(only.length&&!only.includes(f.id)) return false
    if(avoid.length&&(!pantry.has(f.id)||avoid.includes(f.id))) return false
    return true
  }

  // Fit opted-in adult examples to the midpoint of the existing estimates.
  // Optimise energy first, then the nutrient mix, preserving practical portions.
  const keys=['kcal','protein','carbs','fat','fiber']
  function fit(plan,targets){
    const goals=['calories',...keys.slice(1)].map(k=>(targets[k][0]+targets[k][1])/2)
    goals[4]=Math.max(goals[4],goals[0]*.014)
    const scale=goals[0]/plan.reduce((n,r)=>n+pantry.get(r.id).kcal*r.grams/100,0)
    const totals=keys.map(()=>0), weights=[95,3,1,1,.45]
    const items=plan.map(row=>{
      const {min,max,step}=portions.get(row.id),base=row.grams*scale
      row.grams=Math.min(max,Math.max(min,Math.round(base/step)*step))
      const fraction=keys.map((k,i)=>pantry.get(row.id)[k]/100/goals[i])
      for(let i=0;i<keys.length;i++) totals[i]+=row.grams*fraction[i]
      return {row,base,min,max,step,fraction}
    })
    for(let pass=0;pass<100;pass++){
      let best=null,gain=1e-9
      for(const item of items){
        const {row,base,min,max,step,fraction}=item
        for(const diff of [-step,step]){
          const next=row.grams+diff
          if(next<min||next>max)continue
          let score=.04*((row.grams/base-1)**2-(next/base-1)**2)
          for(let i=0;i<keys.length;i++){
            const before=totals[i]-1
            score+=weights[i]*(before**2-(before+diff*fraction[i])**2)
          }
          if(score>gain){best={item,diff};gain=score}
        }
      }
      if(!best)break
      best.item.row.grams+=best.diff
      for(let i=0;i<keys.length;i++)totals[i]+=best.diff*best.item.fraction[i]
    }
    return Math.abs(totals[0]-1)>.08 || totals[1]<.75
  }

  const fail=error=>({error,warning:'',plan:[]})
  const sparse='I couldn’t make a balanced day from these choices. Expand your available list with a staple, a protein and a source of fat that suit your needs.'
  // This is a rejection check on a generated example, never a personal
  // prescription. No measurements or calorie targets are used for teens.
  // A handful of foods repeated across four slots can appear complete while
  // providing very little energy, or almost none of one macronutrient.
  function incomplete(plan,targets){
    const total=key=>plan.reduce((n,row)=>n+pantry.get(row.id)[key]*row.grams/100,0)
    const energy=total('kcal')
    const fat=9*total('fat')/energy, protein=4*total('protein')/energy, carbs=4*total('carbs')/energy
    if(energy<1400||fat<.10||fat>.50||protein<.08||protein>.35||carbs<.25||carbs>.80)return true
    if(!targets?.enabled)return false
    const ratio=energy/((targets.calories[0]+targets.calories[1])/2)
    return ratio<.75||ratio>1.25
  }
  function attempt(profile,prefs,seed){
    const p=profile||{}, rules=prefs||{}
    const {prefer=[],avoid=[],only=[]}=rules
    if(![prefer,avoid,only].every(ids=>Array.isArray(ids)&&ids.every(id=>pantry.has(id))))
      return fail('Please check your saved food choices. I couldn’t match every item to the pantry.')
    const n=offset(p)+seed
    if(!rules.focus&&!prefer.length&&!avoid.length&&!only.length)
      return {plan:window.budgetMeals.make(p,n),warning:'',error:''}
    const pref=new Set(prefer)
    const can=id=>allowed(p,rules,id)
    const usable=id=>can(id)&&(pantry.get(id).budget||pref.has(id)||only.includes(id))
    const mixed=p.diet==='all',nonveg=p.diet==='nonveg'
    if((mixed||nonveg)&&!meat.some(usable))
      return fail('Your diet requires meat or fish, but none fit your list. Check the diet in Food settings and your available foods.')
    if(!staple.some(usable))return fail('Add a staple that suits your needs so I can build the main meals.')
    if(!nonveg&&!beans.some(usable)&&!curds.some(usable))
      return fail('Add a vegetarian protein that suits your needs for the main meals.')
    if(![...vegetables,...fruit].some(usable))
      return fail('Add a vegetable or fruit to your list so I can include produce in your meals.')
    const targets=p.age>=18&&p.nutritionMode==='adult'?window.nutritionTargets?.(p):null
    const large=targets?.enabled&&targets.calories[0]>=2900
    const used=new Set(),plan=[]
    let random=(n^0xa5e13897)>>>0
    function pick(meal,ids,favorites=[],side=false){
      const choices=ids.filter(id=>usable(id)&&!plan.some(r=>r.meal===meal&&r.id===id))
      if(!choices.length)return
      // First serve unclaimed requests, then choose an unused food suited
      // to the meal. Change ties from one day to the next.
      let id,score=-Infinity
      for(const key of choices){
        random=(Math.imul(random,1664525)+1013904223)>>>0
        const value=(pref.has(key)&&!used.has(key)?8:0)+(used.has(key)?0:3)+
          (favorites.includes(key)?1:0)+random/4294967296
        if(value>score){score=value;id=key}
      }
      plan.push({meal,id,grams:side?portions.get(id).min:portions.get(id).initial})
      used.add(id)
      return id
    }

    // Reserve the main dishes first so a requested staple or protein makes
    // it onto the plate, even if it would also work as a breakfast side.
    const want=id=>pref.has(id)&&!used.has(id)&&usable(id)
    const poultry=['chicken','thigh','drumstick']
    const pulsePlate=words('lentils moong chickpeas rajma dal urad')
    const vegetarianMain=[...beans,...curds]
    const lunchStaples=[...grains,...roots]
    const regularStaples=words('rice parboiled brownRice millet')
    for(const [i,meal] of ['lunch','dinner'].entries()){
      const animal=nonveg||(mixed&&n%2===i)
      // Rotate a lower-mercury fish option into the poultry sequence and
      // alternate whole pulses with a soy protein when available.
      const animalChoices=(n+i*3)%4===0?['tilapia','sardines']:poultry
      const plantChoices=i!==n%2?['soybeans','soyChunks']:pulsePlate
      const protein=animal?pick(meal,meat,animalChoices):pick(meal,vegetarianMain,plantChoices)
      if(protein!=='chickenBiryani'){
        pick(meal,lunchStaples.some(usable)?lunchStaples:morning,regularStaples)
      }
      pick(meal,vegetables)
      pick(meal,oils,words('sunflowerOil peanutOil mustardOil'))
      if(animal&&i===n%2&&beans.some(usable))pick(meal,beans,pulsePlate,true)
      else if(!curds.includes(protein)&&curds.some(usable))pick(meal,curds)
      else pick(meal,[...nuts,'sesame'])
      if(large)pick(meal,roots,['potato','sweetPotato','plantain'])
    }
    const rotate=morning.slice(n%morning.length).concat(morning.slice(0,n%morning.length))
    const available=rotate.filter(usable)
    const first=pick('breakfast',available.length?available:staple,available.slice(0,1))
    const sweet=first==='oats'||first==='porridge'
    if(sweet){
      pick('breakfast',[...drinks,...curds,...nuts],['milk','milkLow','soyMilk'])
      pick('breakfast',[...nuts,'peanutButter','coconut','flax',...extras],['peanutButter','dates'])
    }else{
      const alongside=first==='idli'||first==='dosa'?['sambar']:[...eggs,...curds,'chickpeas','moong']
      pick('breakfast',proteins,alongside)
      pick('breakfast',[...nuts,...spreads,...vegetables],['peanuts','coconut','tomato','cucumber'])
    }
    pick('breakfast',fruit)
    if(large)pick('breakfast',light)
    if(!pick('snack',fruit))pick('snack',vegetables,['cucumber','tomato','carrot'])
    pick('snack',light,[...drinks,...curds])
    pick('snack',[...nuts,...extras,'peanutButter'],[...nuts,'peanutButter'])
    if(large)pick('snack',extras)
    // A boiled egg or a requested dip can still be served as a side even
    // when it wasn't suitable for that day's breakfast.
    const sides=[...eggs,...spreads,...light,...extras]
    if(sides.some(want))pick('snack',sides.filter(want))
    if(plan.filter(r=>r.meal==='snack').length<2)pick('snack',[...proteins,...staple],['chickpeas','egg','wheatBread','roti'])
    if(slots.some(meal=>plan.filter(r=>r.meal===meal).length<2))
      return fail('I need more options for breakfast or a snack. Expand the list with foods that suit you.')
    // Condiments should never stand in for food groups on a short list.
    for(const meal of ['lunch','dinner']){
      pick(meal,seasonings.filter(want))
      if(want('anchovies')&&plan.some(r=>r.meal===meal&&meat.includes(r.id)))pick(meal,['anchovies'])
    }
    pick('lunch',['coconutMilk','fruitChutney'].filter(want))
    pick('snack',['samosa','pakora','coconutWater'].filter(want))
    if(p.age>=18)pick('breakfast',['blackTea','blackCoffee'].filter(want))
    if(sweet||used.has('blackTea')||used.has('blackCoffee'))pick('breakfast',['sugar'].filter(want))
    plan.sort((a,b)=>slots.indexOf(a.meal)-slots.indexOf(b.meal))
    const notes=[]
    const missing=[...pref].filter(id=>!used.has(id))
    if(missing.length){
      const list=missing.slice(0,4).map(id=>pantry.get(id).name).join(', ')
      const extra=missing.length>4?' and '+(missing.length-4)+' more':''
      notes.push('Couldn’t include '+list+extra+'. Check your food choices or add suitable ingredients manually.')
    }
    if(targets?.enabled&&fit(plan,targets))notes.push('These portions may fall outside your daily estimates. Review the totals and adjust foods as needed.')
    if(incomplete(plan,targets))return fail(sparse)
    if(only.length)notes.push('This example uses only your list. A limited selection may leave gaps in your diet.')
    return {plan,error:'',warning:notes.join(' ')}
  }
  function make(profile,prefs,seed){
    // A different breakfast or side can rescue a menu on a small list.
    // Never loosen the rules to make a day fit.
    const start=Number.isSafeInteger(seed)?Math.abs(seed)%100000000:0
    let result=attempt(profile,prefs,start)
    for(let i=1;i<=7&&result.error===sparse;i++)result=attempt(profile,prefs,start+i*37)
    if(result.error||!['protein','fiber'].includes(prefs?.focus))return result
    // Compare several valid menus per unit of energy. Prefer the strongest
    // sources within the same serving limits and keep explicit requests first.
    function score(candidate){
      const total=key=>candidate.plan.reduce((n,r)=>n+r.grams*pantry.get(r.id)[key],0)
      const items=new Set(candidate.plan.map(r=>r.id))
      const matched=(prefs.prefer||[]).filter(id=>items.has(id)).length
      return matched+total(prefs.focus)/total('kcal')
    }
    let best=score(result)
    for(let i=1;i<=4;i++){
      const other=attempt(profile,prefs,start+i*241)
      if(other.error)continue
      const value=score(other)
      if(value>best){result=other;best=value}
    }
    return result
  }
  window.menuEngine={allowed,make,offset}
})()
