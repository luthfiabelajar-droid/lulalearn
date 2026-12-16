# Lulastudy ✨
> Grow every day, shine someday.

Platform persiapan SNBT 2027 (HTML, CSS, JavaScript murni, tanpa backend).

## Cara menjalankan
Buka `index.html` di browser, atau pakai ekstensi **Live Server** di VS Code.
Untuk dipublikasikan: GitHub → Settings → Pages → branch `main`, folder `/ (root)`.

## Struktur
- `index.html` – Dashboard
- `pages/` – halaman menu (`latihan.html` = Bank Soal, `profil.html`, dan halaman lain)
- `css/` – style.css (desain utama), latihan.css, nav.css, pages.css
- `js/stats.js` (XP, level, badge, tantangan) · `js/plan.js` (jadwal) · `js/materi.js` · `js/bacaan-data.js` · `js/mascot.js`
- `js/config.js` – pengaturan, 7 subtes, target harian
- `js/storage.js` – penyimpanan bersama (localStorage)
- `js/nav.js` – navigasi 10 menu
- `js/app.js` · `js/latihan.js` · `js/profil.js` – logika tiap halaman
- `js/bank-soal.js` – bank soal (soal contoh orisinal, bukan soal resmi SNBT)

## Catatan data
Data tersimpan di browser perangkat ini. Unduh cadangan dari halaman Profil secara berkala.

## Roadmap
- [x] 1: Struktur & Dashboard
- [x] 2: Latihan soal PK & PM + pembahasan
- [x] 3: Fondasi: navigasi 10 menu, storage, Profil, jam real-time, 7 subtes
- [x] 4: Bank Soal lengkap
- [x] 5: Materi Belajar + Jadwal Belajar
- [x] 6: Target Harian + Evaluasi
- [x] 7: Statistik + Tantangan (badge, level)
- [x] 8: Focus Mode, artikel & kosakata, riwayat, catatan aplikasi eksternal (manual)

## Pembaruan v2 (terinspirasi contoh desain)
Halaman baru: **Skor** (tryout + prediksi), **Kartu** (flashcard spaced repetition), **Timer** (biasa/Pomodoro), **Tanya Lula** (pelatih berbasis aturan).
Tambahan: tema palet (Pastel/Peach/Sage/Bubblegum), mode gelap, glass + wallpaper sendiri, kalender aktivitas, donat proporsi waktu, XP & level, target kampus, unduh progres sebagai PNG, navigasi bawah di HP.

Catatan jujur:
- Prediksi skor hanyalah ekstrapolasi garis tren dari skor yang kamu catat, bukan jaminan.
- Tanya Lula bukan AI sungguhan; semua data tetap di browsermu (localStorage).
- Timer hanya berjalan saat halaman terbuka; tidak ada penguncian aplikasi atau integrasi otomatis ke aplikasi lain.
- Soal contoh orisinal, bukan soal resmi SNBT.

## Pembaruan v3
- **LBI diganti menjadi LIP (Literasi Ilmu Pengetahuan: sains & soshum).** Id internal tetap `lbi` supaya data lama aman. 24 soal berbacaan (8 bacaan sains/soshum), 3 bab materi baru.
- **Halaman Hari Ini** (`pages/harian.html`): kuis harian 14 soal (2 per subtes, 7 subtes, sama sepanjang hari), kosakata harian 5 kata + kuis mini, bacaan harian Indonesia dan Inggris.
- Artikel baru: 6 bacaan Indonesia (sains/soshum) dan 3 bacaan Inggris. Kosakata bertambah.
- Tanya Lula: tips LIP dan rutinitas harian. Jadwal otomatis memuat tugas Kuis Harian.
- Tambah konten di `js/lip-data.js` (LIP, artikel, kosakata) dan `js/bank-soal.js` (subtes lain).
Catatan: bank soal subtes PU, PPU, PK, PM, LBE, PBM masih kecil (6–8 soal), jadi kuis harian akan mulai berulang; tambah soal lewat Bank Soal → Soal Saya atau impor JSON. Soal orisinal, bukan soal resmi SNBT.

## Pembaruan v4
- **Arsip Soal** (`pages/arsip.html`): lihat semua soal (bawaan + milikmu), tambah/ubah soal sendiri (kunci boleh kosong → status ⏳), tempel banyak soal (JSON), riwayat & catatan evaluasi kuis harian per tanggal.
- **Bantuan AI lewat salin-tempel**: Lulastudy tidak terhubung ke AI. Salin prompt → tempel ke chat AI → tempel balasan JSON. Bisa untuk menjawab soal tanpa kunci atau membuat soal baru. Hasil AI ditandai "cek lagi".
- **Soal bertambah**: PU/PK/PM 16 soal, PPU/PBM/LBE 12 soal, LIP 24 (total 92 soal bawaan, tanpa soal milikmu).
- **Bacaan Inggris**: ketuk kata untuk arti, terjemahan Indonesia, kata kunci, cara membaca. Tambah artikel sendiri (Inggris/Indonesia) di tab Artikelku, lengkapi dengan AI lewat salin-tempel.
- **Kosakata**: tambah kata sendiri (masuk Kartu dan rotasi harian).
- **Wallpaper**: 6 wallpaper bawaan + foto sendiri, atur keburaman, blur, kepekatan kartu.
- **Panduan Fitur** (`pages/panduan.html`): fungsi dan cara pakai tiap fitur.
