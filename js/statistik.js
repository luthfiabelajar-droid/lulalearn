// Lulastudy – Statistik: grafik SVG sederhana tanpa library, murni dari data nyata
function bars(data, key, unit) {
  const max = Math.max(1, ...data.map((d) => d[key]));
  if (data.every((d) => !d[key])) return `<div class="empty">Belum ada data. Mulai latihan atau sesi fokus dulu ya 🌷</div>`;
  const W = 320, H = 150, pad = 18, bw = (W - pad * 2) / data.length;
  const rects = data.map((d, i) => {
    const h = Math.round((d[key] / max) * (H - 40)), x = pad + i * bw + 2, y = H - 20 - h;
    const lbl = d.d.slice(8) ;
    return `<rect x="${x}" y="${y}" width="${bw - 4}" height="${h}" rx="4" fill="${i === data.length - 1 ? "#6d4fc2" : "#b9a7f5"}"><title>${d.d}: ${d[key]} ${unit}</title></rect>
      ${d[key] ? `<text x="${x + (bw - 4) / 2}" y="${y - 3}" text-anchor="middle">${d[key]}</text>` : ""}
      <text x="${x + (bw - 4) / 2}" y="${H - 6}" text-anchor="middle">${lbl}</text>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik ${unit}">${rects}</svg>`;
}
function hbars(rows) {
  return rows.map((r) => `<div class="hbar"><span>${r.label}</span><div class="progress"><div class="progress-bar" style="width:${r.pct || 0}%"></div></div><span>${r.total ? r.pct + "%" : "–"}</span></div>`).join("");
}

const t = Lula.stats.totals(), lv = Lula.stats.level();
$("stTop").innerHTML = `<div class="mini"><strong>${t.soal}</strong><small>soal dikerjakan</small></div>
  <div class="mini"><strong>${t.akurasi === null ? "–" : t.akurasi + "%"}</strong><small>akurasi</small></div>
  <div class="mini"><strong>${t.menit}</strong><small>menit belajar</small></div>
  <div class="mini"><strong>${Lula.stats.streak()}</strong><small>hari streak</small></div>
  <div class="mini"><strong>${lv.lv}</strong><small>level (${lv.xp} XP)</small></div>
  <div class="mini"><strong>${Lula.stats.badges().filter((b) => b.ok).length}</strong><small>badge</small></div>
  <div class="mini"><strong>${t.focus}</strong><small>menit fokus</small></div>
  <div class="mini"><strong>${t.sesi}</strong><small>sesi latihan</small></div>`;

$("chDaily").innerHTML = bars(Lula.stats.lastDays(14), "soal", "soal");
$("chMin").innerHTML = bars(Lula.stats.lastDays(14), "menit", "menit");
$("chWeek").innerHTML = bars(Lula.stats.lastWeeks(8), "soal", "soal") + '<p class="muted">Label = tanggal Senin tiap minggu.</p>';

const bs = Lula.stats.bySubtes();
$("stSub").innerHTML = hbars(LULA_CONFIG.subtests.map((s) => ({ label: s.name, total: bs[s.id].total, pct: bs[s.id].total ? Math.round((bs[s.id].benar / bs[s.id].total) * 100) : 0 })));
const bl = Lula.stats.byLevel();
$("stLevel").innerHTML = hbars(Object.entries(bl).map(([k, v]) => ({ label: k.toUpperCase(), total: v[0], pct: v[0] ? Math.round((v[1] / v[0]) * 100) : 0 })));

/* ---------- Analitik waktu: donut, kalender, kartu bagikan ---------- */
let tKind = "hari", calY = new Date().getFullYear(), calM = new Date().getMonth(), shareTheme = "lula";
const KIND = [["hari", "Hari ini"], ["minggu", "Minggu ini"], ["bulan", "Bulan ini"], ["semua", "Seluruhnya"]];
function timeItems(kind) {
  const [a, z] = Lula.stats.rangeKeys(kind), tm = Lula.stats.timeBySubtes(a, z);
  return LULA_CONFIG.subtests.map((s) => ({ label: s.name, value: tm[s.id], color: s.accent })).concat([{ label: "Umum", value: tm.umum, color: "#9aa0b4" }]);
}
function renderTime() {
  $("timeSeg").innerHTML = KIND.map(([v, l]) => `<button class="${v === tKind ? "on" : ""}" data-v="${v}" type="button">${l}</button>`).join("");
  $("timeSeg").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { tKind = b.dataset.v; renderTime(); }));
  const items = timeItems(tKind), tot = items.reduce((a, i) => a + i.value, 0);
  $("timeTotal").textContent = Charts.dur(tot);
  $("timeDonut").innerHTML = tot ? `<div class="donut-wrap">${Charts.donut(items, Charts.hm(tot), "jam:menit")}${Charts.legend(items, Charts.hm)}</div>` : `<div class="empty">Belum ada waktu belajar tercatat pada periode ini.</div>`;
}
function renderCal() {
  const c = Charts.calendar(calY, calM, (k) => Lula.stats.day(k).menit);
  $("calTitle").textContent = new Date(calY, calM, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  $("calBody").innerHTML = c.html;
  $("calTotal").textContent = `Total bulan ini: ${Charts.dur(c.total * 60)}`;
}
$("calPrev").addEventListener("click", () => { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); });
$("calNext").addEventListener("click", () => { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); });
$("calLegend").innerHTML = Charts.calLegend;

function renderShare() {
  $("shareThemes").innerHTML = Object.entries(Share.THEMES).map(([k, t]) => `<button class="chip ${k === shareTheme ? "on" : ""}" data-k="${k}" type="button">${t.name}</button>`).join("");
  $("shareThemes").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { shareTheme = b.dataset.k; renderShare(); }));
  $("shareImg").src = Share.draw(shareTheme, $("shareName").value.trim() || Lula.profile.get().name);
  $("shareDl").href = $("shareImg").src;
  $("shareDl").download = `lulastudy-${Lula.dateKey()}.png`;
}
$("shareName").value = Lula.profile.get().name;
$("shareName").addEventListener("input", renderShare);
$("shareBtn").addEventListener("click", () => { $("shareModal").classList.add("open"); renderShare(); });
$("shareClose").addEventListener("click", () => $("shareModal").classList.remove("open"));
renderTime(); renderCal();
