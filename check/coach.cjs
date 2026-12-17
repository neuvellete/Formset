'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const sandbox = {window: {}};
for (const file of ['nutrition.js', 'coach.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'app', file), 'utf8'), sandbox);
}
const {foodCoach: {menu, ask, swap}, nutritionTargets} = sandbox.window;
const profile = {age: 30, kg: 70, cm: 175, goal: 'strength', activity: 'light', reference: 'range', nutritionMode: 'adult'};
const targets = nutritionTargets(profile);
const teen = nutritionTargets({...profile, age: 16});
const general = nutritionTargets({...profile, nutritionMode: 'general'});
assert.equal(targets.enabled, true);
const diets = ['all', 'nonveg', 'vegetarian', 'vegan'];
const fields = ['kcal', 'protein', 'carbs', 'fat', 'fiber'];
const total = (plan, key) => plan.reduce((n, meal) => n + meal[key], 0);
const numbers = /\d+\s*(?:g\b|kcal|mg\b|µg\b)|≈/i;
const titles = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const adultCases = [
  targets,
  nutritionTargets({...profile, age: 63, reference: 'female', kg: 50, cm: 150, goal: 'lean', activity: 'low'}),
  nutritionTargets({...profile, age: 20, reference: 'male', kg: 107, cm: 193, goal: 'muscle', activity: 'high'}),
  nutritionTargets({...profile, age: 45, reference: 'female', kg: 93, cm: 164, goal: 'muscle', activity: 'moderate'})
];
function checkDiet(text, diet) {
  if (diet === 'vegan' || diet === 'vegetarian') assert.doesNotMatch(text, /\b(chicken|salmon|beef|fish|meat|eggs?)\b/i);
  if (diet === 'vegan') {
    assert.doesNotMatch(text.replace(/soy milk|peanut butter/gi, ''), /\b(eggs?|yogurt|cheese|butter|milk)\b/i);
  }
}
function checkMains(plan, diet, seed) {
  const hasMeat = meal => /\b(chicken|salmon)\b/.test(meal.foods);
  const expected = diet === 'nonveg' ? [true, true] : diet === 'all' ? [seed % 2 === 0, seed % 2 === 1] : [false, false];
  assert.deepEqual([hasMeat(plan[1]), hasMeat(plan[2])], expected);
}
let count = 0;
for (const diet of diets) {
  const variations = titles.map(() => new Set());
  for (let seed = 0; seed < 6; seed++) {
    for (const t of adultCases) {
      const plan = menu(t, diet, seed);
      checkMains(plan, diet, seed);
      count++;
      assert.equal(plan.length, 4);
      for (const [i, meal] of plan.entries()) {
        assert.equal(meal.title, titles[i]);
        assert.match(meal.foods, /^\d+ g /);
        for (const nutrient of fields) assert.ok(Number.isInteger(meal[nutrient]) && meal[nutrient] >= 0);
        checkDiet(meal.foods, diet);
      }
      for (const k of ['calories', 'protein', 'carbs', 'fat']) {
        const expected = (t[k][0] + t[k][1]) / 2;
        const actual = total(plan, k === 'calories' ? 'kcal' : k);
        assert.ok(Math.abs(actual / expected - 1) < (k === 'calories' ? 0.04 : 0.16), [diet, seed, k, actual, expected].join(' '));
      }
      assert.ok(total(plan, 'fiber') > 0);
    }
    for (const t of [general, teen, null, {}, {...targets, enabled: false}, {...targets, protein: []}]) {
      const plan = menu(t, diet, seed);
      checkMains(plan, diet, seed);
      for (const [i, meal] of plan.entries()) {
        checkDiet(meal.foods, diet);
        assert.doesNotMatch(meal.foods, /\d|kcal/);
        for (const k of fields) assert.equal(meal[k], null);
        variations[i].add(meal.foods);
        assert.notEqual(swap(t, diet, seed, i).foods, meal.foods);
      }
    }
  }
  for (const set of variations) assert.equal(set.size, 6);
}
assert.deepEqual(menu(targets), menu(targets, 'all', 6));
assert.notDeepEqual(menu(targets), menu({...targets, protein: [134, 134]}));
assert.deepEqual(swap(targets, 'vegan', 0, 2), menu(targets, 'vegan', 1)[2]);

// Recalculate a sample meal independently from USDA SR Legacy per 100 g.
const reference = [
  [379, 13.15, 67.7, 6.52, 10.1], [89, 1.09, 22.84, 0.33, 2.6],
  [598, 22.21, 22.31, 51.36, 5], [59, 10.19, 3.6, 0.39, 0]
];
const oats = menu(targets)[0];
const grams = Array.from(oats.foods.matchAll(/(\d+) g /g), x => Number(x[1]));
assert.equal(grams.length, reference.length);
fields.forEach((key, i) => assert.equal(oats[key], Math.round(reference.reduce((s, row, j) => s + row[i] * grams[j] / 100, 0))));

// Held-out questions cover both the trained classifier and explicit guards.
const questions = [
  ['Please suggest something for my evening meal', /^Dinner/],
  ['I want a quick bite', /^Snack/],
  ['What should I eat for recovery?', /After training/],
  ['Need more energy for training', /Before training/],
  ['Cheap vegan meals please', /lentils/],
  ['Trying to build muscles', /muscle growth/],
  ['Something healthy between meals', /^Snack/],
  ['what do i eat in the morning?', /^Breakfast/],
  ['What do you recommend postworkout?', /After training/],
  ['carbs before my session', /Before training/],
  ['What food should i consume today?', /Breakfast[\s\S]*Lunch[\s\S]*Dinner[\s\S]*Snack/],
  ['How much protien do i need each day?', /112 g per day/],
  ['crab?', /Carbohydrates ≈ 304–369 g/],
  ['how much fibre', /Fiber ≈ 25–38 g/],
  ['total cals in a day', /2375–2750 kcal/],
  ['What are healthy fats?', /79–92 g/],
  ['Tell me my daily macro breakdown please', /Maintenance[\s\S]*Protein[\s\S]*Carbohydrates[\s\S]*Dietary fat[\s\S]*Fiber/],
  ['protein crab fiber vitamin calories consume one day', /Maintenance[\s\S]*Protein[\s\S]*Carbohydrates[\s\S]*Fiber[\s\S]*Vitamin/],
  ['How to stay hydrated every day?', /water regularly/],
  ['What should I drink after gym?', /water regularly/],
  ['any substitutes for chicken?', /lentils/],
  ['what is my vit d intake?', /Vitamin D ≈ 15 µg/],
  ['vitamin b-12', /Vitamin B12 ≈ 2\.4 µg/],
  ['iron and calcium', /Calcium ≈ 1000 mg[\s\S]*Iron ≈ 8–18 mg/],
  ['how much protein in chicken breast', /nutrition label/],
  ['How many calories did I burn?', /workout summary/],
  ['can u code me a website', /I can help with food/],
  ['what is the weather today?', /I can help with food/],
  ['how to setup workout', /I can help with food/],
  ['I had a bad day', /I can help with food/],
  ['What is the capital of India?', /I can help with food/],
  ['<img src=x onerror=alert(1)>', /I can help with food/]
];
for (const [q, pattern] of questions) {
  assert.match(ask(q, targets), pattern, q);
  for (const t of [general, teen]) {
    assert.doesNotMatch(ask(q, t), numbers, q);
  }
  assert.doesNotMatch(ask(q, targets), /<|>|NaN|undefined/);
}
for (const m of targets.micros) {
  const answer = ask('How much ' + m.name + ' per day?', targets, 'vegan');
  assert.ok(answer.includes(m.name + ' ≈ ' + m.low), answer);
  assert.ok(answer.includes(m.unit), answer);
  checkDiet(answer, 'vegan');
  assert.doesNotMatch(ask(m.name, teen), numbers);
}
for (const q of ['I am 15, how much protein?', 'Meals for a 14 year old', 'meal ideas for a teen', 'I am pregnant, how many calories?',
  'I have diabetes. how many carbs?', 'kidney disease protein', 'I have allergies', 'vitamin D supplement dose', 'I want to eat 700 kcal each day',
  'what calorie deficit', 'help me stop eating', 'i am underweight and need protein']) {
  assert.doesNotMatch(ask(q, targets), numbers, q);
}
for (const q of ['vegan food plan', 'plant-based lunch', 'vegetarian menu', 'food suggestions for vegans', 'protein ideas', 'vitamins and minerals']) {
  checkDiet(ask(q, targets, 'vegan'), 'vegan');
}
checkDiet(ask('vegan menu', targets, 'all'), 'vegan');
checkDiet(ask('food suggestions for vegans', targets, 'all'), 'vegan');
for (const diet of diets) {
  for (const q of ['After a workout', 'Protein ideas', 'Vitamin B12', 'Meal plan', 'Non-veg dinner', 'Mixed meal ideas']) {
    const response = ask(q, targets, diet);
    assert.doesNotMatch(response, /undefined/);
    checkDiet(response, diet);
    assert.doesNotMatch(ask(q, teen, diet), numbers);
  }
  for (const m of targets.micros) checkDiet(sandbox.window.foodCoach.sources(m, diet), diet);
}
assert.match(ask('Non-veg dinner', targets), /salmon/);
assert.match(ask('Mixed dinner', targets, 'nonveg'), /tofu/);
checkDiet(ask('Veg lunch', targets, 'nonveg'), 'vegetarian');
checkDiet(ask('No non-veg for dinner', targets, 'nonveg'), 'vegetarian');
assert.match(ask('Protein ideas', targets, 'vegetarian'), /Greek yogurt/);
assert.match(ask('Vitamin B12', targets, 'vegetarian'), /yogurt/);
console.log('Food coach passed', count, 'adult menus, general-mode checks, swaps, questions and all daily micronutrients.');
