#!/usr/bin/env bash
# Build the signed Formset APK on Linux. No Gradle or external runtime libraries.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
export LC_ALL=C.UTF-8
assets="${1:-../app}"
dest="${2:-../dist/Formset-Android.apk}"
if [[ -n "${ANDROID_SDK_ROOT:-}" ]]; then
  bt="$ANDROID_SDK_ROOT/build-tools/36.0.0"
  sdkjar="$ANDROID_SDK_ROOT/platforms/android-36/android.jar"
else
  bt="$PWD/tools/android-16"
  sdkjar="$PWD/tools/android-36/android.jar"
fi
if ! [[ -f "$assets/index.html" && -s "$assets/icon.png" ]]; then
  echo "Provide the complete Formset asset folder with index.html and icon.png." >&2; exit 2
fi
if ! [[ -x "$bt/aapt2" && -f "$sdkjar" ]]; then
  echo 'Install Android SDK build tools 36.0.0 and platform 36. See README.md.' >&2; exit 2
fi
mkdir -p build private "$(dirname "$dest")"
stage=$(mktemp -d "$PWD/build/apk.XXXXXXXX")
mkdir -p "$stage"/{classes,dex,generated}
cp -R res "$stage/res"
mkdir -p "$stage/res/drawable-nodpi"
cp "$assets/icon.png" "$stage/res/drawable-nodpi/icon_source.png"
"$bt/aapt2" compile --dir "$stage/res" -o "$stage/resources.zip"
"$bt/aapt2" link -o "$stage/base.apk" -I "$sdkjar" --manifest AndroidManifest.xml \
   --java "$stage/generated" -A "$assets" "$stage/resources.zip"
java com.sun.tools.javac.Main -encoding UTF-8 -Xlint:-options -source 8 -target 8 \
   -g:none -classpath "$sdkjar" -d "$stage/classes" \
   "$stage/generated/app/formset/training/R.java" src/*.java
java -Xmx512m -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 \
   --lib "$sdkjar" --output "$stage/dex" "$stage"/classes/app/formset/training/*.class
zip -qj "$stage/base.apk" "$stage/dex/classes.dex"
"$bt/zipalign" -f 4 "$stage/base.apk" "$stage/aligned.apk"
key=private/formset.p12
secret=private/password
if [[ ! -e "$key" && ! -e "$secret" ]]; then
  python3 -c 'import secrets;print(secrets.token_hex(32))' > "$secret"
  keytool -genkeypair -storetype PKCS12 -alias formset -keyalg RSA -keysize 3072 \
      -sigalg SHA256withRSA -validity 10950 -dname "CN=Formset" \
      -keystore "$key" -storepass:file "$secret"
fi
java -jar "$bt/lib/apksigner.jar" sign --ks "$key" --ks-key-alias formset \
    --ks-pass "file:$secret" --v1-signing-enabled false --v2-signing-enabled true \
    --v3-signing-enabled true --v4-signing-enabled false \
    --out "$stage/signed.apk" "$stage/aligned.apk"
java -jar "$bt/lib/apksigner.jar" verify --verbose --print-certs "$stage/signed.apk"
"$bt/zipalign" -c 4 "$stage/signed.apk"
"$bt/aapt2" dump badging "$stage/signed.apk" | tee "$stage/manifest.txt"
python3 verify.py "$assets" "$stage/signed.apk" "$stage/manifest.txt"
cp "$stage/signed.apk" "$dest"
sha256sum "$dest"
