// Lulastudy – halaman Flashcard: Belajar, Daftar, Kuis, Statistik
let tab = "belajar", sess = null, quiz = null;
const TABS = [["belajar", "Belajar"], ["daftar", "Kartu"], ["kuis", "Kuis"], ["stat", "Statistik"]];

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function head() {
  const c = Lula.srs.cfg(), n = Lula.srs.counts();
  $("kTabs").innerHTML = TABS.map(([v, l]) => `<button class="${v === tab ? "on" : ""}" data-v="${v}" type="button">${l}</button>`).join("");
  $("kTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.v; sess = null; quiz = null; render(); }));
  $("deckChips").innerHTML = Lula.srs.DECKS.map(([v, l]) => `<button class="chip ${v === c.deck ? "on" : ""}" data-v="${v}" type="button">${l}</button>`).join("");
  $("deckChips").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { Lula.srs.saveCfg({ deck: b.dataset.v }); sess = null; quiz = null; render(); }));
  $("perDay").value = c.perDay;
  $("kCounts").innerHTML = `<div class="count-trio"><span class="c-new" title="Kartu baru">${n.baru}</span><span class="c-re" title="Perlu diulang">${n.ulang}</span><span class="c-due" title="Jatuh tempo">${n.due}</span></div>
    <div class="muted">Baru · Ulang · Jatuh tempo — ${n.total - n.unseen} dari ${n.total} kartu sudah dipelajari. Besok: ${n.tomorrow} kartu.</div>`;
}

/* ---------- Belajar ---------- */
function renderStudy() {
  const box = $("kPanel");
  if (!sess) {
    const q = Lula.srs.queue();
    box.innerHTML = q.length ? `<div class="card"><h2>Siap belajar?</h2><p>${q.length} kartu menunggu hari ini.</p><button class="btn" id="goStudy" type="button">Mulai belajar</button></div>`
      : `<div class="card"><div class="empty">Tidak ada kartu jatuh tempo hari ini 🎉 Ubah "Kartu baru per hari" untuk menambah, atau coba tab Kuis.</div></div>`;
    if (q.length) $("goStudy").addEventListener("click", () => { sess = { q, i: 0, shown: false, done: 0 }; renderStudy(); });
    return;
  }
  if (sess.i >= sess.q.length) {
    if (sess.done) Lula.log.add({ type: "cards", n: sess.done });
    box.innerHTML = `<div class="card result"><div class="mascot" id="kMas"></div><div class="score">${sess.done}</div><p>kartu selesai dibahas. Mantap! 💜</p><button class="btn" id="again" type="button">Selesai</button></div>`;
    Lula.mascot.mount($("kMas"), "cheer");
    $("again").addEventListener("click", () => { sess = null; render(); });
    return;
  }
  const c = sess.q[sess.i], e = Lula.srs.state()[c.id];
  box.innerHTML = `<div class="card"><div class="row between"><span class="muted">Sisa ${sess.q.length - sess.i}</span><span class="pill">${esc(c.deck)}</span></div>
    <div class="fcard" id="fc"><div class="front">${esc(c.front)}</div>${sess.shown ? `<div class="back"><b>${esc(c.ans)}</b>${c.extra ? `<br><i>${esc(c.extra)}</i>` : ""}</div>` : `<div class="muted">Ketuk untuk melihat jawaban</div>`}</div>
    ${sess.shown ? `<div class="grades">${[[1, "Lupa", "g1"], [2, "Sulit", "g2"], [3, "Bagus", "g3"], [4, "Mudah", "g4"]].map(([g, l, cl]) => `<button class="${cl}" data-g="${g}" type="button">${l}<small>${Lula.srs.ivlText(e, g)}</small></button>`).join("")}</div>`
      : `<button class="btn" id="show" type="button" style="width:100%;margin-top:12px">Tampilkan jawaban</button>`}</div>`;
  const reveal = () => { sess.shown = true; renderStudy(); };
  $("fc").addEventListener("click", () => { if (!sess.shown) reveal(); });
  if ($("show")) $("show").addEventListener("click", reveal);
  box.querySelectorAll("button[data-g]").forEach((b) => b.addEventListener("click", () => {
    const g = +b.dataset.g;
    Lula.srs.grade(c.id, g);
    if (g === 1) sess.q.push(c); else sess.done++;
    sess.i++; sess.shown = false;
    head(); renderStudy();
  }));
}

/* ---------- Daftar kartu ---------- */
function renderList() {
  const st = Lula.srs.state(), deck = Lula.srs.cfg().deck;
  const cards = Lula.srs.allCards().filter((c) => deck === "semua" || c.deck === deck);
  $("kPanel").innerHTML = `<div class="card"><label class="field">Cari kartu<input id="q" placeholder="ketik kata…" /></label>
    <div class="tbl-wrap"><table class="tbl" id="tb"></table></div></div>
    <div class="card"><h3>Tambah Kartu Saya</h3>
      <label class="field">Depan (pertanyaan/kata)<input id="nf" maxlength="120" /></label><label class="field">Belakang (jawaban)<textarea id="nb" maxlength="300"></textarea></label>
      <button class="btn small" id="addCard" type="button">Simpan kartu</button><p class="msg" id="cm"></p></div>`;
  const draw = () => {
    const q = $("q").value.toLowerCase();
    $("tb").innerHTML = `<tr><th>Depan</th><th>Jawaban</th><th>Status</th></tr>` + cards.filter((c) => (c.front + c.ans).toLowerCase().includes(q)).slice(0, 120).map((c) => {
      const e = st[c.id], s = !e ? '<span class="pill">Baru</span>' : e.ivl >= 21 ? '<span class="pill sage">Hafal</span>' : '<span class="pill peach">Belajar</span>';
      return `<tr><td><b>${esc(c.front)}</b></td><td>${esc(c.ans)}</td><td>${s}${c.own ? ` <button class="chip" data-del="${esc(c.id.slice(2))}" type="button">Hapus</button>` : ""}</td></tr>`;
    }).join("");
    $("tb").querySelectorAll("button[data-del]").forEach((b) => b.addEventListener("click", () => {
      Lula.write(Lula.KEYS.cards, Lula.read(Lula.KEYS.cards, []).filter((c) => c.id !== b.dataset.del)); render();
    }));
  };
  $("q").addEventListener("input", draw); draw();
  $("addCard").addEventListener("click", () => {
    const f = $("nf").value.trim(), b = $("nb").value.trim();
    if (!f || !b) return ($("cm").textContent = "Isi sisi depan dan belakang.");
    const l = Lula.read(Lula.KEYS.cards, []); l.push({ id: Date.now().toString(36), front: f.slice(0, 120), back: b.slice(0, 300) });
    Lula.write(Lula.KEYS.cards, l); Lula.srs.saveCfg({ deck: "saya" }); toast("Kartu tersimpan 💜"); render();
  });
}

/* ---------- Kuis ---------- */
function renderQuiz() {
  const deck = Lula.srs.cfg().deck, pool = Lula.srs.allCards().filter((c) => deck === "semua" || c.deck === deck);
  const box = $("kPanel");
  if (pool.length < 4) { box.innerHTML = `<div class="card"><div class="empty">Minimal 4 kartu di deck ini untuk bermain kuis.</div></div>`; return; }
  if (!quiz) { box.innerHTML = `<div class="card"><h2>Kuis Kartu</h2><p class="muted">10 pertanyaan pilihan ganda dari deck terpilih.</p><button class="btn" id="qs" type="button">Mulai kuis</button></div>`;
    $("qs").addEventListener("click", () => { quiz = { qs: shuffle(pool).slice(0, 10), i: 0, ok: 0, picked: null }; renderQuiz(); }); return; }
  if (quiz.i >= quiz.qs.length) {
    Lula.log.add({ type: "cards", n: quiz.qs.length });
    box.innerHTML = `<div class="card result"><div class="score">${quiz.ok}/${quiz.qs.length}</div><p>Kuis selesai!</p><button class="btn" id="qa" type="button">Main lagi</button></div>`;
    $("qa").addEventListener("click", () => { quiz = null; renderQuiz(); }); return;
  }
  const c = quiz.qs[quiz.i];
  if (!quiz.opts) quiz.opts = shuffle([c].concat(shuffle(pool.filter((x) => x.id !== c.id && x.ans !== c.ans)).slice(0, 3)));
  box.innerHTML = `<div class="card"><div class="muted">Soal ${quiz.i + 1}/${quiz.qs.length}</div><p class="question">${esc(c.front)}</p><div class="options">${quiz.opts.map((o, i) =>
    `<button class="option ${quiz.picked !== null ? (o.id === c.id ? "correct" : i === quiz.picked ? "wrong" : "") : ""}" data-i="${i}" ${quiz.picked !== null ? "disabled" : ""} type="button"><span class="letter">${"ABCD"[i]}</span><span>${esc(o.ans)}</span></button>`).join("")}</div>
    ${quiz.picked !== null ? `<button class="btn small" id="nx" type="button" style="margin-top:12px">Lanjut</button>` : ""}</div>`;
  box.querySelectorAll("button[data-i]").forEach((b) => b.addEventListener("click", () => { quiz.picked = +b.dataset.i; if (quiz.opts[quiz.picked].id === c.id) quiz.ok++; renderQuiz(); }));
  if ($("nx")) $("nx").addEventListener("click", () => { quiz.i++; quiz.picked = null; quiz.opts = null; renderQuiz(); });
}

/* ---------- Statistik ---------- */
function renderStat() {
  const s = Lula.srs.stats(), max = Math.max(1, ...s.days.map((d) => d.n));
  $("kPanel").innerHTML = `<div class="card"><div class="mini-stats four">
    <div class="mini"><strong>${s.learned}</strong><small>kartu dipelajari / ${s.total}</small></div><div class="mini"><strong>${s.mature}</strong><small>sudah matang (interval ≥ 21 hari)</small></div>
    <div class="mini"><strong>${s.retention === null ? "–" : s.retention + "%"}</strong><small>perkiraan ingatan</small></div><div class="mini"><strong>${s.lapses}</strong><small>kali lupa</small></div></div></div>
    <div class="card"><h3>Kartu jatuh tempo 7 hari ke depan</h3>${s.days.map((d, i) => `<div class="hbar"><span>${i === 0 ? "Hari ini" : d.d.slice(5)}</span><div class="progress"><div class="progress-bar" style="width:${(d.n / max) * 100}%"></div></div><span>${d.n}</span></div>`).join("")}</div>`;
}

function render() {
  head();
  if (tab === "belajar") renderStudy(); else if (tab === "daftar") renderList(); else if (tab === "kuis") renderQuiz(); else renderStat();
}
$("perDay").addEventListener("change", () => { Lula.srs.saveCfg({ perDay: +$("perDay").value }); sess = null; render(); });
render();
