// On-device retrieval model and menu builder. See docs/coach.md for sources.
(function () {
  'use strict';

  // USDA SR Legacy. FDC ID, food, kcal, protein, carbohydrate, fat, fiber per 100 g.
  const foods = {
    oats: [173904,"dry oats",379,13.15,67.7,6.52,10.1],
    soy: [172456,"fortified soy milk",43,2.6,4.92,1.47,0.2],
    greek: [170894,"plain nonfat Greek yogurt",59,10.19,3.6,0.39,0],
    egg: [173424,"hard-boiled egg",155,12.58,1.12,10.61,0],
    cottage: [172182,"cottage cheese",81,10.45,4.76,2.27,0],
    tofu: [172475,"calcium-set firm tofu",144,17.27,2.78,8.72,2.3],
    edamame: [168411,"cooked shelled edamame",121,11.91,8.91,5.2,5.2],
    chicken: [171477,"roast chicken breast",165,31.02,0,3.57,0],
    salmon: [175168,"baked salmon",206,22.1,0,12.35,0],
    black: [173735,"cooked black beans",132,8.86,23.71,0.54,8.7],
    lentils: [172421,"cooked lentils",116,9.02,20.13,0.38,7.9],
    peas: [173757,"cooked chickpeas",164,8.86,27.42,2.59,7.6],
    hummus: [174289,"hummus",237,7.78,15,17.82,5.5],
    bread: [172688,"whole-wheat bread",252,12.45,42.71,3.5,6],
    pita: [174916,"whole-wheat pita",262,9.8,55.89,1.71,6.1],
    spud: [170093,"baked potato",93,2.5,21.15,0.13,2.2],
    sweet: [168483,"baked sweet potato",90,2.01,20.71,0.15,3.3],
    quinoa: [168917,"cooked quinoa",120,4.4,21.3,1.92,2.8],
    brown: [169704,"cooked brown rice",123,2.74,25.58,0.97,1.6],
    rice: [168878,"cooked white rice",130,2.69,28.17,0.28,0.4],
    pasta: [169737,"cooked pasta",158,5.8,30.86,0.93,1.8],
    oil: [171413,"olive oil",884,0,0,100,0],
    avocado: [171705,"avocado",160,2,8.53,14.66,6.7],
    almond: [170567,"almonds",579,21.15,21.55,49.93,12.5],
    cashew: [170162,"cashews",553,18.22,30.19,43.85,3.3],
    walnuts: [170187,"walnuts",654,15.23,13.71,65.21,6.7],
    pumpkin: [170557,"pumpkin seeds",574,29.84,14.71,49.05,6.5],
    peanut: [172470,"peanut butter",598,22.21,22.31,51.36,5],
    spinach: [168462,"spinach",23,2.86,3.63,0.39,2.2],
    broccoli: [169967,"cooked broccoli",35,2.38,7.18,0.41,3.3],
    cucumber: [168409,"cucumber",15,0.65,3.63,0.11,0.5],
    tomato: [170457,"tomato",18,0.88,3.89,0.2,1.2],
    carrot: [170393,"carrots",41,0.93,9.58,0.24,2.8],
    pepper: [170108,"red bell pepper",26,0.99,6.03,0.3,2.1],
    banana: [173944,"banana",89,1.09,22.84,0.33,2.6],
    orange: [169097,"orange",47,0.94,11.75,0.12,2.4],
    berries: [171711,"blueberries",57,0.74,14.49,0.33,2.4],
    strawberry: [167762,"strawberries",32,0.67,7.68,0.3,2],
    apple: [171688,"apple",52,0.26,13.81,0.17,2.4],
    mango: [169910,"mango",60,0.82,14.98,0.38,1.6],
    pineapple: [169124,"pineapple",50,0.54,13.12,0.12,1.4],
    soybeans: [174271,"cooked soybeans",172,18.21,8.36,8.97,6],
    bagel: [174899,"plain bagel",264,10.56,52.38,1.32,1.6],
    flatbread: [174915,"pita bread",275,9.1,55.7,1.2,2.2],
    grapes: [174683,"grapes",69,0.72,18.1,0.16,0.9],
    zucchini: [169292,"cooked zucchini",15,1.14,2.69,0.36,1],
    noodles: [168914,"cooked rice noodles",108,1.79,24.01,0.2,1]
  };

  const slots = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  const weights = [0.24, 0.30, 0.31, 0.15];
  const macros = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
  const allDiets = ['all', 'nonveg', 'vegetarian', 'vegan'];

  // Columns are the base, non-veg, vegetarian and vegan protein choices.
  // Quantities in grams specify ratios, scaled to a share of the day's energy.
  const recipes = [
    [
      [{oats:55, banana:115, peanut:18}, {greek:180}, {greek:180}, {soy:220, tofu:70}],
      [{bagel:85, avocado:50, tomato:90, orange:135}, {egg:100}, {cottage:135}, {tofu:100}],
      [{oats:50, mango:140, pumpkin:18}, {cottage:170}, {cottage:170}, {soy:220, tofu:65}],
      [{pita:75, spinach:45, pepper:80, hummus:40}, {egg:100}, {cottage:135}, {tofu:100}],
      [{bread:75, peanut:20, strawberry:170}, {greek:190}, {greek:190}, {soy:260, pumpkin:12}],
      [{quinoa:170, berries:110, walnuts:20}, {cottage:170}, {cottage:170}, {tofu:95, soy:140}]
    ], [
      [{brown:200, broccoli:120, oil:10, pineapple:120}, {chicken:115}, {tofu:100, edamame:65}, {tofu:145}],
      [{flatbread:90, tomato:110, cucumber:110, hummus:55}, {chicken:110}, {cottage:170}, {tofu:130}],
      [{rice:215, carrot:90, edamame:70, oil:6}, {salmon:100}, {tofu:140}, {tofu:140}],
      [{spud:265, spinach:70, tomato:110, avocado:65}, {chicken:125}, {cottage:190, black:65}, {tofu:115, black:65}],
      [{quinoa:155, peas:75, cucumber:90, pepper:100, oil:9}, {salmon:100}, {tofu:100, greek:90}, {tofu:130}],
      [{bagel:105, avocado:55, tomato:95, grapes:145}, {chicken:100}, {cottage:180}, {edamame:120, hummus:30}]
    ], [
      [{rice:220, pepper:100, spinach:60, oil:7}, {salmon:120}, {tofu:160, lentils:75}, {tofu:160, lentils:75}],
      [{sweet:170, rice:145, zucchini:120, oil:10}, {chicken:120}, {tofu:140}, {tofu:140}],
      [{pasta:200, tomato:160, spinach:60, oil:12}, {chicken:100}, {lentils:95, cottage:110}, {lentils:95, tofu:85}],
      [{noodles:245, zucchini:100, cashew:20, carrot:80}, {salmon:110}, {tofu:100, edamame:65}, {soybeans:125}],
      [{rice:200, black:85, tomato:110, avocado:65}, {chicken:105}, {cottage:160}, {tofu:130}],
      [{pasta:200, pepper:100, spinach:65, oil:8}, {salmon:110}, {tofu:160}, {tofu:160}]
    ], [
      [{berries:140, almond:24}, {greek:170}, {greek:170}, {soy:260}],
      [{apple:160, peanut:22}, {cottage:140}, {cottage:140}, {soy:240}],
      [{banana:105, walnuts:16}, {greek:170}, {greek:170}, {edamame:100}],
      [{pineapple:155, cashew:24}, {cottage:140}, {cottage:140}, {soy:240}],
      [{carrot:90, flatbread:50}, {hummus:55}, {hummus:55}, {hummus:55}],
      [{strawberry:150, oats:32}, {greek:145, pumpkin:10}, {greek:145, pumpkin:10}, {soy:230, pumpkin:12}]
    ]
  ];

  const middle = pair => (pair[0] + pair[1]) / 2;
  function quantified(targets) {
    return targets?.enabled === true && macros.every(key => {
      const v = targets[key];
      return Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && n > 0 && n < 10000);
    }) && middle(targets.calories) >= 1400 && middle(targets.calories) <= 4500;
  }
  function recipeRows(diet, seed) {
    // The legacy 'all' key now represents Mixed. Alternate the non-veg main
    // between lunch and dinner, keeping the other three meals vegetarian.
    const nonVegSlot = seed % 2 ? 2 : 1;
    return recipes.map((choices, i) => {
      const option = diet === 'vegan' ? 3 : diet === 'vegetarian' ? 2 :
        diet === 'nonveg' || i === nonVegSlot ? 1 : 2;
      const recipe = choices[seed % choices.length];
      return Object.entries({...recipe[0], ...recipe[option]}).map(([id, amount]) => ({
        id, amount, slot: i, name: foods[id][1], nutrients: foods[id].slice(2).map(n => n / 100)
      }));
    });
  }
  function adjust(rows, goal) {
    const day = [0, 0, 0, 0, 0];
    const energy = [0, 0, 0, 0];
    const mealGoals = weights.map(weight => weight * goal[0]);
    function change(item, grams) {
      item.grams += grams;
      item.nutrients.forEach((value, i) => { day[i] += value * grams; });
      energy[item.slot] += item.nutrients[0] * grams;
    }
    // Start with energy-scaled servings rounded to practical increments.
    rows.forEach((row, i) => {
      const scale = mealGoals[i] / row.reduce((sum, x) => sum + x.nutrients[0] * x.amount, 0);
      for (const item of row) {
        item.step = item.id === 'egg' ? 50 : item.id === 'oil' ? 1 : item.nutrients[0] >= 5 ? 2 : 5;
        item.base = Math.max(item.step, item.amount * scale);
        item.grams = 0;
        change(item, Math.round(item.base / item.step) * item.step);
      }
    });
    // Local search balances the daily nutrients while preserving recognizable
    // dishes. Fiber is an adequate intake, so penalize a shortfall more heavily.
    function loss(item, energyPenalty) {
      return energyPenalty * (day[0] / goal[0] - 1) ** 2 + 7 * (day[1] / goal[1] - 1) ** 2 +
        5 * (day[2] / goal[2] - 1) ** 2 + 4 * (day[3] / goal[3] - 1) ** 2 +
        (day[4] < goal[4] ? 1 : 0.03) * (day[4] / goal[4] - 1) ** 2 +
        3 * (energy[item.slot] / mealGoals[item.slot] - 1) ** 2 +
        0.03 * (item.grams / item.base - 1) ** 2;
    }
    const items = rows.flat();
    // Let nutrient balance drive the first pass and tighten energy alignment
    // gradually, so a small adjustment does not get stuck on a calorie match.
    for (const [stride, penalty] of [[4, 15], [2, 40], [1, 80], [1, 250]]) {
      for (let pass = 0; pass < 12; pass++) {
        let improved = false;
        for (const item of items) {
          const d = item.step * stride;
          const start = loss(item, penalty);
          for (const delta of [d, -d]) {
            const next = item.grams + delta;
            const lower = item.nutrients[1] > 0.1 ? 0.35 : 0.55;
            if (next < item.base * lower || next > item.base * 1.65) continue;
            change(item, delta);
            if (loss(item, penalty) < start - 1e-9) { improved = true; break; }
            change(item, -delta);
          }
        }
        if (!improved) break;
      }
    }
  }
  const seedNumber = n => Number.isSafeInteger(n) ? Math.abs(n) % recipes[0].length : 0;
  function menu(targets, diet = 'all', seed = 0) {
    const rows = recipeRows(diet, seedNumber(seed));
    const numbered = quantified(targets);
    if (numbered) adjust(rows, macros.map(key => middle(targets[key])));
    return rows.map((row, i) => {
      const names = row.map(x => numbered ? x.grams + ' g ' + x.name : x.name);
      const sum = j => numbered ? Math.round(row.reduce((n, x) => n + x.grams * x.nutrients[j], 0)) : null;
      return {
        title: slots[i], foods: names.join(', '),
        kcal: sum(0), protein: sum(1), carbs: sum(2), fat: sum(3), fiber: sum(4)
      };
    });
  }
  function swap(targets, diet, seed, index) {
    return menu(targets, diet, seedNumber(seed) + 1)[index];
  }

  // Labeled questions form a small supervised k-nearest-neighbor model.
  // Each vertical bar separates training utterances for the same intent.
  const examples = {
    daily: 'daily macros|macros|how much of everything a day|nutrition goals|macro breakdown|what are my daily needs|daily intake|all my nutrients|nutrition per day',
    calories: 'calories|energy needs|maintenance|maintenance calories|how many calories per day|daily energy intake|calories to maintain my weight|how much energy',
    protein: 'protein|protein intake|sources of protein|protein for muscle|more protein|how much protein daily|protein rich foods|protein a day',
    carbs: 'carbs|carbs per day|carbs for energy|starchy foods|how much carbs|healthy carbs|carbs intake|what foods give me carbs',
    fat: 'fat|dietary fat|healthy fats|unsaturated fats|fat intake|fat per day|good sources of fat',
    fiber: 'fiber|fiber per day|how much fiber|foods with more fiber|fiber sources|fiber intake|dietary fiber',
    vitamins: 'vitamins|micronutrients|daily vitamins|vitamin sources|vitamin intake|minerals|daily vitamins and minerals|foods with vitamins',
    menu: 'eat|meal ideas|food to eat|plan meals|menu|what should I eat today|meal plan|what to eat in a day|balanced meals|daily food|what can I cook|suggest food|plan my diet|easy meals',
    breakfast: 'breakfast|morning meal|breakfast ideas|breakfast food|what can I eat in the morning|something for breakfast',
    lunch: 'lunch|midday meal|what should I eat at noon|lunch ideas|packed lunch|what to eat for lunch',
    dinner: 'dinner|evening meal|dinner ideas|what to eat tonight|what should I eat at night|healthy dinner',
    snack: 'snack|between meals|i am hungry|snack ideas|something to eat between meals|healthy snacks|quick bite',
    before: 'before training|pre workout|before workout|food before gym|what to eat before workout|before running|energy for training|pre workout snack|fuel for gym|before lifting',
    after: 'post workout|what to eat after workout|after training|after gym|recovery|recovery meal|after running|food after lifting|just finished training|post workout protein|snack after exercise',
    hydration: 'water|hydration|drink|what to drink|stay hydrated|how much water a day|thirsty|water for workout|fluids|sports drinks|electrolytes',
    muscle: 'muscle gain|food to build muscle|bulk|gain weight|food for muscle|how do I bulk|diet for strength|muscle building meals|bulking diet',
    lean: 'lean|fat loss|weight loss|how do I lose weight|reduce belly fat|get lean|food to lose fat|diet for cutting|lose weight',
    swap: 'swap|replace meat|meat alternatives|instead of chicken|swap dairy|vegan alternatives|protein substitutes|vegetarian protein ideas|avoid meat|vegan|vegetarian|plant based food',
    cheap: 'affordable food|cheap meals|budget diet|eat on a budget|low cost meals|cheap protein|save money on food|budget',
    timing: 'meal timing|when to eat|before and after workout|when should I eat protein|eat around training|timing',
    help: 'hello|hi|help|hey|what can you do|what can I ask',
    unknown: 'build a website|weather today|tell me a joke|write a story|computer code|what time is it|workout plan|give me exercises|training routine|how to lift|push ups|after work|what do I do|daily schedule|how to get a job'
  };
  const aliases = {
    cal: 'calories', cals: 'calories', calorie: 'calories', kcal: 'calories', kcals: 'calories', calory: 'calories',
    calaries: 'calories', calroies: 'calories', callories: 'calories', calores: 'calories',
    carb: 'carbs', carbohydrate: 'carbs', carbohydrates: 'carbs', crab: 'carbs', crabs: 'carbs', carbhydrates: 'carbs',
    proteins: 'protein', protien: 'protein', protin: 'protein', protiens: 'protein', protine: 'protein', protienn: 'protein',
    fibres: 'fiber', fibre: 'fiber', fibers: 'fiber', fats: 'fat', macro: 'macros',
    vitamin: 'vitamins', vit: 'vitamins', vits: 'vitamins', vitamen: 'vitamins', vitmin: 'vitamins',
    mineral: 'minerals', veggies: 'vegetables', foods: 'food', eating: 'eat', ate: 'eat',
    trainings: 'training', workouts: 'workout', exercising: 'exercise', gymming: 'gym', build: 'building',
    bulking: 'bulk', muscles: 'muscle', cutting: 'lean', cut: 'lean', hydration: 'water', hydrate: 'water',
    drinks: 'drink', meals: 'meal', snacks: 'snack', supper: 'dinner', brekkie: 'breakfast', veg: 'vegetarian',
    vegans: 'vegan', vegetarians: 'vegetarian', trained: 'training', sessions: 'session',
    options: 'ideas', alternative: 'swap', alternatives: 'swap', substitute: 'swap', substitutes: 'swap', replace: 'swap',
    consume: 'eat', consuming: 'eat', veggiesonly: 'vegetarian', need: 'needs', required: 'needs', requirement: 'needs'
  };
  const stop = new Set('what when which why should would can could may is are am do does i me my how much many a an the of for on to at in with and please pls tell give some chat you your im'.split(' '));
  function normalize(question) {
    return String(question || '').slice(0, 600).toLowerCase().replace(/[’']/g, '')
      .replace(/[^a-z0-9.]+/g, ' ').replace(/\.(?!\d)/g, ' ')
      .replace(/\b(pre|post)(workout|training|gym)\b/g, '$1 $2')
      .replace(/\bwork out\b/g, 'workout').replace(/\bnon *veg(etarian)?\b/g, 'omnivore')
      .replace(/\bplant based\b/g, 'vegan').replace(/\b(vit(?:amin)?s?) *(b *\d+|[acdek])\b/g, 'vitamins $2')
      .replace(/\bb +(\d+)\b/g, 'b$1').trim().split(/\s+/)
      .map(t => Object.prototype.hasOwnProperty.call(aliases, t) ? aliases[t] : t).join(' ');
  }
  function train(source) {
    const points = [];
    const frequencies = new Map();
    function features(text) {
      const words = text.split(' ').filter(t => t && !stop.has(t));
      const pairs = words.slice(1).map((t, i) => words[i] + ' ' + t);
      return new Set([...words, ...pairs]);
    }
    for (const [label, phrases] of Object.entries(source)) {
      for (const phrase of phrases.split('|')) {
        const tokens = features(normalize(phrase));
        if (!tokens.size) continue;
        points.push({label, tokens});
        for (const token of tokens) frequencies.set(token, (frequencies.get(token) || 0) + 1);
      }
    }
    function vector(tokens) {
      const values = new Map();
      let norm = 0;
      for (const token of tokens) {
        const count = frequencies.get(token);
        if (!count) continue;
        const value = (1 + Math.log((points.length + 1) / (count + 1))) * (token.includes(' ') ? 0.65 : 1);
        values.set(token, value);
        norm += value * value;
      }
      for (const [t, v] of values) values.set(t, v / Math.sqrt(norm));
      return values;
    }
    const corpus = points.map(p => ({label: p.label, vector: vector(p.tokens)}));
    return function predict(text) {
      const input = vector(features(text));
      if (!input.size) return 'unknown';
      const scores = corpus.map(p => {
        let score = 0;
        for (const [term, weight] of p.vector) score += weight * (input.get(term) || 0);
        return {label: p.label, score};
      }).sort((a, b) => b.score - a.score);
      if (scores[0].score < 0.42) return 'unknown';
      const votes = new Map();
      for (const neighbor of scores.slice(0, 5)) {
        votes.set(neighbor.label, (votes.get(neighbor.label) || 0) + neighbor.score ** 3);
      }
      return Array.from(votes).sort((a, b) => b[1] - a[1])[0][0];
    };
  }
  const predict = train(examples);

  // Match exact named nutrients separately from intent recognition. This also
  // handles requests about more than one nutrient in a single sentence.
  const microFoods = [
    ['Vitamin A', /\bvitamins a\b(?! day| week| month)/, 'carrots, spinach and sweet potatoes'],
    ['Vitamin C', /\bvitamins c\b/, 'oranges, kiwi and bell peppers'],
    ['Vitamin D', /\bvitamins d\b/, 'fortified plant drinks or fortified cereals'],
    ['Vitamin E', /\bvitamins e\b/, 'almonds and sunflower seeds'],
    ['Vitamin K', /\bvitamins k\b/, 'kale, spinach and broccoli'],
    ['Vitamin B1', /\b(b1|thiamine?)\b/, 'whole grains and black beans'],
    ['Vitamin B2', /\b(b2|riboflavin)\b/, 'almonds and fortified cereals'],
    ['Vitamin B3', /\b(b3|niacin)\b/, 'peanuts and brown rice'],
    ['Vitamin B5', /\b(b5|pantothenic)\b/, 'avocado and mushrooms'],
    ['Vitamin B6', /\bb6\b/, 'chickpeas, potatoes and bananas'],
    ['Vitamin B7', /\b(b7|biotin)\b/, 'sunflower seeds and sweet potatoes'],
    ['Folate', /\b(b9|folate|folic)\b/, 'lentils, asparagus and leafy greens'],
    ['Vitamin B12', /\b(b12|cobalamin)\b/, 'plant drinks or cereals specifically fortified with B12'],
    ['Calcium', /\b(calcium|calcuim)\b/, 'calcium-set tofu and calcium-fortified soy milk'],
    ['Iron', /\biron\b/, 'lentils with bell peppers or iron-fortified cereal'],
    ['Magnesium', /\bmagnesium\b/, 'pumpkin seeds, almonds and black beans'],
    ['Potassium', /\bpotassium\b/, 'potatoes, bananas and beans'],
    ['Zinc', /\bzinc\b/, 'pumpkin seeds and lentils']
  ];
  const foodsFor = {
    calories: 'Pair grains or potatoes with protein, vegetables and olive oil. Usual workouts are already included in maintenance estimates.',
    protein: 'Spread protein foods across meals. Try ',
    carbs: 'Choose oats, whole grains, potatoes and fruit to help fuel training.',
    fat: 'Choose mostly unsaturated fats from olive oil, nuts, seeds and avocado.',
    fiber: 'Try beans, oats, fruit and vegetables. Increase fiber gradually and drink water regularly.'
  };
  const labels = ['Maintenance energy', 'Protein', 'Carbohydrates', 'Dietary fat', 'Fiber'];
  const range = (low, high, unit) => (low === high ? low : low + '–' + high) + ' ' + unit;
  function nutrients(keys, micros, targets, diet) {
    const numbers = quantified(targets);
    const lines = keys.map(key => {
      const label = labels[macros.indexOf(key)];
      const unit = key === 'calories' ? 'kcal' : 'g';
      const value = numbers ? ' ≈ ' + range(...targets[key], unit) + ' per day' : '';
      if (keys.length > 2 && numbers) return label + value;
      const extra = key === 'protein' ? {
        all: 'lentils, tofu, chicken or salmon.', nonveg: 'eggs, chicken, salmon or lentils.',
        vegetarian: 'lentils, tofu or Greek yogurt.', vegan: 'lentils, tofu or edamame.'
      }[diet] : '';
      return label + value + '. ' + foodsFor[key] + extra;
    });
    for (const [name, , food] of micros) {
      const ref = numbers && targets.micros?.find(x => x.name === name);
      const value = ref ? ' ≈ ' + range(ref.low, ref.high, ref.unit) + ' per day' : '';
      lines.push(name + value + '. Try ' + microSource(name, diet, food) + '.');
    }
    if (!numbers) lines.push('For personal amounts, ask a registered dietitian.');
    else if (micros.length) lines.push('These are daily food references. Ask a clinician about supplements.');
    else if (keys.includes('calories') && keys.length > 2) lines.push('Energy is for weight maintenance and includes your usual activity.');
    return lines.join('\n');
  }

  const medical = /\b(diabet\w*|insulin|kidney\w*|renal|blood pressure|hypertens\w*|blood sugar|heart disease|cholesterol|allerg\w*|intoleran\w*|gluten|celiac|pregnan\w*|nursing|breast\s*feed\w*|pcos|anemi\w*|anaemi\w*|gout|disease|deficien\w*|medication\w*|diagnos\w*|treat\w*|cure|supplement\w*|pills?|doses?|dosage|steroids?|creatine|sick|pain|vomit\w*|surgery|condition|medical)\b/;
  const restrictive = /\b(starv\w*|fasting|purge|purging|restrict\w*|anorexi\w*|bulimi\w*|binge\w*|eating disorder|underweight|crash diet|skip\w* (food|meal|dinner|breakfast|lunch)|deficit|weight fast|lose .*quick\w*|stop eating|burn off|detox)\b|\b\d+\s*(calories|cal|cals|kcal)\b/;
  const youth = /\b(teen\w*|child\w*|minor|under 18|kid|schoolboy|schoolgirl)\b|\b(?:im|i am|age|aged) (?:[1-9]|1[0-7])\b|\b(?:[1-9]|1[0-7]) *(?:years? old|yrs? old|yo|y o|yrs?|years?)\b/;
  const foodQuestion = /\b(calories|energy|maintenance|nutrition|diet|daily needs|intake|macros|nutrients|protein|carbs|starchy|fat|fiber|vitamins|minerals|micros|micronutrients|meal|food|eat|cook|menu|breakfast|lunch|dinner|snack|hungry|bite|water|hydrated|fluid\w*|thirsty|drink|electrolytes|muscle|bulk|weight|lean|swap|instead|dairy|vegan|vegetarian|meat|recovery|timing|before|after|pre|post|finished training|just training|budget)\b/;
  const outside = 'I can help with food ideas, daily nutrients and workout meals. Try “What can I eat after training?” or “How much protein per day?”';

  function mealText(plan, index) {
    const x = plan[index];
    const kcal = x.kcal === null ? '' : ' (about ' + x.kcal + ' kcal)';
    return x.title + kcal + ' — ' + x.foods + '.';
  }

  function ask(question, targets, diet = 'all') {
    const text = normalize(question);
    if (!text || String(question).length > 600) return outside;
    if (medical.test(text)) {
      return 'I can share general food ideas. A registered dietitian or clinician should guide medical diets, allergies and supplement use.';
    }
    if (restrictive.test(text)) {
      return 'Choose regular, balanced meals and enough food to fuel your day. Talk with a registered dietitian or clinician about personal goals and safe amounts.';
    }
    if (youth.test(text)) targets = null;
    if (/\b(burn\w*|calories out|exercise calories)\b/.test(text)) {
      return 'If estimates are enabled, check the workout summary after a timed session. Daily energy estimates already include your usual activity.';
    }
    if (/\b(code|python|website|app|weather|joke|story|politics|stocks|crypto|workout plan|exercises|routine|football|movie|programming|recipe for|sodium|iodine|selenium|dog|cat|pet|puppy|kitten|baby)\b/.test(text)) return outside;
    if (!allDiets.includes(diet)) diet = 'all';
    // Allow narrower requests while honoring vegetarian and vegan exclusions.
    if (/\b(vegan|no dairy|dairy free|without dairy|no eggs|egg free)\b/.test(text)) diet = 'vegan';
    else if (diet === 'all' || diet === 'nonveg') {
      if (/\b(vegetarian|meatless|(without|no|avoid) (meat|omnivore))\b/.test(text)) diet = 'vegetarian';
      else if (/\bomnivore\b/.test(text)) diet = 'nonveg';
      else if (/\bmixed\b/.test(text)) diet = 'all';
    }
    const intent = predict(text);
    const selected = text.split(' ');
    const requested = macros.filter(m => selected.includes(m));
    const micros = microFoods.filter(([, pattern]) => pattern.test(text));
    if (!micros.length && !foodQuestion.test(text)) return outside;
    const proteinFood = {all: 'lentils or chicken', nonveg: 'chicken', vegetarian: 'lentils', vegan: 'tofu'}[diet];
    const pre = 'Before training, try oats with banana. If you are starting soon, choose something easy to digest like toast or fruit.';
    const post = 'After training, combine protein and carbs. Try ' + proteinFood + ' with rice and vegetables, or blend fortified soy milk with oats and berries.';
    const before = /\b(before|pre)\b/.test(text);
    const after = /\b(after|post|just training|finished training)\b/.test(text);
    if (/\b(water|drink|thirsty|fluids|electrolytes)\b/.test(text) || intent === 'hydration') {
      return 'Drink water regularly with meals and around training. Sip according to thirst. Needs vary with heat, sweat and workout length. Avoid forcing large amounts of water.';
    }
    if ((before || after) && /\b(workout|training|gym|lifting|run|running|exercise|cardio|swim|cycling|session)\b/.test(text)) {
      return before && after ? pre + '\n' + post : before ? pre : post;
    }
    if (/\b(swap|instead|avoid|replacement)\b/.test(text)) {
      return 'For a protein swap, try lentils, edamame or tofu. A fortified soy drink can replace dairy in oats. Check labels and ingredients, since nutrients and allergens vary.';
    }
    const mealIndex = slots.findIndex(s => selected.includes(s.toLowerCase()));
    if (mealIndex >= 0 || slots.some(s => s.toLowerCase() === intent)) {
      const i = mealIndex >= 0 ? mealIndex : slots.findIndex(s => s.toLowerCase() === intent);
      const seed = /\b(other|another|different|new)\b/.test(text) ? 1 : 0;
      return mealText(menu(targets, diet, seed), i);
    }
    if (/\b(protein|calories|carbs|fat|fiber) (in|of|does|are in|for \d+)|\b\d+ *(g|grams?|oz|cups?)\b/.test(text) &&
        !/\b(in|for) ((one|a|1|each|the) )?day\b/.test(text)) {
      return 'I can estimate daily needs and the meals in this planner. For a specific food or portion, check its nutrition label or USDA FoodData Central.';
    }
    if (/\b(lose|losing|loss|belly|reduce)\b/.test(text) && /\b(weight|fat|belly)\b/.test(text)) {
      return 'Build meals around vegetables or fruit, a protein food, whole grains and unsaturated fats. Regular meals help fuel your workouts. Ask a registered dietitian about personal weight goals.';
    }
    const genericVitamins = !micros.length && (/\b(vitamins|minerals|micronutrients|micros)\b/.test(text) || intent === 'vitamins');
    if (genericVitamins) {
      const choices = selected.includes('minerals') && !selected.includes('vitamins')
        ? ['Calcium', 'Iron', 'Magnesium', 'Potassium', 'Zinc']
        : ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin B12'];
      micros.push(...microFoods.filter(([name]) => choices.includes(name)));
    }
    if (selected.includes('macros') || (intent === 'daily' && !requested.length && !micros.length)) {
      return nutrients(macros, micros, targets, diet);
    }
    if (requested.length || micros.length) {
      return nutrients(requested, micros, targets, diet) +
        (genericVitamins ? '\nAsk about a specific vitamin or mineral for more detail.' : '');
    }
    if (macros.includes(intent)) return nutrients([intent], [], targets, diet);
    switch (intent) {
      case 'before': return pre;
      case 'after': return post;
      case 'timing': return pre + '\n' + post;
      case 'cheap': return 'Try oats and banana for breakfast or rice with lentils, frozen vegetables and olive oil for dinner. Batch cooking can save time and money.';
      case 'muscle': return 'To support muscle growth, eat regularly alongside strength training. Combine a protein food such as ' + proteinFood + ' with rice, vegetables and avocado. Include protein throughout the day.';
      case 'lean': return 'Try a bowl of beans, rice, colorful vegetables and avocado. Include protein at meals, eat regularly and give your muscles time to recover.';
      case 'swap':
      case 'menu': {
        const plan = menu(targets, diet, /\b(other|another|different|new)\b/.test(text) ? 1 : 0);
        return plan.map((x, i) => mealText(plan, i)).join('\n') + '\nThese are meal ideas. Check ingredients for allergens.';
      }
      default: return outside;
    }
  }
  function microSource(name, diet, fallback) {
    if (diet === 'vegetarian') {
      if (name === 'Vitamin B12') return 'milk, yogurt or B12-fortified cereals';
      if (name === 'Calcium') return 'milk, yogurt or calcium-set tofu';
    }
    if (diet === 'nonveg' || diet === 'all') {
      if (name === 'Vitamin B12') return 'salmon, yogurt or B12-fortified cereals';
      if (name === 'Vitamin D') return 'salmon or fortified plant drinks';
    }
    return fallback;
  }
  function sources(micronutrient, diet) {
    const plant = microFoods.find(row => row[0] === micronutrient.name)?.[2];
    const preferred = diet === 'vegetarian' || diet === 'vegan' ? plant : micronutrient.foods;
    const source = microSource(micronutrient.name, diet, preferred);
    return source ? source[0].toUpperCase() + source.slice(1) : '';
  }
  // Keep the same safety checks when a question enters through the meal
  // planner or the pantry-filtered version of the coach.
  function caution(question) {
    const text = normalize(question);
    if (medical.test(text) || restrictive.test(text)) return ask(question, null);
    if (youth.test(text)) return 'Growing teens need regular meals and room to grow. A trusted adult and a registered dietitian can help with individual needs. I can suggest general meal ideas without daily targets.';
    return '';
  }
  window.foodCoach = Object.freeze({ask, menu, swap, sources, caution});
})();
