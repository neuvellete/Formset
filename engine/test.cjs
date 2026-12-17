'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..','app',f),'utf8');
const js = read('program.js');
const compile = wasm => {
  const scope = {};
  const code = wasm ? js.replace('return portablePolicy();', 'throw Error("wasm did not load");') : js;
  Function('window','WebAssembly',code)(scope, wasm ? WebAssembly : undefined);
  return scope.makeProgram;
};
const native = compile(true), fallback = compile(false);
const all = Function(read('motion.js') + '\nreturn formsetDemos().catalogue')();
const catalogue = new Map(all.map(row => [row.id,row]));
const seen = new Set();
const workouts = new Set();
const impact = new Set(['jumpingJack','highKnees','fastFeet','mountainClimber','pikePush','closePush']);
const iso = new Set('wallSit plank bearHold sidePlank flutterKick calfStretch'.split(' '));
let profiles=0, daysCount=0, exercises=0, maxWalk=0;
for (const age of [13,17,18,35,64,65,99])
for (const [kg,cm] of [[54.8,162.2],[90,187],[120,160]])
for (const type of ['home','db','gym'])
for (const goal of ['lean','muscle','strength','endurance'])
for (const skill of ['start','regular','advanced'])
for (const days of [2,3,4,5])
for (const minutes of [15,25,40]) {
  const p = Object.freeze({age,kg,cm,type,goal,skill,days,minutes});
  const plan = native(p);
  assert.equal(plan.length,days);
  assert.equal(JSON.stringify(plan),JSON.stringify(fallback(p)), 'native vs JS');
  assert.equal(new Set(plan.map(session => session.title)).size,days);
  const patterns = new Set();
  for (const {title,moves} of plan) {
    assert(title.length && title.length <= 24);
    assert.equal(new Set(moves.map(row => row.id)).size, moves.length);
    assert.equal(moves[0].phase,'Warm-up');
    assert.equal(moves[moves.length-1].phase,'Cool-down');
    const main = moves.filter(m=>m.phase==='Workout');
    assert(main.length>=4);
    patterns.add(main.map(m => m.id).join(','));
    workouts.add(JSON.stringify(main));
    let time = 0, phaseIndex = 0;
    for (const {phase,id,reps,seconds,rest,each,sets} of moves) {
      const index = ['Warm-up','Workout','Cool-down'].indexOf(phase);
      assert(index>=phaseIndex);
      phaseIndex = index;
      const detail = catalogue.get(id);
      assert(detail, id);
      if (id==='gobletSquat'||id.startsWith('db')) assert.equal(type,'db');
      if (detail.category==='Gym machines'||id==='inclineWalk') assert.equal(type,'gym');
      if (skill==='start'||age<18||age>=65||kg*10000>=30*cm*cm) assert(!impact.has(id),id);
      for(const n of [sets,seconds,reps,rest])assert(Number.isInteger(n)&&n>=0);
      assert.equal(typeof each,'boolean');
      assert((seconds>0)!==(reps>0));
      assert(sets>0 && sets<=4 && rest<=90 && reps<=12);
      if (iso.has(id)) assert(seconds>0);
      if (id==='warmMarch'||id==='easyWalk') maxWalk=Math.max(maxWalk,seconds);
      if (phase!=='Workout') assert(rest===0 && sets===1);
      time += sets*((reps*3+seconds)*(each?2:1)+rest);
      seen.add(id); exercises++;
    }
    assert(time<=minutes*60 && time>minutes*60-10);
    daysCount++;
  }
  assert.equal(patterns.size,days);
  profiles++;
}
console.log({profiles,daysCount,exercises,uniqueWorkouts:workouts.size,maxWalk,used:seen.size,
  missing:[...catalogue.keys()].filter(id => !seen.has(id))});
assert.equal(catalogue.size,100);
const gearOnly=[...catalogue.keys()].filter(id=>/^(bb|kb|band|pecDeck|calfPress)/.test(id));
assert.equal(gearOnly.length,20);
assert.deepEqual([...catalogue.keys()].filter(id=>!seen.has(id)),gearOnly);
for (const type of ['home','db','gym'])
for (const skill of ['start','regular','advanced'])
for (const minutes of [15,25,40]) {
  const p = {age:35,kg:74,cm:176,type,skill,days:3,minutes};
  const variants = ['lean','muscle','strength','endurance'].map(goal=>JSON.stringify(native({...p,goal})));
  assert.equal(new Set(variants).size,4);
  assert.throws(() => native({...p,days:1,goal:'lean'}), RangeError);
}
