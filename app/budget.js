// Offline meal examples assembled from the same records the portion editor uses.
(() => {
  'use strict'
  const foods = new Map(window.formsetPantry.map(f => [f.id, f]))
  const portions = new Map()
  // Practical serving bounds and increments in edible grams. Dry ingredients
  // are measured before cooking. Ingredients in a cooked dish are already counted.
  function group(ids, min, max, step = 10) {
    for (const id of ids.split(' ')) portions.set(id, {min, max, step})
  }
  group('rice brownRice parboiled millet barley pasta riceNoodles upma porridge', 100, 350)
  group('roti', 40, 160, 40)
  group('wheatBread', 30, 120, 30)
  group('whiteBread', 25, 125, 25)
  group('dosa', 80, 240, 80)
  group('idli', 80, 240, 40)
  group('oats', 35, 100, 5)
  group('dal sambar moong rajma toor urad lentils lentilCurry chickpeas lobia', 60, 180)
  group('soyChunks', 20, 60, 5)
  group('soybeans', 60, 160)
  group('chicken thigh drumstick carp tilapia sardines', 50, 160)
  group('egg', 50, 150, 50)
  group('omelette scrambled', 65, 195, 65)
  group('milk milkLow buttermilk', 100, 300, 25)
  group('curd yogurt', 80, 220)
  group('peanuts peanutButter', 15, 40, 5)
  group('coconut sesame sunflower', 10, 25, 5)
  group('peanutOil sunflowerOil mustardOil', 5, 15, 5)
  group('murmura popcorn', 15, 50, 5)
  group('raisins dates', 10, 35, 5)
  group('sweetPotato potato corn', 80, 240)

  const fruit = ['banana','papaya','guava','orange','mango','apple','pineapple','mandarin']
  const greens = ['palak','greenBeans','okra','cauliflower','cabbageCooked','carrot','beetroot','eggplant','pumpkin','moringaLeaves']
  const salad = ['cucumber','tomato','carrot','radish','cabbage','greenPepper']
  const grains = ['rice','roti','parboiled','millet','brownRice']
  const pulses = ['lentils','chickpeas','moong','rajma','toor','lobia','urad']
  const meat = ['chicken','carp','thigh','tilapia','drumstick','sardines']
  const oils = ['peanutOil','sunflowerOil','mustardOil']
  group(fruit.join(' '), 80, 210)
  group(greens.join(' '), 80, 180)
  group(salad.join(' '), 60, 150)

  // Include common manually entered foods as sources for a lower-cost swap.
  // Map each ingredient to its culinary role, never just to an equal mass.
  const roles = new Map()
  function role(options, extras = '') {
    for (const id of [...options,...extras.split(' ').filter(Boolean)]) roles.set(id, options)
  }
  role(grains, 'quinoa couscous paratha naan pita bulgur barley amaranth riceNoodles pasta')
  role(['idli','dosa','upma'])
  role(['oats','porridge'])
  role(['wheatBread','whiteBread','roti'])
  role(['potato','sweetPotato','corn'], 'cassava yam taro plantain')
  role([...pulses,'sambar','soybeans','soyChunks','dal','lentilCurry'], 'sprouts peas tofu paneer palakPaneer edamame blackBeans whiteBeans pinto hummus lima splitPeas')
  role(meat, 'anchovies catfish goat beef mackerel tuna salmon cod prawns mussels clams chickenCurry fishCurry')
  role(['egg','omelette','scrambled'], 'friedEgg eggWhite')
  role(['curd','yogurt'], 'greek cottage')
  role(['milk','milkLow','buttermilk'], 'buffalo')
  role(greens, 'mustardGreens moringa broccoli mushrooms zucchini vegCurry lauki torai karela butternut')
  role(salad, 'redPepper spinach lettuce')
  role(fruit, 'blueberries strawberries pomegranate pear peach plum kiwi grapes watermelon cantaloupe jackfruit sugarApple sapodilla')
  role(['dates','raisins'], 'figs')
  role(['peanuts','sunflower','sesame','peanutButter','coconut'], 'walnuts almonds cashews pistachios tahini pumpkinSeeds chia flax')
  role(oils, 'sesameOil oliveOil coconutOil ghee butter')
  role(['popcorn','murmura'])

  const seedNumber = n => Number.isFinite(n) ? Math.abs(Math.trunc(n)) % 2147483647 : 0
  const pick = (list, n) => list[n % list.length]
  const dietOf = p => ['vegetarian','vegan','nonveg','all'].includes(p?.diet) ? p.diet : 'vegan'
  const allowed = (diet, f) => !!f?.budget && (f.type === 'plant' || diet === 'all' ||
    diet === 'nonveg' || (diet === 'vegetarian' && f.type === 'dairy'))
  function rounded(id, grams) {
    const {min,max,step} = portions.get(id)
    return Math.max(min,Math.min(max, Math.round(grams / step) * step))
  }
  function swap(profile, rows, index, seed = 0) {
    const current = Array.isArray(rows) && Number.isInteger(index) && rows[index]
    if (!current || !Number.isFinite(current.grams) || current.grams <= 0) return null
    const choices = current.id === 'roti' && ['lunch','dinner'].includes(current.meal) ? grains : roles.get(current.id)
    if (!choices) return null
    const used = new Set(rows.filter(r => r?.meal === current.meal).map(r => r.id))
    const options = choices.filter(id => !used.has(id) && allowed(dietOf(profile),foods.get(id)))
    if (!options.length) return null
    const id = pick(options,seedNumber(seed))
    const grams = rounded(id,current.grams * foods.get(current.id).kcal / foods.get(id).kcal)
    return {meal:current.meal,id,grams}
  }

  // Keep an editable mix of familiar staples. A change of seed rotates actual
  // ingredients, not only the amounts. No health measurements enter this step.
  function example(diet, n, large, extra) {
    const rows = [], vegan = diet === 'vegan', eggs = diet === 'nonveg' || diet === 'all'
    const add = (meal, id, grams) => rows.push({meal,id,grams})
    const first = [
      [['idli',120],['sambar',150],['peanuts',25],['banana',100]],
      [['dosa',160],['sambar',150],['coconut',15],['orange',130]],
      [['oats',60],['banana',100],['peanutButter',20],vegan?['dates',30]:['milk',200]],
      [['upma',240],['peanuts',25],eggs?['egg',50]:vegan?['soybeans',80]:['curd',140],['papaya',150]],
      [['roti',80],['chickpeas',90],['tomato',100],['mango',150]],
      [['wheatBread',90],eggs?['omelette',130]:['peanutButter',30],['banana',100],vegan?['raisins',20]:['milkLow',150]],
      [['porridge',220],['peanuts',25],['guava',120],eggs?['egg',50]:vegan?['dates',25]:['curd',120]]
    ]
    for (const [id,grams] of pick(first,n)) add('breakfast',id,grams)
    if (large) {
      if (vegan) add('breakfast','sunflower',20)
      else if (rows.some(r=>r.id==='curd')) add('breakfast','milk',200)
      else add('breakfast','yogurt',160)
    }
    const day = Math.floor(n / 2)
    for (const [i,meal] of ['lunch','dinner'].entries()) {
      const animal = diet === 'nonveg' || (diet === 'all' && n % 2 === i)
      // Alternate staples. Leave room for beans and vegetables on a
      // high-fiber breakfast day by pairing them with lower-fiber rice.
      const staple = n % 6 === 0 || n % 6 === 4 || extra
        ? pick(['rice','parboiled','millet'],day+i) : pick(grains,n+i*3)
      add(meal,staple,staple === 'roti' ? 80 : 240)
      const soy = (vegan || diet === 'vegetarian') && n % 2 !== i
      if (animal) {
        add(meal,pick(meat,day+i*3),100)
        if (i === day % 2) add(meal,pick(pulses,n+i*2),70)
        else add(meal,'curd',140)
      } else {
        if (soy) add(meal,day % 2 ? 'soybeans':'soyChunks',day % 2 ? 120:45)
        else add(meal,pick(pulses,n+i*2),140)
        if (!vegan) add(meal,i ? 'curd':'yogurt',140)
        else add(meal,i ? 'sesame':'peanuts',20)
      }
      add(meal,pick(greens,n+i*5),120)
      add(meal,pick(oils,n),10)
      if (large) add(meal,i ? 'sweetPotato':'potato',120)
      if (extra) add(meal,i ? 'peanuts':'sunflower',20)
    }
    const snackFruit = pick(fruit.filter(id => !rows.some(r => r.id === id)),n)
    add('snack',snackFruit,150)
    add('snack',n % 2 ? 'peanuts':'sunflower',25)
    if (vegan) add('snack',n % 2 ? 'popcorn':'murmura',30)
    else add('snack',pick(['milk','buttermilk','milkLow'],n),200)
    if (large) add('snack',vegan?'raisins':'murmura',30)
    if (extra) add('snack','wheatBread',60)
    return rows
  }

  // Start from practical portions, then adjust one portion at a time. Daily
  // energy is the main fit, protein/carbs/fat and size changes are softer goals.
  function fit(rows, targets) {
    const middle = pair => (pair[0]+pair[1])/2
    const goal = ['calories','protein','carbs','fat','fiber'].map(k => middle(targets[k]))
    goal[4] = Math.max(goal[4],goal[0]*0.014)
    const keys = ['kcal','protein','carbs','fat','fiber']
    const initial = rows.reduce((s,r)=>s+foods.get(r.id).kcal*r.grams/100,0)
    const totals = keys.map(()=>0)
    const items = rows.map(row => {
      const base = row.grams * goal[0] / initial
      const nutrients = keys.map(k => foods.get(row.id)[k] / 100)
      row.grams = rounded(row.id,base)
      for (let k=0;k<keys.length;k++) totals[k]+=row.grams*nutrients[k]
      return {row,base,nutrients,...portions.get(row.id)}
    })
    const weights = [90,1.5,1,1,0.15]
    for (let pass=0;pass<100;pass++) {
      let best = null, change = 0, cost = -1e-9
      for (const item of items) {
        const {row,step,min,max,base,nutrients} = item
        for (const delta of [-step,step]) {
          const next = row.grams+delta
          if (next<min || next>max) continue
          let diff = 0.035 * ((next/base-1)**2 - (row.grams/base-1)**2)
          for (let k=0;k<keys.length;k++) {
            const a = totals[k]/goal[k]-1, b = a+delta*nutrients[k]/goal[k]
            diff += weights[k]*(b*b-a*a)
          }
          if (diff<cost) {best=item;change=delta;cost=diff}
        }
      }
      if (!best) break
      best.row.grams+=change
      for (let k=0;k<keys.length;k++) totals[k]+=change*best.nutrients[k]
    }
  }
  function make(profile, seed = 0) {
    const targets = profile?.age >= 18 ? window.nutritionTargets?.(profile) : null
    const kcal = targets?.enabled ? (targets.calories[0]+targets.calories[1])/2 : 0
    const diet=dietOf(profile)
    const rows = example(diet,seedNumber(seed),kcal>=3000,kcal>=3700)
    if (kcal) fit(rows,targets)
    return rows
  }
  window.budgetMeals = {make,swap}
})()
