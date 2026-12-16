// Lulastudy – Bank Soal: setup, timer, navigasi nomor, ragu-ragu, penilaian otomatis, pembahasan,
// penyimpanan soal salah + pengulangan, dan "Soal Saya" (soal pribadi).

const LETTERS = ["A", "B", "C", "D", "E"];
const LEVELS = [["semua", "Semua"], ["dasar", "Dasar"], ["menengah", "Menengah"], ["sulit", "Sulit"], ["hots", "HOTS"]];
const SUBS = LULA_CONFIG.subtests;
const P = new URLSearchParams(location.search);

const cfg = {
  subtes: SUBS.some((s) => s.id === P.get("subtes")) ? P.get("subtes") : "pk",
  level: LEVELS.some((l) => l[0] === P.get("level")) ? P.get("level") : "semua",
  n: P.get("n") === "all" ? 0 : parseInt(P.get("n"), 10) || 10, // 0 = semua soal
  mode: "latihan" // "latihan" (bahas langsung) | "ujian" (timer, bahas di akhir)
};

let S = null; // sesi aktif
let timerId = null;

const subInfo = (id) => SUBS.find((s) => s.id === id) || { name: "?", emoji: "📝", full: "" };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const wrongList = () => Lula.read(Lula.KEYS.wrong, []);
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ================= SETUP ================= */
function pool() { return Lula.allQuestions(cfg.subtes).filter((q) => cfg.level === "semua" || q.level === cfg.level); }

function renderSetup() {
  $("pickerGrid").innerHTML = "";
  SUBS.forEach((s) => {
    const n = Lula.allQuestions(s.id).length;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card subtest";
    b.style.background = s.color;
    if (s.id === cfg.subtes) b.style.outline = "3px solid var(--purple)";
    b.innerHTML = `<div class="emoji">${s.emoji}</div><h3>${s.name}</h3><p>${esc(s.full)}</p><span class="soon">${n} soal</span>`;
    b.addEventListener("click", () => { cfg.subtes = s.id; renderSetup(); });
    $("pickerGrid").appendChild(b);
  });
  const all = Lula.allQuestions(cfg.subtes);
  chips("levelChips", LEVELS.map(([v, l]) => ({ v, label: `${l} (${v === "semua" ? all.length : all.filter((q) => q.level === v).length})`,
    disabled: v !== "semua" && !all.some((q) => q.level === v) })), cfg.level, (v) => { cfg.level = v; renderSetup(); });
  chips("countChips", [{ v: 5, label: "5" }, { v: 10, label: "10" }, { v: 20, label: "20" }, { v: 0, label: "Semua" }], cfg.n, (v) => { cfg.n = v; renderSetup(); });
  chips("modeChips", [{ v: "latihan", label: "📖 Latihan (bahas langsung)" }, { v: "ujian", label: "⏱️ Ujian (timer, bahas di akhir)" }], cfg.mode, (v) => { cfg.mode = v; renderSetup(); });
  const avail = pool().length, take = cfg.n ? Math.min(cfg.n, avail) : avail;
  $("setupInfo").textContent = avail ? `Tersedia ${avail} soal · akan dikerjakan ${take} soal${cfg.mode === "ujian" ? ` · waktu ${fmt(take * 90)}` : ""}` : "Belum ada soal untuk pilihan ini. Coba level lain atau tambah soal sendiri.";
  $("startBtn").disabled = !avail;
  const w = wrongList().filter((x) => Lula.findQuestion(x.id)).length;
  $("retryStartBtn").textContent = `Ulang soal salah (${w})`;
  $("retryStartBtn").disabled = !w;
}
function chips(id, items, cur, onPick) {
  const box = $(id);
  box.innerHTML = "";
  items.forEach((it) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip" + (it.v === cur ? " on" : ""); b.textContent = it.label; b.disabled = !!it.disabled;
    b.addEventListener("click", () => onPick(it.v));
    box.appendChild(b);
  });
}

/* ================= SESI ================= */
function start(qs, mode) {
  if (!qs.length) return toast("Belum ada soal untuk dikerjakan.");
  const exam = mode === "ujian";
  S = { qs, mode, instant: !exam, ans: qs.map(() => null), flag: qs.map(() => false), locked: qs.map(() => false), i: 0,
        t0: Date.now(), limit: exam ? qs.length * 90 : 0, done: false };
  $("setup").classList.add("hidden"); $("result").classList.add("hidden"); $("quiz").classList.remove("hidden");
  clearInterval(timerId);
  timerId = setInterval(tick, 1000);
  tick(); showQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function startNormal() { start(shuffle(pool()).slice(0, cfg.n || undefined), cfg.mode); }
function startRetry() {
  const qs = wrongList().map((w) => Lula.findQuestion(w.id)).filter(Boolean);
  if (!qs.length) return toast("Tidak ada soal salah yang tersimpan 🎉");
  start(shuffle(qs), "retry");
}

function tick() {
  if (!S || S.done) return;
  const el = (Date.now() - S.t0) / 1000;
  const badge = $("timerBadge");
  if (S.limit) {
    const left = Math.max(0, S.limit - el);
    badge.textContent = "⏱️ " + fmt(left);
    badge.classList.toggle("low", left <= 60);
    if (left <= 0) { toast("Waktu habis! Jawabanmu dinilai."); finish(true); }
  } else badge.textContent = "⏱️ " + fmt(el);
}

function showQuestion() {
  const q = S.qs[S.i], sub = subInfo(q.subtes);
  $("quizTitle").textContent = S.mode === "retry" ? "🔁 Ulang soal salah" : `${sub.emoji} ${sub.name} · ${q.level.toUpperCase()}`;
  $("quizCount").textContent = `Soal ${S.i + 1}/${S.qs.length}`;
  $("quizBar").style.width = `${(S.ans.filter((a) => a !== null).length / S.qs.length) * 100}%`;
  const ps = $("passage");
  ps.classList.toggle("hidden", !q.passage);
  ps.textContent = q.passage || "";
  $("question").textContent = q.q;
  $("flagBtn").classList.toggle("on", S.flag[S.i]);

  const box = $("options");
  box.innerHTML = "";
  q.options.forEach((text, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option";
    b.innerHTML = `<span class="letter">${LETTERS[i]}</span><span></span>`;
    b.lastChild.textContent = text;
    if (S.locked[S.i]) {
      b.disabled = true;
      if (i === q.answer) b.classList.add("correct");
      else if (i === S.ans[S.i]) b.classList.add("wrong");
    } else if (S.ans[S.i] === i) b.classList.add("picked");
    b.addEventListener("click", () => choose(i));
    box.appendChild(b);
  });

  const ex = $("explain");
  if (S.locked[S.i]) { ex.innerHTML = explainHtml(q, S.ans[S.i]); ex.classList.remove("hidden"); } else ex.classList.add("hidden");

  $("qgrid").innerHTML = "";
  S.qs.forEach((_, n) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "qn" + (S.ans[n] !== null ? " ans" : "") + (S.flag[n] ? " flag" : "") + (n === S.i ? " cur" : "");
    b.textContent = n + 1;
    b.setAttribute("aria-label", `Soal ${n + 1}`);
    b.addEventListener("click", () => { S.i = n; showQuestion(); });
    $("qgrid").appendChild(b);
  });
  $("prevBtn").disabled = S.i === 0;
  $("nextBtn").disabled = S.i === S.qs.length - 1;
}

function explainHtml(q, chosen) {
  const ok = chosen === q.answer;
  const why = q.why ? Object.entries(q.why).map(([i, t]) => `<div class="opt-line">❌ <b>${LETTERS[i]}</b>: ${esc(t)}</div>`).join("") : "";
  return `<strong>${ok ? "Benar! 🎉" : "Belum tepat 💪"} Jawaban: ${LETTERS[q.answer]}. ${esc(q.options[q.answer])}</strong>
    <div>Pembahasan: ${esc(q.explanation)}</div>${why ? `<div style="margin-top:6px"><b>Mengapa pilihan lain kurang tepat:</b>${why}</div>` : ""}`;
}

function choose(i) {
  if (S.locked[S.i]) return;
  S.ans[S.i] = i;
  if (S.instant) S.locked[S.i] = true;
  showQuestion();
}

/* ================= SELESAI & PENILAIAN ================= */
function finish(force) {
  if (!S || S.done) return;
  const blank = S.ans.filter((a) => a === null).length;
  if (!force && blank && !confirm(`Masih ${blank} soal belum dijawab. Selesai dan nilai sekarang?`)) return;
  S.done = true;
  clearInterval(timerId);
  const secs = Math.round((Date.now() - S.t0) / 1000);

  const items = S.qs.map((q, i) => ({ q, chosen: S.ans[i], ok: S.ans[i] === q.answer }));
  saveProgress(items, secs);
  showResult(items, secs);
}

function saveProgress(items, secs) {
  // Satu catatan riwayat per subtes
  const groups = {};
  items.forEach((it) => { (groups[it.q.subtes] = groups[it.q.subtes] || []).push(it); });
  Object.entries(groups).forEach(([sub, arr]) => {
    const lv = {};
    arr.forEach((it) => { const l = lv[it.q.level] || (lv[it.q.level] = [0, 0]); l[0]++; if (it.ok) l[1]++; });
    Lula.log.add({ type: "quiz", subtes: sub, total: arr.length, correct: arr.filter((x) => x.ok).length,
                   secs: Math.round((secs * arr.length) / items.length), mode: S.mode, lv });
  });
  // Daftar soal salah: tambah yang salah / dijawab kosong, hapus yang sudah benar
  let list = wrongList().filter((w) => !items.some((it) => it.ok && it.q.id === w.id));
  items.filter((it) => !it.ok).forEach((it) => { if (!list.some((w) => w.id === it.q.id)) list.push({ id: it.q.id, subtes: it.q.subtes }); });
  Lula.write(Lula.KEYS.wrong, list);
  // Centang target harian otomatis
  const days = Lula.read(Lula.KEYS.days, { days: {} }), d = Lula.dateKey(), set = new Set(days.days[d] || []);
  set.add("soal");
  if (items.some((it) => ["pk", "pm"].includes(it.q.subtes))) set.add("mat");
  if (items.some((it) => it.q.subtes === "pu")) set.add("pu");
  if (S.mode === "retry") set.add("salah");
  days.days[d] = [...set];
  Lula.write(Lula.KEYS.days, days);
}

function showResult(items, secs) {
  $("quiz").classList.add("hidden"); $("result").classList.remove("hidden");
  const right = items.filter((x) => x.ok).length, blank = items.filter((x) => x.chosen === null).length;
  const pct = Math.round((right / items.length) * 100);
  Lula.mascot.mount($("resMascot"), pct >= 70 ? "cheer" : "happy");
  $("score").textContent = `${right}/${items.length}`;
  $("resultMsg").textContent = pct === 100 ? "Sempurna! Kamu bersinar hari ini ✨"
    : pct >= 70 ? "Bagus sekali! Tinggal rapikan yang masih salah 💜" : "Tidak apa-apa. Dari salah kita belajar, coba lagi ya 🌷";
  $("resStats").innerHTML = `<div class="mini"><strong>${pct}%</strong><small>akurasi</small></div>
    <div class="mini"><strong>${items.length - right - blank}</strong><small>salah</small></div>
    <div class="mini"><strong>${blank}</strong><small>kosong</small></div><div class="mini"><strong>${fmt(secs)}</strong><small>waktu</small></div>`;
  const w = wrongList().length;
  $("wrongBtn").disabled = !w; $("wrongBtn").textContent = `Ulang soal salah (${w})`;

  $("review").innerHTML = items.map((it, i) => {
    const q = it.q;
    const lines = q.options.map((o, k) => {
      const cls = k === q.answer ? "right" : k === it.chosen ? "mine" : "";
      const mark = k === q.answer ? " ✓ jawaban benar" : k === it.chosen ? " ✗ jawabanmu" : "";
      return `<div class="opt-line ${cls}">${LETTERS[k]}. ${esc(o)}${mark}</div>`;
    }).join("");
    const chosenWhy = q.why && it.chosen !== null && q.why[it.chosen] ? `<div class="opt-line mine">Mengapa jawabanmu kurang tepat: ${esc(q.why[it.chosen])}</div>` : "";
    return `<div class="review-item ${it.ok ? "ok" : "bad"}">
      <b>${i + 1}. ${it.ok ? "✅" : it.chosen === null ? "⚪ (kosong)" : "❌"}</b> <span class="pill">${esc(q.level)}</span> ${q.own ? '<span class="pill sage">Soal Saya</span>' : ""}
      ${q.passage ? `<div class="passage">${esc(q.passage)}</div>` : ""}
      <p class="question" style="font-size:1rem">${esc(q.q)}</p>${lines}
      <div class="explain" style="margin-top:8px"><b>Pembahasan:</b> ${esc(q.explanation)}</div>${chosenWhy}
      <div class="source">Sumber: ${esc(q.source || (q.own ? "Koleksi pribadi" : "Contoh orisinal Lulastudy (bukan soal resmi SNBT)"))}</div></div>`;
  }).join("");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ================= SOAL SAYA ================= */
function ownMsg(t) { $("ownMsg").textContent = t; }
function customList() { return Lula.read(Lula.KEYS.custom, []); }

function validQ(o) {
  if (!o || typeof o !== "object") return null;
  const subtes = SUBS.some((s) => s.id === o.subtes) ? o.subtes : null;
  const q = typeof o.q === "string" ? o.q.trim() : "";
  const options = Array.isArray(o.options) ? o.options.map((x) => String(x).trim()).filter(Boolean) : [];
  const answer = Number.isInteger(o.answer) ? o.answer : -1;
  if (!subtes || !q || options.length < 2 || options.length > 5 || answer < 0 || answer >= options.length) return null;
  const level = ["dasar", "menengah", "sulit", "hots"].includes(o.level) ? o.level : "menengah";
  return { subtes, level, q: q.slice(0, 1000), passage: typeof o.passage === "string" ? o.passage.trim().slice(0, 3000) : "", options: options.map((x) => x.slice(0, 300)),
           answer, explanation: String(o.explanation || "Belum ada pembahasan.").slice(0, 2000), source: String(o.source || "Koleksi pribadi").slice(0, 100), own: true };
}
function addCustom(list) {
  const cur = customList();
  list.forEach((q, i) => cur.push({ ...q, id: `u${Date.now().toString(36)}${i}${Math.random().toString(36).slice(2, 5)}` }));
  return Lula.write(Lula.KEYS.custom, cur);
}
function renderOwn() {
  const list = customList();
  $("ownList").innerHTML = list.length ? `<h4>Soal Saya (${list.length})</h4>` + list.map((q) =>
    `<div class="row between"><span class="muted">${subInfo(q.subtes).name} · ${esc(q.level)} · ${esc(q.q.slice(0, 50))}…</span><button class="chip" data-id="${esc(q.id)}" type="button">Hapus</button></div>`).join("") : "";
  $("ownList").querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => {
    Lula.write(Lula.KEYS.custom, customList().filter((q) => q.id !== b.dataset.id));
    renderOwn(); renderSetup(); ownMsg("Soal dihapus.");
  }));
}
function setupOwn() {
  $("cSub").innerHTML = SUBS.map((s) => `<option value="${s.id}">${s.name} – ${esc(s.full)}</option>`).join("");
  $("cSave").addEventListener("click", () => {
    const opts = [0, 1, 2, 3, 4].map((i) => $("cA" + i).value.trim());
    const ansRaw = parseInt($("cAns").value, 10);
    if (!opts[ansRaw]) return ownMsg("Pilihan untuk jawaban benar tidak boleh kosong.");
    const keep = opts.map((o, i) => ({ o, i })).filter((x) => x.o);
    const q = validQ({ subtes: $("cSub").value, level: $("cLevel").value, q: $("cQ").value, passage: $("cPassage").value,
      options: keep.map((x) => x.o), answer: keep.findIndex((x) => x.i === ansRaw), explanation: $("cExp").value, source: $("cSrc").value });
    if (!q) return ownMsg("Isi pertanyaan dan minimal 2 pilihan jawaban.");
    if (!addCustom([q])) return ownMsg("Gagal menyimpan (penyimpanan penuh?).");
    ["cQ", "cPassage", "cExp", "cA0", "cA1", "cA2", "cA3", "cA4"].forEach((id) => ($(id).value = ""));
    renderOwn(); renderSetup(); ownMsg("Soal tersimpan 💜");
  });
  $("cImport").addEventListener("click", () => {
    let arr;
    try { arr = JSON.parse($("cJson").value); } catch { return ownMsg("Format JSON tidak valid."); }
    if (!Array.isArray(arr)) return ownMsg("JSON harus berupa daftar [ ... ] soal.");
    const ok = arr.slice(0, 200).map(validQ).filter(Boolean);
    if (!ok.length) return ownMsg("Tidak ada soal valid. Periksa contoh format di kolom.");
    addCustom(ok);
    $("cJson").value = "";
    renderOwn(); renderSetup(); ownMsg(`${ok.length} soal diimpor${ok.length < arr.length ? `, ${arr.length - ok.length} dilewati karena tidak valid` : ""}.`);
  });
  renderOwn();
}

/* ================= KONTROL ================= */
$("startBtn").addEventListener("click", startNormal);
$("retryStartBtn").addEventListener("click", startRetry);
$("retryBtn").addEventListener("click", () => { $("result").classList.add("hidden"); startNormal(); });
$("wrongBtn").addEventListener("click", () => { $("result").classList.add("hidden"); startRetry(); });
$("prevBtn").addEventListener("click", () => { if (S.i > 0) { S.i--; showQuestion(); } });
$("nextBtn").addEventListener("click", () => { if (S.i < S.qs.length - 1) { S.i++; showQuestion(); } });
$("finishBtn").addEventListener("click", () => finish(false));
$("flagBtn").addEventListener("click", () => { S.flag[S.i] = !S.flag[S.i]; showQuestion(); });
window.addEventListener("beforeunload", (e) => { if (S && !S.done) { e.preventDefault(); e.returnValue = ""; } });

/* ================= MULAI ================= */
setupOwn();
renderSetup();
if (P.get("mode") === "retry") startRetry();
