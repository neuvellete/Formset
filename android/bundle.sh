#!/usr/bin/env bash
# Produce one signed Android App Bundle, then independently build and verify
# a universal Android package from that bundle. All intermediates stay in build/.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
export LC_ALL=C.UTF-8
assets="${1:-../app}"
version=$(python3 -c "import xml.etree.ElementTree as ET; print(ET.parse('AndroidManifest.xml').getroot().attrib['{http://schemas.android.com/apk/res/android}versionName'])")
dest="${2:-../release/Formset-$version.aab}"
bt="$PWD/tools/android-16"
[[ -z "${ANDROID_SDK_ROOT:-}" ]] || bt="$ANDROID_SDK_ROOT/build-tools/36.0.0"
jar="$PWD/tools/bundletool-all-1.18.3.jar"
if ! [[ -s "$jar" && -x "$bt/aapt2" ]]; then
  echo 'Run bash fetch-tools.sh first. See README.md.' >&2
  exit 2
fi
echo "a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29  $jar" | sha256sum -c -
mkdir -p build "$(dirname "$dest")"
stage=$(mktemp -d "$PWD/build/bundle.XXXXXXXX")
echo "Test outputs: $stage"
btcmd=(java -Xmx640m -Djava.io.tmpdir="$stage" -jar "$jar")
if command -v jarsigner >/dev/null; then
  signcmd=(jarsigner)
else
  signcmd=(java -m jdk.jartool/sun.security.tools.jarsigner.Main)
fi
# Reuse the tested native and offline UI build, including its signing identity.
bash build.sh "$assets" "$stage/source.apk"
"$bt/aapt2" convert --output-format proto -o "$stage/proto.zip" "$stage/source.apk"
python3 - "$stage" <<'PY'
from pathlib import Path
import sys, zipfile
stage = Path(sys.argv[1])
with zipfile.ZipFile(stage/'proto.zip') as src, zipfile.ZipFile(stage/'base.zip','w',zipfile.ZIP_DEFLATED) as module:
    for name in src.namelist():
        if name == 'AndroidManifest.xml':
            dest = 'manifest/' + name
        elif name == 'classes.dex':
            dest = 'dex/' + name
        elif name == 'resources.pb' or name.startswith(('res/', 'assets/')):
            dest = name
        else:
            raise SystemExit('Unexpected module entry ' + name)
        module.writestr(dest,src.read(name))
PY
"${btcmd[@]}" build-bundle --modules="$stage/base.zip" --output="$stage/unsigned.aab"
key="$PWD/private/formset.p12"
secret="$PWD/private/password"
store=(-keystore "$key" -storetype PKCS12 -storepass:file "$secret")
"${signcmd[@]}" "${store[@]}" -digestalg SHA-256 -sigalg SHA256withRSA -signedjar "$stage/signed.aab" "$stage/unsigned.aab" formset
"${signcmd[@]}" -verify -strict "${store[@]}" "$stage/signed.aab" formset
"${btcmd[@]}" validate --bundle="$stage/signed.aab" > "$stage/validation.txt"
"${btcmd[@]}" dump manifest --bundle="$stage/signed.aab" --module=base > "$stage/AndroidManifest.xml"
"${btcmd[@]}" build-apks --bundle="$stage/signed.aab" --output="$stage/test.apks" \
  --mode=universal --aapt2="$bt/aapt2" --ks="$key" --ks-key-alias=formset --ks-pass="file:$secret" --key-pass="file:$secret"
unzip -p "$stage/test.apks" universal.apk > "$stage/universal.apk"
java -jar "$bt/lib/apksigner.jar" verify --verbose --print-certs "$stage/universal.apk" | tee "$stage/apksigner.txt"
"$bt/aapt2" dump badging "$stage/universal.apk" > "$stage/manifest.txt"
python3 verify.py "$assets" "$stage/universal.apk" "$stage/manifest.txt"
keytool -printcert -jarfile "$stage/signed.aab" > "$stage/cert.txt"
python3 - "$stage" <<'PY'
import re,sys,zipfile,xml.etree.ElementTree as ET
from pathlib import Path
stage=Path(sys.argv[1])
cert=re.search(r'SHA256:\s*([0-9A-Fa-f:]+)',(stage/'cert.txt').read_text())[1].replace(':','').lower()
assert 'Signer #1 certificate SHA-256 digest: '+cert in (stage/'apksigner.txt').read_text()
ns='{http://schemas.android.com/apk/res/android}'
bundle=ET.parse(stage/'AndroidManifest.xml').getroot()
src=ET.parse('AndroidManifest.xml').getroot()
for name in ('package',ns+'versionCode',ns+'versionName'):
    assert bundle.get(name)==src.get(name),name
for name in ('targetSdkVersion','minSdkVersion'):
    assert bundle.find('uses-sdk').get(ns+name)==src.find('uses-sdk').get(ns+name),name
assert not bundle.findall('uses-permission')
with zipfile.ZipFile(stage/'signed.aab') as z, zipfile.ZipFile(stage/'source.apk') as a:
    assert z.testzip() is None
    assert 'BundleConfig.pb' in z.namelist()
    assert 'base/manifest/AndroidManifest.xml' in z.namelist()
    assert z.read('base/dex/classes.dex')==a.read('classes.dex')
    assert not any(n.endswith(('.p12','.key','.keystore','.jks','.so')) for n in z.namelist())
    for name in a.namelist():
        if name.startswith('assets/'):
            assert z.read('base/'+name)==a.read(name),name
print('Bundle and universal APK verified. Certificate SHA-256',cert)
PY
cp "$stage/signed.aab" "$dest"
sha256sum "$dest"
