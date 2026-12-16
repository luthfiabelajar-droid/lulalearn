// Lulastudy – jadwal belajar harian & mingguan.
// Aturan: Matematika (PK/PM) bergantian & jadi prioritas; PU, Inggris, Indonesia setiap hari;
// PPU dan PBM bergantian tiap hari; Minggu = ulang soal salah + evaluasi + refreshing.

Lula.plan = (() => {
  const L = Lula;
  const MATH = { 1: "pk", 2: "pm", 3: "pk", 4: "pm", 5: "pk", 6: "pm" };
  const OTHER = { 1: "pbm", 2: "ppu", 3: "pbm", 4: "ppu", 5: "pbm", 6: "ppu" };
  const NAME = (id) => (LULA_CONFIG.subtests.find((s) => s.id === id) || {}).name || id.toUpperCase();

  // Bab pertama yang belum dipelajari (prioritas materi dipelajari lebih dulu)
  function nextBab(subtes) {
    const done = L.read(L.KEYS.materi, {});
    const m = typeof LULA_MATERI !== "undefined" ? LULA_MATERI[subtes] : null;
    return m ? m.bab.find((b) => !done[b.id]) : null;
  }
  function babText(subtes, fallback) {
    const b = nextBab(subtes);
    return b ? `Materi "${b.judul}" + ${fallback}` : fallback;
  }

  function tasksFor(dateKey) {
    const dow = L.parseKey(dateKey).getDay();
    const t = [];
    if (dow === 0) {
      t.push({ id: "mat", label: "Latihan campuran PK & PM (10 soal)", min: 30, href: "pages/latihan.html?subtes=pk", prio: true });
      t.push({ id: "retry", label: "Ulang soal yang pernah salah", min: 30, href: "pages/latihan.html?mode=retry" });
      t.push({ id: "eval", label: "Evaluasi mingguan", min: 20, href: "pages/evaluasi.html" });
    } else {
      const m = MATH[dow], o = OTHER[dow];
      t.push({ id: "mat", label: `Matematika ${NAME(m)}: ${babText(m, "10 soal")}`, min: 45,
               href: `pages/latihan.html?subtes=${m}`, prio: true });
      t.push({ id: "other", label: `${NAME(o)}: ${babText(o, "5 soal")}`, min: 25, href: `pages/latihan.html?subtes=${o}` });
    }
    t.push({ id: "harian", label: "Kuis Harian 7 subtes + kosakata", min: 20, href: "pages/harian.html" });
    t.push({ id: "pu", label: "Latihan singkat PU (5 soal)", min: 15, href: "pages/latihan.html?subtes=pu&n=5" });
    t.push({ id: "lbe", label: "English Daily: artikel, kosakata, latihan", min: 30, href: "pages/bacaan.html#en" });
    t.push({ id: "lbi", label: "Literasi Ilmu Pengetahuan: 1 bacaan + soal", min: 20, href: "pages/bacaan.html#id" });
    if (dow === 0) t.push({ id: "fresh", label: "Refreshing: tips & bacaan ringan", min: 15, href: "pages/bacaan.html#tips" });
    return t;
  }

  const doneList = (d) => L.read(L.KEYS.sched, {})[d] || [];
  function toggle(d, id) {
    const all = L.read(L.KEYS.sched, {});
    const a = all[d] || [];
    const i = a.indexOf(id);
    if (i > -1) a.splice(i, 1); else a.push(id);
    all[d] = a;
    L.write(L.KEYS.sched, all);
  }
  function progress(d) {
    const t = tasksFor(d), done = doneList(d);
    const total = t.reduce((a, x) => a + x.min, 0);
    const spent = t.filter((x) => done.includes(x.id)).reduce((a, x) => a + x.min, 0);
    return { count: t.length, done: t.filter((x) => done.includes(x.id)).length, total, spent };
  }
  function week(date = new Date()) {
    const s = L.stats.weekStart(date);
    return Array.from({ length: 7 }, (_, i) => L.dateKey(L.addDays(s, i)));
  }

  return { tasksFor, doneList, toggle, progress, week, nextBab, NAME };
})();
