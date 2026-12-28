"""Validasi dan salin hanya berkas runtime yang dikenali."""
import json
import pathlib
import re
import shutil
import sys
import xml.etree.ElementTree as ET

base = pathlib.Path('extension')
meta = json.loads((base/'metadata.json').read_text())
assert meta['uuid'] == 'calio@satheoooo' and meta['shell-version'] == ['50']
schema = 'schemas/' + meta['settings-schema'] + '.gschema.xml'
assert ET.parse(base/schema).find('schema').get('id') == meta['settings-schema']
files = {base/name for name in ['metadata.json','stylesheet.css','extension.js','prefs.js',schema]}
files.update(base.glob('assets/icons/*.svg'))
for icon in 'home music system network battery calendar focus clipboard notifications settings pin'.split():
    ET.parse(base/f'assets/icons/{icon}.svg')
pending = [base/'extension.js', base/'prefs.js']
seen = set()
while pending:
    path = pending.pop()
    if path in seen:
        continue
    seen.add(path)
    files.add(path)
    for name in re.findall(r"""(?:from\s+|import\s*)['"]([^'"]+)['"]""", path.read_text()):
        if name == 'cairo' or name.startswith(('gi://','resource:///org/gnome/')):
            continue
        assert name.startswith('./') or name.startswith('../'), name
        child = (path.parent/name).resolve().relative_to(base.resolve())
        pending.append(base/child)
for path in files:
    assert path.is_file() and not path.is_symlink() and path.resolve().is_relative_to(base.resolve()), path
    if len(sys.argv) > 1:
        dest = pathlib.Path(sys.argv[1])/path.relative_to(base)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, dest)
assert set(base.rglob('*.js')) == seen, 'Modul tidak terjangkau'
print(f'Calio · {len(files)} berkas runtime tervalidasi')
