# Formset 1.0.1

![Formset training guide](release/graphics/feature-graphic.png)

A local workout planner with 80 illustrated exercise GIFs, 12 standalone routines and weekly plans for two to five training days. Both apps use the same HTML, CSS, JavaScript and WebAssembly code, with a Java WebView activity on Android and Electron on Windows. The workout engine includes C and C++ source and a JavaScript fallback.

[Privacy policy](PRIVACY.md) · [Android build](android/README.md) · [Windows build](windows/BUILD.md) · [Training engine](engine/README.md)

| Personal plan | Exercise guide | Training timer |
| --- | --- | --- |
| ![Plan](release/graphics/02-plan.png) | ![Guide](release/graphics/03-exercise-guide.png) | ![Timer](release/graphics/04-workout.png) |

## Using the apps

- Android 8 and up with a current System WebView. Open the locally signed APK with the Android package installer. Review the install prompt. The app requests no Android permissions.
- Windows 11 x64. Use Extract All on the ZIP, open the Formset folder, then run Formset.exe. Keep all the extracted files together. This portable executable has no publisher signature.
- First launch asks for age, height and weight, then training preferences. Tap Exercises on the first page to browse without saving a profile. Timed movements use a timer that you start when ready. Finish set advances manually. Each side has its own step for movements marked per side. Rest begins automatically and can be skipped.
- Plans and history are local to each installation. There is no sync. Clear my data in Profile erases them. Updating an Android installation requires the same signing key. This archive excludes all private keys, so rebuilding on another machine creates a separate signing identity.
- Work at a comfortable pace. The trainer illustrations are stylized. Consult a trainer about form and equipment setup, particularly when new to resistance training. Stop if a movement hurts.

## Source

- app contains the complete runnable front end. From this directory run `python3 -m http.server 5173 --directory app --bind 127.0.0.1` for local development. Open http://127.0.0.1:5173 in a browser.
- android/README.md and windows/BUILD.md document both packaging processes. The direct builds go to dist. Build the Google Play bundle with `bash android/bundle.sh` after fetching the tools. It goes to release. Never commit private signing material.
- engine/README.md describes the C and C++ generator and its tests. The compiled module is embedded in app/program.js.
- src contains the original 56 movements, 24 additions, vector poses, GIF encoder, player and asset generation code. After editing, run `npm ci --prefix fonts --ignore-scripts` and `node src/merge.cjs` in this directory to refresh motion.js and icons.js. Icon and font source packages are pinned by fonts/package-lock.json. All required assets are already included.
- Optional tests in check use Node.js 22+, Playwright, Chromium at /usr/bin/chromium and Sharp. Install the test dependencies locally with `npm install --no-save playwright sharp`, then run `node check/decode.cjs`, `node engine/test.cjs` and `node check/app.cjs`. After building the APK run `node android/smoke.cjs`. These simulate the UI and do not require personal data.
- See app/NOTICES.txt for included fonts, photos and icon licenses.


## Publishing

The Play listing copy lives in [store](store). [Publishing instructions](store/PUBLISH.md) cover the test release and app signing. Regenerate the screenshots with the [store artwork scripts](listingart/README.md). The privacy policy is available in the app from setup and Profile. Run `node docs/privacy.cjs` to regenerate PRIVACY.md and docs/index.html after updating app/privacy.js.

## Safety and feedback

For general issues, provide device type, operating system version and steps to reproduce the problem. Please leave out personal measurements, workout history, passwords and keys.
