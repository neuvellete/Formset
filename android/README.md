# Formset for Android

Formset runs offline on Android 8.0 and newer with a current Android System WebView or Chrome. It has application ID `app.formset.training`, minimum SDK 26 and target SDK 36. The manifest contains no device permissions. A WebView serves the bundled files on a local HTTPS origin and blocks network requests, external navigation and direct file access. The wrapper handles the system Back action, window insets and screen wakefulness during workouts. There is no JavaScript bridge.

## Build requirements

Use Linux x86-64 with a full JDK 17 or 21, Python 3.9+, Bash, curl, zip and unzip. Keep the sibling `app` directory with all the HTML, scripts, images, fonts and CSS. Both builds use the same local assets.

Run the commands in this directory. Review the [Android SDK terms](https://developer.android.com/studio/terms) before downloading the SDK. The following command downloads Android platform 36, Android build tools 36.0.0 and [Google bundletool 1.18.3](https://github.com/google/bundletool/releases/tag/1.18.3). It checks the pinned SHA-256 hashes. If you already have the SDK packages, export `ANDROID_SDK_ROOT` first to download just bundletool.

```sh
bash fetch-tools.sh
```

## Signing identity

For an existing release, restore your original keystore at `private/formset.p12` with alias `formset` and its one-line password in `private/password` **before building**. With neither file present the first build creates a fresh RSA signing key and password. Keep the private directory out of repositories and downloads. Back it up in secure storage that you control. A fresh clone cannot reproduce the original signature by itself.

A Play App Signing **upload key** authenticates what you send to Google. The **app signing key** signs APKs users install. To preserve in-place updates from the original sideloaded APK, use Google's [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756) setup to import the existing app signing key using the encrypted process in Play Console. A newly generated Play app signing key will give those APKs a different installed certificate. In that case users may have to uninstall an older sideloaded build first, losing local data. The app has no cloud backup. Verify the certificate and update path before switching channels.

## Google Play bundle

```sh
bash bundle.sh
```

The output goes to `../release/Formset-1.2.1.aab`, using the version name from AndroidManifest.xml. The script reuses the direct build in a temporary build directory, converts Android resources to protobuf, and packages a base module. It signs the bundle using the JDK, performs strict signature verification and runs bundletool validation. It also generates and checks a signed universal APK in the printed build directory. This checks the local build and signing identity. Play approval, package name availability and on-device performance require separate checks.

Upload the signed `.aab` to an appropriate Play Console test track. Install the test build from Play on real Android devices. Check the offline exercises, Back gesture, keyboard, timers, saved progress and updates. Increase `android:versionCode` in AndroidManifest.xml for each subsequent Play upload and set the new version name.

## Direct-install APK

```sh
bash build.sh
```

The output goes to `../dist/Formset-Android.apk`. The build verifies APK signature schemes v2 and v3, alignment, package identity, entry activity, permissions and every embedded asset. Both scripts take optional source asset directory and destination file arguments relative to this directory.

For optional headless UI tests, install Node.js, Playwright and Chromium, then run `node smoke.cjs` with the APK path as its optional first argument. Set `CHROMIUM_PATH` if Chromium is not at `/usr/bin/chromium`. The test serves the APK contents at the local app origin in a simulated phone browser.

## Notices

SDK, JDK and bundletool are build tools. Their binaries are excluded from the source archive. See `../app/NOTICES.txt` for photos, font and icon information.
