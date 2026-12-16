// Konten Artikel & Kosakata. Semua teks ORISINAL buatan Lulastudy.
// Tambah artikel baru: salin satu blok ke ARTIKEL.en atau ARTIKEL.id.
const ARTIKEL = {
  en: [
    { id: "en1", title: "The Power of Small Habits", subtes: "lbe",
      text: "Many people think success comes from one big change. In reality, small habits repeated every day often matter more. Reading ten pages, reviewing five vocabulary words, or walking for fifteen minutes may seem tiny. However, after a few months, these actions can change how a person thinks and feels. The key is consistency, not perfection. Even when someone misses a day, the best choice is to start again the next morning.",
      questions: [
        { q: "What is the main idea of the passage?", options: ["Big changes are always better", "Small habits done consistently can make a big difference", "Perfection is required for success", "Walking is the best habit"], answer: 1, explanation: "The passage argues that small habits repeated daily often matter more than one big change." },
        { q: "According to the passage, what should someone do after missing a day?", options: ["Give up", "Wait for a month", "Start again the next morning", "Do double the next day"], answer: 2, explanation: "The last sentence says the best choice is to start again the next morning." },
        { q: "The word \"consistency\" is closest in meaning to …", options: ["speed", "regularity", "difficulty", "luck"], answer: 1, explanation: "Consistency means doing something regularly and steadily." }
      ] },
    { id: "en2", title: "A Recycling Day at School", subtes: "lbe",
      text: "Last Friday, our school held a recycling day. Students brought old paper, plastic bottles, and cans from home. Each class sorted the items into separate boxes. By noon, the students had collected more than two hundred kilograms of waste. The principal said the money from selling the materials would be used to buy new books for the library. Everyone agreed that the event was both useful and fun.",
      questions: [
        { q: "What happened at the school last Friday?", options: ["A book fair", "A recycling day", "A sports competition", "A science exam"], answer: 1, explanation: "The first sentence says the school held a recycling day." },
        { q: "How will the money be used?", options: ["To repair the roof", "To buy new books for the library", "To buy sports equipment", "To pay the teachers"], answer: 1, explanation: "The principal said the money would buy new books for the library." },
        { q: "Which statement is TRUE according to the text?", options: ["Students sorted the items into boxes", "Only one class joined", "They collected less than 100 kilograms", "The event was boring"], answer: 0, explanation: "Each class sorted the items into separate boxes." }
      ] },
    { id: "en3", title: "Why Do We Dream?", subtes: "lbe",
      text: "Scientists still do not fully understand why people dream. Some researchers believe dreams help the brain organize memories collected during the day. Others suggest that dreaming allows us to practice emotional reactions in a safe place. Although we dream every night, most dreams are forgotten shortly after we wake up. This is why only the most vivid dreams stay in our memory.",
      questions: [
        { q: "What does the passage say about scientists?", options: ["They fully understand dreams", "They have not completely explained why we dream", "They believe dreams are meaningless", "They never study dreams"], answer: 1, explanation: "The first sentence says scientists still do not fully understand why people dream." },
        { q: "Why are most dreams forgotten?", options: ["Because we do not sleep enough", "Because we forget them soon after waking up", "Because dreams are too long", "Because dreams happen once a year"], answer: 1, explanation: "Most dreams are forgotten shortly after we wake up." },
        { q: "The word \"vivid\" is closest in meaning to …", options: ["dull", "clear and strong", "short", "quiet"], answer: 1, explanation: "A vivid dream is very clear and intense." }
      ] }
  ],
  id: [
    { id: "id1", title: "Manfaat Membaca Setiap Hari", subtes: "lbi",
      text: "Membaca tidak hanya menambah pengetahuan, tetapi juga melatih konsentrasi. Orang yang terbiasa membaca cenderung lebih mudah memahami sebuah gagasan yang panjang. Selain itu, membaca memperkaya kosakata sehingga seseorang lebih mudah menyampaikan pendapat secara jelas. Kebiasaan ini tidak harus dimulai dengan banyak halaman. Sepuluh menit setiap hari sudah cukup untuk membangun kebiasaan yang kuat.",
      questions: [
        { q: "Gagasan utama teks tersebut adalah …", options: ["Membaca harus dilakukan berjam-jam", "Membaca setiap hari memberi banyak manfaat", "Kosakata tidak penting", "Membaca hanya untuk menghibur"], answer: 1, explanation: "Teks menguraikan berbagai manfaat membaca dan cara memulainya." },
        { q: "Berapa lama waktu yang cukup untuk memulai kebiasaan membaca menurut teks?", options: ["Satu jam", "Sepuluh menit", "Tiga puluh menit", "Dua jam"], answer: 1, explanation: "Kalimat terakhir menyebut sepuluh menit setiap hari sudah cukup." },
        { q: "Makna kata \"cenderung\" dalam teks adalah …", options: ["pasti", "mempunyai kecenderungan", "tidak mungkin", "dipaksa"], answer: 1, explanation: "\"Cenderung\" berarti memiliki kecenderungan, belum tentu selalu." }
      ] },
    { id: "id2", title: "Belajar dari Kesalahan", subtes: "lbi",
      text: "Banyak orang takut salah sehingga enggan mencoba hal baru. Padahal, kesalahan adalah bagian dari proses belajar. Ketika seseorang menyadari letak kesalahannya, ia sedang menemukan bagian yang perlu diperbaiki. Para ahli menyarankan agar kesalahan dicatat dan ditinjau ulang secara berkala. Dengan cara itu, kesalahan yang sama tidak akan terulang dan kemampuan akan meningkat sedikit demi sedikit.",
      questions: [
        { q: "Sikap yang dianjurkan penulis terhadap kesalahan adalah …", options: ["Menghindarinya dengan tidak mencoba", "Menjadikannya bahan belajar", "Melupakannya segera", "Menyalahkan orang lain"], answer: 1, explanation: "Penulis menyebut kesalahan sebagai bagian dari proses belajar yang perlu dicatat dan ditinjau ulang." },
        { q: "Apa yang disarankan para ahli?", options: ["Mencatat dan meninjau ulang kesalahan", "Berhenti belajar", "Mengerjakan soal mudah saja", "Menghafal tanpa memahami"], answer: 0, explanation: "Teks menyatakan kesalahan dicatat dan ditinjau ulang secara berkala." }
      ] },
    { id: "id3", title: "Mengatur Waktu Belajar", subtes: "lbi",
      text: "Waktu belajar yang baik bukanlah yang paling lama, melainkan yang paling terarah. Menentukan tujuan kecil untuk setiap sesi membuat siswa tahu apa yang harus dicapai. Selain itu, jeda singkat setiap dua puluh lima menit membantu otak tetap segar. Siswa yang mengikuti pola ini biasanya merasa lebih tenang karena pekerjaan terasa lebih mudah dikelola.",
      questions: [
        { q: "Menurut teks, waktu belajar yang baik adalah yang …", options: ["paling lama", "paling terarah", "paling malam", "paling cepat selesai"], answer: 1, explanation: "Kalimat pertama menyatakan yang baik bukan yang paling lama, melainkan yang paling terarah." },
        { q: "Mengapa jeda singkat berguna?", options: ["Agar belajar lebih lama", "Agar otak tetap segar", "Agar tidak perlu belajar", "Agar tugas bertambah"], answer: 1, explanation: "Teks menyebut jeda membantu otak tetap segar." }
      ] }
  ]
};

// Kosakata bahasa Inggris (5 kata ditampilkan tiap hari secara bergilir)
const KOSAKATA = [
  { w: "resilient", id: "tangguh, cepat pulih", ex: "She is resilient and never gives up." },
  { w: "consistent", id: "konsisten, teratur", ex: "Consistent practice leads to improvement." },
  { w: "improve", id: "meningkatkan, memperbaiki", ex: "I want to improve my vocabulary." },
  { w: "achieve", id: "mencapai", ex: "He worked hard to achieve his goal." },
  { w: "challenge", id: "tantangan", ex: "Math is a challenge, but a fun one." },
  { w: "beneficial", id: "bermanfaat", ex: "Sleep is beneficial for memory." },
  { w: "essential", id: "sangat penting", ex: "Water is essential for life." },
  { w: "reluctant", id: "enggan", ex: "He was reluctant to speak in public." },
  { w: "evidence", id: "bukti", ex: "The evidence supports the theory." },
  { w: "overcome", id: "mengatasi", ex: "She overcame her fear of exams." },
  { w: "focus", id: "fokus, memusatkan perhatian", ex: "Please focus on the question." },
  { w: "gradually", id: "sedikit demi sedikit", ex: "Her score gradually increased." },
  { w: "determine", id: "menentukan", ex: "Context helps determine a word's meaning." },
  { w: "significant", id: "penting, berarti", ex: "There was a significant improvement." },
  { w: "motivate", id: "memotivasi", ex: "Good friends motivate each other." },
  { w: "accurate", id: "tepat, akurat", ex: "Make sure your answer is accurate." },
  { w: "summarize", id: "merangkum", ex: "Summarize the text in one sentence." },
  { w: "approach", id: "pendekatan, cara", ex: "Try a different approach to the problem." },
  { w: "vivid", id: "jelas dan hidup", ex: "He had a vivid dream last night." },
  { w: "crucial", id: "sangat menentukan", ex: "Practice is crucial for success." }
];

const TIPS_SNBT = [
  "Mulai dari materi prioritas (Matematika), tetapi sentuh semua subtes setiap minggu.",
  "Latihan dengan timer agar terbiasa dengan tekanan waktu.",
  "Catat soal yang salah dan ulangi 2–3 hari kemudian.",
  "Baca pembahasan SEMUA soal, termasuk yang jawabannya benar tetapi masih ragu.",
  "Kerjakan soal yang kamu kuasai dulu, tandai ragu-ragu, lalu kembali nanti.",
  "Tidur cukup: memori belajar diperkuat saat tidur.",
  "Cek tanggal dan syarat resmi hanya dari situs resmi penyelenggara SNBT.",
  "Evaluasi mingguan: lihat subtes dengan akurasi terendah dan beri porsi lebih."
];
const REFRESHING = [
  "Jalan kaki 15 menit tanpa ponsel.",
  "Dengarkan musik favorit selama 1 lagu penuh, tanpa belajar.",
  "Minum air putih dan lakukan peregangan leher & bahu.",
  "Tulis 3 hal yang kamu syukuri hari ini.",
  "Gambar atau mewarnai selama 10 menit.",
  "Telepon teman atau keluarga, ceritakan satu hal lucu."
];
