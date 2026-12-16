// Lulastudy – catatan skor tryout (diinput manual) + analisis tren & prediksi kasar.
// PENTING: prediksi hanya ekstrapolasi garis tren dari skor yang kamu catat. Ini perkiraan, bukan jaminan.
Lula.tryout = (() => {
  const L = Lula, key = () => L.KEYS.tryout;
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const list = () => L.read(key(), []).filter((e) => e && typeof e.d === "string" && typeof e.total === "number").sort((a, b) => a.d.localeCompare(b.d) || (a.t || 0) - (b.t || 0));
  const adj = (e) => e.total + (e.offset || 0);

  function add(e) { const l = L.read(key(), []); l.push({ id: "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), t: Date.now(), ...e }); return L.write(key(), l); }
  function remove(id) { return L.write(key(), L.read(key(), []).filter((e) => e.id !== id)); }

  function reg(xs, ys) { // regresi linear y = a + b x ; sigma = simpangan residu
    const n = xs.length, mx = mean(xs), my = mean(ys);
    const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    const b = sxx ? xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / sxx : 0, a = my - b * mx;
    const sigma = n > 2 ? Math.sqrt(ys.reduce((s, y, i) => s + (y - (a + b * xs[i])) ** 2, 0) / (n - 2)) : null;
    return { a, b, sigma };
  }

  function analyze() {
    const l = list(), n = l.length;
    if (!n) return null;
    const p = L.profile.get(), target = +p.targetSkor || 0, max = +p.maxSkor || 1000;
    const sc = l.map(adj), last = sc[n - 1], prev = n > 1 ? sc[n - 2] : null, clamp = (v) => Math.max(0, Math.min(max, Math.round(v)));
    const r = { n, list: l, scores: sc, last, prev, target, max, avg5: Math.round(mean(sc.slice(-5))), best: Math.max(...sc), worst: Math.min(...sc) };
    const ri = n >= 2 ? reg(sc.map((_, i) => i), sc) : null;
    r.slope = ri ? ri.b : null;
    r.sigma = ri && ri.sigma !== null ? ri.sigma : null;
    const half = r.sigma !== null ? 1.5 * r.sigma : max * 0.05;
    if (ri && n >= 3) { r.next = clamp(ri.a + ri.b * n); r.nextRange = [clamp(ri.a + ri.b * n - half), clamp(ri.a + ri.b * n + half)]; }
    // Proyeksi hari ujian berdasarkan tanggal
    const t0 = L.parseKey(l[0].d).getTime(), days = l.map((e) => (L.parseKey(e.d).getTime() - t0) / 86400000);
    const toExam = (new Date(p.snbtDate).getTime() - t0) / 86400000;
    if (n >= 3 && days[n - 1] - days[0] >= 7 && toExam > days[n - 1]) {
      const rd = reg(days, sc), v = rd.a + rd.b * toExam;
      r.exam = clamp(v); r.examRange = [clamp(v - 1.5 * (rd.sigma ?? max * 0.04)), clamp(v + 1.5 * (rd.sigma ?? max * 0.04))];
    }
    r.conf = n < 3 ? "rendah" : r.sigma / max < 0.04 ? "tinggi" : r.sigma / max < 0.08 ? "sedang" : "rendah";
    r.gap = target ? last - target : null;
    r.pct = target ? Math.min(100, Math.round((last / target) * 100)) : null;

    // Per subtes
    r.subs = LULA_CONFIG.subtests.map((s) => {
      const vals = l.filter((e) => e.subs && typeof e.subs[s.id] === "number").map((e) => e.subs[s.id]);
      return { id: s.id, name: s.name, accent: s.accent, vals, last: vals.length ? vals[vals.length - 1] : null,
               delta: vals.length > 1 ? vals[vals.length - 1] - vals[vals.length - 2] : null, avg3: vals.length ? Math.round(mean(vals.slice(-3))) : null };
    });

    // Insight berbasis aturan
    const I = [], f = (v) => Math.round(v);
    if (n === 1) I.push(["", "Baru 1 tryout tercatat. Catat minimal 3 tryout agar tren dan prediksi bisa dihitung."]);
    if (target) I.push([r.gap >= 0 ? "good" : "warn", r.gap >= 0 ? `Skor terakhir (${last}) sudah melewati target ${target}.` : `Skor terakhir ${last}, masih kurang ${-r.gap} dari target ${target}.`]);
    if (r.slope !== null && n >= 3) {
      const flat = Math.abs(r.slope) < max * 0.005;
      I.push(["", flat ? "Tren skormu cenderung datar. Perubahan strategi (bedah soal salah, fokus subtes lemah) bisa membantu." : `Rata-rata skor ${r.slope > 0 ? "naik" : "turun"} sekitar ${Math.abs(f(r.slope * 10) / 10)} poin per tryout.`]);
    }
    if (r.exam && target) I.push([r.exam >= target ? "good" : "warn", r.exam >= target
      ? `Jika tren berlanjut, skor hari ujian diperkirakan ${r.exam} (kisaran ${r.examRange[0]}–${r.examRange[1]}), sejalan dengan target. Ini perkiraan kasar.`
      : `Jika tren berlanjut, skor hari ujian diperkirakan ${r.exam} (kisaran ${r.examRange[0]}–${r.examRange[1]}), kurang ${target - r.exam} dari target. Menambah jumlah tryout saja belum cukup; fokus ke subtes terlemah dan bedah soal salah.`]);
    if (prev !== null) {
      const d = last - prev;
      I.push(["", `Skor ${d >= 0 ? "naik" : "turun"} ${Math.abs(d)} poin dari tryout sebelumnya (${prev} → ${last}).${r.sigma !== null && Math.abs(d) <= r.sigma ? " Selisih sekecil ini masih termasuk naik-turun biasa." : ""}`]);
    }
    if (r.sigma !== null) I.push(["warn", `Skor tryout menyimpang sekitar ±${f(r.sigma)} poin dari garis tren. Sebagian bisa karena tingkat kesulitan paket berbeda, jadi nilai perkembanganmu dari beberapa tryout, bukan satu angka.`]);
    if (n >= 4) {
      const d = sc.slice(-6).map((v, i, a) => (i ? v - a[i - 1] : 0)).slice(1), up = d.filter((x) => x > 0).length;
      I.push(["", `Dalam ${d.length} pergantian tryout terakhir, skor naik ${up} kali dan turun/tetap ${d.length - up} kali.`]);
    }
    const withS = r.subs.filter((s) => s.avg3 !== null);
    if (withS.length >= 2) {
      const hi = withS.reduce((a, b) => (b.avg3 > a.avg3 ? b : a)), lo = withS.reduce((a, b) => (b.avg3 < a.avg3 ? b : a));
      I.push(["", `Subtes terkuat: ${hi.name} (${hi.avg3}), terlemah: ${lo.name} (${lo.avg3}), selisih ${hi.avg3 - lo.avg3} poin (rata-rata 3 tryout terakhir).`]);
    }
    r.insights = I;
    return r;
  }
  return { list, add, remove, analyze };
})();
