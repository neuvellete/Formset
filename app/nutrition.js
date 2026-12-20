// Offline daily food planning. Equations, scope and table links are in docs/nutrition.md.
(() => {
  'use strict';

  // 2023 Dietary Reference Intakes for Energy. Each row is [intercept, age, cm, kg].
  // Activity is total usual movement, including exercise. Age 18 also receives 20 kcal for growth.
  const equations = {
    adult: {
      female: {
        low:      [584.90, -7.01, 5.72, 11.71],
        light:    [575.77, -7.01, 6.60, 12.14],
        moderate: [710.25, -7.01, 6.54, 12.34],
        high:     [511.83, -7.01, 9.07, 12.56]
      },
      male: {
        low:      [753.07, -10.83, 6.50, 14.10],
        light:    [581.47, -10.83, 8.30, 14.94],
        moderate: [1004.82, -10.83, 6.52, 15.91],
        high:     [-517.88, -10.83, 15.61, 19.11]
      }
    },
    age18: {
      female: {
        low:      [55.59, -22.25, 8.43, 17.07],
        light:    [-297.54, -22.25, 12.77, 14.73],
        moderate: [-189.55, -22.25, 11.74, 18.34],
        high:     [-709.59, -22.25, 18.22, 14.25]
      },
      male: {
        low:      [-447.51, 3.68, 13.01, 13.15],
        light:    [19.12, 3.68, 8.62, 20.28],
        moderate: [-388.19, 3.68, 12.66, 20.46],
        high:     [-671.75, 3.68, 15.38, 23.25]
      }
    }
  };

  const proteinRates = {lean:1.2, endurance:1.4, strength:1.6, muscle:1.6,
    maintain:1.2, gain:1.6, recomp:1.6, mobility:1.2, athletic:1.4, abs:1.4, fitness:1.2, calisthenics:1.4};

  function daily({age, kg, cm, activity, goal}, ref) {
    const teen = age === 18;
    const [base, a, h, w] = equations[teen ? 'age18' : 'adult'][ref][activity];
    const energy = base + a * age + h * cm + w * kg + (teen ? 20 : 0);
    // Decline out-of-scope estimates rather than quietly replacing them with a boundary.
    if (energy < 1400 || energy > 4500) return null;
    const calories = Math.round(energy / 25) * 25;
    const rate = proteinRates[goal];
    const minProtein = Math.ceil(calories * 0.10 / 4);
    const maxProtein = Math.floor(Math.min(calories * 0.24 / 4, 2 * kg));
    if (minProtein > maxProtein) return null;
    const protein = Math.max(minProtein, Math.min(maxProtein, Math.round(rate * kg)));
    const fat = Math.round(calories * 0.30 / 9);
    const carbs = Math.round((calories - 4 * protein - 9 * fat) / 4);
    const fiber = ref === 'female' ? (teen ? 26 : age <= 50 ? 25 : 21) : (age <= 50 ? 38 : 30);
    return {calories, protein, carbs, fat, fiber};
  }

  // Health Canada RDA or AI. Paired values are always female first and male second.
  function micronutrients(age, reference) {
    const teen = age === 18;
    const over50 = age > 50;
    function item(name, unit, foods, female, male = female) {
      const values = reference === 'range' ? [female, male] : [reference === 'female' ? female : male];
      return {name, unit, low: Math.min(...values), high: Math.max(...values), foods};
    }
    return [
      item('Vitamin A', 'µg RAE', 'Carrots, sweet potatoes, spinach', 700, 900),
      item('Vitamin C', 'mg', 'Bell peppers, oranges, kiwi', teen ? 65 : 75, teen ? 75 : 90),
      item('Vitamin D', 'µg', 'Salmon, fortified milk or fortified plant drinks', age > 70 ? 20 : 15),
      item('Vitamin E', 'mg', 'Almonds, sunflower seeds, sunflower oil', 15),
      item('Vitamin K', 'µg', 'Kale, broccoli, spinach', teen ? 75 : 90, teen ? 75 : 120),
      item('Vitamin B1', 'mg', 'Whole grains, black beans, sunflower seeds', teen ? 1 : 1.1, 1.2),
      item('Vitamin B2', 'mg', 'Yogurt, almonds, fortified cereal', teen ? 1 : 1.1, 1.3),
      item('Vitamin B3', 'mg NE', 'Chicken, peanuts, brown rice', 14, 16),
      item('Vitamin B5', 'mg', 'Mushrooms, avocado, sunflower seeds', 5),
      item('Vitamin B6', 'mg', 'Chickpeas, potatoes, bananas', teen ? 1.2 : over50 ? 1.5 : 1.3, over50 ? 1.7 : 1.3),
      item('Vitamin B7', 'µg', 'Cooked eggs, sunflower seeds, sweet potatoes', teen ? 25 : 30),
      item('Folate', 'µg DFE', 'Lentils, asparagus, leafy greens', 400),
      item('Vitamin B12', 'µg', 'Fish, eggs, B12-fortified cereal or plant drinks', 2.4),
      item('Calcium', 'mg', 'Yogurt, calcium-set tofu, fortified soy milk', teen ? 1300 : over50 ? 1200 : 1000, teen ? 1300 : age > 70 ? 1200 : 1000),
      item('Iron', 'mg', 'Lentils, beef, iron-fortified cereal', teen ? 15 : over50 ? 8 : 18, teen ? 11 : 8),
      item('Magnesium', 'mg', 'Pumpkin seeds, almonds, black beans', teen ? 360 : age <= 30 ? 310 : 320, teen ? 410 : age <= 30 ? 400 : 420),
      item('Potassium', 'mg', 'Potatoes, beans, bananas', teen ? 2300 : 2600, teen ? 3000 : 3400),
      item('Zinc', 'mg', 'Pumpkin seeds, beef, lentils', teen ? 9 : 8, 11)
    ];
  }

  function general(reason) {
    return {
      enabled: false, reason, calories: null, protein: null, carbs: null, fat: null, fiber: null, micros: [],
      explanation: 'Try pairing a protein food with whole grains, vegetables or fruit, and a source of unsaturated fat. A registered dietitian can help with individual needs.'
    };
  }

  window.nutritionTargets = function nutritionTargets(p) {
    if (!p || !Number.isInteger(p.age)) return general('Complete your profile for food planning.');
    if (p.age < 18) return general('Use Meal builder to see the nutrients in your food. Daily calorie targets are for ages 18 and up because your needs change as you grow.');
    if (p.nutritionMode !== 'adult') return general('General food ideas are on. Use this mode during pregnancy, while nursing or if you have special dietary needs.');
    if (!['female', 'male', 'range'].includes(p.reference) ||
        !['low', 'light', 'moderate', 'high'].includes(p.activity) ||
        !Object.prototype.hasOwnProperty.call(proteinRates,p.goal)) {
      return general('Check your nutrition reference and activity in Food settings, and your training goal in Profile.');
    }
    const scope = 'Your measurements or estimated energy needs fall outside this planner’s range. Check your entries or talk to a registered dietitian.';
    if (p.age > 99 || !Number.isFinite(p.cm) || !Number.isFinite(p.kg) ||
        p.cm < 130 || p.cm > 220 || p.kg < 40 || p.kg > 180) return general(scope);
    const ratio = p.kg * 10000 / (p.cm * p.cm);
    if (ratio < 18.5 || ratio > 40) return general(scope);

    // A range compares two complete reference calculations. Identity is never inferred.
    const both = p.reference === 'range';
    const estimates = (both ? ['female', 'male'] : [p.reference]).map(ref => daily(p, ref));
    if (estimates.some(e => !e)) return general(scope);
    function span(key) {
      const values = estimates.map(e => e[key]);
      return [Math.min(...values), Math.max(...values)];
    }
    return {
      enabled: true, reason: '',
      calories: span('calories'), protein: span('protein'), carbs: span('carbs'),
      fat: span('fat'), fiber: span('fiber'), micros: micronutrients(p.age, p.reference),
      explanation: 'Daily estimates for healthy adults use Dietary Reference Intakes. ' +
        (p.age === 18 ? 'Energy includes an allowance for growth. ' : 'Energy estimates aim to maintain weight. ') +
        'Usual workouts are included. Count them only once. ' +
        (both ? 'Ranges compare the two reference tables. ' : '') +
        'Use these as food planning examples. Individual needs vary. Avoid using these values to dose supplements.'
    };
  };
})();
