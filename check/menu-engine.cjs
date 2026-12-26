'use strict'
// Integration with the real preference interpreter, diet rules and portion data.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const w={}
for(const file of ['pantry','nutrition','budget','food-rules','menu-engine']){
  Function('window',fs.readFileSync(path.resolve(__dirname,'../app/'+file+'.js'),'utf8'))(w)
}
const {make,allowed,offset}=w.menuEngine
const pantry=new Map(w.formsetPantry.map(f=>[f.id,f]))
const mealNames=['breakfast','lunch','dinner','snack']
const profile={age:27,kg:75,cm:178,activity:'moderate',reference:'male',goal:'muscle',nutritionMode:'adult',diet:'all',planSeed:3017}
const parse=s=>{
  const result=w.foodRules.parse(s)
  assert.equal(result.blocked,false,s)
  return result.prefs
}
const noEgg=parse("I can't eat egg I can eat rotty")
const noDairy=parse("No milk, nuts or eggs")
const staples=parse("I only have roti, rice, lentils, chicken, banana, carrots and peanuts")
const ingredients=rows=>rows.map(r=>r.id).join('|')
let count=0
function validate(p,prefs,day){
  const menu=make(p,prefs,day),{plan,error}=menu
  assert.equal(error,'')
  assert.deepEqual(menu,make(p,prefs,day),'repeatable draw')
  assert.deepEqual([...new Set(plan.map(r=>r.meal))],mealNames)
  const seen=new Set(),animal=new Set()
  let kcal=0
  for(const row of plan){
    const food=pantry.get(row.id)
    assert.ok(food&&allowed(p,prefs,food)&&allowed(p,prefs,row.id),row.id)
    assert.ok(!(prefs.avoid||[]).includes(row.id))
    if(prefs.only?.length)assert.ok(prefs.only.includes(row.id))
    if(p.diet==='vegan')assert.equal(food.type,'plant')
    if(p.diet==='vegetarian')assert.ok(['dairy','plant'].includes(food.type))
    if(['fish','meat'].includes(food.type))animal.add(row.meal)
    const key=row.meal+'/'+row.id
    assert.ok(!seen.has(key),key)
    seen.add(key)
    assert.ok(Number.isInteger(row.grams)&&row.grams>0&&row.grams<=350,row.id)
    if(row.id==='roti')assert.equal(row.grams%40,0)
    kcal+=food.kcal*row.grams/100
  }
  assert.equal(animal.size,p.diet==='nonveg'?2:p.diet==='all'?1:0)
  const target=w.nutritionTargets(p)
  if(target.enabled&&!prefs.only?.length){
    const [lo,hi]=target.calories
    assert.ok(Math.abs(kcal/((lo+hi)/2)-1)<.08 || menu.warning.includes('daily estimates'))
  }
  count++
  return menu
}
for(const diet of ['nonveg','all','vegetarian','vegan']){
  const p=Object.freeze({...profile,diet})
  const general=Object.freeze({...p,nutritionMode:'general'})
  const teen=Object.freeze({...p,age:17,kg:48,cm:154})
  const menus=new Set()
  for(let day=0;day<21;day++){
    for(const prefs of [{},noEgg,noDairy]){
      const {plan}=validate(p,prefs,day)
      assert.deepEqual(make(teen,prefs,day),make(general,prefs,day))
      assert.ok(plan.every(r=>pantry.get(r.id).budget))
      if(prefs===noEgg){
        assert.ok(plan.some(r=>r.id==='roti'))
        assert.ok(!plan.some(r=>pantry.get(r.id).type==='egg'))
        if(day<7)menus.add(ingredients(plan))
      }
      if(prefs===noDairy){
        assert.ok(!plan.some(r=>['egg','dairy'].includes(pantry.get(r.id).type)))
        assert.ok(!plan.some(r=>['peanuts','peanutButter','peanutOil'].includes(r.id)))
      }
    }
    validate({...p,activity:'low',age:63,reference:'female',kg:50,cm:150},noEgg,day)
    validate({...p,activity:'high',age:20,kg:107,cm:193},noEgg,day)
  }
  assert.equal(menus.size,7)
}
for(let day=0;day<14;day++){
  const p=validate(profile,staples,day)
  assert.ok(p.warning.includes('only your list'))
  const {plan}=validate(profile,{prefer:['paneer','roti','banana','egg']},day)
  for(const id of ['paneer','roti','banana','egg'])assert.ok(plan.some(r=>r.id===id),id)
}
for(const prefs of [{only:['roti']},{only:['rice','roti','egg','banana']},{only:['garbage']},
    {avoid:[...pantry.keys()]},{only:['rice','chicken','lentils','banana'],avoid:['chicken']}]){
  const result=make(profile,prefs,1)
  assert.ok(result.error)
  assert.deepEqual(result.plan,[])
}
// Four nonempty meal slots can still be a very sparse day. Reject that
// result without giving the user a numeric target or suggesting excluded foods.
for(const age of [17,27]){
  for(const only of [['potato','peas','tomato'],['rice','lentils','carrot']]){
    const result=make({...profile,diet:'vegan',age},{only,avoid:['egg','milk','peanuts','roti']},0)
    assert.deepEqual(result.plan,[])
    assert.match(result.error,/balanced/)
    assert.doesNotMatch(result.error,/kcal|calorie|egg|milk|peanuts|roti|[0-9]/i)
  }
  for(let seed=0;seed<7;seed++){
    const list=age===17?['rice','chicken','lentils','banana','roti']:staples.only
    validate({...profile,age},{only:list},seed)
  }
}
assert.ok(!allowed(profile,noEgg,{id:'custom123',type:'plant'}))
assert.ok(allowed(profile,{}, {id:'custom123',type:'plant'}))
assert.ok(!allowed({diet:'vegan'}, {},'milk'))
assert.ok(!allowed({diet:'vegetarian'}, {}, 'egg'))
assert.ok(!allowed(profile,staples,'apple'))
const vegan=make({...profile,diet:'vegan'},{prefer:['egg','chicken']},0)
assert.ok(vegan.plan.every(r=>pantry.get(r.id).type==='plant'))
assert.ok(vegan.warning)
assert.deepEqual(make(profile,{},1).plan,w.budgetMeals.make(profile,offset(profile)+1))
for(const prefs of [{},noEgg]){
  const draws=new Set()
  for(let planSeed=100;planSeed<125;planSeed++)draws.add(ingredients(make({...profile,planSeed},prefs,0).plan))
  assert.ok(draws.size>=20,'installation seeds should change the meals')
}
console.log('Passed',count,'menu days across four diets, food rules, strict lists, seed variety and opt-in portions.')
for(const nutrient of ['protein','fiber']){
 const focus=w.foodRules.parse('More '+nutrient,noEgg).prefs
 assert.equal(focus.focus,nutrient)
 const density=plan=>{
  const total=key=>plan.reduce((n,r)=>n+pantry.get(r.id)[key]*r.grams,0)
  return total(nutrient)/total('kcal')
 }
 let improved=0
 for(let i=0;i<21;i++){
  const rows=make(profile,focus,i).plan
  assert.ok(rows.some(r=>r.id==='roti')&&rows.every(r=>!noEgg.avoid.includes(r.id)))
  const a=density(rows),b=density(make(profile,noEgg,i).plan)
  assert.ok(a>=b)
  improved+=Number(a>b)
 }
 assert.ok(improved>5)
 assert.equal(w.foodRules.parse('balanced menu',focus).prefs.focus,undefined)
 console.log(nutrient,'density improved in',improved,'of 21 cases with no regression')
}
