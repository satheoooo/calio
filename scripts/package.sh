#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
mkdir -p dist
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
stage_extension "$stage/tree"
verify_uuid "$stage/tree"
(cd "$stage/tree" && zip -q -X -r "$stage/calio.zip" .)
unzip -tq "$stage/calio.zip"
python3 - "$stage/calio.zip" <<'PY'
import json,sys,zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    names = set(z.namelist())
    assert {'metadata.json','extension.js','stylesheet.css','prefs.js','schemas/gschemas.compiled'} <= names
    assert json.loads(z.read('metadata.json'))['uuid']=='calio@satheoooo'
    assert all(n.split('/')[0] in {'assets','components','services','widgets','core','schemas',
        'metadata.json','stylesheet.css','prefs.js','extension.js'} for n in names)
PY
mv "$stage/calio.zip" "$zipfile"
echo "ZIP siap di $zipfile ($(stat -c%s "$zipfile") byte)"
