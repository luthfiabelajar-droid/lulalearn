// Lulastudy – Evaluasi: hasil nyata, kekuatan/kelemahan, rekomendasi, catatan aplikasi eksternal, riwayat
let range = 7;
const SUBS = LULA_CONFIG.subtests;
const fmtDate = (k) => Lula.parseKey(k).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

function statusOf(v) {
  if (!v.total) return ['<span class="pill">Belum ada data</span>', null];
  const a = Math.round((v.benar / v.total) * 100);
  if (v.total < 5) return ['<span class="pill">Data masih sedikit</span>', a];
  if (a >= 80) return ['<span class="pill sage">Dikuasai</span>', a];
  if (a >= 60) return ['<span class="pill peach">Berkembang</span>', a];
  return ['<span class="pill pink">Perlu fokus</span>', a];
}

function render() {
  $("rangeChips").innerHTML = [[1, "Hari ini"], [7, "7 hari"], [30, "30 hari"], [0, "Semua"]]
    .map(([v, l]) => `<button class="chip ${v === range ? "on" : ""}" data-v="${v}" type="button">${l}</button>`).join("");
  $("rangeChips").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { range = +b.dataset.v; render(); }));

  const t = Lula.stats.totals(range);
  $("evStats").innerHTML = `<div class="mini"><strong>${t.soal}</strong><small>soal</small></div>
    <div class="mini"><strong>${t.benar}</strong><small>benar</small></div>
    <div class="mini"><strong>${t.soal - t.benar}</strong><small>salah</small></div>
    <div class="mini"><strong>${t.akurasi === null ? "–" : t.akurasi + "%"}</strong><small>akurasi · ${t.menit} menit</small></div>`;

  const bs = Lula.stats.bySubtes(range), learned = Lula.read(Lula.KEYS.materi, {});
  $("evTable").innerHTML = `<table class="tbl"><tr><th>Subtes</th><th>Soal</th><th>Akurasi</th><th>Materi</th><th>Status</th></tr>` +
    SUBS.map((s) => {
      const [st, a] = statusOf(bs[s.id]), bab = LULA_MATERI[s.id].bab;
      return `<tr><td>${s.emoji} ${s.name}</td><td>${bs[s.id].total}</td><td>${a === null ? "–" : a + "%"}</td><td>${bab.filter((b) => learned[b.id]).length}/${bab.length}</td><td>${st}</td></tr>`;
    }).join("") + `</table>`;

  // Kekuatan & kelemahan
  const rows = SUBS.map((s) => ({ s, ...bs[s.id], a: bs[s.id].total ? Math.round((bs[s.id].benar / bs[s.id].total) * 100) : null }));
  const strong = rows.filter((r) => r.total >= 5 && r.a >= 80), weak = rows.filter((r) => r.total >= 3 && r.a < 60).sort((a, b) => a.a - b.a);
  const lv = Lula.stats.byLevel(range), weakLv = Object.entries(lv).filter(([, v]) => v[0] >= 3 && v[1] / v[0] < 0.6);
  $("evStrength").innerHTML = (strong.length ? `<div><b>💪 Dikuasai:</b> ${strong.map((r) => r.s.name + " (" + r.a + "%)").join(", ")}</div>` : `<div class="empty">Belum ada subtes yang tercatat dikuasai (butuh ≥5 soal dan akurasi ≥80%).</div>`) +
    (weak.length ? `<div><b>🌱 Perlu ditingkatkan:</b> ${weak.map((r) => r.s.name + " (" + r.a + "%)").join(", ")}</div>` : "") +
    (weakLv.length ? `<div><b>Tingkat sulit bagimu:</b> ${weakLv.map(([k, v]) => k.toUpperCase() + " (" + Math.round((v[1] / v[0]) * 100) + "%)").join(", ")}</div>` : "");

  // Rekomendasi (berbasis aturan dari data nyata)
  const reco = [], wrong = Lula.read(Lula.KEYS.wrong, []).length, untouched = rows.filter((r) => !r.total);
  if (!t.soal) reco.push("Mulai dengan 1 set 10 soal PK atau PM. Data evaluasi akan muncul setelah kamu berlatih.");
  weak.slice(0, 2).forEach((r) => {
    const b = Lula.plan.nextBab(r.s.id);
    reco.push(`Prioritaskan ${r.s.name}: ${b ? `baca materi "${b.judul}" lalu ` : ""}kerjakan 10 soal level dasar–menengah.`);
  });
  if (weakLv.some(([k]) => k === "dasar")) reco.push("Perkuat soal level dasar dulu sebelum lanjut ke HOTS.");
  if (wrong) reco.push(`Ulang ${wrong} soal yang pernah salah, paling baik 2–3 hari setelah salah.`);
  if (t.soal && untouched.length && untouched.length < SUBS.length) reco.push(`Belum tersentuh: ${untouched.map((r) => r.s.name).join(", ")}. Jadwalkan minimal 5 soal minggu ini.`);
  if (t.soal && !weak.length && t.akurasi >= 80) reco.push("Kamu stabil! Coba naikkan ke level sulit/HOTS atau mode ujian dengan timer.");
  if (t.soal && !reco.length) reco.push("Pertahankan ritme: konsisten tiap hari lebih penting dari sesi panjang sesekali.");
  $("evReco").innerHTML = reco.map((r) => `<div class="tip">${esc(r)}</div>`).join("") +
    `<div class="btn-row">${wrong ? '<a class="btn small" href="latihan.html?mode=retry">Ulang soal salah</a>' : ""}<a class="btn secondary small" href="latihan.html">Bank Soal</a></div>`;

  // Riwayat
  const ev = Lula.log.all().slice(-25).reverse();
  $("history").innerHTML = ev.length ? ev.map((e) => {
    const s = SUBS.find((x) => x.id === e.subtes);
    if (e.type === "focus") return `<div class="row between"><span>⏱️ Fokus ${Math.round(e.secs / 60)} menit</span><span class="muted">${fmtDate(e.d)}</span></div>`;
    if (e.type === "external") return `<div class="row between"><span>📲 ${esc(e.app || "Aplikasi lain")}${s ? " · " + s.name : ""} · ${e.minutes} mnt${e.total ? ` · ${e.correct}/${e.total}` : ""}${e.note ? " · " + esc(e.note) : ""}</span><span class="muted">${fmtDate(e.d)}</span></div>`;
    return `<div class="row between"><span>${s ? s.emoji + " " + s.name : "📝"} · ${e.mode === "retry" ? "ulang soal salah" : e.mode} · ${e.correct}/${e.total}</span><span class="muted">${fmtDate(e.d)}</span></div>`;
  }).join("") : `<div class="empty">Riwayat masih kosong.</div>`;
}

$("xSub").innerHTML = `<option value="">– tidak spesifik –</option>` + SUBS.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
$("extForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const app = $("xApp").value.trim() || "Aplikasi lain", min = parseInt($("xMin").value, 10) || 0;
  const total = parseInt($("xTotal").value, 10) || 0, correct = parseInt($("xCorrect").value, 10) || 0;
  if (correct > total) return ($("xMsg").textContent = "Jawaban benar tidak boleh lebih dari jumlah soal.");
  if (!min && !total) return ($("xMsg").textContent = "Isi minimal durasi atau jumlah soal.");
  Lula.log.add({ type: "external", app, subtes: $("xSub").value || null, minutes: min, total, correct, note: $("xNote").value.trim().slice(0, 100) });
  ["xMin", "xTotal", "xCorrect", "xNote"].forEach((id) => ($(id).value = ""));
  $("xMsg").textContent = "Tercatat 💜 (dihitung manual, bukan integrasi otomatis)";
  render();
});
render();
