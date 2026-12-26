# Meal builder

Use [Plan with chat](meal-chat.md) to include foods you have, exclude ingredients and preview a new day or week. Saved food choices also filter the suggestions below.

Open **Food** and choose a meal preference if asked. You can start with an automatic budget menu or pick each food yourself. You can also open **Meal builder** from **My plan**.

## Plan a week

Tap a weekday in **Food** or **Meal builder**. A green dot marks a saved menu. An amber dot means all its foods are hidden by your current diet. When you first open a single-day menu saved before version 1.3.0, it appears under the current weekday. Formset remembers the selected day across restarts.

Use **Plan week** to preview breakfast, lunch, dinner and a snack for each day. Tap a day to see the ingredients and amounts. **Different menu** changes the preview. Choose **Save week** to start an empty week. If you already saved some days, **Fill empty days** keeps them intact. Choose **Replace saved days too** only if you want to replace your edits and hidden foods as well. When the week is full, **Replace all 7 days** confirms the change. **Cancel** leaves your menus alone.

## Make a shopping list

Open **Shopping list** and choose **Full week** or the selected weekday. The list adds up repeated ingredients across the saved meals and excludes foods hidden by your diet. Weights follow the description of each food. For example, the grams of cooked rice are the weight after cooking. Coach samples and unsaved previews stay out of the list.

Check off items you already have or have bought. Day and week checkmarks are separate. A change in quantity clears that item's checkmark. **Uncheck all** resets the visible list. Saving a new week resets the weekly checklist and keeps the checkmarks on days you preserved.

## Start with a budget menu

Tap **Auto budget** in Food or Meal builder to fill an empty day with four editable meals. Tap a food to adjust its weight or **Swap** to preview an alternative. Open **Food → Edit meals** to return to your saved day. The **Budget** filter starts on for a generated menu.

Tap **Auto budget** again to preview a different menu for the selected weekday. **Keep my meals** preserves your edits. **Replace meals** replaces the entire day, including hidden items. Your custom food labels stay available. **Browse coach samples** lets you look at other ideas without changing your menu.

Both **Auto budget** and **Plan week** use your meal preference. When [daily estimates](nutrition.md) are available, Formset adjusts new menus toward the estimated energy for your usual activity. Your training goal affects the protein calculation. In general mode, including for ages 13–17, the app uses example portions independent of your measurements or goal. Changing settings leaves saved portions in place.

Check ingredients for allergens. See [Auto budget meals](budget.md) for how Formset selects ingredients and portions. Budget foods are common lower-cost options. The app works offline and cannot check local prices or availability.

## Pick foods manually

Open **Food → Meal builder** or **Food → Edit meals**.

1. Tap **Breakfast**, **Lunch**, **Dinner** or **Snack**.
2. Search for foods by name or a familiar local term, such as dal or chapati. **Budget** shows commonly affordable foods. Local prices vary.
3. Choose a nutrient to narrow the list. The **Vitamins** filter also lets you choose a specific vitamin. To see the whole list again, select **All**, clear the search and switch Budget off.
4. Tap a food. Choose half, one or two portions. Tap **−** or **+** to adjust in half portions, or enter the actual weight in grams. Match the preparation listed, especially for cooked and dry foods. Review the preview and tap **Add food**. Include cooking oil or other ingredients separately if the entry doesn't already include them.
5. The selected meal and the weekday summary show estimated calories, protein, carbs, fat and fiber. Expand **Vitamin sources** to see which selected foods supply each tagged vitamin. These tags do not quantify your intake or tell you whether your needs are met.

Tap a saved item to change the portion or move it to another meal. Tap its bin icon to remove that entry. **Clear day** removes the whole menu after confirmation, including any entries hidden by your current diet.

## Add a food from a label

Choose **Custom food** and enter the name, food type, and energy and nutrient values per 100 g. If a label gives amounts per serving, multiply the values by 100 and divide by the serving weight in grams first. Check the label for ingredients and allergens. You can flag your own budget foods.

**Save and choose portion** adds the custom food to this device’s food list. It only counts toward your day once you tap **Add food**. Open the custom food again and choose **Delete custom food** to remove it from both the list and all meals. Custom foods have no vitamin tags.

## What the numbers mean

The calculator scales each nutrient by the selected grams divided by 100. It adds the unrounded amounts, then rounds energy to whole kilocalories and the other values to tenths of a gram. Small rounding differences are possible. Recipes and portions vary. These totals describe the selected foods, without setting intake goals.

Filter minimums per 100 g are 5 g for protein, 15 g for carbs, 5 g for fat and 3 g for fiber. A default portion must also supply at least half that amount, so a pinch of spice does not appear as a protein source. The list shows nutrient amounts per displayed portion. These thresholds are practical browsing filters. See [Pantry data](pantry.md) for sources and vitamin rules.

## Diet and storage

**Veg** includes plant and dairy items. **Vegan** includes plant items only. **Mixed** and **Non-veg** let you select foods from all categories. Automatic menus include meat or fish at one main meal in **Mixed** and at both lunch and dinner in **Non-veg**.

Changing your preference in **Food → Edit** hides incompatible foods across all seven days and excludes them from totals and shopping lists. They reappear if you switch back unless you have cleared or replaced the menu.

Menus, checklists and custom labels stay on this device until changed or cleared. The week does not reset at midnight. **Profile → Clear my data** erases them along with your other local records.

Run `node check/meal-week.cjs` from the repository root to test migration, weekly menus, shopping lists, portion editing, diet changes and data erasure in phone and desktop layouts.
