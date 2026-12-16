// Lulastudy – navigasi (menu atas, bottom nav di HP, sheet menu), alat tema, chip "Tersimpan", dan pengingat.
// Halaman harus punya: <body data-root="../" data-page="materi"> dan <nav id="mainNav">.
(function () {
  const MENU = [
    { id: "dashboard", label: "Dashboard", icon: "🏠", href: "index.html" },
    { id: "harian",    label: "Hari Ini",  icon: "🌟", href: "pages/harian.html" },
    { id: "materi",    label: "Materi",    icon: "📖", href: "pages/materi.html" },
    { id: "bank-soal", label: "Bank Soal", icon: "📝", href: "pages/latihan.html" },
    { id: "arsip",     label: "Arsip Soal", icon: "🗃️", href: "pages/arsip.html" },
    { id: "jadwal",    label: "Jadwal",    icon: "🗓️", href: "pages/jadwal.html" },
    { id: "target",    label: "Target",    icon: "🎯", href: "pages/target.html" },
    { id: "skor",      label: "Skor",      icon: "🏅", href: "pages/skor.html" },
    { id: "kartu",     label: "Kartu",     icon: "🗂️", href: "pages/kartu.html" },
    { id: "fokus",     label: "Timer",     icon: "⏱️", href: "pages/fokus.html" },
    { id: "evaluasi",  label: "Evaluasi",  icon: "📊", href: "pages/evaluasi.html" },
    { id: "statistik", label: "Statistik", icon: "📈", href: "pages/statistik.html" },
    { id: "tantangan", label: "Tantangan", icon: "🏆", href: "pages/tantangan.html" },
    { id: "tutor",     label: "Tanya Lula", icon: "💬", href: "pages/tutor.html" },
    { id: "panduan",   label: "Panduan",   icon: "🧭", href: "pages/panduan.html" },
    { id: "profil",    label: "Profil",    icon: "👤", href: "pages/profil.html" }
  ];
  const BOTTOM = ["dashboard", "harian", "fokus", "skor", "jadwal"];

  const root = document.body.dataset.root || "";
  const page = document.body.dataset.page;
  const nav = document.getElementById("mainNav");
  if (!nav) return;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

  /* ----- Menu atas (laptop/tablet) ----- */
  MENU.forEach((m) => {
    const a = document.createElement("a");
    a.href = root + m.href;
    a.textContent = `${m.icon} ${m.label}`;
    if (m.id === page) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
    nav.appendChild(a);
  });
  const active = nav.querySelector(".active");
  if (active) nav.scrollLeft = Math.max(0, active.offsetLeft - 16);

  /* ----- Bottom nav + sheet (HP) ----- */
  const bn = el("nav", "bottom-nav");
  bn.setAttribute("aria-label", "Menu bawah");
  BOTTOM.forEach((id) => {
    const m = MENU.find((x) => x.id === id), a = el("a", id === page ? "on" : "", `<span class="ico">${m.icon}</span>${m.label === "Dashboard" ? "Beranda" : m.label}`);
    a.href = root + m.href; bn.appendChild(a);
  });
  const more = el("button", BOTTOM.includes(page) ? "" : "on", `<span class="ico">☰</span>Menu`);
  more.type = "button"; bn.appendChild(more);
  document.body.appendChild(bn);

  const sheet = el("div", "sheet");
  sheet.innerHTML = `<div class="sheet-body"><div class="row between"><h2>Semua Menu</h2><button class="chip" type="button" id="sheetClose">Tutup</button></div><div class="sheet-grid"></div></div>`;
  MENU.forEach((m) => {
    const a = el("a", m.id === page ? "on" : "", `<span class="ico">${m.icon}</span>${m.label}`);
    a.href = root + m.href; sheet.querySelector(".sheet-grid").appendChild(a);
  });
  document.body.appendChild(sheet);
  more.addEventListener("click", () => sheet.classList.add("open"));
  sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.id === "sheetClose") sheet.classList.remove("open"); });

  /* ----- Alat: tersimpan, palet, mode gelap ----- */
  const header = document.querySelector(".topbar");
  const tools = el("div", "tools");
  const chip = el("span", "saved"), pal = el("button", "tool-btn", "🎨"), mode = el("button", "tool-btn");
  pal.type = mode.type = "button"; pal.title = "Tema warna"; pal.setAttribute("aria-label", "Tema warna");
  tools.append(chip, pal, mode);
  header.insertBefore(tools, nav);

  function paintChip() {
    const t = parseInt(localStorage.getItem("lulastudy:saved"), 10);
    chip.textContent = t ? "Tersimpan " + new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", ":") : "Siap";
    chip.title = "Data tersimpan di browser perangkat ini";
  }
  function paintMode() { const d = LulaTheme.get().mode === "dark"; mode.textContent = d ? "☀️" : "🌙"; mode.title = d ? "Mode terang" : "Mode gelap"; mode.setAttribute("aria-label", mode.title); }
  paintChip(); paintMode(); setInterval(paintChip, 5000);
  mode.addEventListener("click", () => { LulaTheme.set({ mode: LulaTheme.get().mode === "dark" ? "light" : "dark" }); paintMode(); });

  const SW = { pastel: "#6d4fc2", peach: "#d9622b", sage: "#3f8a63", bubblegum: "#d6307f" };
  const pop = el("div", "palette-pop");
  pop.hidden = true;
  pop.innerHTML = `<b>Tema warna</b><div class="swatches">${Object.entries(SW).map(([k, c]) => `<button class="swatch" data-p="${k}" style="background:${c}" aria-label="${k}" type="button"></button>`).join("")}</div>
    <label class="toggle"><input type="checkbox" id="glassT" /> Gaya kaca</label><a class="link" href="${root}pages/profil.html#tema">Wallpaper & lainnya →</a>`;
  header.appendChild(pop);
  const sync = () => { const t = LulaTheme.get(); pop.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("on", s.dataset.p === t.palette)); pop.querySelector("#glassT").checked = !!t.glass; };
  pal.addEventListener("click", () => { pop.hidden = !pop.hidden; sync(); });
  pop.querySelectorAll(".swatch").forEach((s) => s.addEventListener("click", () => { LulaTheme.set({ palette: s.dataset.p }); sync(); }));
  pop.querySelector("#glassT").addEventListener("change", (e) => LulaTheme.set({ glass: e.target.checked }));
  document.addEventListener("click", (e) => { if (!pop.hidden && !pop.contains(e.target) && e.target !== pal) pop.hidden = true; });

  /* ----- Pengingat belajar -----
     Hanya berfungsi saat Lulastudy terbuka di tab browser (tanpa server, tidak bisa membangunkan perangkat). */
  function checkReminder() {
    if (typeof Lula === "undefined") return;
    const r = Lula.profile.get().reminder;
    if (!r) return;
    const now = new Date(), hm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const key = "lulastudy-reminded";
    if (hm === r && sessionStorage.getItem(key) !== Lula.dateKey() + r) {
      sessionStorage.setItem(key, Lula.dateKey() + r);
      toast("⏰ Waktunya belajar! Lula menunggumu 💜");
      if ("Notification" in window && Notification.permission === "granted") new Notification("Lulastudy", { body: "Waktunya belajar! Grow every day, shine someday." });
    }
  }
  setInterval(checkReminder, 20000);
  checkReminder();
})();
