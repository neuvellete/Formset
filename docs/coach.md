# Offline food coach

Use [Plan with chat](meal-chat.md) to include foods you have, exclude ingredients and preview a new day or week. Saved food choices also filter the suggestions below.

Open **Food** and pick your preference to see meals and coach tips. To change it later, choose **Edit** beside **Food coach**. Your choice stays on this device. If you used a previous version, your vegetarian or vegan selection carries over. The old Mixed default prompts you to choose once.

| Preference | What to expect |
| --- | --- |
| Veg | Dairy is allowed. Meals exclude eggs, meat and fish. |
| Non-veg | Chicken or fish at lunch and dinner. Some breakfasts include eggs. |
| Mixed | One vegetarian main and one chicken or fish main, alternating between lunch and dinner. |
| Vegan | Plant foods only. Choose a reliable source of vitamin B12 such as B12-fortified foods. |

Check packaged foods such as bread and pasta for ingredients that you avoid. The app starts with general meal ideas. Eligible adults can enable daily estimates using a separate reference and their usual activity including workouts. See [Daily estimates](nutrition.md) for the equations, sources and limits.

## Ask the coach

The coach works with short questions in English. Try “What should I eat after a workout?”, “How much protein and fiber?” or “Which foods contain B12?” It can suggest meals and explain the numbers in the planner. It cannot diagnose deficiencies, manage a medical diet, evaluate a photo, prescribe supplements or calculate arbitrary recipes.

The [local model](../app/coach.js) learns from included example questions at startup. It compares weighted words and word pairs with the examples, then scores the five closest matches using cosine similarity. It also checks for named nutrients, timing, diets and out-of-scope health questions. A response uses the matching guidance and the current settings. This is a small retrieval system with a fixed set of topics. It can misunderstand a question. Each question is answered independently.

No account, API key, remote model, network connection or dedicated GPU is required. The last eight exchanges stay in memory. The question text is never saved to the profile. **Clear** removes the visible conversation.

## How meals are chosen

If you have saved meals, open **Browse coach samples** to explore ideas without changing your selection. [Auto budget](budget.md) builds a day you can edit. **New sample** cycles through six days of breakfast, lunch, dinner and snack ideas for the selected diet. The offline ingredient table uses [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/) SR Legacy data. Each entry lists its FDC ID, food name, calories and grams of protein, carbohydrate, fat and fiber per 100 g.

In adult estimate mode the sample starts with 24%, 30%, 31% and 15% of the day’s estimated energy across the four meals. When comparing two references it uses their midpoints to construct a single example. A local search adjusts ingredient portions to approximate daily energy, macronutrients and fiber. Meals and daily sums use rounded values. The menu does not check micronutrient adequacy. The vitamin and mineral table gives daily references separately.

Review ingredients for allergens and personal restrictions. Food brands, preparation methods, appetites and actual energy needs vary. A registered dietitian can help adjust portions or advise on a medical diet.

Run `node check/coach.cjs` from the project root to test the classifier, menus and nutrient handling.
