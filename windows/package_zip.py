"""Build and check the portable Windows bundle from a verified runtime archive."""
import hashlib
import zipfile
from pathlib import Path

out = Path('../dist/Formset-Windows-x64.zip')
out.parent.mkdir(exist_ok=True)
temp = Path('.cache/Formset.zip')
prefix = 'Formset/'
with zipfile.ZipFile('.cache/electron.zip') as electron, zipfile.ZipFile(
    temp, 'w', zipfile.ZIP_DEFLATED, compresslevel=5
) as result:
    for entry in electron.infolist():
        if entry.filename in {'electron.exe', 'resources/default_app.asar', 'version'}:
            continue
        result.writestr(prefix + entry.filename, electron.read(entry))
    if Path('../app/NOTICES.txt').is_file():
        result.write('../app/NOTICES.txt',prefix+'NOTICES.txt')
    result.write('.cache/Formset.exe', prefix + 'Formset.exe')
    result.write('.cache/app.asar', prefix + 'resources/app.asar')
    result.writestr(prefix+'Start here.txt',Path('Start.txt').read_text().replace('\n','\r\n').encode())
with zipfile.ZipFile(temp) as archive:
    assert archive.testzip() is None
    needed = ['Formset.exe','resources/app.asar','LICENSE','LICENSES.chromium.html',
              'icudtl.dat','resources.pak','locales/en-US.pak','ffmpeg.dll','Start here.txt']
    files = archive.namelist()
    assert all(prefix+f in files for f in needed)
    assert all(f.startswith(prefix) for f in files)
    assert not any(f.endswith('default_app.asar') for f in files)
    assert archive.read(prefix+'resources/app.asar') == Path('.cache/app.asar').read_bytes()
temp.replace(out)
with out.open('rb') as data:
    print(str(out),out.stat().st_size,'bytes, SHA-256',hashlib.file_digest(data,'sha256').hexdigest())
