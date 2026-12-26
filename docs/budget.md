# Auto budget meals

Use [Plan with chat](meal-chat.md) to include foods you have, exclude ingredients and preview a new day or week. Saved food choices also filter the suggestions below.

Open **Food → Meal builder → Auto budget**. Choose your diet if prompted. You can also reach the builder from **My plan**.

1. An empty day fills with breakfast, lunch, dinner and a snack. For example, breakfast might include idli, sambar, peanuts and a banana.
2. Open a meal and tap an ingredient to adjust the grams or move it. **Swap** previews a similar budget option. Use **Another option** when available, then **Use this food** to confirm. You can also remove individual items and choose foods yourself. Turn off **Budget** to browse the full pantry.
3. Check the updated meal and daily totals. Use **Auto budget** again to preview a different day. **Different menu** cycles through more choices. **Keep my meals** leaves your edits intact. **Replace meals** replaces all four meals, including items hidden by a diet change. Saved custom food labels remain available.

The menu stays on this device until you change it. Changing your measurements or your diet leaves your saved portions in place. The builder hides incompatible items and excludes them from the totals.

## How the app chooses foods

The generator rotates familiar combinations from the built-in [pantry](pantry.md). Only foods flagged **Budget** enter the automatic menus and swap suggestions. Prices and availability vary by region and season. Formset works offline and cannot check your shop or guarantee a specific daily cost.

- **Vegan** uses plant foods.
- **Veg** also includes dairy and excludes eggs, meat and fish.
- **Mixed** includes meat or fish at one main meal.
- **Non-veg** includes meat or fish at lunch and dinner.

Check ingredients for allergens and dietary restrictions. Meals may include peanuts, soy, milk, wheat, fish or eggs. A plant entry assumes a plant-based recipe. Follow each food's preparation label, such as dry soy chunks before soaking or cooked rice after cooking. Count any extra cooking oil only once.

Swaps stay in the same meal and skip foods already present there. The app looks for a similar role, such as a staple grain or a fruit, and adjusts the replacement grams for roughly similar energy within practical serving limits. Nutrients and calories can change. Custom foods and some pantry foods have no automatic matches. You can always remove an item and add your own choice. See [Meal builder](builder.md) for label entry and vitamin filters.

## How to read the portions

With general guidance, including for anyone under 18, portions are examples independent of age, weight, height and goals. Meal totals describe the selected foods. They do not set daily intake targets.

For adults with [daily estimates](nutrition.md) enabled, the app adjusts portions in steps toward the midpoint of the estimated energy range. It also considers protein, carbohydrate, fat and fiber while limiting changes to serving sizes. Some higher-energy menus include extra sides. Protein or fiber in particular may differ substantially from the reference. These examples cannot establish that your nutritional needs are met. For a medical diet or questions about growth, speak with a qualified clinician or dietitian.

Run `node check/budget.cjs` from the repository root to check diet rules, alternate menus, portion bounds, adult energy estimates, general guidance and ingredient swaps.
