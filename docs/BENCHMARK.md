# Pengukuran GNOME Shell

2026-12-29 06:17

Ukuran runtime 142902 byte. ZIP 50980 byte. Cache sampul pada disk 0 byte.

Rerata 6 sampel per tahap, interval sekitar 1 detik. CPU dihitung terhadap satu inti. Selisih terhadap baseline.

|Tahap|RSS Shell (MiB)|Δ MiB|CPU (%)|Δ poin %|
|---|---:|---:|---:|---:|
|baseline|232.62|+0.00|1.00|+0.00|
|idle|232.41|-0.21|1.33|+0.33|
|system-blur|235.83|+3.21|3.00|+2.00|
|system-clear|210.35|-22.27|3.83|+2.83|
|mpris-fixture|150.26|-82.36|7.99|+6.99|
|after-50|131.71|-100.91|1.16|+0.17|
|disabled|113.38|-119.24|0.33|-0.67|

Monitor virtual 1280 × 800, satu proses GNOME Shell. Tahap MPRIS menggunakan layanan uji tanpa audio. Modul uji telah dimuat saat baseline. RSS mencakup alokasi Shell, driver dan cache. Baca [metode dan batasan](PERFORMANCE.md).
