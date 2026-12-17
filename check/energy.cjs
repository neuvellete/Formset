const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const load = file => fs.readFileSync(path.join(__dirname, '..', 'app', file), 'utf8');
const win = {};
Function('window', load('energy.js'))(win);
const { estimate, met } = win.formsetEnergy;
const { catalogue } = Function(load('motion.js') + '\nreturn formsetDemos()')();

const adult = { age: 32, kg: 80 };
const work = [{ id: 'bike', seconds: 600 }];
const equipment = {
  bbRdl: 5, bbRow: 3.5, bbCurl: 3.5, bbShrug: 3.5, bbDeadlift: 5, bbFrontSquat: 5,
  kbGoblet: 5, kbDeadlift: 5, kbRow: 3.5, kbSplit: 3.5, kbCarry: 4.5, kbCurl: 3.5,
  bandSquat: 3.5, bandPullApart: 3.5, bandCurl: 3.5, bandRow: 3.5,
  bandSideStep: 3.5, bandPress: 3.5, calfPress: 3.5, pecDeck: 3.5
};
for (const [id, value] of Object.entries(equipment)) assert.equal(met(id), value, id);
const movements = new Set([...catalogue.map(move => move.id), ...Object.keys(equipment)]);
assert.ok(movements.size >= 100);
for (const id of movements) {
  assert.ok(Number.isFinite(met(id)) && met(id) > 1, id);
  assert.ok(estimate([{ id, seconds: 60 }], adult).kcal > 0, id);
}
assert.equal(met('plank'), 2.8);
assert.equal(met('bike'), 5);
assert.equal(met('toString'), null);
assert.equal(met('__proto__'), null);

// 10 minutes × (5 − 1) MET × 3.5 × 80 kg / 200 = 56 net kcal.
const result = estimate(work, adult);
assert.equal(result.kcal, 56);
assert.equal(result.minutes, 10);
assert.equal(result.low, 39);
assert.equal(result.high, 73);
assert.ok(result.reason.length);
assert.deepEqual(estimate(work, { ...adult, gender: 'woman', nutritionMode: 'adult' }), result);
assert.deepEqual(estimate(work, { ...adult, nutritionMode: 'general' }), result);
assert.deepEqual(estimate(work, { ...adult, nutritionMode: 'general', hideBurn: false }), result);
assert.equal(estimate(work, { ...adult, nutritionMode: 'adult', hideBurn: true }), null);
assert.equal(estimate(work, { ...adult, nutritionMode: 'general', hideBurn: true }), null);
assert.equal(estimate(work, { ...adult, kg: 40 }).kcal, 28);
assert.equal(estimate(work, { ...adult, age: 18 }).kcal, 56);

// Splitting a set does not compound roundoff. Custom intensities work too.
assert.deepEqual(estimate(Array(120).fill({ id: 'bike', seconds: 5 }), adult), result);
assert.deepEqual(estimate([{ id: 'extended', met: 5, seconds: 600 }], adult), result);
const mixed = estimate([...work, { id: 'plank', seconds: 30 }], adult);
assert.equal(mixed.kcal, 57);
assert.equal(mixed.minutes, 10.5);
assert.equal(estimate([{ id: 'plank', seconds: 0.5 }], adult).minutes, 0.5 / 60);

for (const bad of [null, undefined, {}, { age: 32 }, { kg: 80 }, ...[
  { age: 13 }, { age: 17 }, { age: 17.9 }, { age: 100 }, { age: '33' },
  { kg: '80' }, { kg: NaN }, { kg: 0 }, { kg: Infinity }, { kg: 451 },
  { hideBurn: true }, { pregnant: true },
  { clinical: true }, { breastfeeding: true }
].map(fields => ({ ...adult, ...fields }))]) assert.equal(estimate(work, bad), null);

const invalid = [
  null, {}, { seconds: 60, met: 3 }, { id: 'rest', seconds: 60 },
  { id: 'rest', seconds: 60, met: 1 },
  ...[-1, 0, 86401, '60', NaN, Infinity].map(seconds => ({ id: 'bike', seconds })),
  ...[-1, 0, 1, '5', null, NaN, Infinity, 26].map(met => ({ id: 'bike', seconds: 60, met }))
];
for (const segments of [null, {}, [], invalid]) assert.equal(estimate(segments, adult), null);
assert.deepEqual(estimate([...invalid, ...work], adult), result);
console.log(`Energy checks passed for ${movements.size} activities and custom MET intervals.`);
