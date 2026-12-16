// Pengaturan yang gampang diubah. File ini dimuat SEBELUM file js lainnya.
const LULA_CONFIG = {
  // Nilai awal (bisa diubah pengguna di halaman Profil).
  // GANTI snbtDate dengan tanggal resmi SNBT 2027 saat sudah diumumkan. Ini hanya perkiraan.
  snbtDate: "2027-04-20",
  userName: "Teman Lula",
  goalSoal: 20,    // target jumlah soal per hari
  goalMenit: 90,   // target durasi belajar per hari (menit)

  // Target harian default (id lama dipertahankan agar data tetap aman)
  dailyTargets: [
    { id: "mat",  label: "Latihan Matematika (PK/PM bergantian)", tag: "Wajib" },
    { id: "pu", accent: "#ff6fa5",   label: "Latihan singkat Penalaran Umum",        tag: "Wajib" },
    { id: "eng",  label: "English Daily Reading",                 tag: "Wajib" },
    { id: "lit",  label: "Literasi Indonesia (sains & soshum)",   tag: "Wajib" },
    { id: "soal", label: "Kerjakan 1 set soal subtes" },
    { id: "salah", label: "Ulang soal yang salah kemarin" },
    { id: "fokus", label: "Fokus belajar 25 menit" }
  ],

  // 7 subtes SNBT. available: true = sudah punya soal latihan.
  subtests: [
    { id: "pu", accent: "#ff6fa5",  name: "PU",  full: "Penalaran Umum",                 emoji: "🧠", color: "#fff0e3" },
    { id: "ppu", accent: "#b07be8", name: "PPU", full: "Pengetahuan & Pemahaman Umum",   emoji: "📚", color: "#fff6e0" },
    { id: "pk", accent: "#ff5c5c",  name: "PK",  full: "Pengetahuan Kuantitatif",        emoji: "🔢", color: "#ffe3ef", available: true },
    { id: "lbi", accent: "#4fc27f", name: "LIP", full: "Literasi Ilmu Pengetahuan (Sains & Soshum)", emoji: "🔬", color: "#e8f3e4" },
    { id: "pm", accent: "#3dd0dc",  name: "PM",  full: "Penalaran Matematika",           emoji: "📐", color: "#ece6ff", available: true },
    { id: "lbe", accent: "#ffa23a", name: "LBE", full: "Literasi Bahasa Inggris",        emoji: "🔤", color: "#f6e6ff" },
    { id: "pbm", accent: "#4f9bff", name: "PBM", full: "Pemahaman Bacaan & Menulis",     emoji: "✍️", color: "#eef6e8" }
  ],

  motivations: [
    "Satu langkah kecil hari ini tetap berarti 💜",
    "Konsisten itu lebih kuat dari semangat sesaat ✨",
    "Salah itu bagian dari belajar. Ayo coba lagi! 🌷",
    "Kamu sudah sejauh ini, lanjut sedikit lagi 🍑",
    "Istirahat boleh, menyerah jangan 🌈"
  ]
};
