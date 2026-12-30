# Calio di Windows, macOS dan Linux

Pilih [installer sesuai OS](../README.md#instalasi). Calio Desktop 0.2.0 adalah prarilis pertama untuk Windows dan macOS. Linux tetap memakai ekstensi GNOME 0.1.1. Nomor versi tiap platform bisa berbeda.

## Dukungan saat ini

| Fitur | Windows x64 | macOS universal | Linux GNOME 50 |
| --- | --- | --- | --- |
| Paket | EXE per pengguna, Windows 10/11 | DMG Intel dan Apple silicon, target macOS 12+ | ZIP ekstensi |
| Akses | Maskot dan area notifikasi | Maskot dan menu bar | Bilah atas GNOME |
| Musik | Sesi media aktif Windows, termasuk peramban yang mendukungnya | Spotify dan Music melalui Automation, sampul dari Spotify | MPRIS, pilihan pemutar |
| Karaoke | LRCLIB opsional | LRCLIB opsional | LRCLIB opsional dan pilihan versi lain |
| Sistem | CPU, RAM, disk, lalu lintas jaringan, baterai | Sama seperti Windows | Termasuk informasi jaringan, suhu, profil daya dan GPU AMD jika tersedia |
| Clipboard | Teks, URL, gambar, berkas · Ctrl+V | Teks, URL, gambar, berkas · ⌘V | Teks, URL, gambar, berkas · Ctrl+V |
| Kalender dan pesan | Kalender bulanan, pengingat fokus | Kalender bulanan, pengingat fokus | Agenda dan notifikasi GNOME |
| Tampilan | Gradasi transparan atau solid | Gradasi transparan atau solid | Blur Shell jika tersedia |

Fitur pemutar, gambar sampul, posisi lagu, tombol seek dan sensor mengikuti data yang diberikan aplikasi atau perangkat. Kalender dan pengingat Calio Desktop tidak meminta akses agenda maupun pesan dari aplikasi lain. Antarmuka Desktop menggunakan bahasa Indonesia.

### Data pribadi

- Riwayat Clipboard aktif otomatis selama Calio berjalan. Batasnya 24 entri atau 8 MiB. Salinan teks dibatasi 64 KiB dan PNG hasil konversi 2 MiB. Klik gambar untuk memperbesar. Klik isi teks untuk menyalin. Ikon salin memicu [tempel otomatis](../README.md#clipboard). Desktop memakai daftar lokasi berkas native dan mengubah gambar menjadi PNG di RAM. GNOME menyimpan byte dan MIME representasi yang dipilih.
- Calio melewati penanda sensitif yang dikenali dan mengosongkan riwayat saat mendeteksi layar terkunci. Deteksi bergantung pada OS. Aplikasi lain bisa menyalin rahasia tanpa penanda. Matikan riwayat di Pengaturan sebelum menyalin data pribadi. Semua sematan Calio ikut terhapus.
- Pencarian LRCLIB memerlukan persetujuan di Karaoke atau Pengaturan. Sampul yang disediakan lewat URL dapat diminta langsung dari layanan musik meski pencarian lirik mati.

## Mengembangkan dan merilis

Satu repo menyimpan dua antarmuka. [Ekstensi GNOME](../extension/) menggunakan GJS dan [Calio Desktop](../apps/desktop/) menggunakan Tauri 2, React dan TypeScript. Keduanya memakai timer, kalender, warna sampul, pemrosesan lirik dan pembatas riwayat dari [modul bersama](../extension/core/), serta [ikon yang sama](../extension/assets/icons/).

1. Ikuti [build desktop](../README.md#build-desktop). Kode jendela dan tray ada di [main.rs](../apps/desktop/src-tauri/src/main.rs). Integrasi musik, metrik dan clipboard berada di modul Rust terpisah. Untuk GNOME, gunakan [panduan pengembangan](DEVELOPMENT.md).
2. [Workflow desktop](../.github/workflows/desktop.yml) membuat paket pada runner Windows dan macOS. Jalankan lewat **Actions → Calio Desktop → Run workflow** atau dorong perubahan aplikasi ke cabang `desktop-build`. Perubahan modul bersama juga perlu diperiksa di GNOME.
3. Terbitkan paket dari commit yang sama dengan sumber yang dibangun. Gunakan tag `v<versi>-windows`, `v<versi>-macos` atau `v<versi>-linux`. Cantumkan arsitektur, status penandatanganan, langkah instalasi dan batasan di catatan rilis.

## Sebelum versi stabil

- [ ] Uji instalasi baru, pembaruan dan penghapusan di Windows x64 serta Mac Intel dan Apple silicon. Periksa ikon tray, fokus saat mengetik, sematan, Esc dan perpindahan monitor dengan skala berbeda.
- [ ] Uji kontrol Spotify, sesi peramban Windows dan Music di Mac. Coba penolakan izin, perubahan lagu, seek dan lirik saat jaringan terputus.
- [ ] Gunakan data Clipboard buatan untuk memeriksa penanda sensitif, pratinjau, kunci layar dan penghapusan riwayat. Uji timer saat perangkat tidur dan bangun.
- [ ] Siapkan [sertifikat penerbit Windows](https://v2.tauri.app/distribute/sign/windows/) serta [Developer ID dan notarisasi Apple](https://v2.tauri.app/distribute/sign/macos/) sebelum distribusi luas.
