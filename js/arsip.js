// Lulastudy – Arsip Soal: lihat semua soal, tambah soal sendiri (kunci boleh kosong dulu), bantuan AI lewat salin-tempel,
// dan riwayat + evaluasi kuis harian. Web ini TIDAK terhubung ke AI mana pun; prompt disalin dan ditempel manual ke chat AI-mu.
const SUBS = LULA_CONFIG.subtests, LET = ["A", "B", "C", "D", "E"], LEVELS = ["dasar", "menengah", "sulit", "hots"];
const subOf = (id) => SUBS.find((s) => s.id === id) || { name: id, emoji: "•", accent: "#999" };
const own = () => Lula.read(Lula.KEYS.custom, []);
const saveOwn = (l) => Lula.write(Lula.KEYS.custom, l);
const hk = () => Lula.read("lulastudy:harian", { cur: null, hist: {}, vocab: {}, arch: {} });
const newId = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const msg = (id, t) => { $(id).textContent = t; };

/* ---------- tab ---------- */
let tab = "arsip";
function setTab(t) {
  tab = t;
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
  document.querySelectorAll(".pane").forEach((p) => (p.hidden = p.dataset.t !== t));
  if (t === "arsip") renderArchive(); if (t === "ai") renderAiPick(); if (t === "riwayat") renderHistory();
}
document.querySelectorAll("#tabs button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.t)));

/* ---------- Arsip ---------- */
let limit = 30;
function allRows() {
  const base = Object.entries(BANK_SOAL).flatMap(([s, l]) => l.map((q) => ({ ...q, subtes: s, src: "bank" })));
  return base.concat(own().map((q) => ({ ...q, src: q.pending ? "pending" : "own" })));
}
function renderArchive() {
  const rows = allRows();
  $("sum").innerHTML = SUBS.map((s) => { const r = rows.filter((q) => q.subtes === s.id); const mine = r.filter((q) => q.src !== "bank").length;
    return `<span class="chip" style="border-color:${s.accent}">${s.emoji} ${s.name}: <b>${r.length}</b>${mine ? ` (+${mine} milikmu)` : ""}</span>`; }).join("");
  const fs = $("fSub").value, fl = $("fLvl").value, fo = $("fSrc").value, ft = $("fTxt").value.trim().toLowerCase();
  const list = rows.filter((q) => (!fs || q.subtes === fs) && (!fl || q.level === fl) && (!fo || (fo === "mine" ? q.src !== "bank" : q.src === fo)) &&
    (!ft || (q.q + " " + (q.passage || "")).toLowerCase().includes(ft)));
  $("cnt").textContent = `${list.length} soal`;
  $("list").innerHTML = list.slice(0, limit).map((q) => {
    const s = subOf(q.subtes), badge = q.src === "bank" ? "Bawaan" : q.src === "pending" ? "⏳ Belum ada kunci" : q.aiCheck ? "🤖 Dijawab AI – cek lagi" : "⭐ Soalku";
    const body = `${q.passage ? `<div class="passage" style="font-size:.9rem">${esc(q.passage)}</div>` : ""}
      <div class="options">${q.options.map((o, i) => `<div class="option ${!q.pending && i === q.answer ? "correct" : ""}"><span class="letter">${LET[i]}</span><span>${esc(o)}</span></div>`).join("")}</div>
      ${q.pending ? `<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><label>Kunci: <select data-key="${esc(q.id)}">${q.options.map((o, i) => `<option value="${i}">${LET[i]}</option>`).join("")}</select></label><input data-exp="${esc(q.id)}" placeholder="Pembahasan (boleh kosong)" style="flex:1;min-width:140px"><button class="btn small" data-setkey="${esc(q.id)}" type="button">Simpan kunci</button></div>` : `<div class="explain"><b>Pembahasan:</b> ${esc(q.explanation || "-")}</div>`}
      ${q.src !== "bank" ? `<div class="btn-row" style="margin-top:8px"><button class="btn secondary small" data-edit="${esc(q.id)}" type="button">✏️ Ubah</button><button class="btn secondary small" data-del="${esc(q.id)}" type="button">🗑️ Hapus</button></div>` : ""}`;
    return `<details class="card" style="margin:8px 0;padding:10px 14px"><summary style="cursor:pointer"><span class="chip" style="border-color:${s.accent}">${s.emoji} ${s.name}</span> <span class="chip">${esc(q.level || "menengah")}</span> <span class="muted">${esc(badge)}</span><br>${esc((q.q || "").slice(0, 110))}</summary>${body}</details>`;
  }).join("") || `<p class="muted">Tidak ada soal yang cocok dengan filter.</p>`;
  $("more").hidden = list.length <= limit;
  $("list").querySelectorAll("[data-setkey]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.setkey, d = b.closest("details"), l = own(), q = l.find((x) => x.id === id); if (!q) return;
    q.answer = +d.querySelector("select").value; q.explanation = d.querySelector("input").value.trim() || "Belum ada pembahasan."; q.pending = false; delete q.aiCheck;
    saveOwn(l); toast("Kunci tersimpan. Soal masuk ke latihan 💜"); renderArchive();
  }));
  $("list").querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { if (confirm("Hapus soal ini?")) { saveOwn(own().filter((x) => x.id !== b.dataset.del)); renderArchive(); } }));
  $("list").querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => { fillForm(own().find((x) => x.id === b.dataset.edit)); setTab("tambah"); }));
}
["fSub", "fLvl", "fSrc"].forEach((id) => $(id).addEventListener("change", () => { limit = 30; renderArchive(); }));
$("fTxt").addEventListener("input", () => { limit = 30; renderArchive(); });
$("more").addEventListener("click", () => { limit += 30; renderArchive(); });

/* ---------- Tambah / ubah soal ---------- */
let editId = null;
function fillForm(q) {
  if (!q) return; editId = q.id;
  $("aSub").value = q.subtes; $("aLvl").value = q.level || "menengah"; $("aPas").value = q.passage || ""; $("aQ").value = q.q;
  [0, 1, 2, 3, 4].forEach((i) => ($("aO" + i).value = (q.options || [])[i] || ""));
  $("aKey").value = q.pending ? "-1" : String(q.answer); $("aExp").value = q.pending ? "" : (q.explanation || ""); $("aSrc").value = q.source || "";
  $("aSave").textContent = "Simpan perubahan"; msg("aMsg", "Mengubah soal milikmu.");
}
function resetForm() { editId = null; ["aPas", "aQ", "aExp", "aSrc", "aO0", "aO1", "aO2", "aO3", "aO4"].forEach((i) => ($(i).value = "")); $("aKey").value = "-1"; $("aSave").textContent = "Simpan soal"; }
function normQ(o, forcePending) { // validasi longgar: kunci boleh kosong → pending
  if (!o || typeof o !== "object" || !SUBS.some((s) => s.id === o.subtes)) return null;
  const q = String(o.q || "").trim(), opts = (Array.isArray(o.options) ? o.options : []).map((x) => String(x).trim());
  const keep = opts.filter(Boolean); if (!q || keep.length < 2 || keep.length > 5) return null;
  let ans = Number.isInteger(o.answer) ? o.answer : -1; if (ans >= 0) { const real = opts[ans] ? keep.indexOf(opts[ans]) : -1; ans = real; }
  const pending = forcePending || ans < 0;
  return { subtes: o.subtes, level: LEVELS.includes(o.level) ? o.level : "menengah", passage: String(o.passage || "").trim().slice(0, 3000), q: q.slice(0, 1000), options: keep.map((x) => x.slice(0, 300)),
    answer: pending ? -1 : ans, pending, explanation: String(o.explanation || (pending ? "" : "Belum ada pembahasan.")).slice(0, 2000), source: String(o.source || "Koleksi pribadi").slice(0, 100), own: true };
}
$("aSub").innerHTML = SUBS.map((s) => `<option value="${s.id}">${s.emoji} ${s.name} – ${esc(s.full)}</option>`).join("");
$("aLvl").innerHTML = LEVELS.map((l) => `<option>${l}</option>`).join("");
$("aSave").addEventListener("click", () => {
  const raw = [0, 1, 2, 3, 4].map((i) => $("aO" + i).value), k = parseInt($("aKey").value, 10);
  if (k >= 0 && !raw[k].trim()) return msg("aMsg", "Pilihan untuk kunci jawaban tidak boleh kosong.");
  const q = normQ({ subtes: $("aSub").value, level: $("aLvl").value, passage: $("aPas").value, q: $("aQ").value, options: raw, answer: k, explanation: $("aExp").value, source: $("aSrc").value });
  if (!q) return msg("aMsg", "Isi pertanyaan dan minimal 2 pilihan jawaban.");
  const l = own();
  if (editId) { const i = l.findIndex((x) => x.id === editId); if (i >= 0) l[i] = { ...l[i], ...q }; } else l.push({ ...q, id: newId() });
  if (!saveOwn(l)) return msg("aMsg", "Gagal menyimpan (penyimpanan browser penuh?).");
  msg("aMsg", q.pending ? "Tersimpan ⏳ tanpa kunci. Isi kuncinya nanti di Arsip, atau minta bantuan AI di tab 🤖." : "Soal tersimpan 💜"); editId = null; resetForm();
});
$("aReset").addEventListener("click", resetForm);
$("jImport").addEventListener("click", () => {
  let arr; try { arr = JSON.parse(extractJson($("jBox").value)); } catch { return msg("jMsg", "Format JSON tidak valid."); }
  if (!Array.isArray(arr)) return msg("jMsg", "JSON harus berupa daftar [ ... ]");
  const ok = arr.slice(0, 200).map((o) => normQ(o)).filter(Boolean); if (!ok.length) return msg("jMsg", "Tidak ada soal valid.");
  const l = own(); ok.forEach((q) => l.push({ ...q, id: newId() })); saveOwn(l); $("jBox").value = "";
  msg("jMsg", `${ok.length} soal masuk Arsip${ok.length < arr.length ? `, ${arr.length - ok.length} dilewati` : ""}. ${ok.some((q) => q.pending) ? "Yang belum punya kunci berstatus ⏳." : ""}`);
});

/* ---------- Bantuan AI (salin-tempel) ---------- */
function extractJson(t) { const m = String(t).replace(/```(?:json)?/gi, "").match(/\[[\s\S]*\]/); return m ? m[0] : t; }
async function copy(id, msgId) { const el = $(id); el.select(); try { await navigator.clipboard.writeText(el.value); msg(msgId, "Prompt disalin ✅ Tempel ke chat AI-mu."); } catch { document.execCommand && document.execCommand("copy"); msg(msgId, "Teks sudah terpilih. Salin manual (tekan lama → Salin)."); } }
function renderAiPick() {
  const pend = own().filter((q) => q.pending);
  $("aiPick").innerHTML = pend.length ? pend.map((q) => `<label class="row" style="gap:8px;align-items:flex-start;margin:6px 0"><input type="checkbox" data-pid="${esc(q.id)}" checked> <span>${subOf(q.subtes).emoji} ${esc(q.q.slice(0, 90))}</span></label>`).join("") : `<p class="muted">Belum ada soal tanpa kunci. Tambahkan soal dengan kunci "Belum tahu" di tab ➕, lalu kembali ke sini.</p>`;
  $("aiPick").querySelectorAll("input").forEach((c) => c.addEventListener("change", buildAnswerPrompt)); buildAnswerPrompt();
}
function buildAnswerPrompt() {
  const ids = [...document.querySelectorAll("#aiPick [data-pid]:checked")].map((c) => c.dataset.pid), qs = own().filter((q) => ids.includes(q.id));
  const data = qs.map((q) => ({ id: q.id, subtes: subOf(q.subtes).name, bacaan: q.passage || undefined, pertanyaan: q.q, pilihan: q.options.map((o, i) => `${LET[i]}. ${o}`) }));
  $("pAns").value = qs.length ? `Kamu tutor persiapan SNBT. Jawab soal-soal pilihan ganda berikut dengan teliti. Jika ragu atau soal ambigu, tetap pilih yang paling mungkin dan jelaskan keraguanmu di pembahasan.\n\nBalas HANYA dengan JSON array tanpa teks lain, bentuk:\n[{"id":"<id soal>","answer":<nomor pilihan mulai 0, A=0>,"explanation":"<pembahasan singkat dalam Bahasa Indonesia>"}]\n\nSoal:\n${JSON.stringify(data, null, 1)}` : "";
}
$("pAnsCopy").addEventListener("click", () => copy("pAns", "aiMsg"));
$("rApply").addEventListener("click", () => {
  let arr; try { arr = JSON.parse(extractJson($("rBox").value)); } catch { return msg("aiMsg", "Balasan AI bukan JSON yang valid. Minta AI mengulang dengan JSON saja."); }
  if (!Array.isArray(arr)) return msg("aiMsg", "Balasan harus berupa daftar [ ... ].");
  const l = own(); let n = 0;
  arr.forEach((r) => { const q = l.find((x) => x.id === r.id && x.pending); if (q && Number.isInteger(r.answer) && r.answer >= 0 && r.answer < q.options.length) { q.answer = r.answer; q.explanation = String(r.explanation || "Dijawab AI.").slice(0, 2000); q.pending = false; q.aiCheck = true; n++; } });
  saveOwn(l); $("rBox").value = ""; msg("aiMsg", n ? `${n} soal dijawab AI ✅ Statusnya "cek lagi": AI bisa salah, periksa kuncinya di Arsip.` : "Tidak ada id yang cocok. Pastikan balasan memakai id yang sama."); renderAiPick();
});
$("gSub").innerHTML = SUBS.map((s) => `<option value="${s.id}">${s.emoji} ${s.name} – ${esc(s.full)}</option>`).join("");
$("gLvl").innerHTML = LEVELS.map((l) => `<option>${l}</option>`).join("");
function buildGenPrompt() {
  const s = subOf($("gSub").value), n = Math.max(1, Math.min(15, +$("gN").value || 5)), topik = $("gTopik").value.trim();
  $("pGen").value = `Buatkan ${n} soal pilihan ganda ORISINAL level ${$("gLvl").value} untuk subtes ${s.name} (${s.full}) persiapan SNBT${topik ? `, topik: ${topik}` : ""}. Tiap soal 5 pilihan (A–E), satu jawaban benar, dan pembahasan singkat Bahasa Indonesia. Jangan menyalin soal resmi.${["lbe"].includes(s.id) ? " Teks dan soal dalam Bahasa Inggris, pembahasan boleh Bahasa Indonesia." : ""}${["lbi", "pbm", "lbe"].includes(s.id) ? " Sertakan bacaan pada field \"passage\"." : ""}\n\nBalas HANYA dengan JSON array tanpa teks lain, bentuk:\n[{"subtes":"${s.id}","level":"${$("gLvl").value}","passage":"","q":"...","options":["...","...","...","...","..."],"answer":0,"explanation":"..."}]\nanswer = nomor pilihan benar mulai 0 (A=0).`;
}
["gSub", "gLvl", "gN", "gTopik"].forEach((id) => $(id).addEventListener("input", buildGenPrompt)); buildGenPrompt();
$("pGenCopy").addEventListener("click", () => copy("pGen", "genMsg"));
$("gImport").addEventListener("click", () => {
  let arr; try { arr = JSON.parse(extractJson($("gBox").value)); } catch { return msg("genMsg", "Balasan bukan JSON yang valid."); }
  if (!Array.isArray(arr)) return msg("genMsg", "Balasan harus berupa daftar [ ... ].");
  const ok = arr.slice(0, 50).map((o) => normQ({ ...o, source: "Dibuat AI (periksa lagi)" })).filter(Boolean); if (!ok.length) return msg("genMsg", "Tidak ada soal valid.");
  const l = own(); ok.forEach((q) => l.push({ ...q, aiCheck: !q.pending, id: newId() })); saveOwn(l); $("gBox").value = "";
  msg("genMsg", `${ok.length} soal ditambahkan ke Arsip. Periksa kuncinya dulu, AI bisa salah.`);
});

/* ---------- Riwayat & evaluasi kuis harian ---------- */
function renderHistory() {
  const h = hk(), arch = h.arch || {}, dates = Object.keys(h.hist || {}).sort().reverse();
  const done = dates.length, avg = done ? Math.round(dates.reduce((a, d) => a + (h.hist[d][0] / Math.max(1, h.hist[d][1])) * 100, 0) / done) : 0;
  $("hSum").innerHTML = `<div class="count-trio"><div><b>${done}</b><span>hari selesai</span></div><div><b>${avg}%</b><span>rata-rata benar</span></div><div><b>${Lula.read(Lula.KEYS.wrong, []).length}</b><span>soal perlu diulang</span></div></div>`;
  $("hList").innerHTML = dates.length ? dates.map((d) => {
    const [c, t] = h.hist[d], a = arch[d];
    const detail = a ? a.qids.map((id, i) => { const q = Lula.findQuestion(id); if (!q) return ""; const mine = a.answers[id], ok = mine === q.answer;
      return `<div class="review-item"><b>${i + 1}. ${subOf(q.subtes).name}</b> ${ok ? "✅" : "❌"}<br>${q.passage ? `<span class="muted">${esc(q.passage.slice(0, 140))}…</span><br>` : ""}${esc(q.q)}<br>
      <span class="muted">Jawabanmu: ${mine !== undefined ? LET[mine] + ". " + esc(q.options[mine]) : "-"} · Kunci: ${LET[q.answer]}. ${esc(q.options[q.answer])}</span><br><i>${esc(q.explanation || "")}</i></div>`; }).join("") : `<p class="muted">Rincian soal hanya tersimpan untuk kuis yang diselesaikan setelah fitur arsip ada.</p>`;
    return `<details class="card" style="margin:8px 0;padding:10px 14px"><summary style="cursor:pointer"><b>${Lula.parseKey(d).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}</b> · skor <b>${c}/${t}</b> (${Math.round((c / Math.max(1, t)) * 100)}%)</summary>${detail}
      <label class="muted">Catatan evaluasi (apa yang salah & rencana perbaikan)</label><textarea data-note="${d}" rows="2" style="width:100%">${esc((a && a.note) || "")}</textarea></details>`;
  }).join("") : `<p class="muted">Belum ada kuis harian yang selesai. Kerjakan di halaman <a href="harian.html">Hari Ini</a>.</p>`;
  $("hList").querySelectorAll("textarea[data-note]").forEach((t) => t.addEventListener("change", () => { const s = hk(); s.arch = s.arch || {}; s.arch[t.dataset.note] = { ...(s.arch[t.dataset.note] || { qids: [], answers: {} }), note: t.value }; Lula.write("lulastudy:harian", s); toast("Catatan tersimpan"); }));
}

$("fSub").innerHTML = `<option value="">Semua subtes</option>` + SUBS.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
$("fLvl").innerHTML = `<option value="">Semua level</option>` + LEVELS.map((l) => `<option>${l}</option>`).join("");
setTab(location.hash.slice(1) || "arsip");
