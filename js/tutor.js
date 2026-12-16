// Lulastudy – "Tanya Lula": pelatih belajar BERBASIS ATURAN dari datamu. Bukan AI sungguhan, tidak memakai server.
const Q = [
  ["hari", "Apa yang sebaiknya kupelajari hari ini?"],
  ["prioritas", "Subtes mana yang harus kuprioritaskan?"],
  ["naikturun", "Kenapa skorku naik-turun?"],
  ["minggu", "Ringkas progres mingguanku"],
  ["strategi", "Bagaimana strategi sampai hari ujian?"],
  ["lip", "Tips menghadapi Literasi Ilmu Pengetahuan"],
  ["harian", "Apa rutinitas harian yang ideal?"],
  ["malas", "Aku capek / malas belajar"]
];
const subName = (id) => (LULA_CONFIG.subtests.find((s) => s.id === id) || {}).name || id;

function weakest() {
  const bs = Lula.stats.bySubtes(30), rows = LULA_CONFIG.subtests.map((s) => ({ s, ...bs[s.id], a: bs[s.id].total ? bs[s.id].benar / bs[s.id].total : null }));
  const seen = rows.filter((r) => r.total >= 3).sort((a, b) => a.a - b.a);
  return { seen, untouched: rows.filter((r) => !r.total) };
}

const ANS = {
  hari() {
    const t = Lula.dateKey(), tasks = Lula.plan.tasksFor(t), done = Lula.plan.doneList(t), todo = tasks.filter((x) => !done.includes(x.id));
    const w = weakest(), c = Lula.srs.counts("semua"), L = [];
    if (!todo.length) L.push("Semua jadwal hari ini sudah selesai. Keren! Kalau masih bertenaga, ulang soal yang pernah salah atau buka flashcard.");
    else L.push(`Dari jadwal hari ini, yang belum selesai: ${todo.slice(0, 3).map((x) => x.label).join("; ")}.`);
    if (w.seen[0]) L.push(`Subtes dengan akurasi terendah 30 hari terakhir: ${w.seen[0].s.name} (${Math.round(w.seen[0].a * 100)}%). Sisipkan 5–10 soal ${w.seen[0].s.name}.`);
    if (c.ulang + c.due) L.push(`Ada ${c.ulang + c.due} flashcard jatuh tempo; 10 menit cukup.`);
    return L.join("\n\n");
  },
  prioritas() {
    const w = weakest(), a = Lula.tryout.analyze(), L = [];
    if (a) { const ws = a.subs.filter((s) => s.avg3 !== null).sort((x, y) => x.avg3 - y.avg3)[0]; if (ws) L.push(`Dari tryout: subtes terlemahmu ${ws.name} (rata-rata 3 terakhir ${ws.avg3}).`); }
    if (w.seen.length) L.push(`Dari latihan di Lulastudy: ${w.seen.slice(0, 2).map((r) => `${r.s.name} (${Math.round(r.a * 100)}%)`).join(" dan ")} perlu perhatian lebih.`);
    if (w.untouched.length) L.push(`Belum tersentuh sama sekali: ${w.untouched.map((r) => r.s.name).join(", ")}. Jangan sampai ada subtes yang kosong.`);
    if (!L.length) L.push("Datamu belum cukup. Kerjakan minimal 5 soal tiap subtes atau catat satu tryout, lalu tanya lagi.");
    L.push("Ingat: Matematika (PK, PM) tetap jadi prioritas utama di jadwal Lulastudy, tetapi subtes lain jangan ditinggal.");
    return L.join("\n\n");
  },
  naikturun() {
    const a = Lula.tryout.analyze();
    if (!a || a.n < 3) return "Aku butuh minimal 3 tryout yang tercatat di halaman Skor untuk menilai naik-turunnya skormu.";
    return `Skor tryoutmu menyimpang sekitar ±${Math.round(a.sigma)} poin dari garis tren. Itu wajar karena tingkat kesulitan tiap paket berbeda, jumlah soal sulit berubah-ubah, dan kondisi tubuh saat mengerjakan juga memengaruhi.\n\nYang lebih penting dari satu angka: lihat rata-rata 3–5 tryout (sekarang ${a.avg5}) dan subtes yang konsisten rendah. Bedah soal salahmu, lalu catat polanya (konsep, ceroboh, atau waktu).`;
  },
  minggu() {
    const s = Lula.stats.weekStart(), a = Lula.dateKey(s), b = Lula.dateKey(Lula.addDays(s, 6));
    let soal = 0, benar = 0, mnt = 0;
    Lula.log.all().filter((e) => e.d >= a && e.d <= b).forEach((e) => { if (Lula.stats.isSoal(e)) { soal += e.total; benar += e.correct; } mnt += e.type === "external" ? e.minutes || 0 : (e.secs || 0) / 60; });
    const act = [...Lula.stats.activeDates()].filter((d) => d >= a && d <= b).length;
    if (!soal && !mnt) return "Minggu ini belum ada aktivitas tercatat. Mulai kecil saja: satu set 5 soal atau satu sesi fokus 15 menit sudah dihitung.";
    return `Minggu ini kamu belajar di ${act} hari, mengerjakan ${soal} soal${soal ? ` (akurasi ${Math.round((benar / soal) * 100)}%)` : ""}, dengan total waktu sekitar ${Charts.dur(mnt * 60)}. Streak saat ini ${Lula.stats.streak()} hari.`;
  },
  strategi() {
    const p = Lula.profile.get(), days = Math.ceil((new Date(p.snbtDate) - new Date()) / 86400000);
    if (days <= 0) return "Tanggal SNBT di Profil sudah lewat atau belum benar. Perbarui dulu di halaman Profil.";
    const ph = days > 60 ? "Fase 1 (sekarang): bangun fondasi, selesaikan semua materi prioritas, latihan level dasar–menengah, dan mulai tryout rutin."
      : days > 21 ? "Fase 2: perbanyak soal sulit/HOTS, mode ujian dengan timer, dan bedah soal salah setiap hari." : "Fase 3 (final): tryout penuh terjadwal, ulang soal salah, jaga tidur dan kesehatan; hindari materi baru yang berat.";
    return `Sisa ${days} hari menuju tanggal SNBT yang kamu atur.\n\n${ph}\n\nTanggal dan aturan resmi SNBT selalu cek dari situs resmi penyelenggara.`;
  },
  lip() {
    return "LIP = Literasi Ilmu Pengetahuan (sains dan soshum). Strateginya:\n\n1) Baca pertanyaan dulu, lalu baca teks sambil mencari jawabannya.\n2) Tandai kata sebab-akibat (karena, sehingga, akibatnya) dan kata pembatas (cenderung, sebagian, mungkin).\n3) Bedakan fakta dan pendapat peneliti.\n4) Waspadai pilihan yang terlalu mutlak (selalu, semua, tidak pernah).\n5) Jawab hanya dari teks, bukan dari pengetahuan luar.\n\nLatihan: buka Hari Ini lalu baca 1 artikel sains/soshum per hari.";
  },
  harian() {
    return "Rutinitas harian ringan yang bisa kamu coba:\n\n• Kuis Harian 7 subtes (±20 menit)\n• 5 kosakata + kuis mini (±5 menit)\n• 1 bacaan Indonesia + 1 bacaan Inggris (±15 menit)\n• 1 sesi fokus untuk subtes terlemahmu\n\nSemuanya ada di halaman Hari Ini. Konsisten lebih penting daripada lama.";
  },
  malas() {
    return "Capek itu wajar, dan kamu sudah berusaha jauh. Coba aturan 10 menit: kerjakan 3 soal atau 5 flashcard saja, boleh berhenti setelahnya. Kalau perlu, istirahat dulu: minum air, regangkan badan, jalan sebentar.\n\nKalau rasa lelah atau cemas ini berat dan berlangsung lama, bicarakan dengan orang tua, guru, atau konselor yang kamu percaya.";
  }
};
const KEYS = { hari: ["hari ini", "pelajari", "belajar apa"], prioritas: ["prioritas", "lemah", "subtes"], naikturun: ["naik", "turun", "skor", "tryout"], minggu: ["minggu", "ringkas", "progres"], strategi: ["strategi", "ujian", "persiapan"], lip: ["literasi", "lip", "sains", "soshum"], harian: ["rutin", "harian", "kuis"], malas: ["malas", "capek", "lelah", "bosan", "stres", "stress"] };

function say(who, text) {
  const row = document.createElement("div");
  row.className = "msg-row " + (who === "me" ? "me" : "");
  row.innerHTML = (who === "me" ? "" : `<div class="av"></div>`) + `<div class="bubble-chat"></div>`;
  row.querySelector(".bubble-chat").textContent = text;
  if (who !== "me") Lula.mascot.mount(row.querySelector(".av"), "happy");
  $("chat").appendChild(row);
  row.scrollIntoView({ behavior: "smooth", block: "end" });
}
function ask(key, label) { say("me", label); setTimeout(() => say("lula", ANS[key]()), 250); }

$("qChips").innerHTML = Q.map(([k, l]) => `<button class="chip" data-k="${k}" type="button">${l}</button>`).join("");
$("qChips").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => ask(b.dataset.k, b.textContent)));
$("askForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("askIn").value.trim().toLowerCase(); if (!t) return;
  const k = Object.keys(KEYS).find((k) => KEYS[k].some((w) => t.includes(w)));
  $("askIn").value = "";
  if (k) ask(k, t); else { say("me", t); setTimeout(() => say("lula", "Aku belum paham pertanyaan itu 🙈 Pilih salah satu pertanyaan di atas, ya. Aku hanya pelatih berbasis aturan dari datamu, bukan AI sungguhan."), 250); }
});
say("lula", `Halo ${Lula.profile.get().name}! Aku Lula, pelatih belajarmu. Aku menjawab berdasarkan datamu di Lulastudy (bukan AI sungguhan). Pilih pertanyaan di atas ya 💜`);
