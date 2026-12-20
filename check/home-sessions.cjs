'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const files=['motion','library','sessions','bodyweight','cardio','mobility','reference','explore','home-sessions']
const source=files.map(n=>fs.readFileSync(path.join(__dirname,'../app',n+'.js'),'utf8')).join('\n')
const {routines,addedMoves,moves,bySide,timers,levelLabel,goalLabel,estimate,routineFocus}=Function(
  'const window={};'+source+';return {routines,addedMoves,moves,bySide,timers,levelLabel,goalLabel,estimate,routineFocus}'
)()
const sessions=routines.filter(s=>s.series==='Home sessions')
assert.equal(sessions.length,12)
assert.equal(routines.length,636)
assert.equal(new Set(routines.map(s=>s.title)).size,routines.length)
const main=s=>s.moves.filter(m=>m.phase==='Workout')
assert.equal(new Set(routines.map(s=>main(s).map(m=>m.id).sort().join(','))).size,routines.length)
for(const n of [15,25,40,60])assert.equal(sessions.filter(s=>s.minutes===n).length,3)
const ids=new Set(),levels=Object.keys(levelLabel)
const jumps=new Set('cv_line cv_buttKick cv_seal cv_pogo cv_ski jumpingJack highKnees fastFeet'.split(' '))
for(const s of sessions){
  assert.equal(s.type,'home')
  assert.ok(goalLabel[s.goal]&&levelLabel[s.skill]&&routineFocus.includes(s.focus))
  assert.ok(s.description.includes('No equipment'))
  assert.ok(fs.existsSync(path.join(__dirname,'../app',s.photo+'.jpg')))
  assert.equal(new Set(s.moves.map(m=>m.id)).size,s.moves.length)
  assert.equal(s.moves[0].phase,'Warm-up')
  assert.equal(s.moves.at(-1).phase,'Cool-down')
  let seconds=0,phase=0
  for(const m of s.moves){
    assert.equal(moves[m.id].equipment,'home')
    assert.equal(moves[m.id].gear,'Bodyweight')
    assert.ok(levels.indexOf(moves[m.id].level||'start')<=levels.indexOf(s.skill),m.id)
    assert.equal(m.each,bySide.has(m.id))
    assert.equal(m.seconds>0,timers.has(m.id))
    assert.equal(m.reps>0,!timers.has(m.id))
    const next=['Warm-up','Workout','Cool-down'].indexOf(m.phase)
    assert.ok(next>=phase)
    phase=next
    assert.ok(Number.isInteger(m.sets)&&m.sets>=1&&m.sets<=3)
    assert.ok(m.rest>=0&&m.rest<=90)
    if(m.phase==='Workout'){
      ids.add(m.id)
      assert.ok(m.rest>=20)
      if(s.skill==='start'&&m.reps)assert.ok(m.sets<=2)
    }else assert.equal(m.rest,0)
    if(jumps.has(m.id)){
      assert.notEqual(s.skill,'start')
      assert.ok(m.sets<=2&&m.seconds<=15&&m.rest>=60)
      assert.ok(/land/i.test(s.description))
    }
    seconds+=m.sets*((m.seconds||m.reps*3)*(m.each?2:1)+m.rest)
  }
  assert.equal(seconds,s.minutes*60,s.title)
  assert.equal(estimate(s),s.minutes)
}
assert.equal(addedMoves.length,36)
assert.deepEqual(addedMoves.map(m=>m.id).filter(id=>!ids.has(id)),[])
console.log('12 home sessions checked across 15, 25, 40 and 60 minutes. All 36 new exercises covered.')
