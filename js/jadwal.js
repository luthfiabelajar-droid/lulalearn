// Lulastudy – Jadwal Belajar (mingguan + checklist harian)
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
let weekOffset = 0;
let selected = Lula.dateKey();

function weekDates() { return Lula.plan.week(Lula.addDays(new Date(), weekOffset * 7)); }

function render() {
  const wk = weekDates();
  if (!wk.includes(selected)) selected = wk.includes(Lula.dateKey()) ? Lula.dateKey() : wk[0];
  const fmt = (k) => Lula.parseKey(k).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  $("weekRange").textContent = `${fmt(wk[0])} – ${fmt(wk[6])}`;

  $("dayTabs").innerHTML = wk.map((k) => {
    const p = Lula.plan.progress(k), dow = Lula.parseKey(k).getDay();
    return `<button class="chip ${k === selected ? "on" : ""}" data-k="${k}" type="button">${DAYS[dow]} ${Lula.parseKey(k).getDate()} · ${p.done}/${p.count}${k === Lula.dateKey() ? " ⭐" : ""}</button>`;
  }).join("");
  $("dayTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { selected = b.dataset.k; render(); }));

  const tasks = Lula.plan.tasksFor(selected), done = Lula.plan.doneList(selected), p = Lula.plan.progress(selected);
  $("dayTitle").textContent = Lula.parseKey(selected).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
  $("dayTime").textContent = `≈ ${p.total} menit`;
  $("dayBar").style.width = `${(p.done / p.count) * 100}%`;
  $("dayInfo").textContent = `${p.done}/${p.count} kegiatan selesai · ${p.spent} dari ${p.total} menit`;
  $("dayList").innerHTML = "";
  tasks.forEach((t) => {
    const li = document.createElement("li");
    li.innerHTML = `<label class="${done.includes(t.id) ? "done" : ""}"><input type="checkbox" ${done.includes(t.id) ? "checked" : ""} />
      <span>${esc(t.label)}</span>${t.prio ? '<em class="tag">Prioritas</em>' : ""}<em class="time">${t.min}′</em></label>
      <a href="../${t.href}" style="margin-left:46px">Buka →</a>`;
    li.querySelector("input").addEventListener("change", () => { Lula.plan.toggle(selected, t.id); render(); });
    $("dayList").appendChild(li);
  });
}
$("prevWeek").addEventListener("click", () => { weekOffset--; render(); });
$("nextWeek").addEventListener("click", () => { weekOffset++; render(); });
render();
