# Formset 1.3.0 for iPhone and iPad

[Open Formset in Safari](https://formset-download.inspiringmarmot8.chatgpt.site/ios/)

1. In Safari, tap **Share**. Some versions put it inside **More (•••)**.
2. Scroll to **Add to Home Screen**. If shown, keep **Open as Web App** turned on, then tap **Add**.
3. Open the new Formset icon while online. Wait for the message that Formset is ready offline. Set up your profile here. Safari and the installed app may use separate storage.

This is a free Home Screen web app. It needs no App Store account or installer file. The Safari tab also has a **Continue in browser** option. To see the instructions again, open [installation help](https://formset-download.inspiringmarmot8.chatgpt.site/ios/#install) in Safari.

Formset includes the same workouts, animated guides, ten Calisthenics levels, nutrition tools and meal builder as the Android and Windows editions. Training history and meals stay local to this installation. There is no cloud sync. Removing the web app or clearing storage may erase data. If offline files become unavailable, reopen the app online. See the [privacy policy](../PRIVACY.md).

## Build and test

Use Node.js 22 or newer. From the repository root run the following commands.

```sh
npm install --no-save --package-lock=false sharp@0.35.5 playwright@1.62.1
node ios/build.cjs
node check/ios.cjs
npx playwright install webkit
IOS_WEBKIT=1 node check/ios.cjs
```

The Chromium test defaults to /usr/bin/chromium. Set CHROMIUM_PATH for another installation. IOS_WEBKIT_PATH optionally supplies a local WebKit executable. The checks serve the build on a loopback port, close the server and test offline startup, local storage, meal edits, a workout and GIF playback. Browser simulations cannot operate the Apple system share sheet or verify physical-device installation.

## Hosting

Serve the contents of `ios/dist/` at a stable HTTPS directory, currently `/ios/`. Use the directory URL with a trailing slash and serve index.html there without a redirect. Serve sw.js as JavaScript. Serve the manifest with the application/manifest+json content type. Deploy all files together and preserve their bytes. Avoid HTML injection, automatic minification and image recompression.

The build takes shared files from `app/`, adds installation instructions, Home Screen icons and safe-area rules, and computes a SHA-256 inventory. The service worker verifies files against that inventory before activating. Its scope is the app directory. It caches only the known application files. New workers wait until existing windows close before taking over. Rebuild after changing any shared assets or iOS files.
