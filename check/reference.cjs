'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = name => fs.readFileSync(path.resolve(__dirname,'../app',name+'.js'),'utf8')
const app = {}
Function('window',read('reference'))(app)
const extra = app.extraExercises
const illustrated = Function(read('motion')+';return formsetDemos().catalogue')()
assert.equal(extra.length,448)
assert.equal(illustrated.length,100)
const normalize = title => title.toLowerCase().replace(/[^a-z0-9]+/g,'')
for(const field of ['id','title']){
  const combined = illustrated.concat(extra)
  assert.equal(new Set(combined.map(d=>normalize(d[field]))).size,combined.length,field)
}
assert.equal(new Set(extra.map(d=>d.steps.join(' '))).size,extra.length)
const types = new Set(['home','db','gym','barbell','kb','bands','ball','other'])
const categories = new Set(['Legs and hips','Arms, shoulders and back','Warm-up and cardio','Gym machines','Push and core','Mobility','Chest and back'])
for(const d of extra){
  assert(['press','pull','legs','core','flex'].includes(d.family))
  assert(Number.isInteger(d.code)&&[2,3,4].includes(d.seconds))
  assert.match(d.id,/^ref_[A-Za-z0-9_]+$/)
  assert(types.has(d.equipment) && categories.has(d.category),d.id)
  assert(['start','regular','advanced'].includes(d.level),d.id)
  assert.equal(typeof d.each,'boolean')
  assert.equal(typeof d.timed,'boolean')
  assert(d.steps.length>=3 && d.steps.every(s=>s.trim().length>8 && s.endsWith('.')),d.id)
  assert(d.tip&&d.cue&&d.gear&&d.title&&d.muscles,d.id)
  assert(Number.isFinite(d.met)&&d.met>1&&d.met<=10,d.id)
  assert.doesNotMatch(JSON.stringify(d),/[<>]|https?:\/\//)
}
assert.deepEqual(new Set(extra.map(d=>d.equipment)),types)
assert.deepEqual(new Set(extra.map(d=>d.category)),categories)
assert.equal(extra.filter(d=>d.category==='Mobility').length,70)
console.log(extra.length,'detailed guides,',illustrated.length,'quick guides, no duplicate IDs or titles.')
