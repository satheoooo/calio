#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
check_version
[[ ! -L $destination ]] || { echo 'Tujuan berupa symlink. Pemasangan dibatalkan.'; exit 1; }
if [[ -e $destination ]]; then verify_uuid "$destination"; fi
mkdir -p "$(dirname "$destination")"
tmp=$(mktemp -d "$(dirname "$destination")/.calio-XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
stage_extension "$tmp/new"
verify_uuid "$tmp/new"
if [[ -e $destination ]]; then
    backup=$(mktemp -d "${XDG_DATA_HOME:-$HOME/.local/share}/calio-backup.XXXXXXXX")
    mv -T "$destination" "$backup/$uuid"
    echo "Cadangan tersimpan di $backup"
fi
if ! mv -T "$tmp/new" "$destination"; then
    if [[ -n ${backup:-} && ! -e $destination ]]; then mv -T "$backup/$uuid" "$destination"; fi
    exit 1
fi
echo "Calio dipasang di $destination"
echo "Simpan pekerjaan, pilih Log Out/Keluar di menu sistem GNOME, lalu masuk kembali ke akun yang sama."
echo "Di sesi baru, jalankan: gnome-extensions enable $uuid"
