#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
mode=${1:-dev}
case "$mode" in dev|smoke|benchmark) ;; *) exit 2 ;; esac
for tool in gnome-shell dbus-run-session glib-compile-schemas gsettings gnome-extensions python3; do
    command -v "$tool" >/dev/null || { echo "Tidak ada $tool. Jalankan make doctor."; exit 1; }
done
check_version
options=$(gnome-shell --help)
if [[ $mode == dev ]]; then
    [[ ${XDG_SESSION_TYPE:-} == wayland && -n ${WAYLAND_DISPLAY:-} ]] || {
        echo 'Gunakan Wayland. Untuk X11 gunakan VM atau pengguna uji terpisah.'; exit 1; }
    flag=--devkit
    if (( version <= 48 )); then flag=--nested; fi
    [[ $options == *"$flag"* ]] || { echo "Shell tidak mendukung $flag. Gunakan make smoke."; exit 1; }
    if [[ $flag == --devkit && ! -x /usr/libexec/mutter-devkit && ! -x /usr/lib/mutter-devkit ]] && ! command -v mutter-devkit >/dev/null; then
        echo 'Helper mutter-devkit belum ditemukan. Di Ubuntu periksa apt show mutter-dev-bin.'
        echo 'Alternatif tanpa jendela dan tanpa paket tambahan tersedia melalui make smoke.'
        exit 1
    fi
    if [[ $WAYLAND_DISPLAY != /* ]]; then export WAYLAND_DISPLAY="$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY"; fi
else
    [[ $options == *--headless* && $options == *--virtual-monitor* ]] || { echo 'Monitor virtual tidak didukung.'; exit 1; }
    unset WAYLAND_DISPLAY
fi
tmp=$(mktemp -d /tmp/calio.XXXXXXXX)
trap 'rm -rf -- "$tmp"' EXIT
pipewire_runtime_dir=${PIPEWIRE_RUNTIME_DIR:-${XDG_RUNTIME_DIR:-}}
export HOME="$tmp" XDG_DATA_HOME="$tmp/data" XDG_CONFIG_HOME="$tmp/config" XDG_CACHE_HOME="$tmp/cache" XDG_STATE_HOME="$tmp/state" XDG_RUNTIME_DIR="$tmp/run"
if [[ $mode == dev && -n $pipewire_runtime_dir ]]; then export PIPEWIRE_RUNTIME_DIR="$pipewire_runtime_dir"; fi
mkdir -p "$XDG_RUNTIME_DIR" "$XDG_CONFIG_HOME" "$XDG_CACHE_HOME" "$root/dist"
chmod 700 "$XDG_RUNTIME_DIR"
export GSETTINGS_BACKEND=keyfile GNOME_SHELL_SESSION_MODE=user XDG_CURRENT_DESKTOP=GNOME
unset DISPLAY DBUS_SESSION_BUS_ADDRESS SESSION_MANAGER GNOME_SHELL_EXTENSIONS_PATH
target="$XDG_DATA_HOME/gnome-shell/extensions/$uuid"
stage_extension "$target"
if [[ $mode != dev ]]; then
    cp tests/integration/driver.js "$target/driver.js"
    printf '\nimport {attach} from "./driver.js";\nattach(Calio);\n' >> "$target/extension.js"
    export CALIO_TEST="$mode" CALIO_OUTPUT="$root/dist"
    export CALIO_HZ=$(getconf CLK_TCK)
fi
echo "Sesi $mode terpisah. Log di dist/$mode.log"
dbus-run-session -- bash scripts/session.sh "$mode" "${flag:-}" 2>&1 | tee "dist/$mode.log"
