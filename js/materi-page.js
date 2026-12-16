// Lulastudy – halaman Materi Belajar
const MP = new URLSearchParams(location.search);
let openState = null;
let curSub = LULA_CONFIG.subtests.some((s) => s.id === MP.get("subtes")) ? MP.get("subtes") : "pk";

function learned() { return Lula.read(Lula.KEYS.materi, {}); }
function toggleBab(id) {
  openState = [...document.querySelectorAll(".bab")].map((d) => d.open);
  const m = learned();
  if (m[id]) delete m[id]; else m[id] = Lula.dateKey();
  Lula.write(Lula.KEYS.materi, m);
  render();
}

function renderTabs() {
  const l = learned();
  $("subTabs").innerHTML = LULA_CONFIG.subtests.map((s) => {
    const bab = LULA_MATERI[s.id].bab, n = bab.filter((b) => l[b.id]).length;
    return `<button class="chip ${s.id === curSub ? "on" : ""}" data-s="${s.id}" type="button">${s.emoji} ${s.name} ${n}/${bab.length}</button>`;
  }).join("");
  $("subTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { curSub = b.dataset.s; render(); }));
  const all = LULA_CONFIG.subtests.flatMap((s) => LULA_MATERI[s.id].bab);
  const n = all.filter((b) => l[b.id]).length;
  $("allBar").style.width = `${(n / all.length) * 100}%`;
  $("allInfo").textContent = `Progres belajar: ${n} dari ${all.length} bab selesai`;
}

function renderPanel() {
  const s = LULA_CONFIG.subtests.find((x) => x.id === curSub), m = LULA_MATERI[curSub], l = learned();
  const nq = Lula.allQuestions(curSub).length;
  $("subPanel").innerHTML = `
    <div class="section-head"><h2>${s.emoji} ${esc(s.full)}</h2>${m.prioritas ? '<span class="pill peach">Prioritas</span>' : ""}</div>
    ${m.bab.map((b, i) => `
      <details class="bab" ${i === 0 ? "open" : ""}>
        <summary><span>${l[b.id] ? "✅" : "📘"}</span><span>${esc(b.judul)}</span></summary>
        <div class="bab-body">
          <div><b>Ringkasan</b><br>${esc(b.ringkasan)}</div>
          <div><b>Poin penting</b><ul>${b.poin.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>
          <div class="example"><b>Contoh soal</b><br>${esc(b.contoh.soal)}<br><b>Pembahasan:</b> ${esc(b.contoh.jawab)}</div>
          <div class="tip"><b>Tips</b><br>${esc(b.tips)}</div>
          <div class="btn-row">
            <button class="btn small ${l[b.id] ? "secondary" : ""}" data-b="${b.id}" type="button">${l[b.id] ? "↩️ Tandai belum" : "✔️ Tandai sudah dipelajari"}</button>
            <a class="btn secondary small" href="latihan.html?subtes=${curSub}">Latihan ${nq} soal →</a>
          </div>
        </div>
      </details>`).join("")}`;
  $("subPanel").querySelectorAll("button[data-b]").forEach((b) => b.addEventListener("click", () => {
    const wasDone = !!learned()[b.dataset.b];
    toggleBab(b.dataset.b);
    toast(wasDone ? "Ditandai belum dipelajari" : "Bab selesai! +20 XP 🎉");
  }));
}

function render() {
  renderTabs(); renderPanel();
  if (openState) { document.querySelectorAll(".bab").forEach((d, i) => (d.open = !!openState[i])); openState = null; }
}
render();
