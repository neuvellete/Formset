#!/usr/bin/env bash
# Optional tool downloads on Linux x86_64.
# Review https://developer.android.com/studio/terms before using.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p tools
cd tools
fetch_verified() {
  local url=$1 expected=$2 name
  name=${url##*/}
  if [[ ! -s "$name" ]]; then
    curl -fLsS --retry 2 "$url" -o "$name.part"
    echo "$expected  $name.part" | sha256sum -c -
    mv "$name.part" "$name"
  fi
  echo "$expected  $name" | sha256sum -c -
}
if [[ -z "${ANDROID_SDK_ROOT:-}" ]]; then
  base=https://dl.google.com/android/repository
  fetch_verified "$base/build-tools_r36_linux.zip" 5d9ac77fb6ff43d9da518a337b4fcf8f9097113df531d99ccefe80ef7ce8250b
  fetch_verified "$base/platform-36_r02.zip" 37607369a28c5b640b3a7998868d45898ebcb777565a0e85f9acf36f29631d2e
  unzip -oq build-tools_r36_linux.zip 'android-16/aapt2' 'android-16/zipalign' 'android-16/lib64/*' 'android-16/lib/apksigner.jar' 'android-16/lib/d8.jar' 'android-16/NOTICE.txt'
  unzip -oq platform-36_r02.zip 'android-36/android.jar'
fi
fetch_verified https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29
