# Food planning in Formset

Formset estimates an average day of food for healthy adults who choose daily estimates. The calculation runs on the device in [nutrition.js](../app/nutrition.js). It uses published equations and tables. It does not measure food intake, diagnose nutrient deficiencies or set a weight loss target.

## When to use general food ideas

Choose general food ideas during pregnancy, while nursing, if you have a history of disordered eating, if you have kidney disease or if you need a medical diet. A registered dietitian or clinician can help with individual needs. Teenagers under 18 get general ideas only.

The app also withholds numerical targets for missing or invalid inputs, ages outside 18–99, heights outside 130–220 cm, weights outside 40–180 kg, weight divided by height squared outside 18.5–40 kg/m² or unrounded energy estimates outside 1,400–4,500 kcal/day. These are limits of this planner. They do not define a healthy weight or safe calorie intake. A comparison requires both equations to be in scope.

## Daily energy

The [2023 Dietary Reference Intakes for Energy equations](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html) use age in completed years, height in centimeters, weight in kilograms and overall physical activity. Choose the reference independently of gender. The comparison option shows both reference results sorted from low to high for each nutrient. The span compares population references. Its endpoints do not describe a personal minimum and maximum.

Choose the activity that represents a typical day, including work, travel, chores and training. A short workout alone rarely makes an otherwise seated day very active.

| App value | DRI activity category | Typical pattern |
| --- | --- | --- |
| Low | Inactive | Ordinary daily tasks with limited additional movement |
| Light | Low active | Daily tasks plus regular walking or equivalent activity |
| Moderate | Active | Considerable daily movement, physical work or training |
| High | Very active | Sustained vigorous activity or demanding physical work |

The equation for each combination of age group, reference and activity is `base + a × age + h × cm + w × kg`. For example, the low active adult female reference uses `575.77 − 7.01 × age + 6.60 × cm + 12.14 × kg`. At age 18, Formset uses the 14–18 equations plus the published 20 kcal growth allowance. From 19 onward the estimate aims to maintain weight. Formset rounds to the nearest 25 kcal for display. Real energy needs can differ considerably. **Usual exercise is already included.** Avoid adding estimated workout calories a second time.

## Protein, carbohydrate, fat and fiber

The example split starts with 1.2 g protein per kilogram for the lean goal, 1.4 for endurance and 1.6 for muscle or strength. These are Formset planning choices informed by [Nutrition and Athletic Performance](https://doi.org/10.1016/j.jand.2015.12.006) and the [ISSN position on protein and exercise](https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/). A goal changes the example split without changing daily energy.

Protein is rounded to whole grams within 10–24% of estimated energy and capped at 2 g/kg. Fat is about 30% of daily energy. Carbohydrates supply the remainder. The calculation uses 4 kcal/g for protein and carbohydrate and 9 kcal/g for fat. Whole-gram rounding can change the total by up to 2 kcal. This split fits the [macronutrient distribution ranges](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html) for both age groups. Fiber uses the age-specific Adequate Intake from the same tables. Fiber counts toward total carbohydrate.

For example, a 30-year-old at 175 cm and 70 kg with the strength goal and light activity sees the following estimates.

| Reference | kcal | Protein | Carbs | Fat | Fiber |
| --- | ---: | ---: | ---: | ---: | ---: |
| Female | 2,375 | 112 g | 304 g | 79 g | 25 g |
| Male | 2,750 | 112 g | 369 g | 92 g | 38 g |

## Vitamins and minerals

The [vitamin tables](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-vitamins.html) and [mineral tables](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-elements.html) give Recommended Dietary Allowances or, for vitamin K, B5, B7 and potassium, Adequate Intakes. Folate is vitamin B9. RAE means retinol activity equivalents, NE means niacin equivalents and DFE means dietary folate equivalents. One milligram (mg) equals 1,000 micrograms (µg).

Treat these as average food intake references over time. The suggested foods are examples. Nutrient content varies with portion size, preparation and fortification. Check food labels and avoid allergens. Iron needs can vary with menstruation and diet, vitamin C needs with smoking, and B12 needs with diet and absorption. Avoid using these values as supplement doses. Ask a qualified clinician about any concerns.

## Verification

Run `node check/nutrition.cjs` from the repository root. The checks cover reference equations, age boundaries, energy balance, macronutrient proportions, missing inputs and the absence of numerical targets in general mode.
