// Lulastudy – Target Harian: target soal/menit/materi, progres nyata, dan tantangan pengganti
const today = Lula.dateKey();

function meter(label, val, goal, unit) {
  const pct = goal ? Math.min(100, Math.round((val / goal) * 100)) : 100;
  return `<div class="meter ${pct >= 100 ? "ok" : ""}"><div class="meter-top"><span>${label}</span><span>${val}/${goal} ${unit}</span></div>
    <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div></div>`;
}

function render() {
  const p = Lula.profile.get(), d = Lula.stats.day(today);
  $("tMeters").innerHTML = meter("Soal", d.soal, p.goalSoal, "soal") + meter("Waktu belajar", d.menit, p.goalMenit, "menit") +
    (p.goalMateri ? meter("Bab materi", d.materi, p.goalMateri, "bab") : "");
  $("gSoal").value = p.goalSoal; $("gMenit").value = p.goalMenit; $("gMateri").value = p.goalMateri;

  // Tantangan pengganti: realistis, dihitung dari sisa target
  const sisaSoal = Math.max(0, p.goalSoal - d.soal), sisaMenit = Math.max(0, p.goalMenit - d.menit);
  const box = $("replaceBox");
  if (!sisaSoal && !sisaMenit) {
    box.innerHTML = `<h2 class="section-title">Target tercapai! 🎉</h2><p>Kerja bagus hari ini. Istirahat yang cukup ya, Lula bangga padamu 💜</p>`;
  } else {
    const miniSoal = Math.min(sisaSoal, Math.max(5, Math.ceil(sisaSoal / 2)));
    const miniMenit = Math.min(sisaMenit, Math.max(10, Math.ceil(sisaMenit / 3)));
    const hour = new Date().getHours();
    box.innerHTML = `<h2 class="section-title">${hour >= 18 ? "Belum sempat? Ini versi ringannya 🌷" : "Sisa target hari ini"}</h2>
      <p class="muted">Sisa: ${sisaSoal} soal dan ${sisaMenit} menit. Tidak harus langsung penuh, mulai dari yang kecil:</p>
      <ul class="stack" style="padding-left:18px;list-style:disc">
        ${sisaSoal ? `<li>Kerjakan <b>${miniSoal} soal</b> saja (±${miniSoal * 1.5} menit). Sisanya boleh dicicil besok.</li>` : ""}
        ${sisaMenit ? `<li>Satu sesi <b>fokus ${miniMenit} menit</b> tanpa gangguan.</li>` : ""}
        <li>Ulang <b>3 soal yang pernah salah</b> (cepat, tapi efektif).</li>
      </ul>
      <div class="btn-row"><a class="btn small" href="latihan.html?n=${miniSoal}">Mulai ${miniSoal} soal</a><a class="btn secondary small" href="fokus.html">Fokus ${miniMenit} menit</a></div>`;
  }

  const done = Lula.read(Lula.KEYS.days, { days: {} }).days[today] || [];
  $("tList").innerHTML = "";
  LULA_CONFIG.dailyTargets.forEach((t) => {
    const ok = done.includes(t.id), li = document.createElement("li");
    li.innerHTML = `<label class="${ok ? "done" : ""}"><input type="checkbox" ${ok ? "checked" : ""} /><span>${esc(t.label)}</span>${t.tag ? `<em class="tag">${t.tag}</em>` : ""}</label>`;
    li.querySelector("input").addEventListener("change", (e) => {
      const data = Lula.read(Lula.KEYS.days, { days: {} }), a = data.days[today] || [], i = a.indexOf(t.id);
      if (e.target.checked && i === -1) a.push(t.id);
      if (!e.target.checked && i > -1) a.splice(i, 1);
      data.days[today] = a; Lula.write(Lula.KEYS.days, data); render();
    });
    $("tList").appendChild(li);
  });
}

$("goalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const soal = parseInt($("gSoal").value, 10), menit = parseInt($("gMenit").value, 10), materi = parseInt($("gMateri").value, 10);
  if (!(soal >= 1 && soal <= 500)) return ($("gMsg").textContent = "Target soal harus 1–500.");
  if (!(menit >= 5 && menit <= 720)) return ($("gMsg").textContent = "Target menit harus 5–720.");
  if (!(materi >= 0 && materi <= 10)) return ($("gMsg").textContent = "Target bab harus 0–10.");
  Lula.profile.save({ goalSoal: soal, goalMenit: menit, goalMateri: materi });
  $("gMsg").textContent = "Target tersimpan 💜";
  render();
});
render();
