# Formset 1.6.0

![Formset training guide](release/graphics/feature-graphic.png)

A local workout planner with 584 regular exercises, 16 dedicated Calisthenics drills, 980 standalone routines and weekly plans for two to five training days. The iPhone and iPad Home Screen web app, Android WebView and Windows desktop app share the same HTML, CSS, JavaScript and WebAssembly code. The workout engine includes C and C++ source and a JavaScript fallback.

[Install on iPhone or iPad](https://formset-download.inspiringmarmot8.chatgpt.site/ios/) · [Privacy policy](PRIVACY.md) · [Android build](android/README.md) · [Windows build](windows/BUILD.md) · [Training engine](engine/README.md)

## New in 1.6.0

- **Food → [Plan with chat](docs/meal-chat.md)** understands “I can’t eat egg, I can eat rotty.” Add “no peanuts”, “more protein” or “plan my week”. Review a day or seven days before saving. You can also ask “protein in 2 rotis?” Food choices stay local. Always check labels and recipes for allergens.
- **Library → [Routines](docs/sessions.md)** has 980 complete workouts. Each of seven equipment setups has 140 routines, with 47 beginner, 47 intermediate and 46 advanced options. Try **Picked for you** for short suggestions or **Training series** to browse the 344 additions. All 600 movement guides, including the 16 Calisthenics drills, retain 3D and GIF views.
- **My plan → New week** lets you favor variety, familiar movements or saved favorites. Try **Mix again** to compare a different workout selection. The app keeps the previous week until you accept the preview.

| Meal chat | Workout suggestions | New week |
| --- | --- | --- |
| ![Preview a menu with roti and no eggs](docs/screens/160-chat.jpg) | ![Suggested workouts in the routine library](docs/screens/160-picks.jpg) | ![Choose a workout mix](docs/screens/160-week.jpg) |

## New in 1.5.0

Open **My plan → Calisthenics** or **Library → Calisthenics**. Each of the [ten levels](docs/calis.md) now has two workouts. Choose **A · Technique** to learn the skill and **B · Strength** to build control. Leave at least one rest day between sessions.

- **Study the movement in 3D.** All 600 demonstrations use a more detailed human model with shaped shoulders, hands, knees and feet. Open **Full body** to follow the hands, feet, upper body or lower body in close-up. Tap a numbered step to pause at a key position. The revised wall drills show how to place your feet, shift your weight and return to the floor.
- **Check your progress.** Each level shows the latest completion dates for A and B, a form check and an easier option. Existing completion totals carry over. Levels 8–10 track floor practice separately.
- **Practise safely.** Use a qualified spotter and rehearse the exit before trying a box or wall inversion. The [coaching guide](docs/coaching.md) includes written references and optional YouTube demonstrations. The built-in 3D guides work offline.

| Choose a training day | Check squat form | Study wall support |
| --- | --- | --- |
| ![Calisthenics level with A and B sessions](docs/screens/150-levels.jpg) | ![Squat with the updated 3D model](docs/screens/150-squat.jpg) | ![Supported wall drill in the 3D viewer](docs/screens/150-wall.jpg) |

## New in 1.4.0

Open **Library → Exercises**, choose a movement and drag its 3D model to see the technique from another angle. The same controls are available during a workout and in **Calisthenics**.

- Tap a numbered step under **How to do it** to pause at that pose. Select **Side** to see the depth of a squat or **Front** to follow knee alignment. Turn on **Joints** to see both sides of the body.
- Slow playback to half or quarter speed, drag the timeline or use **Next frame**. The exercise timer runs separately. Switch to **GIF** to see the original illustration.
- All 584 regular exercises and 16 calisthenics drills run locally. The [guide notes](docs/exercises.md) explain how to use the model and what it leaves out.

| Squat depth | Push-up alignment | Supported handstand |
| --- | --- | --- |
| ![Three-quarter view of a squat](docs/screens/3d-squat.jpg) | ![Side view of a push-up with joints visible](docs/screens/3d-pushup.jpg) | ![Wall-supported handstand in the skill guide](docs/screens/3d-cal_handstand.jpg) |

## New in 1.3.0

- **My plan → Edit plan** offers 12 goals and sessions of 15, 25, 40 or 60 minutes. Set your experience and equipment, then choose **Low impact** if you want to avoid jumps.
- **My plan → New week** previews a fresh mix before you switch. The current week stays the same when you reopen the app. Starting a new week resets exercise swaps and keeps your history, meals and any workout in progress.
- **Library → Routines → Home sessions** has 12 new guided workouts. The library now includes 177 bodyweight exercises, with 36 new animated guides for strength, cardio, mobility and balance.
- **Progress** tracks Strength, Endurance, Core, Mobility, Balance and Power. Finish working sets for 5 XP each. Every 50 XP raises an attribute by one level. These points track practice and cannot measure physical fitness.
- **Food → Plan week** makes an editable budget menu for seven days. Fill empty days, swap foods and adjust portions. **Shopping list** combines ingredients for a day or the whole week. Check prices and allergens locally.

| All 12 goals | Seven days of meals | Training attributes |
| --- | --- | --- |
| ![Choose an exercise goal](docs/screens/goals.jpg) | ![Preview a week of meals](docs/screens/meal-week.jpg) | ![Logged practice points for six attributes](docs/screens/attributes.jpg) |

[Goal guide](docs/goals.md) · [Weekly plans](docs/sessions.md) · [Training points](docs/attributes.md) · [Meal planning](docs/builder.md)

## Getting started

Open **My plan** for shortcuts to the tools on your phone or PC. Each device keeps its own profile, food settings and progress.

- **Food → Auto budget** fills breakfast, lunch, dinner and a snack with common lower-cost foods for your diet. Tap a food to change its portion or choose **Swap** to preview another option. Your totals update as you edit. To try a different day, tap **Auto budget** again. Your current meals stay saved until you confirm **Replace meals**. Prices vary locally.
- **My plan → Calisthenics** has 10 levels, two sessions per level and 16 exclusive animated drills. Levels 6–10 progress from controlled full push-ups through pike drills and wall walks to a wall-supported handstand. Work with a qualified spotter for inverted exercises. Levels 8–10 offer floor alternatives with separate practice counts.
- **My plan → Customize workout** lets you replace an exercise in a regular training day. Check suggestions for your gear and level or browse **All 584**. Each new choice starts with a single practice set. Saved workouts already in progress keep their original exercises.

| Budget meals | Ingredient swaps | Calisthenics |
| --- | --- | --- |
| ![Meal builder with breakfast of idli and sambar](docs/screens/auto-day.jpg) | ![Swapping idli for plain dosa](docs/screens/auto-swap.jpg) | ![Level 10 with floor alternatives](docs/screens/handstand.jpg) |

[Automatic menus](docs/budget.md) · [Level guide](docs/calis.md) · [Exercise swaps](docs/swap.md)

## Other tools

- **Meal builder** lets you pick foods and portions for breakfast, lunch, dinner and a snack. Choose **Budget** for 141 common lower-cost options from 200 built-in foods. Search for dal, rice, chapati or other local names. The nutrient filters help you find protein, carbs, fats, fiber and vitamin sources. Use **Custom food** to enter your package label.
- **Body fat** uses your profile age and height. Ages 13–19 can use a waist measurement. Adults 20 and older use the traditional Navy tape equations. Results can be off by several percentage points. Closing the calculator clears your measurements.
- **Ideal weight** compares four historical formulas for adults at least 152.4 cm tall. The adult BMI reference range appears from age 20. For younger teens the **Height & growth** screen explains how growth affects weight. No calculator sets a weight goal.
- **Daily calories** opens Food. If you see general guidance, pick your meal preference, tap **Set up calories**, choose a reference and usual activity, then **Save preferences**. Daily nutrition estimates are optional for eligible adults. Everyone can view totals for the foods they select in the meal builder.

| My plan | Calisthenics | Budget foods |
| --- | --- | --- |
| ![Quick access from My plan](docs/screens/plan.jpg) | ![Level 1 bodyweight session](docs/screens/calis.jpg) | ![Budget and nutrient filters](docs/screens/budget.jpg) |

[Meal builder](docs/builder.md) · [Food database and sources](docs/pantry.md) · [Height formulas](docs/height.md)

## Exercise guides and preferences

- **Food** asks what you eat. Choose Veg, Non-veg, Mixed or Vegan. Veg excludes eggs, fish and meat. Choose Edit to change the menus and coach responses later.
- **Profile → Edit details** offers Male, Female and Skip. This optional setting varies exercise selection. Everyone can access all exercises. Experience, age, goal and available time guide training difficulty.
- **Library** includes 584 exercises. Each has a 3D demonstration, a looping GIF, written guidance, pause and frame controls. Choose Detailed steps to find longer instructions. Try **Practice one set** to see the animation while training.

| Meal preference | Body fat calculator | Animated exercise |
| --- | --- | --- |
| ![Food preference choices](docs/screens/diet.jpg) | ![Tape estimate with sample measurements](docs/screens/body.jpg) | ![Illustrated exercise and instructions](docs/screens/guide.jpg) |

## Workouts and nutrition

- Find 980 routines for bodyweight, dumbbells, machines, bands, kettlebells, barbells and a full gym. Search by exercise, equipment or muscle.
- **Food → Set up calories** offers daily energy, protein, carbs, fat, fiber, 13 vitamins and 5 minerals for eligible adults. Choose a nutrition reference independently of gender. The app includes general meal suggestions for all ages and a small offline AI that answers short food questions.
- **Workout summary** shows estimated active calories for adults with a profile. Start the timer to record active seconds. If you mark a set complete without timing it, Formset uses the planned hold time or an estimated duration per repetition. Some calisthenics drills use a movement-specific estimate. The default is three seconds per repetition. The estimate excludes rest. In **Profile**, tap **Workout calorie estimates** to turn this off.
- Both food and exercise numbers are approximate. Daily energy estimates include usual workouts. Avoid adding workout calories again. Seek professional advice for personal dietary or medical needs.

[Body fat calculator](docs/body-fat.md) · [Routine design](docs/sessions.md) · [Exercise guides](docs/exercises.md) · [Food coach](docs/coach.md) · [Nutrition formulas](docs/nutrition.md) · [Active calorie calculation](docs/energy.md)

## Using the apps

- **iPhone or iPad**. Open [Formset in Safari](https://formset-download.inspiringmarmot8.chatgpt.site/ios/). Tap **Share → Add to Home Screen → Add**. Keep **Open as Web App** on if shown. Launch the icon while online and wait for the offline files before leaving Wi-Fi. The hosted site can use a different version from the GitHub release. See the [iOS guide](ios/README.md) for hosting instructions.
- Android 8 and up with a current System WebView. Open the locally signed APK with the Android package installer. Review the install prompt. The app requests no Android permissions.
- Windows 11 x64. Use Extract All on the ZIP, open the Formset folder, then run Formset.exe. Keep all the extracted files together. This portable executable has no publisher signature.
- First launch asks for age, height, weight and optional gender, then training preferences. Tap Exercises on the first page to browse without saving a profile. Timed movements use a timer that you start when ready. Finish set advances manually. Each side has its own step for movements marked per side. Rest begins automatically and can be skipped.
- Plans and history are local to each installation. There is no sync. Clear my data in Profile erases them. Updating an Android installation requires the same signing key. This archive excludes all private keys, so rebuilding on another machine creates a separate signing identity.
- Work at a comfortable pace. The trainer illustrations are stylized. Consult a trainer about form and equipment setup, particularly when new to resistance training. Stop if a movement hurts.

## Source

- app contains the complete runnable front end. From this directory run `python3 -m http.server 5173 --directory app --bind 127.0.0.1` for local development. Open http://127.0.0.1:5173 in a browser.
- [iOS build and offline checks](ios/README.md) cover the Safari web app.
- android/README.md and windows/BUILD.md document the native packages. The direct builds go to dist. Build the Google Play bundle with `bash android/bundle.sh` after fetching the tools. It goes to release. Never commit private signing material.
- engine/README.md describes the C and C++ generator and its tests. The compiled module is embedded in app/program.js.
- The 3D code is in app. Run `node check/rig.cjs` to check the movement library and `node check/studio.cjs` for browser tests.
- src contains the GIF pose code for all 600 illustrated movements, vector poses, GIF encoder, player and asset generation code. After editing, run `npm ci --prefix fonts --ignore-scripts` and `node src/merge.cjs` in this directory to refresh motion.js and icons.js. Icon and font source packages are pinned by fonts/package-lock.json. All required assets are already included.
- Optional tests in check use Node.js 22+, Playwright, Chromium at /usr/bin/chromium and Sharp. Install the test dependencies locally with `npm install --no-save playwright sharp`, then run `node check/decode.cjs`, `node engine/test.cjs` and `node check/app.cjs`. Check weekly plans with `node check/planner.cjs`, `node check/planner-ui.cjs` and `node check/home-sessions.cjs`. After building the APK run `node android/smoke.cjs`. These simulate the UI and do not require personal data.
- The expanded library and food tests include `node check/sessions.cjs`, `node check/reference.cjs`, `node check/coach.cjs`, `node check/energy.cjs` and `node check/nutrition.cjs`. Use `node check/body.cjs`, `node check/diet.cjs`, `node check/upgrade.cjs`, `node check/intervals.cjs`, `node check/timer.cjs` and `node check/privacy.cjs` to verify the interface and local data handling.
- Use `node check/mobile.cjs`, `node check/pantry.cjs`, `node check/builder.cjs`, `node check/height.cjs`, `node check/calis.cjs` and `node check/levels.cjs` for the shortcuts, pantry data, custom meals, height comparison and level progression. Run `node check/budget.cjs`, `node check/auto-menu.cjs` and `node check/swap.cjs` to verify automatic menus, portion edits, food swaps and workout customization.
- See app/NOTICES.txt for included fonts, photos, exercise metadata and icon licenses.


## Publishing

The original version 1.0.1 draft Play listing and its artwork are preserved in [store](store) and [release](release). Update those materials and the account disclosures before a future store submission. [Publishing instructions](store/PUBLISH.md) cover the test release and app signing. Regenerate the screenshots with the [store artwork scripts](listingart/README.md). The privacy policy is available in the app from setup and Profile. Run `node docs/privacy.cjs` to regenerate PRIVACY.md and docs/index.html after updating app/privacy.js.

## Safety and feedback

For general issues, provide device type, operating system version and steps to reproduce the problem. Please leave out personal measurements, workout history, passwords and keys.
