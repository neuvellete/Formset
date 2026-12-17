"""Verify the packaged assets, DEX, launcher declaration and offline-only permissions."""
from html.parser import HTMLParser
from pathlib import Path
from sys import argv
from urllib.parse import urlsplit
import zipfile

assets, apk, manifest = map(Path, argv[1:4])
summary = manifest.read_text()
for tag in ("package: name='app.formset.training'", "minSdkVersion:'26'", "targetSdkVersion:'36'",
            "launchable-activity: name='app.formset.training.MainActivity'"):
    assert tag in summary, tag
assert 'uses-permission' not in summary, 'Unexpected OS permission'


class EntryCheck(HTMLParser):
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'link', 'img'):
            source = dict(attrs).get('src' if tag != 'link' else 'href')
            assert source, f'Missing local {tag} URL'
            url = urlsplit(source)
            assert not url.scheme and not url.netloc, source
            path = url.path.removeprefix('./').lstrip('/')
            assert f'assets/{path}' in archived, f'{path} missing from APK'


with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None
    assert len(z.namelist()) == len(set(z.namelist()))
    dex = z.read('classes.dex')
    assert dex.startswith(b'dex\n')
    assert b'Lapp/formset/training/MainActivity;' in dex
    assert b'Lapp/formset/training/BundledAssets;' in dex
    archived = {p for p in z.namelist() if p.startswith('assets/') and not p.endswith('/')}
    source = {'assets/' + f.relative_to(assets).as_posix(): f
              for f in assets.rglob('*') if f.is_file() and not any(
                  x.startswith('.') for x in f.relative_to(assets).parts)}
    assert archived == set(source), sorted(archived ^ set(source))
    for p in archived:
        assert z.read(p) == source[p].read_bytes(), p
    assert all(not p.endswith(('.p12', '.key', '.jks', '.keystore')) for p in z.namelist())
    EntryCheck().feed(z.read('assets/index.html').decode())
print(f'Checked {len(source)} assets, entry document and all ZIP CRCs. No Android permissions.')
