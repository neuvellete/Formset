'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const files=['motion','program','reference','library','sessions','mobility','bodyweight','cardio','explore','planner','nutrition']
const src=files.map(s=>fs.readFileSync(path.join(__dirname,'../app/'+s+'.js'),'utf8')).join('\n')
function compile(wasm){
 return Function('WebAssembly','const window={};'+src+';return {catalog,weeklyPlan,goalLabel,eqLabel,bySide,timers,moves,estimate,targets:window.nutritionTargets}')(wasm)
}
const app=compile(WebAssembly),fallback=compile(undefined)
const base={age:25,kg:70,cm:175,gender:'skip',type:'home',goal:'fitness',days:5,minutes:60,skill:'start',planSeed:7765}
const signature=s=>s.moves.filter(m=>m.phase==='Workout').map(m=>m.id).sort().join(',')
const jump=/^(jumpingJack|fastFeet|highKnees|cv_(line|buttKick|seal|pogo|ski))$/
const used=new Set(),body=new Set(),all=new Set()
let days=0,profiles=0,longest=0,near=0,repeat=0,shortest=100
assert.equal(Object.keys(app.goalLabel).length,12)
assert.equal(app.catalog.length,584)
assert.equal(app.catalog.filter(d=>d.equipment==='home').length,177)
assert.equal(new Set(app.catalog.map(d=>d.title.toLowerCase().replace(/[^a-z0-9]/g,''))).size,584)
for(const type in app.eqLabel)
for(const age of [17,24,68])
for(const skill of ['start','regular','advanced'])
for(const count of [2,3,4,5])
for(const minutes of [15,25,40,60]){
 const goals=new Set()
 for(const goal in app.goalLabel){
  const p={...base,age,type,skill,goal,minutes,days:count}
  const week=app.weeklyPlan(p),sig=week.map(signature)
  assert.equal(week.length,count)
  assert.equal(new Set(sig).size,count,JSON.stringify(p)+' '+sig.join(' / '))
  goals.add(sig.join('|'))
  if(count===3)assert.equal(JSON.stringify(fallback.weeklyPlan(p)),JSON.stringify(week))
  if(count===4){
    const next=app.weeklyPlan({...p,rotation:1})
    if(next.every((s,i)=>sig[i]===signature(s)))repeat++
  }
  for(const s of week){
   const ids=s.moves.map(m=>m.id)
   assert.equal(new Set(ids).size,ids.length)
   assert.equal(app.estimate(s),minutes)
   assert.equal(s.moves.reduce((n,m)=>n+m.sets*((m.seconds||m.reps*3)*(m.each?2:1)+m.rest),0),minutes*60)
   assert.equal(s.moves[0].phase,'Warm-up')
   assert.equal(s.moves.at(-1).phase,'Cool-down')
   assert.ok(ids.every(id=>!id.startsWith('cal_')))
   const main=s.moves.filter(m=>m.phase==='Workout')
   shortest=Math.min(shortest,main.length)
   assert.ok(main.length>=4)
   all.add(signature(s))
   for(const m of s.moves){
    const id=m.id,detail=app.moves[id]
    if(detail.equipment==='home')body.add(id)
    used.add(id)
    assert.ok(m.sets>0&&m.sets<=4&&m.reps<=12&&m.rest<=90&&Number.isInteger(m.seconds),id)
    assert.equal(app.bySide.has(id),m.each,id)
    assert.equal(app.timers.has(id),m.seconds>0,id)
    assert.equal(m.reps>0,!app.timers.has(id),id)
    assert.ok(detail.equipment==='home'||type==='full'||type===detail.equipment,id)
    if(['calisthenics','mobility'].includes(goal))assert.equal(detail.equipment,'home')
    if(age<18||age>=65||skill==='start')assert.ok(!jump.test(id)&&(!detail.level||detail.level==='start'),id)
    if(id==='warmMarch'||id==='easyWalk')longest=Math.max(longest,m.seconds)
   }
   days++
  }
  profiles++
 }
 if(goals.size<12)near++
}
console.log({days,profiles,uniqueExerciseMixes:all.size,used:used.size,bodyweight:body.size,shortest,longest,near,repeat})
assert.ok(longest<=300)
assert.equal(near,0)
assert.equal(repeat,0)
for(const d of app.catalog.filter(d=>['bodyweight','cardio','mobility'].includes(d.family)))assert.ok(used.has(d.id),d.id)
for(const goal in app.goalLabel){
 const p={...base,goal,skill:'advanced',noJump:true,nutritionMode:'adult',reference:'female',activity:'light'}
 assert.ok(app.targets(p).enabled)
 assert.ok(!app.targets({...p,age:17}).enabled)
 assert.ok(app.weeklyPlan(p).every(s=>s.moves.every(m=>!jump.test(m.id))))
 const variants=new Set(Array.from({length:40},(_,planSeed)=>app.weeklyPlan({...p,planSeed:planSeed+1}).map(signature).join('|')))
 assert.equal(variants.size,40)
}
