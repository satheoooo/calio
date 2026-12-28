#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
root=$PWD
uuid=calio@satheoooo
schema=org.gnome.shell.extensions.calio
destination="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$uuid"
zipfile="$root/dist/$uuid.shell-extension.zip"
verify_uuid() {
    python3 -c 'import json,sys
if json.load(open(sys.argv[1]))["uuid"] != sys.argv[2]: sys.exit("UUID tidak sesuai")' "$1/metadata.json" "$uuid"
}
check_version() {
    version=$(gnome-shell --version | grep -oE '[0-9]+' | head -1)
    verify_uuid extension
    python3 -c 'import json,sys
if sys.argv[1] not in json.load(open("extension/metadata.json"))["shell-version"]:
    sys.exit("Versi GNOME ini belum didukung. Jangan melewati validasi versi.")' "$version"
}
stage_extension() {
    mkdir -p "$1"
    python3 scripts/validate.py "$1"
    glib-compile-schemas --strict "$1/schemas"
}
