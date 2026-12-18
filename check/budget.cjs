'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const w = {}
for (const name of ['pantry','nutrition','budget']) {
  Function('window',fs.readFileSync(path.join(__dirname,'../app/'+name+'.js'),'utf8'))(w)
}
const foods = new Map(w.formsetPantry.map(f => [f.id,f]))
const {make,swap} = w.budgetMeals
const slots = ['breakfast','lunch','dinner','snack']
const adults = [
  {age:30,kg:70,cm:175,activity:'light',reference:'range',goal:'strength'},
  {age:63,kg:50,cm:150,activity:'low',reference:'female',goal:'lean'},
  {age:28,kg:75,cm:178,activity:'moderate',reference:'male',goal:'muscle'},
  {age:20,kg:107,cm:193,activity:'high',reference:'male',goal:'muscle'}
]
function checkFood(row,diet) {
  assert.ok(slots.includes(row.meal))
  assert.ok(Number.isInteger(row.grams) && row.grams>0 && row.grams<=350, JSON.stringify(row))
  const food = foods.get(row.id)
  assert.ok(food?.budget,row.id)
  if (diet==='vegan') assert.equal(food.type,'plant')
  if (diet==='vegetarian') assert.ok(['plant','dairy'].includes(food.type))
  return food
}
let menus=0, swaps=0
for (const diet of ['vegetarian','vegan','nonveg','all']) {
  const general = Object.freeze({diet})
  const teen = Object.freeze({...adults[2],nutritionMode:'adult',age:17,diet})
  const disabled = Object.freeze({...adults[0],nutritionMode:'general',diet})
  const breakfasts = new Set()
  for (let seed=0;seed<60;seed++) {
    const plain = make(general,seed)
    assert.deepEqual(make(teen,seed),plain)
    assert.deepEqual(make(disabled,seed),plain)
    breakfasts.add(plain.filter(r=>r.meal==='breakfast').map(r=>r.id).join(','))
    for (const settings of [null,...adults]) {
      const profile = settings ? Object.freeze({...settings,diet,nutritionMode:'adult'}) : general
      const rows = Object.freeze(make(profile,seed).map(Object.freeze))
      assert.deepEqual(rows,make(profile,seed))
      const seen = new Set()
      const meatMeals = new Set()
      let kcal = 0
      for (const meal of slots) assert.ok(rows.filter(r=>r.meal===meal).length>=3)
      for (const [index,row] of rows.entries()) {
        const key = row.meal+'/'+row.id
        assert.ok(!seen.has(key),key)
        seen.add(key)
        const food = checkFood(row,diet)
        if (['meat','fish'].includes(food.type)) meatMeals.add(row.meal)
        kcal += food.kcal*row.grams/100

        const next = swap(profile,rows,index,seed)
        assert.ok(next,row.id)
        assert.equal(next.meal,row.meal)
        assert.ok(!rows.some(r=>r.id===next.id && r.meal===next.meal))
        checkFood(next,diet)
        swaps++
      }
      assert.equal(meatMeals.size,diet==='nonveg'?2:diet==='all'?1:0)
      if (settings) {
        const {enabled,calories} = w.nutritionTargets(profile)
        assert.equal(enabled,true)
        const midpoint = (calories[0]+calories[1])/2
        assert.ok(Math.abs(kcal/midpoint-1)<0.04,JSON.stringify({profile,seed,kcal,midpoint}))
      }
      menus++
    }
  }
  assert.ok(breakfasts.size>=6)
}
const mixed={diet:'all'}
const plate = (...ids) => ids.map(id=>({meal:'lunch',id,grams:100}))
for (const [source,expected] of [
  ['salmon',['carp','chicken','thigh','tilapia','drumstick','sardines']],
  ['quinoa',['rice','roti','brownRice','millet','parboiled']],
  ['paneer',['lentils','chickpeas','moong','rajma','toor','lobia','urad','sambar','soybeans','soyChunks','dal','lentilCurry']]
]) {
  const row = swap(mixed,plate(source),0)
  assert.ok(expected.includes(row.id))
  checkFood(row,'all')
}
assert.equal(swap(mixed,plate('custom1'),0),null)
assert.equal(swap(mixed,plate('oats','porridge'),0),null)
assert.equal(swap(mixed,plate('oats'),-1),null)
assert.equal(swap(mixed,[{meal:'dinner',id:'dal',grams:NaN}],0),null)
assert.equal(swap({diet:'vegetarian'},plate('salmon'),0),null)
assert.deepEqual(make(mixed),make(mixed,0))
assert.deepEqual(make(mixed,NaN),make(mixed,0))
assert.deepEqual(make(mixed,-17),make(mixed,17))
for (const row of make(undefined,Number.MAX_SAFE_INTEGER)) checkFood(row,'vegan')
console.log('Checked '+menus+' budget days and '+swaps+' individual swaps across all four diets.')
