# Play Store graphics

From the source root, run the following commands using Node.js 22.12+ and a local copy of Chromium.

```sh
npm install --no-save playwright@1.62.1 sharp@0.35.5
node listingart/render.cjs
```

Set `CHROMIUM_PATH` to your Chromium executable if it is outside `/usr/bin/chromium`. The script runs without a server. It reads the bundled app, icon and fonts and writes seven PNGs to `release/graphics/`. Use `--phone` or `--feature` to refresh one group. Both modes regenerate the icon.

| Output | Play Console field | Format |
| --- | --- | --- |
| icon.png | App icon | 512 × 512, RGBA, unmasked |
| feature-graphic.png | Feature graphic | 1024 × 500, RGB |
| 01-setup.png through 05-routines.png | Phone screenshots | 1080 × 1920, RGB |

The five screens show goal selection, a generated plan, the goblet squat guide, the forearm plank timer and the dumbbell routine filter. Playwright opens a fresh simulated Android WebView at a 9:16 aspect ratio and uses example measurements. It serves all resources from the local app directory and does not send data to any server. The captures show the real app UI without a device frame or promotional overlays.

The feature graphic uses the app's Barlow Condensed typeface and the original dumbbell lunge illustration, rendered from the same pose code at higher resolution. Review the screenshots after future changes to the interface or exercise selection logic. The script checks dimensions, channel counts, file sizes, page errors and horizontal overflow.
