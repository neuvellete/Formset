// Exercise the exact grammar and ingredient records loaded by the app.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const win = {}
for (const file of ['pantry','food-rules']) {
  Function('window',fs.readFileSync(path.join(__dirname,'../app/'+file+'.js'),'utf8'))(win)
}
const {parse,clean,summary,label}=win.foodRules
const byType = type => win.formsetPantry.filter(f=>f.type===type).map(f=>f.id)
let checks=0
function request(text,previous,blocked=false){
  const saved=JSON.stringify(previous)
  const result=parse(text,previous)
  assert.equal(result.blocked,blocked,text+' → '+result.message)
  assert.equal(JSON.stringify(previous),saved,'Mutated previous preferences')
  if(blocked){
    assert.deepEqual(result.prefs,clean(previous))
    assert.equal(result.scope,null)
    assert.equal(result.changed,false)
  }
  assert.deepEqual(result.prefs,clean(result.prefs))
  assert.ok(result.message)
  checks++
  return result
}
const input="I can't eat egg I can eat rotty"
const first=request(input).prefs
assert.deepEqual(first,{avoid:byType('egg'),prefer:['roti'],only:[]})
assert.equal(summary(first),'Avoid Eggs · Prefer Roti')
assert.equal(request(input,first).changed,false)
for(const name of ['roti','rotty','rotti','chapati','chapathi','chappathi','phulka','chapatti']){
  assert.deepEqual(request('I can’t eat eggs, but I like '+name+'.').prefs,first)
}
assert.deepEqual(request('I can eat rotis but no eggs').prefs,first)
assert.deepEqual(request('No eggs, include roti').prefs,first)
assert.deepEqual(request('I can eat roti instead of eggs').prefs,first)
assert.deepEqual(request('replace eggs with roti').prefs,first)
assert.deepEqual(request('swap eggs for roti').prefs,first)
assert.deepEqual(request('Egg-free meal plan with roti').prefs,first)
assert.deepEqual(request('no eggs, roti is okay').prefs,first)
assert.deepEqual(request('No eggplant').prefs.avoid,['eggplant'])
assert.deepEqual(request('Include egg whites').prefs.prefer,['eggWhite'])
assert.deepEqual(request('No dairy').prefs.avoid,byType('dairy'))
assert.deepEqual(request('I’m lactose intolerant.').prefs.avoid,byType('dairy'))
assert.deepEqual(request('I like dal and rice').prefs.prefer,['lentils','rice'])
assert.deepEqual(request('I like dahi and chana, include rajma and palak too').prefs.prefer,['curd','chickpeas','rajma','palak'])
const week=request('No eggs or chicken, I prefer rice. Build a 7-day plan.')
assert.equal(week.scope,'week')
assert.deepEqual(week.prefs.prefer,['rice'])
for (const id of [...byType('egg'),'chicken','thigh','drumstick','chickenCurry','chickenBiryani'])assert(week.prefs.avoid.includes(id))
const next=request('avoid dairy, soy and peanuts',first).prefs
for(const id of [...byType('egg'),...byType('dairy'),'tofu','soyMilk','soybeans','soyChunks','edamame','peanuts','peanutButter','peanutOil'])assert(next.avoid.includes(id))
assert.deepEqual(next.prefer,['roti'])
const veg=request('I am a vegetarian').prefs
assert.deepEqual(veg.avoid,win.formsetPantry.filter(f=>['egg','meat','fish'].includes(f.type)).map(f=>f.id))
assert.deepEqual(request('Vegan only').prefs.avoid,[...veg.avoid,...byType('dairy')])
const gluten=request('No gluten or groundnuts').prefs
for(const id of ['roti','semolina','atta','barley','wheatBread','peanuts','peanutOil','peanutButter'])assert(gluten.avoid.includes(id))
assert.deepEqual(request('I prefer to avoid eggs').prefs.avoid,byType('egg'))
assert.deepEqual(request('I want egg-free meals').prefs.avoid,byType('egg'))
assert.deepEqual(request('I can eat rice and dal only.').prefs.only,['rice','lentils'])
assert.deepEqual(request('no fish but yes chicken').prefs.prefer,['chicken'])
// Every built-in food can be excluded by the name shown in the pantry.
for (const f of win.formsetPantry){
  const name=f.name.split(',')[0]
  assert(request('No '+name).prefs.avoid.includes(f.id),name)
}
const only=request('I only have rice, chana, tomatoes and banana').prefs
assert.deepEqual(only.only,['rice','chickpeas','tomato','banana'])
assert.deepEqual(request('clear only list',only).prefs.only,[])
request('include curd',only,true)
request('no rice or chana or banana or tomatoes',only,true)
assert.deepEqual(request('allow eggs again',first).prefs,{avoid:[],prefer:['roti'],only:[]})
assert.deepEqual(request('I can eat eggs again',first).prefs.avoid,[])
assert.deepEqual(request('reset preferences',first).prefs,clean())
assert.deepEqual(request('plan my week',first).prefs,first)
assert.equal(request('plan my week',first).scope,'week')
assert.equal(request('one day with no milk').scope,'day')
assert.equal(request('can you make me a weekly meal plan with no eggs').scope,'week')
assert.deepEqual(request('replace rice with roti').prefs.prefer,['roti'])
assert.deepEqual(request('no egg or peanuts, no dairy, plan my week').prefs.avoid.sort(),
  [...byType('egg'),'peanuts','peanutOil','peanutButter',...byType('dairy')].sort())
for(const phrase of ['give me eggs','I love omelettes','I only have rice and eggs','no rice, prefer rice','no nuts, I can eat peanuts',
  'I am allergic to eggs and milk','peanut allergy','I have celiac disease','no celery or banana','no egg or something else',
  'I cannot eat','remove','no no chicken','no eggs with chicken','I don’t want to avoid rice','no eggplant but chicken',
  'not lactose free','no milk-free meals','fish and milk free','swap tofu','day or week','','<script>','🍕','toString','x'.repeat(501)]){
  request(phrase,first,true)
}
assert.equal(label('constructor'),'Unknown food')
assert.deepEqual(clean({avoid:['egg','egg',null,'fake'],prefer:['egg','rice'],only:'roti'}),{avoid:['egg'],prefer:['rice'],only:[]})
console.log(checks,'offline food requests passed, including local names, combinations, preferences, corrections and safe clarification.')
