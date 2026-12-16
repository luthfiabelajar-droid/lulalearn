// Lulastudy – Artikel Inggris/Indonesia + latihan pemahaman bacaan, kosakata harian, tips & refreshing
const TABS = [["en", "🇬🇧 Artikel Inggris"], ["id", "🇮🇩 Literasi Indonesia (Sains & Soshum)"], ["vocab", "🔤 Kosakata Harian"], ["mine", "✍️ Artikelku"], ["tips", "🌈 Tips & Refreshing"]];
const [hTab, hArt] = location.hash.slice(1).split(":");
let tab = TABS.some((t) => t[0] === hTab) ? hTab : "en";
const dayN = Math.floor(Lula.parseKey(Lula.dateKey()).getTime() / 86400000);
const art = { en: Bantu.articles("en")[dayN % Bantu.articles("en").length].id, id: Bantu.articles("id")[dayN % Bantu.articles("id").length].id };
if (hArt && (hTab === "en" || hTab === "id") && Bantu.articles(hTab).some((a) => a.id === hArt)) art[hTab] = hArt;
const LET = ["A", "B", "C", "D", "E"];
let attempt = null; // { id, answers:[], t0, saved }

function tabs() {
  $("bTabs").innerHTML = TABS.map(([v, l]) => `<button class="chip ${v === tab ? "on" : ""}" data-v="${v}" type="button">${l}</button>`).join("");
  $("bTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.v; attempt = null; render(); }));
}

function markDone(taskId, targetId) { // centang jadwal & target harian secara otomatis
  const d = Lula.dateKey(), sc = Lula.read(Lula.KEYS.sched, {});
  sc[d] = sc[d] || [];
  if (!sc[d].includes(taskId)) sc[d].push(taskId);
  Lula.write(Lula.KEYS.sched, sc);
  const days = Lula.read(Lula.KEYS.days, { days: {} });
  days.days[d] = days.days[d] || [];
  if (!days.days[d].includes(targetId)) days.days[d].push(targetId);
  Lula.write(Lula.KEYS.days, days);
}

function wordify(text) { // bungkus tiap kata Inggris agar bisa diketuk
  return text.split(/([A-Za-z][A-Za-z'-]*)/).map((p, k) => (k % 2 ? `<span class="tw" data-w="${esc(p)}">${esc(p)}</span>` : esc(p))).join("");
}
function showWord(word, cur) {
  const r = Bantu.lookup(word, cur), box = $("wordBox"); if (!r) return;
  box.hidden = false;
  const tr = `https://translate.google.com/?sl=en&tl=id&op=translate&text=${encodeURIComponent(r.w)}`;
  if (r.id) {
    box.innerHTML = `<b style="font-size:1.1rem">${esc(r.base)}</b>${r.base.toLowerCase() !== r.w ? ` <span class="muted">(dari: ${esc(r.w)})</span>` : ""}<br>${esc(r.id)}${r.ex ? `<br><i class="muted">${esc(r.ex)}</i>` : ""}
      <div class="btn-row" style="margin-top:6px"><button class="btn secondary small" id="wSave" type="button">➕ Simpan ke Kartu</button></div>`;
    $("wSave").addEventListener("click", () => { toast(Bantu.addWord(r.base, r.id, r.ex) ? "Disimpan ke Kartu 💜" : "Sudah ada di Kartu"); });
  } else {
    box.innerHTML = `<b style="font-size:1.1rem">${esc(r.w)}</b><br><span class="muted">Belum ada di kamus Lulastudy. Tebak dari konteks kalimat dulu, lalu isi artinya sendiri.</span>
      <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><input id="wMean" placeholder="arti dalam Indonesia" style="flex:1;min-width:140px"><button class="btn small" id="wAdd" type="button">Simpan</button></div>
      <a class="link" href="${tr}" target="_blank" rel="noopener">Cari di Google Translate ↗ (situs luar)</a>`;
    $("wAdd").addEventListener("click", () => { const m = $("wMean").value.trim(); if (m && Bantu.addWord(r.w, m, "")) { toast("Kata tersimpan 💜"); showWord(r.w, cur); } });
  }
}
function renderArticle() {
  const list = Bantu.articles(tab), cur = list.find((a) => a.id === art[tab]) || list[0], isEn = tab === "en", info = Bantu.info(cur);
  if (!attempt || attempt.id !== cur.id) attempt = { id: cur.id, answers: cur.questions.map(() => null), t0: Date.now(), saved: false };
  const box = $("bPanel");
  box.innerHTML = `<div class="card"><div class="chips">${list.map((a) => `<button class="chip ${a.id === cur.id ? "on" : ""}" data-a="${a.id}" type="button">${a.own ? "⭐ " : ""}${esc(a.title)}</button>`).join("")}</div>
    <h2>${esc(cur.title)}</h2>${cur.topik ? `<span class="chip on">${cur.topik === "sains" ? "🔬 Sains" : "🌏 Soshum"}</span>` : ""}
    <div class="passage" style="font-size:1rem">${isEn ? wordify(cur.text) : esc(cur.text)}</div>
    ${isEn ? `<p class="muted" style="margin:6px 0">👆 Ketuk kata mana pun untuk melihat artinya.</p><div class="card" id="wordBox" hidden style="background:var(--cream)"></div>
      <details><summary class="link" style="cursor:pointer">🇮🇩 Terjemahan Indonesia</summary><p>${info.terjemahan ? esc(info.terjemahan) : '<span class="muted">Belum ada terjemahan. Tambahkan lewat tab ✍️ Artikelku (minta AI).</span>'}</p></details>
      <details><summary class="link" style="cursor:pointer">🔑 Kata kunci</summary>${(info.kata || []).length ? `<ul>${info.kata.map(([a, b]) => `<li><b>${esc(a)}</b> = ${esc(b)}</li>`).join("")}</ul>` : '<p class="muted">Belum ada kata kunci.</p>'}</details>
      <details><summary class="link" style="cursor:pointer">🧭 Cara membaca teks Inggris</summary><ul>${BANTU_TIPS.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}</div>
    <div class="card"><h3>Latihan pemahaman bacaan</h3>${cur.questions.length ? '<div class="stack" id="qs"></div><p class="msg" id="qMsg"></p>' : '<p class="muted">Artikel ini belum punya soal. Buka tab ✍️ Artikelku untuk meminta AI membuatkannya.</p>'}</div>`;
  box.querySelectorAll("button[data-a]").forEach((b) => b.addEventListener("click", () => { art[tab] = b.dataset.a; attempt = null; render(); }));
  box.querySelectorAll(".tw").forEach((w) => w.addEventListener("click", () => showWord(w.dataset.w, cur)));
  const qs = $("qs"); if (!qs) return;
  cur.questions.forEach((q, qi) => {
    const a = attempt.answers[qi];
    qs.insertAdjacentHTML("beforeend", `<div class="review-item"><p class="question" style="font-size:1rem">${qi + 1}. ${esc(q.q)}</p><div class="options">${q.options.map((o, i) =>
      `<button class="option ${a !== null ? (i === q.answer ? "correct" : i === a ? "wrong" : "") : ""}" data-q="${qi}" data-i="${i}" ${a !== null ? "disabled" : ""} type="button"><span class="letter">${LET[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
      ${a !== null ? `<div class="explain"><b>${a === q.answer ? "Benar! 🎉" : "Belum tepat 💪"}</b> ${esc(q.explanation || "")}</div>` : ""}</div>`);
  });
  qs.querySelectorAll("button[data-q]").forEach((b) => b.addEventListener("click", () => {
    attempt.answers[+b.dataset.q] = +b.dataset.i;
    if (attempt.answers.every((x) => x !== null) && !attempt.saved) save(cur);
    const scroll = window.scrollY; renderArticle(); window.scrollTo(0, scroll);
  }));
  if (attempt.saved) $("qMsg").textContent = attempt.msg;
}
function save(cur) {
  const total = cur.questions.length, correct = cur.questions.filter((q, i) => attempt.answers[i] === q.answer).length;
  Lula.log.add({ type: "quiz", subtes: cur.subtes, total, correct, secs: Math.round((Date.now() - attempt.t0) / 1000), mode: "bacaan", lv: { menengah: [total, correct] } });
  if (cur.subtes === "lbe") markDone("lbe", "eng"); else markDone("lbi", "lit");
  attempt.saved = true; attempt.msg = `Selesai! Skor ${correct}/${total}. Tersimpan ke statistik dan jadwalmu 💜`;
  toast("Latihan bacaan tersimpan ✨");
}

function renderVocab() {
  const known = Lula.read(Lula.KEYS.vocab, {}), n = KOSAKATA.length;
  const day = Math.floor(Lula.parseKey(Lula.dateKey()).getTime() / 86400000), start = (day * 5) % n;
  const words = Array.from({ length: 5 }, (_, i) => KOSAKATA[(start + i) % n]);
  const cnt = Object.keys(known).length;
  $("bPanel").innerHTML = `<div class="card"><h2>Kosakata Hari Ini</h2><p class="muted">Ketuk kartu untuk melihat arti. Sudah hafal: ${cnt}/${n} kata.</p>
    <div class="stack">${words.map((w, i) => `<div class="flash" data-i="${i}"><div class="w">${esc(w.w)}</div>
      <div class="meaning" hidden><b>${esc(w.id)}</b><br><i>${esc(w.ex)}</i></div>
      <div class="btn-row" style="justify-content:center;margin-top:8px"><button class="chip ${known[w.w] ? "on" : ""}" data-w="${esc(w.w)}" type="button">${known[w.w] ? "✅ Hafal" : "Tandai hafal"}</button></div></div>`).join("")}</div></div>
    <div class="card"><h3>Tambah kata sendiri</h3><p class="muted">Kata yang kamu tambah otomatis masuk Kartu (diulang terjadwal) dan kamus ketuk-kata.</p>
      <div class="row" style="gap:6px;flex-wrap:wrap"><input id="nvW" placeholder="kata Inggris"><input id="nvM" placeholder="arti" style="flex:1;min-width:120px"><input id="nvE" placeholder="contoh kalimat (opsional)" style="flex:1;min-width:140px"><button class="btn small" id="nvAdd" type="button">Tambah</button></div>
      <p class="muted">Kata-kataku: ${Lula.read(Lula.KEYS.cards, []).length}</p></div>`;
  $("nvAdd").addEventListener("click", () => { const w = $("nvW").value.trim(), m = $("nvM").value.trim(); if (!w || !m) return toast("Isi kata dan artinya"); toast(Bantu.addWord(w, m, $("nvE").value.trim()) ? "Kata ditambahkan 💜" : "Kata itu sudah ada"); renderVocab(); });
  $("bPanel").querySelectorAll(".flash").forEach((f) => f.addEventListener("click", (e) => { if (!e.target.closest("button")) f.querySelector(".meaning").hidden = !f.querySelector(".meaning").hidden; }));
  $("bPanel").querySelectorAll("button[data-w]").forEach((b) => b.addEventListener("click", () => {
    const k = Lula.read(Lula.KEYS.vocab, {});
    if (k[b.dataset.w]) delete k[b.dataset.w]; else k[b.dataset.w] = Lula.dateKey();
    Lula.write(Lula.KEYS.vocab, k);
    const open = [...document.querySelectorAll(".meaning")].map((m) => !m.hidden);
    renderVocab();
    document.querySelectorAll(".meaning").forEach((m, i) => (m.hidden = !open[i]));
  }));
}

function extractJson(t) { const m = String(t).replace(/```(?:json)?/gi, "").match(/\{[\s\S]*\}/); return m ? m[0] : t; }
function renderMine() {
  const l = Bantu.own();
  $("bPanel").innerHTML = `<div class="card"><h2>Tambah artikelmu</h2><p class="muted">Tempel artikel dari buku, koran, atau tryout (Inggris atau Indonesia). Artikel masuk ke tab bacaan dan rotasi harian.</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><select id="mLang"><option value="en">🇬🇧 Inggris</option><option value="id">🇮🇩 Indonesia</option></select><input id="mTitle" placeholder="Judul" style="flex:1;min-width:140px"></div>
    <textarea id="mText" rows="6" style="width:100%;margin-top:6px" placeholder="Tempel teks artikel…"></textarea><button class="btn small" id="mAdd" type="button">Simpan artikel</button><p class="msg" id="mMsg" role="status"></p></div>
    ${l.map((a) => `<div class="card"><b>${a.lang === "en" ? "🇬🇧" : "🇮🇩"} ${esc(a.title)}</b> <span class="muted">· ${(a.questions || []).length} soal · ${a.terjemahan ? "ada terjemahan" : "tanpa terjemahan"}</span>
      <details><summary class="link" style="cursor:pointer">🤖 Lengkapi dengan AI (salin-tempel)</summary>
        <p class="muted">Lulastudy tidak terhubung ke AI. Salin prompt ini ke chat AI-mu, lalu tempel balasan JSON-nya di bawah. Periksa hasilnya; AI bisa salah.</p>
        <textarea rows="5" style="width:100%" readonly data-p="${a.id}">${esc(`Untuk persiapan SNBT, lengkapi artikel berikut. Balas HANYA dengan JSON (tanpa teks lain), bentuk:\n{"terjemahan":"<terjemahan Indonesia>","kata":[{"w":"<kata sulit>","id":"<arti>"}],"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"explanation":"..."}]}\nBuat 6–8 kata kunci dan 3 soal pemahaman (answer = nomor pilihan mulai 0).\n\nJudul: ${a.title}\n\n${a.text}`)}</textarea>
        <button class="btn secondary small" data-copy="${a.id}" type="button">📋 Salin prompt</button>
        <textarea rows="4" style="width:100%;margin-top:6px" data-r="${a.id}" placeholder="Tempel balasan AI (JSON)"></textarea><button class="btn small" data-apply="${a.id}" type="button">Terapkan</button></details>
      <button class="btn secondary small" data-del="${a.id}" type="button" style="margin-top:6px">🗑️ Hapus</button></div>`).join("")}`;
  $("mAdd").addEventListener("click", () => { const t = $("mTitle").value.trim(), x = $("mText").value.trim(); if (!t || x.length < 40) return ($("mMsg").textContent = "Isi judul dan teks (minimal beberapa kalimat).");
    const list = Bantu.own(); list.push({ id: "my" + Date.now().toString(36), lang: $("mLang").value, title: t.slice(0, 100), text: x.slice(0, 6000), questions: [] }); Bantu.saveOwn(list); toast("Artikel tersimpan 💜"); renderMine(); });
  $("bPanel").querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => { const ta = $("bPanel").querySelector(`[data-p="${b.dataset.copy}"]`); ta.select(); try { await navigator.clipboard.writeText(ta.value); toast("Prompt disalin ✅"); } catch { toast("Salin manual: teks sudah terpilih"); } }));
  $("bPanel").querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { if (confirm("Hapus artikel ini?")) { Bantu.saveOwn(Bantu.own().filter((a) => a.id !== b.dataset.del)); renderMine(); } }));
  $("bPanel").querySelectorAll("[data-apply]").forEach((b) => b.addEventListener("click", () => {
    let o; try { o = JSON.parse(extractJson($("bPanel").querySelector(`[data-r="${b.dataset.apply}"]`).value)); } catch { return toast("Balasan bukan JSON yang valid"); }
    const list = Bantu.own(), a = list.find((x) => x.id === b.dataset.apply); if (!a) return;
    if (typeof o.terjemahan === "string") a.terjemahan = o.terjemahan.slice(0, 6000);
    if (Array.isArray(o.kata)) a.kata = o.kata.filter((k) => k && k.w && k.id).slice(0, 20).map((k) => ({ w: String(k.w), id: String(k.id) }));
    if (Array.isArray(o.questions)) a.questions = o.questions.filter((q) => q && q.q && Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length).slice(0, 10).map((q) => ({ q: String(q.q), options: q.options.map(String).slice(0, 5), answer: q.answer, explanation: String(q.explanation || "") }));
    Bantu.saveOwn(list); toast("Artikel dilengkapi ✨ Periksa hasilnya"); renderMine();
  }));
}

function renderTips() {
  $("bPanel").innerHTML = `<div class="two-col"><div class="card"><h2>Tips SNBT</h2><ul class="stack" style="padding-left:18px;list-style:disc">${TIPS_SNBT.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
    <div class="card"><h2>Ide Refreshing</h2><ul class="stack" style="padding-left:18px;list-style:disc">${REFRESHING.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div>`;
}

function render() {
  tabs();
  if (tab === "vocab") renderVocab(); else if (tab === "tips") renderTips(); else if (tab === "mine") renderMine(); else renderArticle();
}
render();
