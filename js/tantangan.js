// Lulastudy – Tantangan, level, dan badge (semua dari aktivitas nyata)
function chal(c, link) {
  const pct = Math.min(100, Math.round((c.value / c.target) * 100));
  return `<div class="meter ${c.done ? "ok" : ""}"><div class="meter-top"><span>${c.done ? "✅" : "🎯"} ${esc(c.label)}</span><span>${Math.min(c.value, c.target)}/${c.target} ${c.unit}</span></div>
    <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>${!c.done && c.href ? `<a class="link" href="../${c.href}">Mulai →</a>` : ""}</div>`;
}
const lv = Lula.stats.level();
$("lvNum").textContent = lv.lv;
$("lvTitle").textContent = Lula.stats.levelTitle(lv.lv);
$("lvInfo").textContent = `${lv.xp} XP · ${lv.next - lv.xp} XP lagi menuju level ${lv.lv + 1}`;
$("lvBar").style.width = `${lv.pct}%`;
Lula.mascot.mount($("mascot"), "cheer");
$("daily").innerHTML = Lula.stats.dailyChallenges().map((c) => chal(c)).join("");
$("weekly").innerHTML = Lula.stats.weeklyChallenges().map((c) => chal(c)).join("");
const b = Lula.stats.badges();
$("badgeCount").textContent = `${b.filter((x) => x.ok).length}/${b.length}`;
$("badges").innerHTML = b.map((x) => `<div class="badge ${x.ok ? "on" : ""}"><div class="ico">${x.ok ? x.icon : "🔒"}</div><strong>${esc(x.name)}</strong><small>${esc(x.desc)}</small></div>`).join("");
