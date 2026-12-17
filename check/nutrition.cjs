'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const win = {};
Function('window', fs.readFileSync(path.join(__dirname, '../app/nutrition.js'), 'utf8'))(win);
const plan = win.nutritionTargets;
const sample = Object.freeze({
  age: 30, kg: 70, cm: 175, goal: 'strength', activity: 'light', reference: 'range',
  gender: 'skip', nutritionMode: 'adult', days: 3, minutes: 25
});
const targets = changes => plan({...sample, ...changes});
const fields = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
const activities = ['low', 'light', 'moderate', 'high'];

function checkGeneral(result) {
  assert.equal(result.enabled, false);
  assert.ok(result.reason && result.explanation);
  assert.deepEqual(result.micros, []);
  for (const field of fields) assert.equal(result[field], null);
}

for (const profile of [null, undefined, {}, [], false]) checkGeneral(plan(profile));
for (const changes of [
  {nutritionMode: 'general'}, {nutritionMode: undefined}, {nutritionMode: true},
  {age: 17}, {age: 13}, {age: 18.4}, {age: 100}, {age: '30'}, {age: NaN},
  {kg: NaN}, {cm: Infinity}, {kg: '70'}, {kg: 39, cm: 140}, {kg: 181, cm: 220},
  {kg: 50, cm: 129}, {kg: 115, cm: 221}, {kg: 55}, {kg: 125},
  {reference: 'skip', gender: 'man'}, {reference: undefined}, {reference: 'constructor'},
  {activity: 'toString'}, {activity: ''}, {goal: 'unknown'},
  {age: 99, kg: 41, cm: 140, activity: 'low', reference: 'female'},
  {age: 19, kg: 149, cm: 200, activity: 'high', reference: 'male'},
  {age: 19, kg: 149, cm: 200, activity: 'high', reference: 'range'}
]) checkGeneral(targets(changes));

// The high-energy example above is still in scope for the single female reference.
assert.equal(targets({age: 19, kg: 149, cm: 200, activity: 'high', reference: 'female'}).enabled, true);
assert.deepEqual(fields.map(k => plan(sample)[k]), [[2375, 2750], [112, 112], [304, 369], [79, 92], [25, 38]]);
for (const gender of ['woman', 'man', 'nonbinary', 'skip', undefined]) {
  assert.deepEqual(targets({gender, days: 6, minutes: 40, type: 'gym'}), plan(sample));
}

// DRI equation outputs rounded to 25 kcal for 175 cm and 70 kg.
for (const [age, reference, expected] of [
  [18, 'female', [2350, 2600, 2775, 3100]],
  [18, 'male', [2825, 3025, 3350, 3725]],
  [30, 'female', [2200, 2375, 2500, 2775]],
  [30, 'male', [2550, 2750, 2925, 3225]]
]) {
  assert.deepEqual(activities.map(activity => targets({age, reference, activity}).calories[0]), expected);
}

for (const [goal, grams] of [['lean', 84], ['endurance', 98], ['strength', 112], ['muscle', 112]]) {
  const t = targets({goal});
  assert.deepEqual(t.protein, [grams, grams]);
  assert.deepEqual(t.calories, plan(sample).calories);
}

function mineral(age, name) {
  const item = targets({age}).micros.find(m => m.name === name);
  return [item.low, item.high];
}
assert.deepEqual(mineral(18, 'Iron'), [11, 15]);
assert.deepEqual(mineral(19, 'Iron'), [8, 18]);
assert.deepEqual(mineral(30, 'Magnesium'), [310, 400]);
assert.deepEqual(mineral(31, 'Magnesium'), [320, 420]);
assert.deepEqual(mineral(50, 'Calcium'), [1000, 1000]);
assert.deepEqual(mineral(51, 'Calcium'), [1000, 1200]);
assert.deepEqual(mineral(51, 'Iron'), [8, 8]);
assert.deepEqual(mineral(70, 'Vitamin D'), [15, 15]);
assert.deepEqual(mineral(71, 'Vitamin D'), [20, 20]);
assert.deepEqual(mineral(71, 'Calcium'), [1200, 1200]);
assert.deepEqual(targets({age: 18}).fiber, [26, 38]);
assert.deepEqual(targets({age: 51}).fiber, [21, 30]);

// Every span must match its independently requested references, even when the higher
// endpoint comes from a different reference (e.g. iron versus potassium).
let tested = 0;
for (const age of [18, 19, 30, 31, 50, 51, 70, 71, 99]) {
  for (const [cm, kg] of [[140, 40], [160, 52.3], [175, 70], [180, 126], [200, 150]]) {
    for (const goal of ['lean', 'strength', 'muscle', 'endurance']) {
      for (const activity of activities) {
        const profile = {age, cm, kg, goal, activity};
        const single = ['female', 'male'].map(reference => targets({...profile, reference}));
        const both = targets(profile);
        for (const t of single) {
          if (!t.enabled) {
            checkGeneral(t);
            continue;
          }
          for (const key of fields) assert.equal(t[key][0], t[key][1]);
          const [energy, protein, carbs, fat] = fields.map(k => t[k][0]);
          assert.ok(energy >= 1400 && energy <= 4500);
          assert.ok(Math.abs(4 * (protein + carbs) + 9 * fat - energy) <= 2);
          assert.ok(protein * 4 / energy >= 0.10 && protein * 4 / energy <= 0.24);
          assert.ok(protein <= 2 * kg && protein >= 0.85 * kg);
          assert.ok(fat * 9 / energy >= 0.25 && fat * 9 / energy <= 0.35);
          assert.ok(carbs >= 130 && carbs * 4 / energy >= 0.45 && carbs * 4 / energy <= 0.65);
          assert.equal(new Set(t.micros.map(m => m.name)).size, 18);
          assert.ok(t.micros.every(m => m.foods && m.unit && m.low > 0 && m.low === m.high));
          tested++;
        }
        if (single.some(t => !t.enabled)) {
          checkGeneral(both);
          continue;
        }
        assert.equal(both.enabled, true);
        for (const key of fields) {
          assert.deepEqual(both[key], single.map(t => t[key][0]).sort((a, b) => a - b));
        }
        for (const m of both.micros) {
          const expected = single.map(t => t.micros.find(i => i.name === m.name).low);
          assert.deepEqual([m.low, m.high], expected.sort((a, b) => a - b));
        }
      }
    }
  }
}
assert.ok(tested > 1000);
console.log('Nutrition checks passed for ' + tested + ' adult estimates, reference ranges and general mode.');
