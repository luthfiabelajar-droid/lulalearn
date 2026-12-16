// Lulastudy – alat bantu membaca: terjemahan, kata kunci, kamus ketuk-kata, dan artikel buatan sendiri.
// Terjemahan ditulis manual oleh Lulastudy (bukan mesin terjemah). Dimuat setelah lip-data.js.
const AK_KEY = "lulastudy:artikelku";
const BANTU = {
  en1: { terjemahan: "Banyak orang mengira keberhasilan datang dari satu perubahan besar. Kenyataannya, kebiasaan kecil yang diulang setiap hari sering kali lebih berarti. Membaca sepuluh halaman, mengulang lima kosakata, atau berjalan kaki lima belas menit mungkin tampak sepele. Namun, setelah beberapa bulan, tindakan-tindakan ini dapat mengubah cara seseorang berpikir dan merasa. Kuncinya adalah konsistensi, bukan kesempurnaan. Bahkan ketika seseorang melewatkan satu hari, pilihan terbaik adalah memulai lagi keesokan paginya.",
    kata: [["habit", "kebiasaan"], ["consistency", "konsistensi, keteraturan"], ["perfection", "kesempurnaan"], ["matter", "penting, berarti"], ["tiny", "sangat kecil"], ["however", "namun"]] },
  en2: { terjemahan: "Jumat lalu, sekolah kami mengadakan hari daur ulang. Para siswa membawa kertas bekas, botol plastik, dan kaleng dari rumah. Setiap kelas memilah barang-barang itu ke dalam kotak terpisah. Menjelang siang, para siswa telah mengumpulkan lebih dari dua ratus kilogram sampah. Kepala sekolah mengatakan uang dari penjualan bahan-bahan itu akan dipakai untuk membeli buku baru bagi perpustakaan. Semua setuju bahwa acara itu bermanfaat sekaligus menyenangkan.",
    kata: [["recycling", "daur ulang"], ["sort", "memilah"], ["collect", "mengumpulkan"], ["waste", "sampah, limbah"], ["principal", "kepala sekolah"], ["agree", "setuju"]] },
  en3: { terjemahan: "Para ilmuwan masih belum sepenuhnya memahami mengapa orang bermimpi. Sebagian peneliti percaya mimpi membantu otak menata ingatan yang dikumpulkan sepanjang hari. Yang lain berpendapat bahwa bermimpi memungkinkan kita berlatih bereaksi secara emosional di tempat yang aman. Meskipun kita bermimpi setiap malam, sebagian besar mimpi terlupakan tak lama setelah kita bangun. Inilah sebabnya hanya mimpi yang paling jelas yang tetap ada dalam ingatan kita.",
    kata: [["fully", "sepenuhnya"], ["organize", "menata, mengatur"], ["suggest", "mengemukakan, mengisyaratkan"], ["vivid", "jelas, hidup (gambarannya)"], ["shortly", "tak lama"], ["although", "meskipun"]] },
  en4: { terjemahan: "Sungai perlahan melarutkan mineral dari batuan dan membawanya ke laut. Ketika air laut menguap, airnya pergi tetapi garamnya tertinggal. Selama jutaan tahun, proses ini membuat laut menjadi asin. Sungai tidak asin karena airnya terus mengalir; mineral yang dibawanya jumlahnya sedikit dan tidak menumpuk di satu tempat. Para ilmuwan memperkirakan bahwa jika seluruh garam laut disebar di daratan, ia akan membentuk lapisan setebal lebih dari 150 meter.",
    kata: [["dissolve", "melarutkan"], ["evaporate", "menguap"], ["mineral", "mineral"], ["build up", "menumpuk"], ["estimate", "memperkirakan"], ["layer", "lapisan"]] },
  en5: { terjemahan: "Di banyak kota padat, orang mengubah atap gedung dan lahan kosong menjadi kebun kecil. Kebun ini menyediakan sayuran segar, tetapi manfaatnya lebih luas. Para tetangga yang berkebun bersama jadi saling mengenal, dan ruang hijau membantu menurunkan suhu bangunan di sekitarnya. Para pengkritik menunjukkan bahwa kebun kota tidak dapat memberi makan seluruh kota. Para pendukung setuju, tetapi berpendapat bahwa tujuannya bukan menggantikan lahan pertanian, melainkan membuat kota lebih sehat dan lebih terhubung.",
    kata: [["rooftop", "atap gedung"], ["empty lot", "lahan kosong"], ["critic", "pengkritik"], ["supporter", "pendukung"], ["replace", "menggantikan"], ["connected", "terhubung"]] },
  en6: { terjemahan: "Ekonomi gig mengacu pada pekerjaan yang diatur lewat tugas jangka pendek, bukan kontrak jangka panjang, misalnya mengemudi lewat aplikasi atau desain lepas. Para pekerja menikmati jam kerja yang fleksibel dan sering dapat mulai dengan cepat. Namun, mereka biasanya tidak mendapat cuti berbayar atau asuransi kesehatan dari platform, dan penghasilan mereka bisa berubah dari minggu ke minggu. Para ekonom terbelah pendapatnya: apakah model ini memberdayakan pekerja atau hanya memindahkan risiko dari perusahaan kepada individu.",
    kata: [["freelance", "lepas (pekerja bebas)"], ["flexible", "fleksibel"], ["paid leave", "cuti berbayar"], ["income", "penghasilan"], ["empower", "memberdayakan"], ["shift risk", "memindahkan risiko"]] }
};
const BANTU_TIPS = [
  "Baca judul dan kalimat pertama dulu untuk menebak topik.",
  "Jangan berhenti di kata asing; tebak dari kalimat di sekitarnya (context clues), baru cek artinya.",
  "Perhatikan kata penghubung: however/but = pertentangan, because/so = sebab-akibat, for example = contoh.",
  "Kalimat terakhir paragraf sering berisi simpulan atau gagasan utama.",
  "Baca soal dulu, lalu cari jawabannya di teks. Jangan memakai pengetahuan di luar teks."
];
const Bantu = {
  own() { return Lula.read(AK_KEY, []); },
  saveOwn(l) { return Lula.write(AK_KEY, l); },
  articles(lang) { return ARTIKEL[lang].concat(this.own().filter((a) => a.lang === lang).map((a) => ({ ...a, own: true, subtes: lang === "en" ? "lbe" : "lbi", questions: a.questions || [] }))); },
  info(a) { return a.own ? { terjemahan: a.terjemahan, kata: (a.kata || []).map((k) => [k.w, k.id]) } : BANTU[a.id] || {}; },
  // Kamus: kata di artikel → kosakata Lulastudy → kartu & kata milikmu
  lookup(word, art) {
    const w = word.toLowerCase().replace(/[^a-z'-]/g, ""); if (!w) return null;
    const forms = [w, w.replace(/(ing|ed|es|s|ly)$/, ""), w.replace(/ies$/, "y"), w.replace(/ing$/, "e"), w.replace(/ed$/, "e"), w.replace(/ied$/, "y")];
    const pools = [];
    if (art) pools.push((this.info(art).kata || []).map(([a, b]) => ({ w: a, id: b })));
    pools.push(KOSAKATA, typeof KARTU_VOCAB_EXTRA !== "undefined" ? KARTU_VOCAB_EXTRA : [], Lula.read(Lula.KEYS.cards, []).map((c) => ({ w: c.front, id: c.back })));
    for (const f of forms) for (const p of pools) { const hit = p.find((x) => String(x.w).toLowerCase() === f); if (hit) return { w, base: hit.w, id: hit.id, ex: hit.ex || "" }; }
    return { w, base: w, id: null };
  },
  addWord(w, meaning, ex) {
    const l = Lula.read(Lula.KEYS.cards, []);
    if (l.some((c) => c.front.toLowerCase() === w.toLowerCase())) return false;
    l.push({ id: Date.now().toString(36), front: w.slice(0, 120), back: (meaning + (ex ? " — " + ex : "")).slice(0, 300) });
    return Lula.write(Lula.KEYS.cards, l);
  }
};
