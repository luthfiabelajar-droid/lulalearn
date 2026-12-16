// Lulastudy – grafik SVG/HTML ringan tanpa library: donut, garis, sparkline, kalender aktivitas.
const Charts = {
  hm(sec) { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return `${h}:${String(m).padStart(2, "0")}`; },
  dur(sec) { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h ? `${h} jam ${m} menit` : `${m} menit`; },

  donut(items, center = "", sub = "") {
    const total = items.reduce((a, i) => a + i.value, 0), R = 54, C = 2 * Math.PI * R;
    if (!total) return `<div class="empty">Belum ada waktu belajar tercatat.</div>`;
    let cum = 0;
    const arcs = items.filter((i) => i.value > 0).map((i) => {
      const len = (i.value / total) * C, a = `<circle cx="75" cy="75" r="${R}" fill="none" stroke="${i.color}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-cum}" transform="rotate(-90 75 75)"><title>${esc(i.label)}</title></circle>`;
      cum += len; return a;
    }).join("");
    return `<svg class="donut" viewBox="0 0 150 150" role="img" aria-label="Proporsi waktu">${arcs}
      <text x="75" y="${sub ? 74 : 82}" text-anchor="middle" font-size="22">${esc(center)}</text>${sub ? `<text x="75" y="92" text-anchor="middle" font-size="10" style="font-family:Nunito">${esc(sub)}</text>` : ""}</svg>`;
  },
  legend(items, fmt) {
    const total = items.reduce((a, i) => a + i.value, 0) || 1;
    return `<div class="legend">` + items.filter((i) => i.value > 0).sort((a, b) => b.value - a.value).map((i) =>
      `<div><i style="background:${i.color}"></i><span>${esc(i.label)}</span><span>${fmt(i.value)} · ${Math.round((i.value / total) * 100)}%</span></div>`).join("") + `</div>`;
  },

  spark(values, color = "var(--purple)") {
    if (values.length < 2) return `<svg class="spark" viewBox="0 0 100 36"></svg>`;
    const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
    const pts = values.map((v, i) => [4 + (i / (values.length - 1)) * 92, 32 - ((v - min) / span) * 28]);
    const last = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 100 36" preserveAspectRatio="none"><polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}"/></svg>`;
  },

  // points: [{label, value}] ; opts: {target}
  line(points, opts = {}) {
    if (!points.length) return `<div class="empty">Belum ada data.</div>`;
    const W = 320, H = 170, L = 12, Rr = 12, T = 22, B = 28;
    const vals = points.map((p) => p.value).concat(opts.target ? [opts.target] : []);
    let min = Math.min(...vals), max = Math.max(...vals);
    const pad = (max - min || 10) * 0.15; min -= pad; max += pad;
    const x = (i) => L + (points.length === 1 ? (W - L - Rr) / 2 : (i / (points.length - 1)) * (W - L - Rr));
    const y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
    const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
    const area = `${path} L${x(points.length - 1).toFixed(1)},${H - B} L${x(0).toFixed(1)},${H - B} Z`;
    const step = Math.max(1, Math.ceil(points.length / 6));
    return `<svg class="chart-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik skor">
      <path d="${area}" fill="var(--pink)" opacity=".35"/><path d="${path}" fill="none" stroke="var(--purple)" stroke-width="2.5" stroke-linejoin="round"/>
      ${opts.target ? `<line x1="${L}" x2="${W - Rr}" y1="${y(opts.target)}" y2="${y(opts.target)}" stroke="var(--purple-dark)" stroke-dasharray="4 4" opacity=".5"/><text x="${W - Rr}" y="${y(opts.target) - 4}" text-anchor="end">target ${opts.target}</text>` : ""}
      ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="${i === points.length - 1 ? 5 : 3}" fill="${i === points.length - 1 ? "#fff" : "var(--purple)"}" stroke="var(--purple)" stroke-width="2"><title>${esc(p.label)}: ${p.value}</title></circle>
        ${points.length <= 8 || i === points.length - 1 ? `<text x="${x(i)}" y="${y(p.value) - 8}" text-anchor="middle">${p.value}</text>` : ""}
        ${i % step === 0 || i === points.length - 1 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(p.label)}</text>` : ""}`).join("")}</svg>`;
  },

  // Kalender bulanan. minutesOf(dateKey) → menit belajar
  calendar(year, month, minutesOf) {
    const first = new Date(year, month, 1), days = new Date(year, month + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    const today = Lula.dateKey(); let html = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => `<div class="dow">${d}</div>`).join(""), total = 0;
    for (let i = 0; i < lead; i++) html += `<div class="day out"></div>`;
    for (let d = 1; d <= days; d++) {
      const k = Lula.dateKey(new Date(year, month, d)), m = minutesOf(k); total += m;
      const lv = m >= 240 ? 4 : m >= 120 ? 3 : m >= 60 ? 2 : m > 0 ? 1 : 0;
      html += `<div class="day l${lv} ${k === today ? "today" : ""}" title="${k}: ${m} menit">${d}${m ? `<small>${Charts.hm(m * 60)}</small>` : ""}</div>`;
    }
    return { html: `<div class="cal">${html}</div>`, total };
  },
  calLegend: `<div class="cal-legend"><i>0</i><i style="background:#ffd9ea">&lt;1j</i><i style="background:#ffb0d3">1j+</i><i style="background:#ff7fb8;color:#fff">2j+</i><i style="background:#c2185b;color:#fff">4j+</i></div>`
};
