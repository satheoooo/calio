#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
check_version
glib-compile-schemas --strict --dry-run extension/schemas
for f in scripts/*.sh; do bash -n "$f"; done
for f in extension/*.js extension/*/*.js tests/*/*.js; do node --input-type=module --check < "$f"; done
python3 scripts/validate.py
python3 - <<'PY'
import pathlib,re,subprocess
base=pathlib.Path('extension')
shell = next(pathlib.Path('/usr/lib/gnome-shell').glob('libshell-*.so'))
prefs = '/usr/share/gnome-shell/org.gnome.Shell.Extensions.src.gresource'
resources = set()
for file in (shell,prefs):
    resources.update(subprocess.check_output(['gresource','list',file],text=True).splitlines())
for path in base.rglob('*.js'):
    text=path.read_text()
    for uri in re.findall(r"""resource://(/org/gnome/[^'"]+)""",text): assert uri in resources, uri
    if path.name!='scope.js':
        assert 'GLib.timeout_add' not in text and 'GLib.idle_add' not in text, path
    for banned in ('spawn_command_line','load_contents(null)','setInterval(', 'setTimeout('):
        assert banned not in text, (path,banned)
main=(base/'extension.js').read_text()
for name in ('enable()', 'disable()', 'scope?.destroy()', 'island?.destroy()', 'monitor?.destroy()', 'media?.destroy()', 'clipboard?.destroy()'):
    assert name in main, name
PY
echo 'Sintaks, impor, aset, skema, metadata, daftar paket dan pemeriksaan statis siklus hidup lulus.'
