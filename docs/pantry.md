# Choosing foods you have

Open the meal builder in Food and choose a meal. Try searching for names you use at home, such as **chana**, **dahi**, **rajma**, **chapati**, **moong**, **sambar** or **idli**. Budget highlights commonly available, lower-cost options. Actual prices vary by season, region and shop. The app does not check local prices or availability.

Choose the matching preparation. A bowl, handful or piece has an approximate starting weight. Change the grams to match the edible portion. Weigh **dry soy chunks** before soaking and **cooked rice** after cooking. For homemade oil-free roti, you can enter the weight of the dry atta used for your portion instead of the packaged roti entry. Include oil or ghee separately if the selected item does not already include it.

Food totals describe what you entered. They are approximate, and they do not establish how much you should eat. A 150 g portion of the plain white rice in this list contributes about 195 kcal. The app calculates each value as the amount per 100 g multiplied by the entered grams and divided by 100. Total carbohydrate already includes fiber.

## Which food to choose

- Veg includes dairy and excludes eggs, fish and meat. Vegan uses plant entries. Mixed and Non-veg allow every category.
- Bread, pasta, roti and other plant entries assume versions made without dairy, eggs or other animal products. Check actual ingredients. Some recipes include ghee or curd. The seafood category includes shellfish. The filters cannot screen for allergies.
- Generic prepared foods vary, especially paneer, curries and biryani. The paneer survey recipe has substantially more carbohydrate than many Indian packaged products. Prefer the label option when available. Search aliases help find similar foods, and varieties can differ in composition.
- Vitamin tags highlight up to four vitamins in the **starting portion**. A listed vitamin contributes at least 10% of the FDA reference Daily Value for adults and children 4 and older in that portion. The tags stay fixed if you change the grams. Missing nutrient measurements or smaller contributions may leave a food untagged. These tags help browse sources. They cannot assess personal vitamin needs or deficiencies.

## Data sources

The 200 built-in entries in [pantry.js](../app/pantry.js) use [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/). The last number in each row is the source FDC ID. The names, alternate search terms, diet filters, budget flags and starting portions are Formset selections. The rows include 141 budget flags.

- [SR Legacy, April 2018 CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip) supplies the six-digit records.
- [Survey Foods, FNDDS October 2022 CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2022-10-28.zip) supplies the seven-digit records, including idli, dosa, sambar and textured vegetable protein.
- [FDA Daily Values](https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels) provide the denominators for the vitamin tags.

To verify a row, match its FDC ID to food.csv and food_nutrient.csv. Energy, protein, carbohydrate, fat and fiber use SR nutrient IDs 1008, 1003, 1005, 1004 and 1079, respectively. In this FNDDS download the nutrient_id column instead holds nutrient numbers 208, 203, 205, 204 and 291. Energy comes directly from USDA. It can differ from a simple conversion of grams to calories.

For vitamin tags, divide each vitamin amount in the starting portion by its reference value, then retain up to four of the largest shares at or above 0.10. The references for A, B1, B2, B3, B5, B6, B9, B12, C, D, E and K are 900 µg RAE, 1.2 mg, 1.3 mg, 16 mg, 5 mg, 1.7 mg, 400 µg DFE, 2.4 µg, 90 mg, 20 µg, 15 mg and 120 µg respectively. Niacin uses measured niacin only, without estimating conversion from tryptophan.

Run **node check/pantry.cjs** for the offline data and portion checks.
