#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
if [[ ${1:-} == --reset ]]; then
    glib-compile-schemas --strict extension/schemas
    gsettings --schemadir "$root/extension/schemas" reset-recursively "$schema"
    echo 'Preferensi Calio telah diatur ulang.'
    exit
fi
[[ ! -L $destination ]] || { echo 'Tujuan berupa symlink. Dibatalkan.'; exit 1; }
if [[ ! -d $destination ]]; then echo 'Calio belum terpasang.'; exit; fi
verify_uuid "$destination"
gdbus call --session --dest org.gnome.Shell --object-path /org/gnome/Shell --method org.freedesktop.DBus.Peer.Ping >/dev/null
if gnome-extensions list --enabled | grep -Fxq "$uuid"; then
    gnome-extensions disable "$uuid"
    if gnome-extensions list --enabled | grep -Fxq "$uuid"; then echo 'Calio masih aktif. Dibatalkan.'; exit 1; fi
fi
backup=$(mktemp -d "${XDG_DATA_HOME:-$HOME/.local/share}/calio-removed.XXXXXXXX")
mv -T "$destination" "$backup/$uuid"
echo "Calio dikeluarkan dari direktori ekstensi. Preferensi tetap ada. Cadangan di $backup"
echo 'Opsional, atur ulang melalui bash scripts/uninstall.sh --reset'
