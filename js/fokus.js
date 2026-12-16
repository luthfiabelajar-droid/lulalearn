// Lulastudy – Timer: stopwatch (hitung maju), hitung mundur, Pomodoro, dan input waktu manual.
// Timer berjalan hanya selama halaman terbuka; jika halaman ditutup, timer dijeda otomatis.
const SUBS = LULA_CONFIG.subtests;
const PH = { focus: "🎯 Fokus", short: "☕ Istirahat", long: "🌿 Istirahat panjang" };
let cfg = { focus: 25, short: 5, long: 15, ...Lula.read(Lula.KEYS.focuscfg, {}) };
const base = { top: "biasa", sub: "maju", phase: "focus", running: false, startedAt: 0, accum: 0, cdTarget: 1500, cycle: 0, beat: 0, subtes: Lula.read(Lula.KEYS.timerlast, "pk") };
let st = { ...base, ...Lula.read(Lula.KEYS.timer, {}) };
if (!PH[st.phase]) st.phase = "focus";
let id = null;

// Halaman sempat ditutup saat berjalan → jeda otomatis di titik terakhir yang tercatat
if (st.running) {
  st.accum += Math.max(0, ((st.beat || st.startedAt) - st.startedAt) / 1000);
  st.running = false;
  setTimeout(() => toast("Timer dijeda otomatis karena halaman sempat ditutup."), 500);
}
const save = () => Lula.write(Lula.KEYS.timer, st);
const dur = (p) => cfg[p] * 60;
const target = () => (st.top === "pomodoro" ? dur(st.phase) : st.sub === "mundur" ? st.cdTarget : 0);
const elapsed = () => st.accum + (st.running ? (Date.now() - st.startedAt) / 1000 : 0);
const clock = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(); o.stop(a.currentTime + 0.4); } catch {} }
function notify(msg) { toast(msg); beep(); if ("Notification" in window && Notification.permission === "granted") new Notification("Lulastudy", { body: msg }); }
function logFocus(secs, extra = {}) { if (secs >= 60) { Lula.log.add({ type: "focus", secs: Math.round(secs), subtes: st.subtes === "umum" ? null : st.subtes, ...extra }); return true; } return false; }
function stop() { clearInterval(id); id = null; }
function runLoop() { stop(); id = setInterval(tick, 500); }
function resetRun(extra = {}) { st = { ...st, running: false, accum: 0, startedAt: 0, ...extra }; stop(); save(); }

function complete() {
  if (st.top === "pomodoro") {
    if (st.phase === "focus") { logFocus(dur("focus")); const c = st.cycle + 1; resetRun({ phase: c % 4 === 0 ? "long" : "short", cycle: c }); notify("Sesi fokus selesai! Waktunya istirahat 🌿"); }
    else { resetRun({ phase: "focus" }); notify("Istirahat selesai. Siap fokus lagi? 💜"); }
  } else { logFocus(st.cdTarget); resetRun(); notify("Waktu habis! Sesi tersimpan ✨"); }
  render();
}
let lastBeat = 0;
function tick() {
  const t = target();
  if (st.running && t && elapsed() >= t) return complete();
  if (st.running && Date.now() - lastBeat > 5000) { st.beat = Date.now(); lastBeat = st.beat; save(); }
  paint();
}

function paint() {
  const t = target(), e = elapsed(), shown = t ? t - e : e;
  $("digits").textContent = clock(shown);
  $("tBar").style.width = t ? `${Math.min(100, (e / t) * 100)}%` : "0%";
  document.title = st.running ? `${clock(shown)} · Lulastudy` : "Timer – Lulastudy";
}

function seg(boxId, items, cur, onPick) {
  const box = $(boxId);
  box.innerHTML = items.map(([v, l]) => `<button class="${v === cur ? "on" : ""}" data-v="${v}" type="button">${l}</button>`).join("");
  box.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { if (st.running && !confirm("Timer sedang berjalan. Ganti mode dan hentikan timer?")) return; if (st.running) resetRun(); onPick(b.dataset.v); save(); render(); }));
}

function render() {
  seg("modeSeg", [["biasa", "Timer Biasa"], ["pomodoro", "Pomodoro"]], st.top, (v) => (st.top = v));
  seg("subSeg", [["maju", "Hitung Maju"], ["mundur", "Hitung Mundur"], ["manual", "+ Waktu Manual"]], st.sub, (v) => (st.sub = v));
  $("subSeg").classList.toggle("hidden", st.top !== "biasa");
  const manual = st.top === "biasa" && st.sub === "manual";
  $("timerBox").classList.toggle("hidden", manual);
  $("manualBox").classList.toggle("hidden", !manual);
  $("cdBox").classList.toggle("hidden", !(st.top === "biasa" && st.sub === "mundur"));
  $("pomoCfg").classList.toggle("hidden", st.top !== "pomodoro");
  $("phase").textContent = st.top === "pomodoro" ? PH[st.phase] : st.sub === "mundur" ? "⏳ Hitung mundur" : "⏱️ Stopwatch belajar";
  $("skipBtn").classList.toggle("hidden", st.top !== "pomodoro");
  $("finishBtn").classList.toggle("hidden", st.top === "pomodoro" && st.phase !== "focus");
  $("startBtn").textContent = st.running ? "Jeda" : elapsed() > 0 ? "Lanjut" : "Mulai Belajar";
  $("cdMin").value = Math.round(st.cdTarget / 60);

  $("subChips").innerHTML = SUBS.concat([{ id: "umum", name: "Umum" }]).map((s) => `<button class="chip ${s.id === st.subtes ? "on" : ""}" data-s="${s.id}" type="button">${s.name}</button>`).join("");
  $("subChips").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { st.subtes = b.dataset.s; Lula.write(Lula.KEYS.timerlast, st.subtes); save(); render(); }));

  const d = Lula.stats.day(Lula.dateKey()), [a, z] = Lula.stats.rangeKeys("hari"), tm = Lula.stats.timeBySubtes(a, z);
  const items = SUBS.map((s) => ({ label: s.name, value: tm[s.id], color: s.accent })).concat([{ label: "Umum", value: tm.umum, color: "#9aa0b4" }]);
  const tot = items.reduce((x, i) => x + i.value, 0);
  $("fStats").innerHTML = `<div class="mini"><strong>${d.focus}</strong><small>menit sesi timer</small></div><div class="mini"><strong>${st.cycle}</strong><small>Pomodoro selesai</small></div>`;
  $("fDonut").innerHTML = tot ? `<div class="donut-wrap">${Charts.donut(items, Charts.hm(tot), "jam:menit")}${Charts.legend(items, Charts.hm)}</div>` : `<div class="empty">Belum ada waktu belajar hari ini.</div>`;
  paint();
  if (st.running) runLoop();
}

$("startBtn").addEventListener("click", () => {
  if (st.running) { st.accum = elapsed(); st.running = false; stop(); }
  else { st.running = true; st.startedAt = Date.now(); st.beat = Date.now(); lastBeat = st.beat; runLoop(); }
  save(); render();
});
$("finishBtn").addEventListener("click", () => {
  const e = elapsed();
  if (!logFocus(e)) toast("Belum sampai 1 menit, jadi tidak disimpan.");
  else toast(`Sesi ${Math.round(e / 60)} menit tersimpan ✨`);
  resetRun(); render();
});
$("skipBtn").addEventListener("click", () => {
  if (st.phase === "focus") { logFocus(elapsed()); resetRun({ phase: "short" }); } else resetRun({ phase: "focus" });
  render();
});
$("resetBtn").addEventListener("click", () => { if (elapsed() > 0 && !confirm("Reset timer? Waktu yang berjalan tidak disimpan.")) return; resetRun(); render(); });
$("cdMin").addEventListener("change", () => { const v = parseInt($("cdMin").value, 10); if (v >= 1 && v <= 600 && !st.running) { st.cdTarget = v * 60; st.accum = 0; save(); paint(); } });
$("saveCfg").addEventListener("click", () => {
  const f = parseInt($("cFocus").value, 10), s = parseInt($("cShort").value, 10), l = parseInt($("cLong").value, 10);
  if (!(f >= 1 && f <= 120 && s >= 1 && s <= 60 && l >= 1 && l <= 60)) return toast("Isi durasi dengan angka yang wajar.");
  cfg = { focus: f, short: s, long: l }; Lula.write(Lula.KEYS.focuscfg, cfg); toast("Pengaturan tersimpan 💜"); render();
});
$("mSave").addEventListener("click", () => {
  const m = parseInt($("mMin").value, 10), d = $("mDate").value || Lula.dateKey();
  if (!(m >= 1 && m <= 720)) return toast("Isi durasi 1–720 menit.");
  if (d > Lula.dateKey()) return toast("Tanggal tidak boleh di masa depan.");
  logFocus(m * 60, { d, manual: true }); $("mMin").value = ""; toast(`${m} menit dicatat ✨`); render();
});
$("notifBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) return toast("Browser ini tidak mendukung notifikasi.");
  toast((await Notification.requestPermission()) === "granted" ? "Notifikasi aktif 🔔" : "Notifikasi tidak diizinkan.");
});
window.addEventListener("beforeunload", () => { if (st.running) { st.beat = Date.now(); save(); } });

$("cFocus").value = cfg.focus; $("cShort").value = cfg.short; $("cLong").value = cfg.long; $("mDate").value = Lula.dateKey();
Lula.mascot.mount($("mascot"), "think");
render();
