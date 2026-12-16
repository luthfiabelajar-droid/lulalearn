// Lulastudy – Skor Tryout: target kampus, catatan skor, tren, prediksi kasar, per subtes, insight
const SUBS = LULA_CONFIG.subtests;
const fmtD = (k) => Lula.parseKey(k).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const kv = (v, label, extra = "") => `<div class="mini"><strong>${v}</strong>${extra ? `<em>${extra}</em>` : ""}<small style="display:block">${label}</small></div>`;

function renderTarget() {
  const p = Lula.profile.get();
  $("tCampus").textContent = p.campus || "Belum diatur";
  $("tProdi").textContent = p.prodi || "Isi kampus dan program studi impianmu di bawah";
  $("tTarget").textContent = p.targetSkor || "–";
  $("fCampus").value = p.campus; $("fProdi").value = p.prodi; $("fTarget").value = p.targetSkor || ""; $("fMax").value = p.maxSkor;
}

function render() {
  renderTarget();
  const a = Lula.tryout.analyze();
  if (!a) {
    $("sStats").innerHTML = `<div class="empty" style="grid-column:1/-1">Belum ada tryout tercatat. Catat skor tryout pertamamu di bawah untuk melihat tren dan prediksi.</div>`;
    $("sChart").innerHTML = ""; $("sSubs").innerHTML = ""; $("sInsights").innerHTML = ""; $("sHistory").innerHTML = ""; $("sBar").style.width = "0"; $("sBarTxt").textContent = "";
    $("sPred").textContent = "–";
    return;
  }
  const rng = (r) => (r ? `${r[0]}–${r[1]}` : "");
  $("sPred").innerHTML = a.next ? `${a.next} <small>± ${Math.round(a.sigma ?? a.max * 0.05)} · target ${a.target || "–"}</small>` : `${a.last} <small>(skor terakhir)</small>`;
  $("sStats").innerHTML =
    kv(a.last, "Tryout terakhir") + kv(a.avg5, "Rata-rata 5 terakhir") +
    kv(a.slope === null ? "–" : (a.slope >= 0 ? "+" : "") + (Math.round(a.slope * 10) / 10), "Tren per tryout") +
    kv(a.next ?? "–", "Prediksi tryout berikutnya", a.next ? `(${rng(a.nextRange)})` : "min. 3 tryout") +
    kv(a.gap === null ? "–" : (a.gap >= 0 ? "+" : "") + a.gap, "Jarak ke target") +
    kv(a.exam ?? "–", "Proyeksi hari ujian", a.exam ? `(${rng(a.examRange)})` : "min. 3 tryout, rentang ≥ 7 hari") +
    kv(a.best, "Skor terbaik") + kv(a.worst, "Skor terendah") +
    kv(a.sigma === null ? "–" : "±" + Math.round(a.sigma), "Naik-turun dari tren") + kv(a.conf, "Keyakinan prediksi");
  $("sBar").style.width = `${a.pct ?? 0}%`;
  $("sBarTxt").textContent = a.target ? `Skor terakhir menuju target: ${a.pct}%` : "Isi target skor untuk melihat progres";

  $("sChart").innerHTML = Charts.line(a.list.map((e) => ({ label: fmtD(e.d), value: e.total + (e.offset || 0) })), { target: a.target || 0 });

  $("sSubs").innerHTML = a.subs.map((s) => s.vals.length ? `<div class="sub-row"><span class="pill" style="color:${s.accent}">${s.name}</span>${Charts.spark(s.vals.slice(-6), s.accent)}<span>${s.last}</span>
    ${s.delta === null ? "<span></span>" : `<span class="delta ${s.delta >= 0 ? "up" : "down"}">${s.delta >= 0 ? "↑" : "↓"}${Math.abs(s.delta)}</span>`}</div>` : "").join("") || `<div class="empty">Isi skor per subtes saat mencatat tryout untuk melihat grafik per subtes.</div>`;

  $("sInsights").innerHTML = a.insights.map(([c, t]) => `<div class="insight ${c}">${esc(t)}</div>`).join("") +
    `<p class="muted">Prediksi adalah ekstrapolasi garis tren dari skor yang kamu catat. Ini perkiraan kasar, bukan jaminan hasil asli.</p>`;

  $("sHistory").innerHTML = a.list.slice().reverse().map((e) => `<div class="row between"><span><b>${esc(e.name || "Tryout")}</b> · ${fmtD(e.d)}${e.correct != null ? ` · benar ${e.correct}/${e.soal}` : ""}${e.offset ? ` · koreksi ${e.offset > 0 ? "+" : ""}${e.offset}` : ""}${e.note ? ` · ${esc(e.note)}` : ""}</span>
    <span><span class="pill">${e.total}</span> <button class="chip" data-id="${esc(e.id)}" type="button">Hapus</button></span></div>`).join("");
  $("sHistory").querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => { if (confirm("Hapus catatan tryout ini?")) { Lula.tryout.remove(b.dataset.id); render(); } }));
}

$("targetForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = parseInt($("fTarget").value, 10) || 0, m = parseInt($("fMax").value, 10) || 1000;
  if (t < 0 || m < 100 || m > 100000 || (t && t > m)) return ($("tMsg").textContent = "Target tidak boleh melebihi skor maksimal.");
  Lula.profile.save({ campus: $("fCampus").value.trim().slice(0, 80), prodi: $("fProdi").value.trim().slice(0, 80), targetSkor: t, maxSkor: m });
  $("tMsg").textContent = "Target tersimpan 💜"; render();
});

// Form catat tryout
$("subInputs").innerHTML = SUBS.map((s) => `<label class="field">${s.name}<input id="sc-${s.id}" type="number" min="0" inputmode="numeric" placeholder="opsional" /></label>`).join("");
$("xDate").value = Lula.dateKey();
$("tryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const max = Lula.profile.get().maxSkor, subs = {};
  SUBS.forEach((s) => { const v = parseFloat($("sc-" + s.id).value); if (!isNaN(v)) subs[s.id] = Math.round(v); });
  let total = parseFloat($("xTotal").value), msg = "";
  const sv = Object.values(subs);
  if (isNaN(total) && sv.length) { total = Math.round(sv.reduce((a, b) => a + b, 0) / sv.length); msg = " (total = rata-rata skor subtes)"; }
  if (isNaN(total) || total < 0 || total > max) return ($("xMsg").textContent = `Isi skor total antara 0 dan ${max}.`);
  if (sv.some((v) => v < 0 || v > max)) return ($("xMsg").textContent = `Skor subtes harus 0–${max}.`);
  const soal = parseInt($("xSoal").value, 10), correct = parseInt($("xCorrect").value, 10);
  if (!isNaN(soal) && !isNaN(correct) && correct > soal) return ($("xMsg").textContent = "Jumlah benar tidak boleh melebihi jumlah soal.");
  Lula.tryout.add({ d: $("xDate").value || Lula.dateKey(), name: $("xName").value.trim().slice(0, 60) || "Tryout", total: Math.round(total), subs,
    soal: isNaN(soal) ? undefined : soal, correct: isNaN(correct) ? undefined : correct, offset: parseInt($("xOffset").value, 10) || 0, note: $("xNote").value.trim().slice(0, 80) });
  Lula.log.add({ type: "tryout", total: Math.round(total) });
  $("tryForm").reset(); $("xDate").value = Lula.dateKey();
  $("xMsg").textContent = "Tryout tercatat 💜" + msg; render();
});
render();
