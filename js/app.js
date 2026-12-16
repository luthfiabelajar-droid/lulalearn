// Lulastudy – Dashboard

const today = Lula.dateKey();

/* ---------- Checklist target harian (disimpan di Lula.KEYS.days) ---------- */
function loadDays() { return Lula.read(Lula.KEYS.days, { days: {} }); }
function todayDone() { return loadDays().days[today] || []; }
function toggleTarget(id, checked) {
  const data = loadDays();
  const arr = data.days[today] || [];
  const i = arr.indexOf(id);
  if (checked && i === -1) arr.push(id);
  if (!checked && i > -1) arr.splice(i, 1);
  data.days[today] = arr;
  Lula.write(Lula.KEYS.days, data);
  renderAll();
}

/* ---------- Sapaan, jam, countdown ---------- */
function renderGreeting() {
  const h = new Date().getHours();
  const sapa = h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
  $("greeting").textContent = `${sapa}, ${Lula.profile.get().name}!`;
  $("today").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const m = LULA_CONFIG.motivations;
  $("motivation").textContent = m[new Date().getDate() % m.length];
}
function tickClock() {
  $("clock").textContent = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).replace(/\./g, ":");
}
function renderCountdown() {
  const diff = new Date(Lula.profile.get().snbtDate) - new Date();
  $("countdown").textContent = diff > 0 ? Math.ceil(diff / 86400000) : "0";
}

/* ---------- Meter progres hari ini ---------- */
function meter(label, val, goal, unit) {
  const pct = Math.min(100, Math.round((val / goal) * 100));
  return `<div class="meter ${pct >= 100 ? "ok" : ""}"><div class="meter-top"><span>${label}</span><span>${val}/${goal} ${unit}</span></div>
    <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div></div>`;
}
function renderMeters() {
  const p = Lula.profile.get(), d = Lula.stats.day(today);
  $("meters").innerHTML = meter("Soal dikerjakan", d.soal, p.goalSoal, "soal") + meter("Waktu belajar", d.menit, p.goalMenit, "menit") +
    (p.goalMateri > 0 ? meter("Bab materi", d.materi, p.goalMateri, "bab") : "");
}

/* ---------- Jadwal hari ini ---------- */
function renderPlan() {
  const tasks = Lula.plan.tasksFor(today), done = Lula.plan.doneList(today), pr = Lula.plan.progress(today);
  $("planBar").style.width = `${(pr.done / pr.count) * 100}%`;
  $("planInfo").textContent = `${pr.done}/${pr.count} kegiatan · ${pr.spent}/${pr.total} menit (estimasi)`;
  const ul = $("planList");
  ul.innerHTML = "";
  tasks.forEach((t) => {
    const li = document.createElement("li");
    li.innerHTML = `<label class="${done.includes(t.id) ? "done" : ""}"><input type="checkbox" ${done.includes(t.id) ? "checked" : ""} />
      <span>${esc(t.label)}</span><em class="time">${t.min}′</em></label>`;
    li.querySelector("input").addEventListener("change", () => { Lula.plan.toggle(today, t.id); renderAll(); });
    ul.appendChild(li);
  });
}

/* ---------- Target harian ---------- */
function renderTargets() {
  const done = todayDone(), list = $("targetList");
  list.innerHTML = "";
  LULA_CONFIG.dailyTargets.forEach((t) => {
    const ok = done.includes(t.id);
    const li = document.createElement("li");
    li.innerHTML = `<label class="${ok ? "done" : ""}"><input type="checkbox" ${ok ? "checked" : ""} />
      <span>${esc(t.label)}</span>${t.tag ? `<em class="tag">${t.tag}</em>` : ""}</label>`;
    li.querySelector("input").addEventListener("change", (e) => toggleTarget(t.id, e.target.checked));
    list.appendChild(li);
  });
  const total = LULA_CONFIG.dailyTargets.length;
  $("doneCount").textContent = `${done.length}/${total} target selesai`;
  $("progressBar").style.width = `${(done.length / total) * 100}%`;
}

/* ---------- Statistik ringkas ---------- */
function renderStats() {
  const lv = Lula.stats.level();
  $("streak").textContent = Lula.stats.streak();
  $("xpTotal").textContent = lv.xp.toLocaleString("id-ID");
  $("tierKick").textContent = `TINGKAT ${lv.lv}: ${Lula.stats.levelTitle(lv.lv).toUpperCase()}`;
  $("tierTitle").textContent = Lula.stats.levelTitle(lv.lv);
  $("tierXp").textContent = `${lv.xp.toLocaleString("id-ID")} / ${lv.next.toLocaleString("id-ID")} XP`;
  $("tierBar").style.width = `${lv.pct}%`;
}

/* ---------- Target kampus + tryout ---------- */
function renderCampus() {
  const p = Lula.profile.get(), a = Lula.tryout.analyze();
  $("dCampus").textContent = p.campus || "Atur kampus impianmu";
  $("dProdi").textContent = p.prodi || "Isi kampus, program studi, dan target skor di halaman Skor";
  $("dTarget").textContent = p.targetSkor || "–";
  const proj = a ? (a.exam ?? a.next ?? a.last) : null;
  $("dProj").textContent = proj === null ? "–" : proj;
  $("dProjLbl").textContent = a ? (a.exam ? "Proyeksi skor saat ujian" : a.next ? "Prediksi tryout berikutnya" : "Skor tryout terakhir") : "Proyeksi (butuh tryout)";
  $("dBar").style.width = `${a && a.pct !== null ? a.pct : 0}%`;
}
function renderTryout() {
  const a = Lula.tryout.analyze(), box = $("dTry");
  if (!a) { box.innerHTML = `<div class="empty">Belum ada tryout tercatat. <a class="link" href="pages/skor.html">Catat skor pertamamu →</a></div>`; return; }
  const d = a.prev === null ? null : a.last - a.prev, last = a.list[a.n - 1];
  box.innerHTML = `<div class="row between"><div><span class="big-num">${a.last}</span> <span class="muted">/ ${a.target || a.max}</span></div>
    ${d === null ? "" : `<span class="delta ${d >= 0 ? "up" : "down"}">${d >= 0 ? "↑" : "↓"} ${Math.abs(d)}</span>`}</div>
    <p class="muted">${esc(last.name || "Tryout")} · ${last.d}${last.correct != null ? ` · benar ${last.correct}/${last.soal}` : ""}</p>
    ${Charts.line(a.list.slice(-6).map((e) => ({ label: e.d.slice(5), value: e.total + (e.offset || 0) })), { target: a.target || 0 })}
    <div class="chips">${a.subs.filter((s) => s.delta !== null).map((s) => `<span class="delta ${s.delta >= 0 ? "up" : "down"}">${s.name} ${s.delta >= 0 ? "↑" : "↓"}${Math.abs(s.delta)}</span>`).join("")}</div>`;
}
function renderHarian() {
  const h = Lula.read("lulastudy:harian", { cur: null, hist: {}, vocab: {} }), t = Lula.dateKey();
  const q = h.cur && h.cur.date === t && h.cur.done, v = h.vocab && h.vocab[t] && h.vocab[t].done;
  const n = (q ? 1 : 0) + (v ? 1 : 0);
  $("hrText").textContent = q && v ? "Kuis & kosakata hari ini selesai 🎉" : "Kuis 7 subtes + 5 kosakata menunggumu";
  $("hrSub").textContent = `${n}/2 selesai · ditambah 2 bacaan harian`;
}
function renderFlash() {
  const c = Lula.srs.counts("semua"), n = c.ulang + c.due + c.baru;
  $("fcText").textContent = n ? `${n} kartu menunggu hari ini` : "Tidak ada kartu jatuh tempo hari ini";
  $("fcSub").textContent = `Besok: ${c.tomorrow} kartu`;
}
function renderCalMini() {
  const now = new Date(), c = Charts.calendar(now.getFullYear(), now.getMonth(), (k) => Lula.stats.day(k).menit);
  $("calTitle").textContent = now.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  $("calBody").innerHTML = c.html; $("calLegend").innerHTML = Charts.calLegend; $("calTotal").textContent = `Bulan ini: ${Charts.dur(c.total * 60)}`;
  const [a, z] = Lula.stats.rangeKeys("hari"), tm = Lula.stats.timeBySubtes(a, z);
  const items = LULA_CONFIG.subtests.map((s) => ({ label: s.name, value: tm[s.id], color: s.accent })).concat([{ label: "Umum", value: tm.umum, color: "#9aa0b4" }]);
  const tot = items.reduce((x, i) => x + i.value, 0);
  $("dayDonut").innerHTML = tot ? `<div class="donut-wrap">${Charts.donut(items, Charts.hm(tot), "jam:menit")}${Charts.legend(items, Charts.hm)}</div>` : `<div class="empty">Belum ada waktu belajar hari ini. <a class="link" href="pages/fokus.html">Mulai timer →</a></div>`;
}

function renderSummary() {
  const t = Lula.stats.totals(), wrong = Lula.read(Lula.KEYS.wrong, []).length;
  $("summary").innerHTML = `
    <div class="mini"><strong>${t.soal}</strong><small>soal dikerjakan</small></div>
    <div class="mini"><strong>${t.akurasi === null ? "–" : t.akurasi + "%"}</strong><small>akurasi</small></div>
    <div class="mini"><strong>${t.menit}</strong><small>menit belajar</small></div>
    <div class="mini"><strong>${wrong}</strong><small>soal perlu diulang</small></div>`;
  const last = Lula.log.all().filter((e) => Lula.stats.isSoal(e)).slice(-3).reverse();
  const box = $("lastSessions");
  if (!last.length) {
    box.innerHTML = `<div class="empty">Belum ada latihan. <a class="link" href="pages/latihan.html">Mulai sesi pertamamu →</a></div>`;
    return;
  }
  box.innerHTML = last.map((e) => {
    const sub = LULA_CONFIG.subtests.find((s) => s.id === e.subtes);
    const pct = Math.round((e.correct / e.total) * 100);
    return `<div class="row between"><span>${sub ? sub.emoji + " " + sub.name : "📝"} · ${e.d}</span><span class="pill ${pct >= 70 ? "sage" : "pink"}">${e.correct}/${e.total} (${pct}%)</span></div>`;
  }).join("") + (wrong ? `<a class="btn small" href="pages/latihan.html?mode=retry" style="text-align:center">Ulang ${wrong} soal salah</a>` : "");
}

/* ---------- Kartu subtes ---------- */
function renderSubtests() {
  const grid = $("subtestGrid");
  LULA_CONFIG.subtests.forEach((s) => {
    const n = Lula.allQuestions(s.id).length;
    const a = document.createElement("a");
    a.className = "card subtest";
    a.style.background = s.color;
    a.href = `pages/latihan.html?subtes=${s.id}`;
    a.innerHTML = `<div class="emoji">${s.emoji}</div><h3>${s.name}</h3><p>${s.full}</p><span class="soon">${n} soal</span>`;
    grid.appendChild(a);
  });
}

$("resetBtn").addEventListener("click", () => {
  const data = loadDays();
  data.days[today] = [];
  Lula.write(Lula.KEYS.days, data);
  renderAll();
});

function renderAll() {
  renderMeters(); renderPlan(); renderTargets(); renderStats(); renderSummary();
  renderCampus(); renderTryout(); renderFlash(); renderHarian(); renderCalMini();
}

renderGreeting();
tickClock();
setInterval(tickClock, 1000);
renderCountdown();
Lula.mascot.mount($("mascot"), "happy");
renderSubtests();
renderAll();
