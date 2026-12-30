#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
source /etc/os-release
echo "$PRETTY_NAME · sesi ${XDG_SESSION_TYPE:-tidak diketahui} · ${XDG_CURRENT_DESKTOP:-tanpa desktop}"
missing=0
for name in gnome-shell gnome-extensions gsettings gjs gresource glib-compile-schemas dbus-run-session gdbus python3 node zip unzip make; do
    if command -v "$name" >/dev/null; then echo "✓ $name"; else echo "× $name belum tersedia"; missing=1; fi
done
if (( missing )); then
    case "$ID" in
        ubuntu|debian) echo "Periksa paket gnome-shell gjs libglib2.0-bin dbus-daemon python3 nodejs zip unzip make";;
        fedora) echo "Periksa paket gnome-shell gjs glib2 dbus-daemon python3 nodejs zip unzip make";;
        arch) echo "Periksa paket gnome-shell gjs glib2 dbus python nodejs zip unzip make";;
        *) echo "Cari program yang ditandai × melalui pengelola paket distribusi.";;
    esac
    exit 1
fi
gnome-shell --version
gjs --version
check_version
echo "✓ UUID $uuid dan GNOME $version"
glib-compile-schemas --strict --dry-run extension/schemas
gjs -c 'imports.gi.versions.Gtk="4.0"; imports.gi.versions.Soup="3.0"; for(let k of ["Adw","Gtk","Gio","GdkPixbuf","Soup","NM","UPowerGlib"])if(imports.gi[k])print("✓ GI "+k)'
gjs -c 'imports.gi.versions.Gtk="3.0"; if(imports.gi.Gtk)print("✓ GTK 3 untuk uji tempel")' || echo '⚠ make smoke memerlukan GTK 3 untuk uji tempel'
if [[ $(gnome-shell --help) == *--headless* ]]; then echo '✓ Monitor virtual untuk make smoke'; fi
if [[ $(gnome-shell --help) == *--devkit* ]]; then
    if [[ -x /usr/libexec/mutter-devkit || -x /usr/lib/mutter-devkit ]] || command -v mutter-devkit >/dev/null; then
        echo '✓ Helper devkit terdeteksi'
    else
        echo '⚠ --devkit ada, helper belum ditemukan. Gunakan make smoke.'
        case "$ID" in
            ubuntu|debian) echo 'Untuk jendela make dev, periksa apt show mutter-dev-bin';;
            fedora) echo "Cari penyedia dengan dnf provides '*/mutter-devkit'";;
            arch) echo 'Cari penyedia dengan pacman -F mutter-devkit';;
        esac
    fi
fi
echo 'Periksa benturan tema, jam, blur dan indikator jika ada dalam daftar ini'
if gdbus call --session --dest org.gnome.Shell --object-path /org/gnome/Shell --method org.freedesktop.DBus.Peer.Ping >/dev/null 2>&1; then
    gnome-extensions list --enabled | grep -Ei 'monitor|clock|date|panel|blur|perfection|theme|media' || true
else
    echo '⚠ Bus desktop tidak dapat dibaca dari terminal ini.'
fi
echo 'Jalankan make check untuk memeriksa impor API dan make smoke untuk menguji render Shell.'
