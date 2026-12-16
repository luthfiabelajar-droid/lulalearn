// Lulastudy – Hari Ini: kuis harian semua subtes, kosakata harian, dan bacaan harian.
// Semua dipilih secara acak-tetap berdasarkan tanggal, jadi isinya sama sepanjang hari. Data hanya di browsermu.
const HK = "lulastudy:harian";
const LET = ["A", "B", "C", "D", "E"];
const SUBS = LULA_CONFIG.subtests;
const today = Lula.dateKey();

function rng(seedStr) { // mulberry32 dari hash string
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffled(list, r) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const store = () => Lula.read(HK, { cur: null, hist: {}, vocab: {} });
const save = (s) => Lula.write(HK, s);

function markDone(taskId, targetId) { // centang jadwal & target harian
  const sc = Lula.read(Lula.KEYS.sched, {}); sc[today] = sc[today] || [];
  if (taskId && !sc[today].includes(taskId)) sc[today].push(taskId);
  Lula.write(Lula.KEYS.sched, sc);
  const days = Lula.read(Lula.KEYS.days, { days: {} }); days.days[today] = days.days[today] || [];
  if (targetId && !days.days[today].includes(targetId)) days.days[today].push(targetId);
  Lula.write(Lula.KEYS.days, days);
}

/* ---------- Kuis harian ---------- */
function buildQuiz() {
  const r = rng("kuis" + today), ids = [];
  SUBS.forEach((s) => {
    const pool = Lula.allQuestions(s.id);
    // Soal berbacaan: ambil 1 soal saja per bacaan agar tidak berulang
    const seen = new Set(), uniq = [];
    shuffled(pool, r).forEach((q) => { const k = q.passage || q.id; if (!seen.has(k)) { seen.add(k); uniq.push(q); } });
    uniq.slice(0, 2).forEach((q) => ids.push(q.id));
  });
  return ids;
}
function ensureCur() {
  const s = store();
  if (!s.cur || s.cur.date !== today) { s.cur = { date: today, qids: buildQuiz(), answers: {}, t0: Date.now(), done: false }; save(s); }
  return s;
}
function quizStreak(hist) {
  let n = 0, d = new Date(); if (!hist[Lula.dateKey(d)]) d = Lula.addDays(d, -1);
  while (hist[Lula.dateKey(d)]) { n++; d = Lula.addDays(d, -1); }
  return n;
}
function finishQuiz(s) {
  const qs = s.cur.qids.map((id) => Lula.findQuestion(id)).filter(Boolean);
  const by = {}; qs.forEach((q) => { const a = s.cur.answers[q.id]; by[q.subtes] = by[q.subtes] || [0, 0]; by[q.subtes][1]++; if (a === q.answer) by[q.subtes][0]++; });
  const secs = Math.round((Date.now() - s.cur.t0) / 1000), per = Math.max(1, Math.round(secs / Math.max(1, qs.length)));
  Object.entries(by).forEach(([sub, [c, t]]) => Lula.log.add({ type: "quiz", subtes: sub, total: t, correct: c, secs: per * t, mode: "harian", lv: { menengah: [t, c] } }));
  // simpan soal yang salah ke daftar ulang
  const wrong = Lula.read(Lula.KEYS.wrong, []); const set = new Set(Array.isArray(wrong) ? wrong : []);
  qs.forEach((q) => { if (s.cur.answers[q.id] !== q.answer) set.add(q.id); });
  Lula.write(Lula.KEYS.wrong, [...set]);
  const tot = qs.length, cor = qs.filter((q) => s.cur.answers[q.id] === q.answer).length;
  s.cur.done = true; s.cur.score = [cor, tot]; s.hist[today] = [cor, tot];
  s.arch = s.arch || {}; s.arch[today] = { qids: s.cur.qids.slice(), answers: { ...s.cur.answers }, score: [cor, tot], note: (s.arch[today] && s.arch[today].note) || "" }; save(s);
  markDone("harian", "soal");
  toast("Kuis harian tersimpan ✨");
}
function renderQuiz() {
  const s = ensureCur(), cur = s.cur, box = $("qzBox");
  const qs = cur.qids.map((id) => Lula.findQuestion(id)).filter(Boolean);
  const answered = qs.filter((q) => cur.answers[q.id] !== undefined).length;
  $("qzProg").textContent = cur.done ? `Selesai: ${cur.score[0]}/${cur.score[1]}` : `${answered}/${qs.length} terjawab`;
  $("qzStreak").textContent = quizStreak(s.hist) + " hari";
  let lastSub = "";
  box.innerHTML = qs.map((q, qi) => {
    const sub = SUBS.find((x) => x.id === q.subtes) || {}, a = cur.answers[q.id];
    const head = q.subtes !== lastSub ? `<h3 style="margin-top:14px">${sub.emoji || ""} ${esc(sub.name)} <span class="muted" style="font-weight:600">· ${esc(sub.full || "")}</span></h3>` : ""; lastSub = q.subtes;
    return `${head}<div class="review-item">${q.passage ? `<div class="passage" style="font-size:.95rem">${esc(q.passage)}</div>` : ""}
      <p class="question" style="font-size:1rem">${qi + 1}. ${esc(q.q)}</p>
      <div class="options">${q.options.map((o, i) => `<button class="option ${a !== undefined ? (i === q.answer ? "correct" : i === a ? "wrong" : "") : ""}" data-q="${esc(q.id)}" data-i="${i}" ${a !== undefined ? "disabled" : ""} type="button"><span class="letter">${LET[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
      ${a !== undefined ? `<div class="explain"><b>${a === q.answer ? "Benar! 🎉" : "Belum tepat 💪"}</b> ${esc(q.explanation || "")}${a !== q.answer && q.why && q.why[a] ? `<br><i>${esc(q.why[a])}</i>` : ""}</div>` : ""}</div>`;
  }).join("");
  box.querySelectorAll("button[data-q]").forEach((b) => b.addEventListener("click", () => {
    const st = store(); st.cur.answers[b.dataset.q] = +b.dataset.i; save(st);
    if (st.cur.qids.every((id) => st.cur.answers[id] !== undefined) && !st.cur.done) finishQuiz(st);
    renderQuiz(); renderStatus();
  }));
  if (cur.done) {
    const by = {}; qs.forEach((q) => { by[q.subtes] = by[q.subtes] || [0, 0]; by[q.subtes][1]++; if (cur.answers[q.id] === q.answer) by[q.subtes][0]++; });
    box.insertAdjacentHTML("beforeend", `<div class="card" style="background:var(--cream);margin-top:14px"><h3>Ringkasan hari ini</h3>
      <div class="chips">${SUBS.filter((x) => by[x.id]).map((x) => `<span class="chip on" style="border-color:${x.accent}">${x.name} ${by[x.id][0]}/${by[x.id][1]}</span>`).join("")}</div>
      <p class="muted">Soal yang salah masuk ke mode <b>Ulang soal salah</b> di Bank Soal. Kuis baru muncul besok 💜</p></div>`);
  }
}

/* ---------- Kosakata harian ---------- */
function vocabPool() {
  const seen = new Set(), out = [];
  KOSAKATA.concat(typeof KARTU_VOCAB_EXTRA !== "undefined" ? KARTU_VOCAB_EXTRA : [], Lula.read(Lula.KEYS.cards, []).map((c) => ({ w: c.front, id: c.back, ex: "" }))).forEach((w) => { const k = w.w.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(w); } });
  return out;
}
function todaysWords() {
  const pool = vocabPool(), known = Lula.read(Lula.KEYS.vocab, {});
  const fresh = pool.filter((w) => !known[w.w]), base = fresh.length >= 5 ? fresh : pool;
  return shuffled(base, rng("vocab" + today)).slice(0, 5);
}
function vocabQuiz(words) {
  const pool = vocabPool(), r = rng("vq" + today);
  return words.map((w) => {
    const wrong = shuffled(pool.filter((x) => x.w !== w.w), r).slice(0, 3).map((x) => x.id);
    const opts = shuffled([w.id, ...wrong], r);
    return { w: w.w, ex: w.ex, options: opts, answer: opts.indexOf(w.id), meaning: w.id };
  });
}
function renderVocab() {
  const s = store(), words = todaysWords(), known = Lula.read(Lula.KEYS.vocab, {}), vq = vocabQuiz(words);
  s.vocab = s.vocab || {}; const vs = s.vocab[today] || { answers: {}, done: false };
  const answered = Object.keys(vs.answers).length;
  $("vcBox").innerHTML = `<div class="stack">${words.map((w, i) => `<div class="flash" data-i="${i}"><div class="w">${esc(w.w)}</div>
    <div class="meaning" ${vs.done ? "" : "hidden"}><b>${esc(w.id)}</b><br><i>${esc(w.ex)}</i></div>
    <div class="btn-row" style="justify-content:center;margin-top:8px"><button class="chip ${known[w.w] ? "on" : ""}" data-w="${esc(w.w)}" type="button">${known[w.w] ? "✅ Hafal" : "Tandai hafal"}</button></div></div>`).join("")}</div>
    <h3 style="margin-top:14px">Kuis mini kosakata <span class="muted" style="font-weight:600">· ${vs.done ? "selesai" : answered + "/5"}</span></h3>
    <div class="stack">${vq.map((q, qi) => { const a = vs.answers[qi]; return `<div class="review-item"><p class="question" style="font-size:1rem">Arti kata <b>${esc(q.w)}</b>?</p>
      <div class="options">${q.options.map((o, i) => `<button class="option ${a !== undefined ? (i === q.answer ? "correct" : i === a ? "wrong" : "") : ""}" data-vq="${qi}" data-i="${i}" ${a !== undefined ? "disabled" : ""} type="button"><span class="letter">${LET[i]}</span><span>${esc(o)}</span></button>`).join("")}</div></div>`; }).join("")}</div>`;
  $("vcBox").insertAdjacentHTML("beforeend", `<details style="margin-top:10px"><summary class="link" style="cursor:pointer">➕ Tambah kata sendiri</summary><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><input id="nvW" placeholder="kata"><input id="nvM" placeholder="arti" style="flex:1;min-width:120px"><button class="btn small" id="nvAdd" type="button">Tambah</button></div><p class="muted">Masuk ke Kartu dan rotasi kosakata harian.</p></details>`);
  $("nvAdd").addEventListener("click", () => { const w = $("nvW").value.trim(), m = $("nvM").value.trim(); if (!w || !m) return toast("Isi kata dan artinya"); toast(Bantu.addWord(w, m, "") ? "Kata ditambahkan 💜" : "Kata itu sudah ada"); });
  $("vcBox").querySelectorAll(".flash").forEach((f) => f.addEventListener("click", (e) => { if (!e.target.closest("button")) f.querySelector(".meaning").hidden = !f.querySelector(".meaning").hidden; }));
  $("vcBox").querySelectorAll("button[data-w]").forEach((b) => b.addEventListener("click", () => {
    const k = Lula.read(Lula.KEYS.vocab, {}); if (k[b.dataset.w]) delete k[b.dataset.w]; else k[b.dataset.w] = today; Lula.write(Lula.KEYS.vocab, k);
    const keep = [...document.querySelectorAll("#vcBox .meaning")].map((m) => !m.hidden); renderVocab(); document.querySelectorAll("#vcBox .meaning").forEach((m, i) => (m.hidden = !keep[i]));
  }));
  $("vcBox").querySelectorAll("button[data-vq]").forEach((b) => b.addEventListener("click", () => {
    const st = store(); st.vocab = st.vocab || {}; const v = st.vocab[today] = st.vocab[today] || { answers: {}, done: false };
    v.answers[b.dataset.vq] = +b.dataset.i;
    if (Object.keys(v.answers).length >= 5 && !v.done) { v.done = true; v.score = vq.filter((q, i) => v.answers[i] === q.answer).length; Lula.log.add({ type: "cards", n: 5 }); markDone("eng", "eng"); toast(`Kosakata hari ini: ${v.score}/5 ✨`); }
    save(st); renderVocab(); renderStatus();
  }));
}

/* ---------- Bacaan harian ---------- */
function renderReading() {
  const day = Math.floor(Lula.parseKey(today).getTime() / 86400000);
  const LI = Bantu.articles("id"), LE = Bantu.articles("en"), idA = LI[day % LI.length], enA = LE[day % LE.length];
  const card = (a, tab, flag) => `<a class="card" style="display:block;text-decoration:none;color:inherit;margin:0" href="bacaan.html#${tab}:${a.id}"><div class="kicker">${flag}${a.topik ? " · " + (a.topik === "sains" ? "SAINS" : "SOSHUM") : ""}</div><h3 style="margin:4px 0">${esc(a.title)}</h3><p class="muted" style="margin:0">${a.questions.length} soal pemahaman · ketuk untuk membaca →</p></a>`;
  $("rdBox").innerHTML = `<div class="two-col">${card(idA, "id", "🇮🇩 LITERASI INDONESIA")}${card(enA, "en", "🇬🇧 ENGLISH READING")}</div>`;
}

/* ---------- Status hari ini ---------- */
function renderStatus() {
  const s = store(), vdone = !!(s.vocab && s.vocab[today] && s.vocab[today].done), qdone = !!(s.cur && s.cur.date === today && s.cur.done);
  const lg = Lula.log.all().filter((e) => e.d === today && e.type === "quiz" && e.mode === "bacaan");
  const id = lg.some((e) => e.subtes === "lbi"), en = lg.some((e) => e.subtes === "lbe");
  const items = [["Kuis harian", qdone], ["Kosakata", vdone], ["Literasi Indonesia", id], ["English reading", en]];
  const n = items.filter((x) => x[1]).length;
  $("stBox").innerHTML = `<div class="chips">${items.map(([l, d]) => `<span class="chip ${d ? "on" : ""}">${d ? "✅" : "⬜"} ${l}</span>`).join("")}</div><p class="muted" style="margin:8px 0 0">${n === 4 ? "Semua tugas harian selesai. Kamu hebat! 🎉" : `${n}/4 selesai. Satu per satu, pelan tapi pasti 💜`}</p>`;
}

$("dateLbl").textContent = Lula.parseKey(today).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
renderQuiz(); renderVocab(); renderReading(); renderStatus();
