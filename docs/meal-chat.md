# Plan with chat

Open **Food**, choose your diet and tap **Plan with chat**. You can also start in **Meal builder**. The planner understands short English requests and common food names from the 200-item pantry, including local spellings such as rotty, chapati, chana and dal. It works offline.

## Try a conversation

1. **“I can’t eat eggs. I can eat rotty.”** Check for **Avoid Eggs** and **Prefer Roti** above the preview. Excluding eggs also removes known egg preparations such as omelettes and egg whites.
2. **“No peanuts either.”** Formset keeps the first choices and adds peanuts, peanut butter and peanut oil to the exclusions.
3. **“More protein.”** This compares menus and favors more protein per unit of energy while keeping your food choices. Try **“More fiber”** or **“Balanced menu”** to change the emphasis. These requests leave daily targets alone.
4. **“Protein in 2 rotis?”** See a portion estimate using the pantry entry. You can ask about a weight such as **“Calories in 100 g dal”**. Check the displayed serving because brands and recipes vary.
5. **“Plan my week.”** Tap each day to check its meals. Use **Another menu** to try different foods. The save button at the bottom names the day or week it will change.

## What the choices mean

| Request | Effect |
| --- | --- |
| I have rice, dal and banana | Favor those foods. Other ingredients are allowed. |
| I only have roti, rice, lentils, chicken, banana, carrots and peanuts | Use this list exclusively. Include enough variety to build meals for your diet. |
| Replace rice with roti | Avoid rice and prefer roti in the proposed menus. |
| Allow eggs again | Remove the egg exclusion. Your diet setting still applies. |
| Clear only list | Allow other pantry foods while retaining exclusions. |
| Reset preferences | Clear all extra choices in the draft. Save to confirm. |

- Review the recognized choices carefully. An unknown food or unclear instruction can block a preview. Rephrase it using a pantry name. The planner can miss ingredients in packaged foods and recipes. It cannot screen for allergens or cross-contact.
- Your diet setting takes priority. If the menu cannot satisfy both your list and your diet, change the list or use **Food → Edit** to choose a different diet. A limited list can prevent a four-meal menu. The app checks for very sparse or imbalanced examples but cannot certify nutritional adequacy.
- **Save choices without changing meals** preserves all saved portions. Incompatible rows become hidden and are excluded from totals and shopping lists. Custom labels are hidden during exclusions and strict lists because their ingredients are unknown. Clear those limits to see the labels again.
- **Save** or **Replace** applies the food choices and the exact menu you reviewed. Replacing a week overwrites all seven days, including edits and hidden foods. To keep existing days, save choices alone, then use **Plan week → Fill empty days**. Edit individual portions, move a food or use **Swap** in the meal builder.
- The preferences also apply to Auto budget, future weekly plans, coach samples, the pantry and the shopping list. Budget foods are suggestions. The app has no live price data. Requested or explicitly available foods can include other pantry items.
- Eligible adults can enable [daily estimates](nutrition.md). Teen profiles receive examples without daily calorie targets. Portion facts are estimates for the selected foods. For medical diets or allergies, check with a qualified professional.
- Chat text and drafts disappear when you close the dialog. Confirmed food choices and menus stay on this device. Use **Reset** and save to remove extra preferences, or **Profile → Clear my data** to remove all local records.

## How it works

The [interpreter](../app/food-rules.js) recognizes pantry ingredients, aliases and instructions. The [menu engine](../app/menu-engine.js) uses your diet, food choices, goal, a saved random value and menu number. With preferences active it filters the pantry before selecting ingredients, checks the resulting menu and fits portions to optional adult estimates. The protein and fiber options compare several candidate menus. Ingredient variety depends on the foods available. Two users can still get the same meal.

Run `node check/food-rules.cjs`, `node check/menu-engine.cjs` and `node check/meal-chat.cjs` from the repository root.
