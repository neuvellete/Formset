# Food planning in Formset

Formset 1.3.0 offers daily energy and nutrient estimates for healthy adults. The calculation runs on your device in [nutrition.js](../app/nutrition.js) using published equations and tables. The estimates are planning examples. Formset cannot measure food intake or diagnose a nutrient deficiency.

## Set up daily estimates

1. Open **Food** and choose a meal preference if asked.
2. Tap **Set up calories**, or open **Edit** and select **Show my daily estimates**.
3. Choose the nutrition reference and your usual activity, including workouts. Tap **Save preferences**. These settings stay on this device.

The **Estimated daily energy** card shows calories, protein, carbs, fat and fiber. Expand **Vitamins & minerals** to see 18 reference amounts and food examples. **Selected foods** shows the amounts in the meals you saved for that weekday. You can use the [meal builder](builder.md) even when daily estimates are off.

## When to use general food ideas

Choose general food ideas during pregnancy, while nursing, if you have a history of disordered eating, if you have kidney disease or if you need a medical diet. A registered dietitian or clinician can help with individual needs. Ages 13–17 can plan meals and see the nutrients in their chosen portions. The app keeps daily intake and weight targets off for this age group.

If **Daily estimates unavailable** appears, use **Check food settings** and **Review profile** to check for entry errors. The planner checks your training goal, nutrition reference and usual activity. It also checks that your information falls within these limits.

| Input or calculation | Supported range |
| --- | --- |
| Age in completed years | 18–99 |
| Height | 130–220 cm |
| Weight | 40–180 kg |
| Body mass index (weight in kg ÷ height in meters²) | 18.5–40 kg/m² |
| Energy estimate before rounding | 1,400–4,500 kcal/day |

These limits define where the planner works. They do not establish a healthy weight or safe calorie intake. For **Both tables**, both calculations must fit within the limits. If either calculation cannot satisfy the protein limits below, the planner also falls back to general ideas.

## Daily energy

The [2023 Dietary Reference Intakes for Energy equations](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html) use age in completed years, height in centimeters, weight in kilograms and overall physical activity. Choose the reference independently of gender. The comparison option shows both reference results sorted from low to high for each nutrient. The span compares population references. Its endpoints do not describe a personal minimum and maximum.

Choose the activity that represents a typical day, including work, travel, chores and training. A short workout alone rarely makes an otherwise seated day very active. Choosing a 60-minute workout or changing the number of training days leaves this setting unchanged.

| Food setting | Typical pattern |
| --- | --- |
| Inactive | Ordinary daily tasks with limited additional movement |
| Low active | Daily tasks plus regular walking or equivalent activity |
| Active | Considerable daily movement, physical work or training |
| Very active | Sustained vigorous activity or demanding physical work |

The equation for each combination of age group, reference and activity is `base + a × age + h × cm + w × kg`. For example, the low active adult female reference uses `575.77 − 7.01 × age + 6.60 × cm + 12.14 × kg`. At age 18, Formset uses the 14–18 equations plus the published 20 kcal growth allowance. From 19 onward the estimate aims to maintain weight. Formset rounds to the nearest 25 kcal for display. Real energy needs can differ considerably. **Usual exercise is already included.** Avoid adding estimated workout calories a second time.

## Protein, carbohydrate, fat and fiber

All 12 [training goals](goals.md) use the same energy calculation, including **Get lean**, **Gain weight** and **Body recomposition**. The planner sets no calorie deficit or surplus. The training goal sets the starting protein amount, which also affects the remaining carbohydrate estimate.

| Starting protein per kg of body weight per day | Training goals |
| --- | --- |
| 1.2 g | Get lean, Maintain weight, Flexibility & mobility, General fitness |
| 1.4 g | Endurance, Athletic performance, Six-pack abs, Calisthenics |
| 1.6 g | Build muscle, Get stronger, Gain weight, Body recomposition |

These rates are Formset planning choices informed by [Nutrition and Athletic Performance](https://doi.org/10.1016/j.jand.2015.12.006) and the [ISSN position on protein and exercise](https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/).

Protein is rounded to whole grams within 10–24% of estimated energy and capped at 2 g/kg. Fat is about 30% of daily energy. Carbohydrates supply the remainder. The calculation uses 4 kcal/g for protein and carbohydrate and 9 kcal/g for fat. Whole-gram rounding can change the total by up to 2 kcal. This split fits the [macronutrient distribution ranges](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html) for both age groups. Fiber uses the age-specific Adequate Intake from the same tables. Fiber counts toward total carbohydrate.

For example, a 30-year-old at 175 cm and 70 kg with **Get stronger** and **Low active** sees the following estimates.

| Reference | kcal | Protein | Carbs | Fat | Fiber |
| --- | ---: | ---: | ---: | ---: | ---: |
| Female | 2,375 | 112 g | 304 g | 79 g | 25 g |
| Male | 2,750 | 112 g | 369 g | 92 g | 38 g |

## Using the figures with meals

**Auto budget** creates a menu for one day. **Plan week** previews seven days. When daily estimates are available, the [budget planner](budget.md) adjusts portions toward the estimated energy, using the midpoint when you compare both tables. It also considers protein, carbs, fat and fiber. The resulting totals can differ from the estimates. In general mode, including for teens, the planner uses example portions independent of body measurements and training goals.

Changing your goal or calorie settings leaves the portions in saved meals as you chose them. To update portions, open **Food → Edit meals** or preview a replacement menu.

## Vitamins and minerals

The [vitamin tables](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-vitamins.html) and [mineral tables](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-elements.html) give Recommended Dietary Allowances or, for vitamin K, B5, B7 and potassium, Adequate Intakes. Folate is vitamin B9. RAE means retinol activity equivalents, NE means niacin equivalents and DFE means dietary folate equivalents. One milligram (mg) equals 1,000 micrograms (µg).

Treat these as average food intake references over time. The suggested foods are examples. Nutrient content varies with portion size, preparation and fortification. Check food labels and avoid allergens. Iron needs can vary with menstruation and diet, vitamin C needs with smoking, and B12 needs with diet and absorption. Avoid using these values as supplement doses. Ask a qualified clinician about any concerns.

## Verification

Run `node check/nutrition.cjs` from the repository root. The checks cover reference equations, age boundaries, energy balance, macronutrient proportions, missing inputs and the absence of numerical targets in general mode.
