# Offline food coach

Open **Food** in the bottom or top navigation. **Food preferences** lets you choose a mixed, vegetarian or vegan menu. The app starts with general meal ideas. Eligible adults can enable daily estimates using a separate reference and their usual activity including workouts. See [Daily estimates](nutrition.md) for the equations, sources and limits.

## Ask the coach

The coach works with short questions in English. Try “What should I eat after a workout?”, “How much protein and fiber?” or “Which foods contain B12?” It can suggest meals and explain the numbers in the planner. It cannot diagnose deficiencies, manage a medical diet, evaluate a photo, prescribe supplements or calculate arbitrary recipes.

The [local model](../app/coach.js) learns from included example questions at startup. It compares weighted words and word pairs with the examples, then scores the five closest matches using cosine similarity. It also checks for named nutrients, timing, diets and out-of-scope health questions. A response uses the matching guidance and the current settings. This is a small retrieval system with a fixed set of topics. It can misunderstand a question. Each question is answered independently.

No account, API key, remote model, network connection or dedicated GPU is required. The last eight exchanges stay in memory. The question text is never saved to the profile. **Clear** removes the visible conversation.

## How meals are chosen

**New menu** cycles through six days of breakfast, lunch, dinner and snack ideas for the selected diet. The offline ingredient table uses [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/) SR Legacy data. Each entry lists its FDC ID, food name, calories and grams of protein, carbohydrate, fat and fiber per 100 g.

In adult estimate mode the sample starts with 24%, 30%, 31% and 15% of the day’s estimated energy across the four meals. When comparing two references it uses their midpoints to construct a single example. A local search adjusts ingredient portions to approximate daily energy, macronutrients and fiber. Meals and daily sums use rounded values. The menu does not check micronutrient adequacy. The vitamin and mineral table gives daily references separately.

Review ingredients for allergens and personal restrictions. Food brands, preparation methods, appetites and actual energy needs vary. A registered dietitian can help adjust portions or advise on a medical diet.

Run `node check/coach.cjs` from the project root to test the classifier, menus and nutrient handling.
