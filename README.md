# Formset 1.2.0

![Formset training guide](release/graphics/feature-graphic.png)

A local workout planner with 548 animated exercise guides, 624 standalone routines and weekly plans for two to five training days. Both apps use the same HTML, CSS, JavaScript and WebAssembly code, with a Java WebView activity on Android and Electron on Windows. The workout engine includes C and C++ source and a JavaScript fallback.

[Privacy policy](PRIVACY.md) · [Android build](android/README.md) · [Windows build](windows/BUILD.md) · [Training engine](engine/README.md)

| Guided routines | Daily food estimates | Workout summary |
| --- | --- | --- |
| ![Routines filtered to beginner band workouts](docs/screens/routines.jpg) | ![Food coach with example daily values](docs/screens/food.jpg) | ![Example session summary](docs/screens/summary.jpg) |

## New in 1.2.0

- **Food** now asks what you eat. Choose Veg, Non-veg, Mixed or Vegan. Veg excludes eggs, fish and meat. Choose Edit to change the menus and coach responses later.
- **Profile → Edit details** offers Male, Female and Skip. This optional setting varies exercise selection. Everyone can access all exercises. Experience, age, goal and available time guide training difficulty.
- **Library** adds animations to all 448 previously text-only exercises. Every exercise now has a looping GIF, written guidance, pause and frame controls. Choose Detailed steps to find longer instructions. Try **Practice one set** to see the animation while training.
- **Progress → Estimate body fat** lets adults use a tape measure and their profile height for a rough estimate. The calculator runs offline and clears the tape values and result when closed.

| Meal preference | Body fat calculator | Animated exercise |
| --- | --- | --- |
| ![Food preference choices](docs/screens/diet.jpg) | ![Tape estimate with sample measurements](docs/screens/body.jpg) | ![Illustrated exercise and instructions](docs/screens/guide.jpg) |

## Workouts and nutrition

- Find 624 routines for bodyweight, dumbbells, machines, bands, kettlebells, barbells and a full gym. Search by exercise, equipment or muscle.
- **Food → Set up daily estimates** offers daily energy, protein, carbs, fat, fiber, 13 vitamins and 5 minerals for eligible adults. Choose a nutrition reference independently of gender. The app includes general meal suggestions for all ages and a small offline AI that answers short food questions.
- **Workout summary** shows estimated active calories for adults with a profile. Start the timer to record active seconds. If you mark a set complete without timing it, Formset uses the planned time or three seconds per repetition. The estimate excludes rest. In **Profile**, tap **Workout calorie estimates** to turn this off.
- Both food and exercise numbers are approximate. Daily energy estimates include usual workouts. Avoid adding workout calories again. Seek professional advice for personal dietary or medical needs.

[Body fat calculator](docs/body-fat.md) · [Routine design](docs/sessions.md) · [Exercise guides](docs/exercises.md) · [Food coach](docs/coach.md) · [Nutrition formulas](docs/nutrition.md) · [Active calorie calculation](docs/energy.md)

## Using the apps

- Android 8 and up with a current System WebView. Open the locally signed APK with the Android package installer. Review the install prompt. The app requests no Android permissions.
- Windows 11 x64. Use Extract All on the ZIP, open the Formset folder, then run Formset.exe. Keep all the extracted files together. This portable executable has no publisher signature.
- First launch asks for age, height, weight and optional gender, then training preferences. Tap Exercises on the first page to browse without saving a profile. Timed movements use a timer that you start when ready. Finish set advances manually. Each side has its own step for movements marked per side. Rest begins automatically and can be skipped.
- Plans and history are local to each installation. There is no sync. Clear my data in Profile erases them. Updating an Android installation requires the same signing key. This archive excludes all private keys, so rebuilding on another machine creates a separate signing identity.
- Work at a comfortable pace. The trainer illustrations are stylized. Consult a trainer about form and equipment setup, particularly when new to resistance training. Stop if a movement hurts.

## Source

- app contains the complete runnable front end. From this directory run `python3 -m http.server 5173 --directory app --bind 127.0.0.1` for local development. Open http://127.0.0.1:5173 in a browser.
- android/README.md and windows/BUILD.md document both packaging processes. The direct builds go to dist. Build the Google Play bundle with `bash android/bundle.sh` after fetching the tools. It goes to release. Never commit private signing material.
- engine/README.md describes the C and C++ generator and its tests. The compiled module is embedded in app/program.js.
- src contains the pose code for all 548 illustrated movements, vector poses, GIF encoder, player and asset generation code. After editing, run `npm ci --prefix fonts --ignore-scripts` and `node src/merge.cjs` in this directory to refresh motion.js and icons.js. Icon and font source packages are pinned by fonts/package-lock.json. All required assets are already included.
- Optional tests in check use Node.js 22+, Playwright, Chromium at /usr/bin/chromium and Sharp. Install the test dependencies locally with `npm install --no-save playwright sharp`, then run `node check/decode.cjs`, `node engine/test.cjs` and `node check/app.cjs`. After building the APK run `node android/smoke.cjs`. These simulate the UI and do not require personal data.
- The expanded library and food tests include `node check/sessions.cjs`, `node check/reference.cjs`, `node check/coach.cjs`, `node check/energy.cjs` and `node check/nutrition.cjs`. Use `node check/body.cjs`, `node check/diet.cjs`, `node check/upgrade.cjs`, `node check/intervals.cjs`, `node check/timer.cjs` and `node check/privacy.cjs` to verify the interface and local data handling.
- See app/NOTICES.txt for included fonts, photos, exercise metadata and icon licenses.


## Publishing

The original version 1.0.1 draft Play listing and its artwork are preserved in [store](store) and [release](release). Update those materials and the account disclosures before a future store submission. [Publishing instructions](store/PUBLISH.md) cover the test release and app signing. Regenerate the screenshots with the [store artwork scripts](listingart/README.md). The privacy policy is available in the app from setup and Profile. Run `node docs/privacy.cjs` to regenerate PRIVACY.md and docs/index.html after updating app/privacy.js.

## Safety and feedback

For general issues, provide device type, operating system version and steps to reproduce the problem. Please leave out personal measurements, workout history, passwords and keys.
