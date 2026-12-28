#!/usr/bin/env bash
set -euo pipefail
[[ $HOME == /tmp/calio.???????? && $XDG_RUNTIME_DIR == "$HOME/run" && $GSETTINGS_BACKEND == keyfile && -n $DBUS_SESSION_BUS_ADDRESS ]] || exit 1
gsettings set org.gnome.shell welcome-dialog-last-shown-version '99'
gsettings set org.gnome.shell disable-user-extensions false
gsettings set org.gnome.shell enabled-extensions "['calio@satheoooo']"
if [[ $1 == dev ]]; then
    echo 'Di terminal GNOME uji bila perlu jalankan gnome-extensions enable calio@satheoooo'
    echo 'Tutup jendela uji untuk berhenti. Mulai ulang make dev setelah mengubah JavaScript.'
    exec gnome-shell --wayland "$2"
fi
exec timeout --signal=TERM 135s gnome-shell --wayland --headless --no-x11 --virtual-monitor 1280x800
