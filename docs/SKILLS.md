# Skill pengembangan

Catatan ini adalah arsip alat bantu yang dipakai saat pengembangan awal. Pengguna dan kontributor tidak perlu memasang skill atau agen AI untuk mencoba, membangun, atau menguji Calio. Ikuti [panduan pengujian](TESTING.md) untuk alur terminal biasa. Lokasi dan status di bawah mencerminkan lingkungan pengembangan saat dicatat, bukan berkas yang harus tersedia di komputer Anda.

Lokasi relatif pengguna mengikuti direktori home. Sumber diperiksa melalui metadata instalasi lokal dan isi panduan. Status verifikasi di bawah menyatakan pemeriksaan panduan, bukan audit seluruh repositori.

|Skill|Sumber|Lokasi|Status dan verifikasi|Manfaat dan fase|
|---|---|---|---|---|
|find-skills|[vercel-labs/skills](https://github.com/vercel-labs/skills)|~/.agents/skills/find-skills|Sudah tersedia, CLI lokal 1.12.2 dijalankan|Penemuan awal|
|skill-creator|[openai/skills](https://github.com/openai/skills), bawaan Codex|~/.codex/skills/.system/skill-creator|Tersedia, validator dijalankan|Skill lokal|
|calio-gnome-development|Proyek ini|.agents/skills/calio-gnome-development|Dibuat dan lolos quick_validate.py|API Shell 50, siklus hidup dan uji|
|systematic-debugging|[obra/superpowers](https://github.com/obra/superpowers)|~/.agents/skills/systematic-debugging|Tersedia, panduan ditinjau|Reproduksi kotak hitam dan perbandingan piksel di GNOME terisolasi|
|agent-browser|[vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser)|~/.agents/skills/agent-browser|Tersedia, demo diuji dengan Brave terpisah|Riset dan panduan|
|frontend-design|[anthropics/skills](https://github.com/anthropics/skills)|~/.agents/skills/frontend-design|Tersedia, panduan ditinjau|Identitas visual|
|animate|[emilkowalski/skills](https://github.com/emilkowalski/skills)|~/.agents/skills/animate|Tersedia, panduan ditinjau|Gerak dan interupsi|
|animation-performance|[emilkowalski/skills](https://github.com/emilkowalski/skills)|~/.agents/skills/animation-performance|Tersedia, panduan ditinjau|Profil dan optimasi putaran vinyl|
|verification-before-completion|[obra/superpowers](https://github.com/obra/superpowers)|~/.agents/skills/verification-before-completion|Tersedia, panduan ditinjau|Verifikasi akhir dan pelaporan|

Pencarian katalog mencakup GNOME Shell, GJS, Libadwaita, MPRIS, ilustrasi SVG dan performa Linux. Kandidat seperti yinxe/skills dan ahmed4g/gnome-shell-extensions-skill memiliki sedikit instalasi saat pencarian (9 dan 3). Kepercayaan sumber serta cakupan versi belum terbukti. Tidak ada unduhan skill eksternal atau perubahan paket sistem. Untuk desain, aksesibilitas, ilustrasi, optimasi, pengujian dan dokumentasi, katalog lokal sudah menyediakan pendekatan yang beririsan. Satu panduan lokal cukup untuk hal khusus GNOME. Jika daftar skill belum diperbarui, buka sesi agen baru. Semua skill berada di luar ZIP.

## Revisi panel dan Clipboard

Pada 29 Desember 2026, `ui-ux-pro-max` dan `antislop-ui` dipakai untuk meninjau ukuran teks, ikon, fokus dan keterbacaan. `impeccable` membantu menata panel sesuai konteks desktop. `learn-taste` mencatat dua preferensi yang disetujui di [pedoman desain](DESIGN.md). `ponytail:ponytail` mengarahkan pemakaian ulang komponen St dan API GNOME yang sudah tersedia.

## Kandidat lokal tambahan

Panduan berikut terdeteksi di inventaris dan metadata sumber. Tidak dipasang ulang atau dimuat sebagai alur kerja tersendiri.

|Skill|Repositori tercatat|Lokasi|Status dan fase potensial|
|---|---|---|---|
|apple-design|dickwu/apple-design-skill|~/.agents/skills/apple-design|Sudah ada, hanya metadata · Material dan interaksi|
|writing-plans|obra/superpowers|~/.agents/skills/writing-plans|Sudah ada, hanya metadata · Perencanaan teknis|
|code-review|phuryn/pm-skills|~/.agents/skills/code-review|Sudah ada, hanya metadata · Peninjauan|
|writing-design-docs|riekelt/technical-writer|~/.agents/skills/writing-design-docs|Sudah ada, hanya metadata · Dokumentasi|
