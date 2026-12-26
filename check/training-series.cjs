// Exercise all seven equipment paths and shared viewer registrations without a browser.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'../app',name),'utf8')
const display=Array.from(read('index.html').matchAll(/src="([\w-]+)\.js"/g),m=>m[1])
  .filter(n=>/^(rig|steps)(-|$)|^(studio|viewer|technique)$/.test(n))
const files=['motion','library','sessions','bodyweight','cardio','mobility','reference','explore','home-sessions']
const source=files.map(n=>read(n+'.js')).join('\n;')
const snapshot='const old=JSON.stringify(routines);'
const rest=['training-series',...display].map(n=>read(n+'.js')).join('\n;')
const app=Function('const window={};\n'+source+'\n;'+snapshot+'\n'+rest+
  ';return {old,routines,moves,bySide,timers,estimate,eqLabel,levelLabel,goalLabel,routineFocus,guideRig,guideSteps,thumbnails}')()
const {routines,moves,bySide,timers,estimate,eqLabel,levelLabel,goalLabel,routineFocus}=app
assert.equal(JSON.stringify(routines.slice(0,636)),app.old,'Legacy routines changed')
assert.equal(routines.length,980)
const workout=s=>s.moves.filter(m=>m.phase==='Workout')
const key=s=>workout(s).map(m=>m.id).sort().join('/')
assert.equal(new Set(routines.map(key)).size,980,'Duplicate main set')
assert.equal(new Set(routines.map(s=>s.title)).size,980,'Duplicate title')
const added=routines.slice(636)
assert.equal(added.length,344)
assert.ok(added.some(s=>s.type==='home'&&s.skill==='start'&&s.focus==='Full body'&&s.description.includes('No equipment needed')))
assert.ok(!added.some(s=>s.description.includes('No equipment needed')&&s.description.includes('wall')))
const levels=Object.keys(levelLabel)
for(const gear of Object.keys(eqLabel)){
  const list=routines.filter(s=>s.type===gear)
  assert.equal(list.length,140,gear)
  assert.deepEqual(levels.map(skill=>list.filter(s=>s.skill===skill).length),[47,47,46],gear)
  const recent=list.filter(s=>s.series==='Training series')
  assert.equal(recent.length,gear==='home'?12:['gym','db'].includes(gear)?54:56)
  assert.deepEqual(new Set(recent.map(s=>s.skill)),new Set(levels))
  assert.deepEqual(new Set(recent.map(s=>s.minutes)),new Set([15,25,40,60]))
}
const used=new Set()
const trained=new Set('dbRdl dbPress dbSplit dbLunge kbSplit splitSquat reverseLunge singleHinge singleBridge lateralLunge pushup sidePlank bbRdl bbRow cablePullThrough'.split(' '))
const advanced=new Set(['bbDeadlift','bbFrontSquat','closePush','pikePush'])
for(const s of added){
  assert.equal(s.series,'Training series')
  assert.ok(goalLabel[s.goal]&&levelLabel[s.skill]&&routineFocus.includes(s.focus)&&routineFocus.includes(s.series))
  assert.ok(s.description&&fs.existsSync(path.join(__dirname,'../app',s.photo+'.jpg')))
  assert.equal(s.moves[0].phase,'Warm-up')
  assert.equal(s.moves.at(-1).phase,'Cool-down')
  assert.equal(new Set(s.moves.map(m=>m.id)).size,s.moves.length,s.title)
  const main=workout(s)
  assert.equal(main.length,({15:5,25:6,40:8,60:10})[s.minutes])
  const gear=new Set(main.map(m=>moves[m.id].equipment).filter(e=>e!=='home'))
  if(s.type==='full'){
    assert.ok(gear.size>=2,s.title)
    for(const k of gear)assert.ok(s.description.includes(eqLabel[k].toLowerCase()),s.title)
  }else assert.deepEqual(gear,new Set(s.type==='home'?[]:[s.type]),s.title)
  let seconds=0,phase=0
  for(const m of s.moves){
    const d=moves[m.id],id=m.id,context=s.title+' · '+id
    assert.ok(d&&!id.startsWith('cal_'),context)
    const tier=Math.max(advanced.has(id)?2:trained.has(id)?1:0,levels.indexOf(d.level||'start'))
    assert.ok(tier<=levels.indexOf(s.skill),context)
    assert.equal(m.each,bySide.has(id),context)
    assert.equal(m.seconds>0,timers.has(id),context)
    assert.equal(m.reps>0,!timers.has(id),context)
    assert.ok([m.seconds,m.reps,m.rest,m.sets].every(Number.isInteger),context)
    assert.ok(m.sets>=1&&m.sets<=(s.skill==='start'?2:3),context)
    assert.ok(m.rest>=0&&m.rest<=110,context)
    if(m.phase==='Workout'){
      assert.ok(m.rest>=20,context)
      assert.ok(m.seconds?m.seconds<=50:m.reps<=10,context)
    }else assert.equal(m.rest,0)
    const next=['Warm-up','Workout','Cool-down'].indexOf(m.phase)
    assert.ok(next>=phase)
    phase=next
    seconds+=m.sets*((m.seconds||m.reps*3)*(m.each?2:1)+m.rest)
    if(used.has(id))continue
    used.add(id)
    assert.ok(app.guideRig(d)&&app.guideSteps(d)?.length,context)
    assert.ok(app.thumbnails[id]?.startsWith('data:image/gif;base64,'),context)
  }
  assert.equal(seconds,s.minutes*60,s.title)
  assert.equal(estimate(s),s.minutes)
}
const hour=list=>list.filter(s=>s.minutes===60).length
assert.equal(hour(added),74)
assert.equal(hour(routines),77)
console.log('980 unique routines, 140 per equipment type (47/47/46).',added.length,'new sessions including',hour(added),'of 60 minutes.',used.size,'exercises with 3D and GIF previews.')
