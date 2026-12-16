// Lulastudy – kartu progres untuk dibagikan (PNG dibuat di browser, tidak diunggah ke mana pun).
const Share = (() => {
  const THEMES = {
    lula:  { name: "Lula Pastel", bg: ["#ece6ff", "#ffe3ef", "#fff0e3"], card: "rgba(255,255,255,.85)", text: "#3b2a66", sub: "#7a6aa8", accent: "#6d4fc2" },
    peach: { name: "Peach", bg: ["#ffe9d6", "#ffd2b3", "#ffe1e8"], card: "rgba(255,255,255,.85)", text: "#4a2a1c", sub: "#a07a62", accent: "#d9622b" },
    gelap: { name: "Gelap", bg: ["#17122e", "#2a2150", "#3a2a6e"], card: "rgba(255,255,255,.1)", text: "#f1ecff", sub: "#b3a6de", accent: "#ff8fc0" },
    terang: { name: "Terang", bg: ["#ffffff", "#fff6fa", "#f4f0ff"], card: "#ffffff", text: "#2b2150", sub: "#7a6aa8", accent: "#e0368a" }
  };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function draw(themeId, name) {
    const T = THEMES[themeId] || THEMES.lula, W = 1080, H = 1350, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const c = cv.getContext("2d"), F = "Nunito, 'Segoe UI', system-ui, sans-serif";
    const g = c.createLinearGradient(0, 0, W, H);
    T.bg.forEach((col, i) => g.addColorStop(i / (T.bg.length - 1), col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    const today = Lula.dateKey(), day = Lula.stats.day(today), [a, z] = Lula.stats.rangeKeys("hari"), tm = Lula.stats.timeBySubtes(a, z);
    const totalSec = Object.values(tm).reduce((x, y) => x + y, 0);
    const dateTxt = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

    c.fillStyle = T.accent; c.font = `800 30px ${F}`; c.fillText("PROGRES BELAJAR HARI INI", 70, 100);
    c.fillStyle = T.text; c.font = `800 84px ${F}`; c.fillText((name || "Pejuang SNBT").slice(0, 16), 70, 200);
    c.fillStyle = T.sub; c.font = `600 30px ${F}`; c.fillText(dateTxt, 70, 250);
    c.textAlign = "right"; c.fillStyle = T.accent; c.font = `800 46px ${F}`; c.fillText(`🔥 ${Lula.stats.streak()} hari`, W - 70, 200); c.textAlign = "left";

    // kartu waktu
    c.fillStyle = T.card; rr(c, 60, 300, W - 120, 220, 40); c.fill();
    c.fillStyle = T.sub; c.font = `700 30px ${F}`; c.fillText("Total waktu belajar", 100, 360);
    const h = Math.floor(totalSec / 3600), m = Math.floor((totalSec % 3600) / 60);
    c.fillStyle = T.accent; c.font = `800 120px ${F}`; c.fillText(String(h), 100, 480);
    const wH = c.measureText(String(h)).width; c.fillStyle = T.text; c.font = `700 40px ${F}`; c.fillText("jam", 110 + wH, 480);
    const x2 = 110 + wH + c.measureText("jam").width + 30; c.fillStyle = T.accent; c.font = `800 120px ${F}`; c.fillText(String(m), x2, 480);
    c.fillStyle = T.text; c.font = `700 40px ${F}`; c.fillText("menit", x2 + c.measureText(String(m)).width + 12, 480);

    // donut + legenda
    c.fillStyle = T.card; rr(c, 60, 550, W - 120, 380, 40); c.fill();
    const items = LULA_CONFIG.subtests.map((s) => ({ l: s.name, v: tm[s.id], col: s.accent })).concat([{ l: "Umum", v: tm.umum, col: "#9aa0b4" }]).filter((i) => i.v > 0).sort((p, q) => q.v - p.v);
    const cx = 270, cy = 740, R = 120;
    if (!items.length) { c.fillStyle = T.sub; c.font = `700 32px ${F}`; c.fillText("Belum ada waktu tercatat hari ini", 130, 750); }
    else {
      let ang = -Math.PI / 2;
      items.forEach((i) => { const sw = (i.v / totalSec) * Math.PI * 2; c.beginPath(); c.arc(cx, cy, R, ang, ang + sw); c.strokeStyle = i.col; c.lineWidth = 56; c.stroke(); ang += sw; });
      c.fillStyle = T.text; c.textAlign = "center"; c.font = `800 44px ${F}`; c.fillText(`${items.length}`, cx, cy + 10); c.font = `600 22px ${F}`; c.fillStyle = T.sub; c.fillText("subtes", cx, cy + 40); c.textAlign = "left";
      items.slice(0, 6).forEach((i, k) => {
        const y = 650 + k * 52; c.fillStyle = i.col; rr(c, 520, y - 22, 16, 34, 6); c.fill();
        c.fillStyle = T.text; c.font = `800 32px ${F}`; c.fillText(i.l, 556, y + 6);
        c.textAlign = "right"; c.fillStyle = T.sub; c.font = `700 30px ${F}`; c.fillText(`${Charts.hm(i.v)} · ${Math.round((i.v / totalSec) * 100)}%`, W - 100, y + 6); c.textAlign = "left";
      });
    }

    // target hari ini
    const tasks = Lula.plan.tasksFor(today), done = Lula.plan.doneList(today);
    c.fillStyle = T.card; rr(c, 60, 960, W - 120, 300, 40); c.fill();
    c.fillStyle = T.text; c.font = `800 36px ${F}`; c.fillText("Target hari ini", 100, 1020);
    c.textAlign = "right"; c.fillStyle = T.accent; c.fillText(`${done.filter((d) => tasks.some((t) => t.id === d)).length} dari ${tasks.length} selesai`, W - 100, 1020); c.textAlign = "left";
    tasks.slice(0, 4).forEach((t, k) => {
      const y = 1075 + k * 46, ok = done.includes(t.id);
      c.fillStyle = ok ? T.accent : "transparent"; c.strokeStyle = T.accent; c.lineWidth = 4; c.beginPath(); c.arc(112, y - 10, 15, 0, 7); ok ? c.fill() : c.stroke();
      if (ok) { c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.moveTo(105, y - 10); c.lineTo(111, y - 4); c.lineTo(120, y - 17); c.stroke(); }
      c.fillStyle = T.text; c.globalAlpha = ok ? 0.65 : 1; c.font = `600 30px ${F}`; c.fillText(t.label.slice(0, 44), 145, y); c.globalAlpha = 1;
    });
    c.fillStyle = T.sub; c.textAlign = "center"; c.font = `700 28px ${F}`; c.fillText("Lulastudy · Grow every day, shine someday.", W / 2, 1310);
    return cv.toDataURL("image/png");
  }
  return { THEMES, draw };
})();
