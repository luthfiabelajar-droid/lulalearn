// Lulastudy – statistik, level, badge, dan tantangan.
// SEMUA angka dihitung dari riwayat aktivitas nyata di Lula.log (tidak ada data palsu).

Lula.stats = (() => {
  const L = Lula;
  const evs = () => L.log.all();
  const isSoal = (e) => (e.type === "quiz" || e.type === "external") && e.total > 0;
  const minutesOf = (e) => (e.type === "external" ? e.minutes || 0 : (e.secs || 0) / 60);
  const materiDone = () => L.read(L.KEYS.materi, {});

  function since(days) { // days = 0 → semua
    if (!days) return evs();
    const from = L.dateKey(L.addDays(new Date(), -(days - 1)));
    return evs().filter((e) => e.d >= from);
  }

  function totals(days = 0) {
    const r = { soal: 0, benar: 0, menit: 0, focus: 0, sesi: 0 };
    since(days).forEach((e) => {
      if (isSoal(e)) { r.soal += e.total; r.benar += e.correct; r.sesi++; }
      if (e.type === "focus") r.focus += e.secs / 60;
      r.menit += minutesOf(e);
    });
    r.menit = Math.round(r.menit); r.focus = Math.round(r.focus);
    r.akurasi = r.soal ? Math.round((r.benar / r.soal) * 100) : null;
    return r;
  }

  function day(d) {
    const r = { soal: 0, benar: 0, menit: 0, focus: 0, sesi: 0, retryBenar: 0, sesiBagus: 0 };
    evs().filter((e) => e.d === d).forEach((e) => {
      if (isSoal(e)) {
        r.soal += e.total; r.benar += e.correct; r.sesi++;
        if (e.mode === "retry") r.retryBenar += e.correct;
        if (e.total >= 5 && e.correct / e.total >= 0.7) r.sesiBagus++;
      }
      if (e.type === "focus") r.focus += e.secs / 60;
      r.menit += minutesOf(e);
    });
    r.menit = Math.round(r.menit); r.focus = Math.round(r.focus);
    r.materi = Object.values(materiDone()).filter((x) => x === d).length;
    return r;
  }

  // Detik belajar per subtes dalam rentang tanggal [from, to] (kunci YYYY-MM-DD). Fokus tanpa subtes → "umum".
  function timeBySubtes(from, to) {
    const m = {};
    LULA_CONFIG.subtests.forEach((s) => (m[s.id] = 0));
    m.umum = 0;
    evs().filter((e) => (!from || e.d >= from) && (!to || e.d <= to)).forEach((e) => {
      const sec = e.type === "external" ? (e.minutes || 0) * 60 : e.secs || 0;
      if (!sec) return;
      const k = e.subtes && m[e.subtes] !== undefined ? e.subtes : "umum";
      m[k] += sec;
    });
    return m;
  }
  function rangeKeys(kind) { // "hari" | "minggu" | "bulan" | "semua"
    const now = new Date(), t = L.dateKey(now);
    if (kind === "hari") return [t, t];
    if (kind === "minggu") return [L.dateKey(weekStart()), L.dateKey(L.addDays(weekStart(), 6))];
    if (kind === "bulan") return [L.dateKey(new Date(now.getFullYear(), now.getMonth(), 1)), L.dateKey(new Date(now.getFullYear(), now.getMonth() + 1, 0))];
    return [null, null];
  }

  function lastDays(n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) { const d = L.dateKey(L.addDays(new Date(), -i)); out.push({ d, ...day(d) }); }
    return out;
  }

  function weekStart(date = new Date()) { // Senin
    const x = new Date(date); x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }
  function lastWeeks(n) {
    const out = [], w0 = weekStart();
    for (let i = n - 1; i >= 0; i--) {
      const s = L.addDays(w0, -7 * i), a = L.dateKey(s), b = L.dateKey(L.addDays(s, 6));
      let soal = 0, menit = 0;
      evs().filter((e) => e.d >= a && e.d <= b).forEach((e) => { if (isSoal(e)) soal += e.total; menit += minutesOf(e); });
      out.push({ d: a, soal, menit: Math.round(menit) });
    }
    return out;
  }

  function bySubtes(days = 0) {
    const m = {};
    LULA_CONFIG.subtests.forEach((s) => (m[s.id] = { total: 0, benar: 0 }));
    since(days).forEach((e) => {
      if (isSoal(e) && e.subtes && m[e.subtes]) { m[e.subtes].total += e.total; m[e.subtes].benar += e.correct; }
    });
    return m;
  }
  function byLevel(days = 0) {
    const m = { dasar: [0, 0], menengah: [0, 0], sulit: [0, 0], hots: [0, 0] };
    since(days).forEach((e) => {
      if (e.lv) Object.entries(e.lv).forEach(([k, v]) => { if (m[k]) { m[k][0] += v[0]; m[k][1] += v[1]; } });
    });
    return m;
  }

  function activeDates() {
    const s = new Set(evs().map((e) => e.d));
    Object.entries(L.read(L.KEYS.days, { days: {} }).days || {}).forEach(([d, a]) => { if (a.length) s.add(d); });
    Object.entries(L.read(L.KEYS.sched, {})).forEach(([d, a]) => { if (a.length) s.add(d); });
    Object.values(materiDone()).forEach((d) => s.add(d));
    return s;
  }
  function streak() {
    const act = activeDates();
    let d = new Date(), n = 0;
    if (!act.has(L.dateKey(d))) d = L.addDays(d, -1);
    while (act.has(L.dateKey(d))) { n++; d = L.addDays(d, -1); }
    return n;
  }

  /* ----- XP & level ----- */
  function xp() {
    let x = 0;
    evs().forEach((e) => {
      if (isSoal(e)) x += e.total * 5 + e.correct * 5;
      if (e.type === "focus") x += Math.round(e.secs / 60);
      if (e.type === "cards") x += e.n * 2;
    });
    x += Object.keys(materiDone()).length * 20 + activeDates().size * 10;
    return x;
  }
  function level() {
    const x = xp(), lv = Math.floor(Math.sqrt(x / 60)) + 1;
    const cur = 60 * (lv - 1) ** 2, next = 60 * lv ** 2;
    return { xp: x, lv, cur, next, pct: Math.round(((x - cur) / (next - cur)) * 100) };
  }
  const TITLES = ["Pemula Ceria", "Pelajar Rajin", "Pejuang Konsisten", "Bintang Kelas", "Jagoan SNBT", "Master Lula"];
  const levelTitle = (lv) => TITLES[Math.min(TITLES.length - 1, Math.floor((lv - 1) / 2))];

  /* ----- Badge ----- */
  function badges() {
    const t = totals(), st = streak(), bs = bySubtes();
    const retryBenar = evs().filter((e) => e.mode === "retry").reduce((a, e) => a + e.correct, 0);
    const subCount = Object.values(bs).filter((v) => v.total > 0).length;
    const bab = Object.keys(materiDone()).length;
    const list = [
      ["first", "🌱", "Langkah Pertama", "Selesaikan 1 sesi latihan", t.sesi >= 1],
      ["s10", "✏️", "Pemanasan", "Kerjakan 10 soal", t.soal >= 10],
      ["s100", "💯", "Seratus Soal", "Kerjakan 100 soal", t.soal >= 100],
      ["s500", "🚀", "Lima Ratus Soal", "Kerjakan 500 soal", t.soal >= 500],
      ["st3", "🔥", "Streak 3 Hari", "Belajar 3 hari berturut-turut", st >= 3],
      ["st7", "🌟", "Streak 7 Hari", "Belajar 7 hari berturut-turut", st >= 7],
      ["st30", "👑", "Streak 30 Hari", "Belajar 30 hari berturut-turut", st >= 30],
      ["acc", "🎯", "Tajam", "Akurasi ≥ 80% dengan minimal 30 soal", t.soal >= 30 && t.akurasi >= 80],
      ["f60", "⏱️", "Fokus 1 Jam", "Total fokus 60 menit", t.focus >= 60],
      ["f600", "🧘", "Fokus 10 Jam", "Total fokus 600 menit", t.focus >= 600],
      ["b5", "📖", "Pelajar Rajin", "Selesaikan 5 bab materi", bab >= 5],
      ["sub", "🧭", "Penjelajah", "Latihan di semua 7 subtes", subCount >= 7],
      ["retry", "💪", "Bangkit!", "Jawab benar 10 soal ulangan", retryBenar >= 10]
    ];
    return list.map(([id, icon, name, desc, ok]) => ({ id, icon, name, desc, ok }));
  }

  /* ----- Tantangan ----- */
  function hash(str) { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  function dailyChallenges() {
    const d = L.dateKey(), v = day(d), hasWrong = L.read(L.KEYS.wrong, []).length > 0;
    const all = [
      { label: "Kerjakan 10 soal hari ini", target: 10, value: v.soal, unit: "soal", href: "pages/latihan.html" },
      { label: "Fokus belajar 25 menit", target: 25, value: v.focus, unit: "menit", href: "pages/fokus.html" },
      { label: "Jawab benar 3 soal ulangan", target: 3, value: v.retryBenar, unit: "soal", href: "pages/latihan.html?mode=retry", needs: hasWrong },
      { label: "Satu sesi dengan akurasi ≥ 70% (min. 5 soal)", target: 1, value: v.sesiBagus, unit: "sesi", href: "pages/latihan.html" },
      { label: "Pelajari 1 bab materi", target: 1, value: v.materi, unit: "bab", href: "pages/materi.html" }
    ].filter((c) => c.needs !== false);
    const i = hash(d) % all.length;
    return [all[i], all[(i + 2) % all.length]].filter((c, k, a) => a.indexOf(c) === k)
      .map((c) => ({ ...c, done: c.value >= c.target }));
  }
  function weeklyChallenges() {
    const a = L.dateKey(weekStart()), b = L.dateKey(L.addDays(weekStart(), 6));
    const act = [...activeDates()].filter((x) => x >= a && x <= b).length;
    let soal = 0, focus = 0;
    evs().filter((e) => e.d >= a && e.d <= b).forEach((e) => { if (isSoal(e)) soal += e.total; if (e.type === "focus") focus += e.secs / 60; });
    return [
      { label: "Belajar di 5 hari berbeda minggu ini", target: 5, value: act, unit: "hari" },
      { label: "Kerjakan 100 soal minggu ini", target: 100, value: soal, unit: "soal" },
      { label: "Fokus total 150 menit minggu ini", target: 150, value: Math.round(focus), unit: "menit" }
    ].map((c) => ({ ...c, done: c.value >= c.target }));
  }

  return { timeBySubtes, rangeKeys, totals, day, lastDays, lastWeeks, bySubtes, byLevel, activeDates, streak, xp, level, levelTitle, badges,
           dailyChallenges, weeklyChallenges, weekStart, isSoal };
})();
