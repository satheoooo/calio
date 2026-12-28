#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
if [[ ${1:-} == --utama ]]; then
    echo 'Log Shell desktop utama, 15 menit terakhir'
    journalctl --user --since='15 min ago' -o cat _COMM=gnome-shell | grep -Ei 'calio|JS ERROR|CRITICAL' || true
    exit
fi
for log in dist/{dev,smoke,benchmark}.log; do
    if [[ -f $log ]]; then
        echo "Sesi terpisah · $log"
        grep -Ei -A2 'calio|JS ERROR|CRITICAL|dbus.*failed|extension.*error' "$log" | tail -70 || true
    fi
done
echo 'Log desktop utama hanya dibaca melalui bash scripts/logs.sh --utama'
