# Perawatan Calio

Jalankan perintah dari akar repositori. Pilih pemeriksaan sesuai berkas yang berubah. Perubahan di `extension/core/` dan `extension/assets/icons/` bisa memengaruhi GNOME dan desktop sekaligus.

## Setiap perubahan

| Area | Pemeriksaan | Hasil yang dicari |
| --- | --- | --- |
| GNOME Shell | `make doctor` lalu `make test check package` | Versi Shell didukung, uji lulus, semua modul terjangkau, ZIP valid di `dist/calio@satheoooo.shell-extension.zip` |
| Panel, widget, layanan atau preferensi GNOME | `make smoke` lalu `make logs` | Proses selesai dengan kode 0 dan `CALIO PASS` di `dist/smoke.log`. Periksa juga galat JavaScript dan pembersihan sumber daya |
| React, TypeScript atau model bersama | `npm --prefix apps/desktop run build` | Pemeriksaan tipe dan build Vite lulus |
| Tauri, Rust atau integrasi OS | Ikuti [build desktop](../README.md#build-desktop) di setiap OS sasaran | Aplikasi bisa dibuka dari tray, menerima input, lalu ditutup lewat Pengaturan |

Pada mesin desktop baru atau setelah perubahan lockfile npm, jalankan `npm --prefix apps/desktop ci` sebelum build. Gunakan Node.js 24 seperti [workflow desktop](../.github/workflows/desktop.yml). Untuk prasyarat GNOME, lihat [lingkungan uji](ENVIRONMENT.md).

### Uji interaksi

Gunakan sesi GNOME terpisah dengan `make dev` atau jalankan `npm --prefix apps/desktop run tauri -- dev` di Windows dan macOS. Gunakan data contoh karena Clipboard dapat merekam salinan baru.

- [ ] Buka panel, pindah cepat di antara sepuluh tab, sematkan, lepaskan sematan lalu tekan Esc. Pada GNOME, nonaktifkan ekstensi di sesi uji dan cek jam kembali ke posisi awal.
- [ ] Mulai Fokus, pindah tab, lalu kembali. Periksa sisa waktu saat jeda dan lanjut.
- [ ] Cari dan sematkan salinan. Hapus entri tanpa sematan, cek sematan tetap ada, lalu matikan riwayat dan cek semua entri hilang. Uji tempel di editor kosong.
- [ ] Buka Karaoke dengan lirik daring nonaktif. Periksa prompt persetujuan, lalu kembali ke pemutar dan cek lebar panel pulih.

Jika uji gagal, catat versi OS, versi Calio, commit, langkah reproduksi dan galat pertama. Hapus data pribadi dari log dan tangkapan layar. Untuk GNOME, lihat [panduan pemecahan masalah](TROUBLESHOOTING.md) sebelum mengubah konfigurasi. Tambahkan uji yang mereproduksi bug di `tests/unit/model.js` untuk logika murni atau `tests/integration/driver.js` untuk interaksi Shell.

## Pemeriksaan berkala

- **Mingguan** — Kelompokkan laporan berdasarkan OS dan versi. Dahulukan masalah yang membocorkan data, mengganggu sesi Shell atau menempelkan salinan ke aplikasi yang salah.
- **Bulanan** — Tinjau dependensi dengan `npm --prefix apps/desktop outdated` dan versi di `apps/desktop/src-tauri/Cargo.toml`. Perbarui satu kelompok sekaligus, tinjau perubahan lockfile dan ulangi pengujian terkait.
- **Setelah pembaruan GNOME atau Mutter** — Jalankan `make doctor`. Cocokkan akses privat seperti `_clockDisplay` dan `_centerBox` dengan sumber Shell lokal sesuai [panduan pengembangan](DEVELOPMENT.md). Uji pemulihan panel sebelum mengubah daftar versi yang didukung.
- **Setelah perubahan animasi, polling atau cache** — Jalankan `make benchmark` di mesin yang sama. Perintah ini menulis ulang [laporan benchmark](BENCHMARK.md). Bandingkan CPU dan RSS saat diam, saat panel terbuka, serta setelah 50 siklus sesuai [metode pengukuran](PERFORMANCE.md).

## Sebelum rilis

1. Ulangi pemeriksaan untuk semua platform yang terdampak. Uji pemasangan baru dan pembaruan dari versi sebelumnya. Pastikan preferensi tetap terbaca.
2. Cocokkan versi GNOME di `extension/metadata.json` atau versi desktop di `apps/desktop/package.json`, `apps/desktop/src-tauri/Cargo.toml` dan tab Pengaturan. Periksa perubahan lockfile setelah build.
3. Uji ZIP di sesi GNOME terpisah. Untuk Windows dan macOS, uji pemasang EXE dan DMG dari [workflow desktop](../.github/workflows/desktop.yml) pada OS tujuan. Catat hasil dan batas pengujian di [QA](QA.md).
4. Simpan paket sebelumnya dan commit sumbernya. Perbarui [riwayat perubahan](../CHANGELOG.md) serta versi, ukuran dan tautan unduhan di [README](../README.md#instalasi) saat paket tersedia.

Jika tampilan berubah, ambil ulang tangkapan layar di sesi terpisah dengan wallpaper yang dipilih. Gunakan notifikasi, judul lagu dan salinan contoh. Periksa setiap gambar di `docs/screens/` sebelum membagikannya, termasuk nama jaringan dan isi panel. Perbarui teks alternatif di README dan tandai pratinjau yang memakai simulasi.

## Jika rilis bermasalah

1. Hentikan distribusi versi terdampak dan catat fitur serta platform yang terpengaruh.
2. Pada GNOME, jalankan `gnome-extensions disable calio@satheoooo`. Pasang kembali ZIP yang sudah teruji dengan `gnome-extensions install --force ./versi-sebelumnya.zip`, ganti nama berkas sesuai paket, lalu keluar dan masuk kembali sebelum mengaktifkan Calio. Jika memakai `make install`, lokasi cadangan tercetak saat instalasi.
3. Pada desktop, keluar lewat Pengaturan dan gunakan pemasang versi terakhir yang sudah teruji. Periksa kompatibilitas preferensi sebelum menurunkan versi. Hindari menghapus data pengguna saat menyelidiki masalah.
4. Reproduksi masalah dengan data contoh, verifikasi perbaikannya dengan skenario yang sama dan catat hasilnya sebelum merilis ulang.
