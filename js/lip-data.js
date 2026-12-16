// Lulastudy – konten Literasi Ilmu Pengetahuan (LIP: sains + soshum), artikel tambahan, dan kosakata tambahan.
// Dimuat SETELAH bank-soal.js dan bacaan-data.js. Semua teks & soal ORISINAL buatan Lulastudy, bukan soal resmi SNBT.
// Id subtes tetap "lbi" supaya data lama (riwayat, soal salah) tidak rusak; yang berubah hanya namanya.

(function () {
  // ---------- Soal LIP: tiap bacaan punya 3 soal ----------
  const SET = [
    { topik: "sains", text: "Tumbuhan menyerap karbon dioksida dari udara melalui pori-pori daun yang disebut stomata, lalu mengubahnya menjadi gula dengan bantuan cahaya matahari. Proses ini dinamakan fotosintesis. Karena menyerap karbon dioksida, hutan sering disebut penyimpan karbon alami. Namun, hutan yang ditebang atau terbakar justru melepaskan kembali karbon yang tersimpan ke atmosfer. Akibatnya, upaya mengurangi emisi tidak cukup hanya dengan menanam pohon baru; menjaga hutan yang sudah ada sama pentingnya.",
      qs: [
        { level: "dasar", q: "Gagasan utama bacaan tersebut adalah …", options: ["Fotosintesis hanya terjadi pada siang hari", "Hutan menyimpan karbon sehingga menjaganya sama penting dengan menanam pohon baru", "Hutan yang terbakar tidak berpengaruh pada atmosfer", "Menanam pohon adalah satu-satunya cara mengurangi emisi", "Stomata adalah bagian terpenting tumbuhan"], answer: 1, explanation: "Teks menutup dengan pesan bahwa menjaga hutan yang ada sama pentingnya dengan menanam pohon baru." },
        { level: "menengah", q: "Apa yang terjadi ketika hutan terbakar menurut teks?", options: ["Karbon yang tersimpan dilepaskan kembali ke atmosfer", "Fotosintesis meningkat", "Stomata menutup selamanya", "Jumlah gula pada tumbuhan bertambah", "Emisi karbon berkurang"], answer: 0, explanation: "Kalimat keempat: hutan yang ditebang atau terbakar melepaskan kembali karbon yang tersimpan." },
        { level: "hots", q: "Pernyataan yang PALING didukung oleh teks adalah …", options: ["Menanam pohon tidak ada gunanya", "Menanam pohon saja belum cukup bila hutan yang sudah ada terus rusak", "Hutan tidak dapat menyerap karbon dioksida", "Emisi hanya berasal dari kebakaran hutan", "Hutan baru selalu menyimpan lebih banyak karbon daripada hutan lama"], answer: 1, explanation: "Teks tidak menolak menanam pohon, tetapi menyatakan bahwa itu tidak cukup tanpa menjaga hutan yang ada. Opsi lain terlalu mutlak atau tidak disebut teks.", why: { 0: "Teks tidak mengatakan menanam pohon sia-sia; kata \"tidak cukup\" berbeda dengan \"tidak berguna\".", 4: "Perbandingan hutan baru dan lama tidak dibahas dalam teks." } }
      ] },
    { topik: "sains", text: "Vaksin bekerja dengan memperkenalkan bagian kuman yang tidak berbahaya kepada tubuh, sehingga sistem kekebalan belajar mengenalinya. Ketika kuman yang sebenarnya datang kemudian, tubuh dapat merespons lebih cepat. Jika cukup banyak orang dalam suatu komunitas telah divaksin, penyebaran penyakit melambat karena kuman sulit menemukan inang baru. Kondisi ini disebut kekebalan kelompok. Perlindungan tersebut sangat berarti bagi bayi dan orang yang tidak dapat divaksin karena alasan medis.",
      qs: [
        { level: "dasar", q: "Fungsi vaksin menurut teks adalah …", options: ["Membunuh semua kuman di dalam tubuh", "Melatih sistem kekebalan mengenali kuman", "Menggantikan sistem kekebalan tubuh", "Mencegah kuman masuk ke udara", "Membuat tubuh tidak membutuhkan istirahat"], answer: 1, explanation: "Vaksin memperkenalkan bagian kuman yang tak berbahaya agar sistem kekebalan belajar mengenalinya." },
        { level: "menengah", q: "Kekebalan kelompok terjadi apabila …", options: ["Semua orang tidak pernah sakit", "Cukup banyak orang dalam komunitas telah divaksin", "Kuman berkembang biak lebih cepat", "Hanya bayi yang divaksin", "Penyakit berpindah ke hewan"], answer: 1, explanation: "Definisi ada pada kalimat ketiga dan keempat teks." },
        { level: "sulit", q: "Siapa yang diuntungkan secara tidak langsung oleh kekebalan kelompok?", options: ["Orang yang sudah divaksin lengkap", "Bayi dan orang yang tidak dapat divaksin karena alasan medis", "Kuman penyebab penyakit", "Orang yang menolak semua jenis perawatan", "Tenaga kesehatan saja"], answer: 1, explanation: "Kalimat terakhir menyebut perlindungan ini penting bagi bayi dan orang yang tidak dapat divaksin." }
      ] },
    { topik: "sains", text: "Antibiotik membunuh atau menghambat bakteri, tetapi tidak efektif melawan virus. Penggunaan antibiotik yang tidak tepat, misalnya dihentikan sebelum waktunya atau dipakai untuk mengobati flu, memberi kesempatan bagi bakteri yang paling tahan untuk bertahan hidup dan berkembang biak. Dari waktu ke waktu, populasi bakteri yang kebal menjadi dominan sehingga obat yang dahulu ampuh tak lagi bekerja. Organisasi kesehatan memperingatkan bahwa resistensi ini mempersulit pengobatan infeksi yang umum.",
      qs: [
        { level: "dasar", q: "Antibiotik efektif terhadap …", options: ["Virus", "Bakteri", "Jamur dan virus sekaligus", "Semua penyakit", "Alergi"], answer: 1, explanation: "Kalimat pertama: antibiotik tidak efektif melawan virus; artinya yang menjadi sasaran adalah bakteri." },
        { level: "menengah", q: "Mengapa bakteri yang kebal lama-kelamaan menjadi dominan?", options: ["Karena bakteri biasa berubah menjadi virus", "Karena bakteri yang paling tahan bertahan dan berkembang biak saat antibiotik dipakai tidak tepat", "Karena antibiotik menambah jumlah bakteri", "Karena obat baru selalu lebih lemah", "Karena bakteri tidak membutuhkan inang"], answer: 1, explanation: "Hubungan sebab-akibat dijelaskan pada kalimat kedua dan ketiga." },
        { level: "hots", q: "Simpulan yang tepat dari teks adalah …", options: ["Antibiotik aman dipakai kapan saja", "Memakai antibiotik untuk flu kurang bijak karena flu disebabkan virus dan dapat mendorong resistensi", "Resistensi hanya terjadi pada orang dewasa", "Antibiotik sebaiknya dihentikan segera setelah demam turun", "Infeksi umum tidak lagi berbahaya"], answer: 1, explanation: "Teks menyebut antibiotik tidak efektif terhadap virus dan pemakaian untuk flu termasuk penggunaan yang tidak tepat.", why: { 3: "Menghentikan antibiotik sebelum waktunya justru disebut teks sebagai penggunaan yang tidak tepat." } }
      ] },
    { topik: "sains", text: "Sebuah desa pesisir memasang panel surya pada tahun 2021. Pada tahun pertama, panel menyuplai 30% kebutuhan listrik desa. Setelah baterai penyimpan ditambahkan pada tahun 2023, kontribusinya naik menjadi 55%, terutama karena listrik yang dihasilkan siang hari kini dapat dipakai pada malam hari. Meski demikian, warga melaporkan biaya perawatan meningkat karena garam laut mempercepat karat pada rangka logam panel.",
      qs: [
        { level: "dasar", q: "Berapa persen kebutuhan listrik desa yang disuplai panel setelah baterai ditambahkan?", options: ["30%", "45%", "55%", "70%", "85%"], answer: 2, explanation: "Teks menyebut kontribusi naik menjadi 55%." },
        { level: "menengah", q: "Penyebab utama kenaikan kontribusi panel adalah …", options: ["Jumlah panel diperbanyak dua kali lipat", "Baterai memungkinkan listrik siang hari dipakai pada malam hari", "Garam laut meningkatkan efisiensi panel", "Kebutuhan listrik desa menurun", "Panel dipasang di lokasi baru"], answer: 1, explanation: "Frasa \"terutama karena\" menunjuk alasan utama: listrik siang dapat dipakai malam." },
        { level: "sulit", q: "Simpulan yang PALING didukung teks adalah …", options: ["Panel surya tidak cocok di mana pun", "Baterai menaikkan kontribusi panel, tetapi lingkungan pesisir menambah tantangan perawatan", "Biaya perawatan turun setelah ada baterai", "Karat hanya terjadi pada baterai", "Desa tersebut tidak lagi memakai listrik lain"], answer: 1, explanation: "Dua fakta dalam teks: kontribusi naik berkat baterai, dan biaya perawatan naik karena garam laut.", why: { 4: "Dengan kontribusi 55%, masih ada kebutuhan lain yang dipenuhi dari sumber lain." } }
      ] },
    { topik: "soshum", text: "Urbanisasi terjadi ketika penduduk berpindah dari desa ke kota untuk mencari pekerjaan dan layanan yang lebih baik. Kota memang menawarkan lebih banyak peluang kerja, tetapi pertumbuhan penduduk yang cepat dapat melampaui kemampuan kota menyediakan perumahan dan transportasi. Akibatnya, muncul permukiman padat dan kemacetan. Sementara itu, desa yang ditinggalkan kehilangan tenaga muda yang produktif.",
      qs: [
        { level: "dasar", q: "Penyebab urbanisasi menurut teks adalah …", options: ["Kota memiliki udara yang lebih bersih", "Penduduk mencari pekerjaan dan layanan yang lebih baik", "Desa tidak memiliki penduduk", "Pemerintah melarang tinggal di desa", "Transportasi di desa lebih mahal"], answer: 1, explanation: "Kalimat pertama menyebut tujuan perpindahan: pekerjaan dan layanan yang lebih baik." },
        { level: "menengah", q: "Dampak urbanisasi bagi desa yang disebut teks adalah …", options: ["Harga tanah naik tajam", "Kehilangan tenaga muda yang produktif", "Kemacetan meningkat", "Permukiman menjadi padat", "Layanan kesehatan membaik"], answer: 1, explanation: "Kalimat terakhir. Kemacetan dan permukiman padat adalah dampak bagi kota." },
        { level: "hots", q: "Pernyataan yang sesuai dengan teks adalah …", options: ["Peluang kerja di kota otomatis diiringi fasilitas yang memadai", "Pertumbuhan penduduk kota yang cepat dapat melampaui penyediaan perumahan dan transportasi", "Urbanisasi hanya merugikan desa", "Kota tidak menawarkan peluang kerja", "Kemacetan tidak berkaitan dengan jumlah penduduk"], answer: 1, explanation: "Sesuai kalimat kedua. Opsi pertama terlalu mutlak (\"otomatis\") dan bertentangan dengan teks." }
      ] },
    { topik: "soshum", text: "Inflasi adalah kenaikan harga barang dan jasa secara umum dan terus-menerus. Ketika inflasi lebih tinggi daripada kenaikan pendapatan, daya beli masyarakat menurun: uang dalam jumlah yang sama hanya mampu membeli barang yang lebih sedikit. Karena itu, bank sentral umumnya berupaya menjaga inflasi tetap rendah dan stabil, bukan menolkannya sepenuhnya, sebab penurunan harga yang berkepanjangan dapat membuat orang menunda belanja.",
      qs: [
        { level: "dasar", q: "Inflasi menurut teks adalah …", options: ["Penurunan harga barang tertentu", "Kenaikan harga barang dan jasa secara umum dan terus-menerus", "Kenaikan gaji semua pekerja", "Berkurangnya jumlah uang beredar", "Naiknya harga satu barang pada satu hari"], answer: 1, explanation: "Definisi pada kalimat pertama." },
        { level: "menengah", q: "Jika harga naik 6% sedangkan pendapatan hanya naik 3%, maka daya beli …", options: ["Meningkat", "Tetap", "Menurun", "Tidak dapat ditentukan dari teks", "Menjadi nol"], answer: 2, explanation: "Teks: bila inflasi lebih tinggi daripada kenaikan pendapatan, daya beli menurun." },
        { level: "sulit", q: "Mengapa bank sentral tidak berupaya membuat inflasi tepat nol?", options: ["Karena inflasi selalu menguntungkan", "Karena penurunan harga berkepanjangan dapat membuat orang menunda belanja", "Karena bank sentral tidak dapat memengaruhi harga", "Karena pendapatan tidak pernah naik", "Karena daya beli harus selalu turun"], answer: 1, explanation: "Alasan disebut pada kalimat terakhir.", why: { 0: "Teks menyebut inflasi yang tinggi menurunkan daya beli, bukan menguntungkan." } }
      ] },
    { topik: "soshum", text: "Subak di Bali adalah sistem pengaturan air sawah yang dikelola secara kolektif oleh para petani. Pembagian air diputuskan melalui musyawarah, dan pelanggaran aturan ditangani dengan sanksi adat. Sistem ini bertahan selama berabad-abad karena memadukan kebutuhan ekonomi, norma sosial, dan nilai spiritual. Sebagian peneliti berpendapat bahwa keberhasilan subak menunjukkan bahwa pengelolaan sumber daya bersama dapat berjalan baik tanpa bergantung sepenuhnya pada aturan pemerintah.",
      qs: [
        { level: "dasar", q: "Subak adalah …", options: ["Aturan pemerintah tentang pajak sawah", "Sistem pengaturan air sawah yang dikelola kolektif oleh petani", "Alat pertanian modern", "Jenis padi khas Bali", "Pasar hasil pertanian"], answer: 1, explanation: "Kalimat pertama." },
        { level: "menengah", q: "Menurut teks, subak bertahan lama karena …", options: ["Dibiayai penuh pemerintah", "Memadukan kebutuhan ekonomi, norma sosial, dan nilai spiritual", "Melarang petani berbicara satu sama lain", "Tidak memiliki aturan", "Hanya dipakai satu musim"], answer: 1, explanation: "Kalimat ketiga." },
        { level: "hots", q: "Bagian teks yang berupa PENDAPAT (penafsiran), bukan fakta langsung, adalah …", options: ["Pembagian air diputuskan melalui musyawarah", "Pelanggaran aturan ditangani dengan sanksi adat", "Keberhasilan subak menunjukkan pengelolaan bersama dapat berjalan baik tanpa bergantung sepenuhnya pada pemerintah", "Subak ada di Bali", "Subak dikelola secara kolektif"], answer: 2, explanation: "Kalimat terakhir diawali \"sebagian peneliti berpendapat\", sehingga berupa penafsiran." }
      ] },
    { topik: "soshum", text: "Sebuah survei terhadap 1.000 pelajar menemukan bahwa 7 dari 10 responden pernah membagikan berita tanpa membaca isinya, hanya berdasarkan judul. Peneliti menyebut kebiasaan ini sebagai salah satu pemicu cepatnya hoaks menyebar, sebab judul sering dibuat menarik perhatian dan tidak selalu mewakili isi berita. Para peneliti menyarankan agar pembaca memeriksa sumber, tanggal, dan isi berita sebelum membagikannya.",
      qs: [
        { level: "dasar", q: "Berapa jumlah responden yang pernah membagikan berita tanpa membaca isinya?", options: ["300 orang", "500 orang", "700 orang", "900 orang", "1.000 orang"], answer: 2, explanation: "7 dari 10 responden × 1.000 = 700 orang." },
        { level: "menengah", q: "Mengapa judul berita menjadi masalah menurut teks?", options: ["Judul selalu salah", "Judul dibuat menarik perhatian dan tidak selalu mewakili isi", "Judul terlalu panjang", "Judul tidak boleh dibaca", "Judul hanya ada di media sosial"], answer: 1, explanation: "Kalimat kedua." },
        { level: "hots", q: "Manakah yang BUKAN saran peneliti?", options: ["Memeriksa sumber berita", "Memeriksa tanggal berita", "Membaca isi berita", "Membagikan berita dengan judul paling menarik terlebih dahulu", "Memeriksa isi sebelum membagikan"], answer: 3, explanation: "Saran peneliti adalah memeriksa sumber, tanggal, dan isi sebelum membagikan; membagikan berdasarkan judul justru kebiasaan yang dikritik." }
      ] }
  ];

  if (typeof BANK_SOAL !== "undefined") {
    let n = 0;
    BANK_SOAL.lbi = SET.flatMap((p) => p.qs.map((q) => ({ id: "lbi" + ++n, level: q.level, topik: p.topik, passage: p.text, q: q.q, options: q.options, answer: q.answer, explanation: q.explanation, ...(q.why ? { why: q.why } : {}) })));
  }

  // ---------- Artikel tambahan ----------
  if (typeof ARTIKEL !== "undefined") {
    ARTIKEL.id.push(
      { id: "id4", title: "Siklus Air dan Mengapa Hujan Turun", subtes: "lbi", topik: "sains",
        text: "Air di permukaan bumi terus berpindah tempat. Panas matahari menguapkan air dari laut, sungai, dan tanah menjadi uap air. Uap yang naik ke atas mendingin dan mengembun menjadi titik-titik air kecil yang membentuk awan. Ketika titik-titik itu bergabung dan menjadi terlalu berat, air jatuh sebagai hujan. Air hujan kemudian mengalir ke sungai atau meresap ke tanah, lalu siklus berulang. Karena airnya dipakai ulang terus-menerus, jumlah air di bumi hampir tidak berubah; yang berubah adalah wujud dan tempatnya.",
        questions: [
          { q: "Apa yang menyebabkan air laut menjadi uap air?", options: ["Angin dingin", "Panas matahari", "Awan", "Hujan"], answer: 1, explanation: "Kalimat kedua: panas matahari menguapkan air." },
          { q: "Mengapa air jatuh sebagai hujan?", options: ["Karena titik air bergabung dan menjadi terlalu berat", "Karena uap air berhenti naik", "Karena laut meluap", "Karena awan menguap"], answer: 0, explanation: "Titik-titik air yang bergabung menjadi terlalu berat akan jatuh." },
          { q: "Simpulan yang tepat adalah …", options: ["Air di bumi terus bertambah", "Air di bumi dipakai ulang sehingga jumlahnya hampir tetap", "Hujan hanya terjadi di laut", "Air tanah tidak berasal dari hujan"], answer: 1, explanation: "Kalimat terakhir menyatakan jumlah air hampir tidak berubah." }
        ] },
      { id: "id5", title: "Gempa dan Kesiapsiagaan", subtes: "lbi", topik: "sains",
        text: "Indonesia terletak di pertemuan beberapa lempeng bumi, sehingga gempa sering terjadi. Ilmuwan belum dapat memprediksi kapan dan di mana gempa tepatnya akan terjadi. Karena itu, upaya yang paling nyata adalah mitigasi: membangun gedung tahan gempa, menyusun jalur evakuasi, dan melatih warga. Penelitian di beberapa daerah menunjukkan bahwa masyarakat yang rutin berlatih evakuasi bergerak lebih cepat dan lebih tenang saat gempa sungguhan terjadi.",
        questions: [
          { q: "Mengapa gempa sering terjadi di Indonesia?", options: ["Karena banyak gunung es", "Karena terletak di pertemuan beberapa lempeng bumi", "Karena curah hujan tinggi", "Karena banyak gedung tinggi"], answer: 1, explanation: "Kalimat pertama." },
          { q: "Mengapa mitigasi dianggap upaya paling nyata?", options: ["Karena gempa sudah dapat diprediksi tepat", "Karena waktu dan lokasi gempa belum dapat diprediksi tepat", "Karena gempa tidak berbahaya", "Karena gedung tidak dapat rusak"], answer: 1, explanation: "Karena prediksi belum mungkin, persiapan menjadi langkah nyata." }
        ] },
      { id: "id6", title: "Mikroplastik di Sekitar Kita", subtes: "lbi", topik: "sains",
        text: "Mikroplastik adalah serpihan plastik berukuran kurang dari lima milimeter. Sebagian berasal dari plastik besar yang terurai perlahan, sebagian lain memang dibuat kecil, misalnya butiran pada produk pembersih tertentu. Karena ukurannya, mikroplastik mudah terbawa air dan masuk ke tubuh hewan laut. Para peneliti masih mempelajari dampaknya bagi kesehatan manusia, sehingga belum ada simpulan yang pasti. Meski begitu, mengurangi pemakaian plastik sekali pakai dinilai sebagai langkah yang masuk akal.",
          questions: [
          { q: "Ukuran mikroplastik menurut teks adalah …", options: ["Kurang dari lima milimeter", "Lebih dari lima sentimeter", "Sekitar satu meter", "Tidak dijelaskan"], answer: 0, explanation: "Kalimat pertama." },
          { q: "Sikap penulis terhadap dampak mikroplastik bagi manusia adalah …", options: ["Yakin sangat berbahaya", "Yakin tidak berbahaya", "Berhati-hati karena penelitian masih berlangsung", "Tidak peduli"], answer: 2, explanation: "Penulis menyebut belum ada simpulan pasti, tetapi tetap menyarankan langkah pencegahan." }
        ] },
      { id: "id7", title: "Keragaman Budaya dan Toleransi", subtes: "lbi", topik: "soshum",
        text: "Indonesia memiliki ratusan kelompok etnis dengan bahasa dan adat yang berbeda. Keragaman ini adalah kekayaan, tetapi juga dapat memicu salah paham bila tidak disertai sikap saling menghargai. Para sosiolog menekankan bahwa toleransi tidak tumbuh hanya dari ceramah; ia tumbuh dari pengalaman bekerja sama, misalnya dalam kegiatan gotong royong atau proyek sekolah lintas kelompok. Karena itu, ruang pertemuan antarkelompok perlu sengaja diciptakan.",
        questions: [
          { q: "Menurut para sosiolog, toleransi tumbuh dari …", options: ["Ceramah saja", "Pengalaman bekerja sama", "Hukuman", "Pemisahan kelompok"], answer: 1, explanation: "Kalimat ketiga." },
          { q: "Gagasan utama teks adalah …", options: ["Keragaman selalu menimbulkan konflik", "Keragaman perlu dikelola dengan sikap menghargai dan ruang kerja sama", "Hanya satu budaya yang perlu dilestarikan", "Gotong royong sudah tidak relevan"], answer: 1, explanation: "Teks menekankan keragaman sebagai kekayaan yang perlu dukungan sikap dan ruang pertemuan." }
        ] },
      { id: "id8", title: "UMKM di Era Digital", subtes: "lbi", topik: "soshum",
        text: "Pelaku usaha kecil kini dapat menjual produk ke luar kota tanpa membuka toko fisik. Platform daring mempertemukan penjual dan pembeli, sementara dompet digital mempermudah pembayaran. Namun, kemudahan ini juga membawa persaingan baru: produk dari banyak daerah muncul dalam satu layar yang sama. Pelaku UMKM yang mampu menonjol umumnya memiliki ciri khas produk, foto yang menarik, dan pelayanan yang cepat. Dengan kata lain, teknologi membuka pintu, tetapi kualitas dan kreativitas yang menentukan siapa yang masuk.",
        questions: [
          { q: "Dampak positif platform daring bagi UMKM adalah …", options: ["Menghapus persaingan", "Memudahkan menjual ke luar kota tanpa toko fisik", "Menaikkan harga bahan baku", "Mewajibkan toko fisik"], answer: 1, explanation: "Kalimat pertama." },
          { q: "Makna kalimat terakhir adalah …", options: ["Teknologi saja cukup untuk sukses", "Teknologi memberi kesempatan, tetapi keberhasilan bergantung pada kualitas dan kreativitas", "Kreativitas tidak penting", "Pintu toko harus selalu dibuka"], answer: 1, explanation: "\"Membuka pintu\" berarti memberi kesempatan; yang menentukan adalah kualitas dan kreativitas." }
        ] },
      { id: "id9", title: "Bonus Demografi", subtes: "lbi", topik: "soshum",
        text: "Bonus demografi terjadi ketika jumlah penduduk usia produktif jauh lebih besar daripada penduduk usia tidak produktif. Kondisi ini dapat mempercepat pertumbuhan ekonomi, tetapi hanya jika angkatan kerja memiliki keterampilan dan tersedia lapangan kerja. Jika tidak, bonus itu dapat berubah menjadi beban berupa pengangguran. Oleh sebab itu, pendidikan dan pelatihan dipandang sebagai kunci untuk memanfaatkan bonus demografi.",
        questions: [
          { q: "Bonus demografi bermanfaat bagi ekonomi apabila …", options: ["Jumlah penduduk menurun", "Angkatan kerja terampil dan lapangan kerja tersedia", "Semua orang berusia lanjut", "Pendidikan dikurangi"], answer: 1, explanation: "Kalimat kedua memuat syarat tersebut." },
          { q: "Apa risiko jika syarat tidak terpenuhi?", options: ["Pengangguran dan beban ekonomi", "Penduduk bertambah cepat", "Pendidikan meningkat", "Harga turun"], answer: 0, explanation: "Kalimat ketiga." }
        ] }
    );
    ARTIKEL.en.push(
      { id: "en4", title: "Why Is the Ocean Salty?", subtes: "lbe",
        text: "Rivers slowly dissolve minerals from rocks and carry them to the sea. When seawater evaporates, the water leaves but the salt stays behind. Over millions of years, this process has made the ocean salty. Rivers are not salty because their water keeps flowing; the minerals they carry are small in amount and do not build up in one place. Scientists estimate that if all the ocean's salt were spread over the land, it would form a layer more than 150 metres thick.",
        questions: [
          { q: "Where does ocean salt mainly come from?", options: ["Minerals dissolved from rocks and carried by rivers", "Salt mines under the sea", "Rain", "Fish"], answer: 0, explanation: "The first sentence says rivers dissolve minerals from rocks and carry them to the sea." },
          { q: "Why do rivers stay fresh?", options: ["They have no minerals at all", "Their water keeps flowing and the minerals do not build up", "They are too small", "They are frozen"], answer: 1, explanation: "The passage says the minerals are small in amount and do not build up in one place." },
          { q: "What happens when seawater evaporates?", options: ["Both water and salt leave", "The water leaves and the salt stays", "Only the salt leaves", "Nothing changes"], answer: 1, explanation: "Water evaporates; the salt is left behind." }
        ] },
      { id: "en5", title: "Urban Gardens", subtes: "lbe",
        text: "In many crowded cities, people are turning rooftops and empty lots into small gardens. These gardens provide fresh vegetables, but their benefits go further. Neighbours who garden together get to know each other, and green spaces help lower the temperature of nearby buildings. Critics point out that urban gardens cannot feed an entire city. Supporters agree, but argue that the goal is not to replace farms; it is to make cities healthier and more connected.",
        questions: [
          { q: "What do supporters say is the goal of urban gardens?", options: ["To replace all farms", "To make cities healthier and more connected", "To increase building prices", "To stop people from moving"], answer: 1, explanation: "The last sentence states the supporters' view." },
          { q: "The word \"critics\" in the passage means people who …", options: ["agree completely", "point out problems or weaknesses", "grow vegetables", "live on rooftops"], answer: 1, explanation: "Critics raise a weakness: gardens cannot feed an entire city." }
        ] },
      { id: "en6", title: "The Gig Economy", subtes: "lbe",
        text: "The gig economy refers to work that is arranged through short-term tasks rather than long-term contracts, such as driving for an app or freelance design. Workers enjoy flexible hours and can often start quickly. However, they usually receive no paid leave or health insurance from the platform, and their income can change from week to week. Economists are divided on whether this model empowers workers or simply shifts risk from companies to individuals.",
        questions: [
          { q: "Which is a disadvantage of gig work mentioned in the passage?", options: ["Fixed working hours", "Unstable income and no paid leave", "Long-term contracts", "Too much insurance"], answer: 1, explanation: "The passage says income varies and there is usually no paid leave or health insurance." },
          { q: "What are economists divided about?", options: ["Whether gig work exists", "Whether gig work empowers workers or shifts risk onto them", "Whether apps are popular", "Whether freelancers can design"], answer: 1, explanation: "The final sentence." }
        ] }
    );
  }

  // ---------- Kosakata tambahan (Inggris akademik) ----------
  if (typeof KOSAKATA !== "undefined") {
    const extra = [
      ["evidence", "bukti", "The study provides strong evidence for the claim."],
      ["assume", "menganggap, beranggapan", "Do not assume the answer is always the longest option."],
      ["significant", "penting, bermakna", "There was a significant increase in sales."],
      ["approach", "pendekatan", "She used a new approach to solve the problem."],
      ["impact", "dampak", "Climate change has a major impact on farming."],
      ["factor", "faktor", "Sleep is an important factor in learning."],
      ["indicate", "menunjukkan", "The data indicate a steady rise."],
      ["conclude", "menyimpulkan", "The researchers concluded that more tests were needed."],
      ["whereas", "sedangkan", "Some plants love sun, whereas others prefer shade."],
      ["therefore", "oleh karena itu", "It rained; therefore, the match was cancelled."],
      ["however", "namun", "He studied hard; however, the test was difficult."],
      ["despite", "meskipun", "Despite the rain, they kept walking."],
      ["reliable", "dapat diandalkan", "A reliable source gives accurate information."],
      ["issue", "masalah, isu", "Plastic waste is a serious issue."],
      ["ensure", "memastikan", "Please ensure that all answers are marked."],
      ["require", "membutuhkan, mewajibkan", "This task requires patience."],
      ["benefit", "manfaat", "Exercise has many health benefits."],
      ["trend", "kecenderungan", "The trend shows more people studying online."],
      ["debate", "debat, perdebatan", "There is a lively debate about school hours."],
      ["challenge", "tantangan", "Learning a language is a rewarding challenge."],
      ["suggest", "menyarankan, mengisyaratkan", "The results suggest a link between sleep and memory."],
      ["emerge", "muncul", "New technologies emerge every year."],
      ["sustain", "mempertahankan, menopang", "Forests sustain many forms of life."],
      ["decline", "menurun", "The number of visitors declined last year."],
      ["inevitable", "tak terelakkan", "Change is inevitable."],
      ["consequence", "akibat", "Every action has a consequence."],
      ["efficient", "efisien", "A good schedule makes studying more efficient."],
      ["vary", "bervariasi", "Prices vary from shop to shop."],
      ["merely", "hanya, semata-mata", "It is not merely a game; it is training."],
      ["acknowledge", "mengakui", "He acknowledged his mistake."]
    ].filter(Boolean);
    const have = new Set(KOSAKATA.map((x) => x.w.toLowerCase()).concat(typeof KARTU_VOCAB_EXTRA !== "undefined" ? KARTU_VOCAB_EXTRA.map((x) => x.w.toLowerCase()) : []));
    extra.forEach(([w, id, ex]) => { if (!have.has(w.toLowerCase())) { KOSAKATA.push({ w, id, ex }); have.add(w.toLowerCase()); } });
  }
})();
