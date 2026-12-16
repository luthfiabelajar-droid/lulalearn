// Lulastudy – Profil & Pengaturan
function say(text) { $("msg").textContent = text; }

function paintTheme() {
  const t = LulaTheme.get();
  document.querySelectorAll("#palChips button").forEach((b) => b.classList.toggle("on", b.dataset.p === t.palette));
  document.querySelectorAll("#modeChips button").forEach((b) => b.classList.toggle("on", b.dataset.m === t.mode));
  $("glassChk").checked = t.glass;
  $("wallInfo").textContent = !t.wall ? "Belum ada wallpaper." : t.wall.startsWith("preset:") ? "Wallpaper: " + LulaTheme.PRESETS[t.wall.slice(7)].name : "Wallpaper dari fotomu aktif.";
  document.querySelectorAll("#wallGrid button").forEach((b) => b.classList.toggle("on", t.wall === "preset:" + b.dataset.w));
  $("dimR").value = t.dim; $("blurR").value = t.blur; $("glassR").value = t.glassA;
  $("dimV").textContent = t.dim + "%"; $("blurV").textContent = t.blur + "px"; $("glassV").textContent = t.glassA + "%";
}
$("wallGrid").innerHTML = Object.entries(LulaTheme.PRESETS).map(([k, p]) => `<button type="button" data-w="${k}" style="background-image:url('${p.url}')">${p.name}</button>`).join("");
$("wallGrid").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { LulaTheme.set({ wall: "preset:" + b.dataset.w, glass: true }); paintTheme(); }));
[["dimR", "dim"], ["blurR", "blur"], ["glassR", "glassA"]].forEach(([id, k]) => $(id).addEventListener("input", (e) => { LulaTheme.set({ [k]: +e.target.value }); paintTheme(); }));
document.querySelectorAll("#palChips button").forEach((b) => b.addEventListener("click", () => { LulaTheme.set({ palette: b.dataset.p }); paintTheme(); }));
document.querySelectorAll("#modeChips button").forEach((b) => b.addEventListener("click", () => { LulaTheme.set({ mode: b.dataset.m }); paintTheme(); }));
$("glassChk").addEventListener("change", (e) => { LulaTheme.set({ glass: e.target.checked }); paintTheme(); });
$("wallClear").addEventListener("click", () => { LulaTheme.set({ wall: "" }); paintTheme(); });
// Wallpaper: gambar dikecilkan (maks. 1280px) dan disimpan di browser ini saja
$("wallFile").addEventListener("change", (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f || !f.type.startsWith("image/")) return;
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    const k = Math.min(1, 1280 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url);
    const ok = LulaTheme.set({ wall: cv.toDataURL("image/jpeg", 0.72), glass: true });
    say(ok ? "Wallpaper dipasang. Gaya kaca diaktifkan agar teks tetap terbaca 💜" : "Gambar terlalu besar untuk disimpan di browser. Coba gambar lain.");
    paintTheme();
  };
  img.onerror = () => say("Gambar tidak bisa dibaca.");
  img.src = url;
});

function fillForm() {
  const p = Lula.profile.get();
  $("fName").value = p.name; $("fDate").value = p.snbtDate; $("fSoal").value = p.goalSoal; $("fMenit").value = p.goalMenit; $("fRemind").value = p.reminder || "";
  const act = Lula.stats.activeDates().size, wrong = Lula.read(Lula.KEYS.wrong, []).length, own = Lula.read(Lula.KEYS.custom, []).length;
  $("dataInfo").textContent = `Hari belajar tercatat: ${act} · Soal salah tersimpan: ${wrong} · Soal pribadi: ${own}`;
}

$("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("fName").value.trim(), date = $("fDate").value;
  const soal = parseInt($("fSoal").value, 10), menit = parseInt($("fMenit").value, 10);
  if (!name) return say("Nama tidak boleh kosong ya 🌷");
  if (!date || isNaN(new Date(date))) return say("Isi tanggal SNBT dengan benar.");
  if (!(soal >= 1 && soal <= 500)) return say("Target soal harus antara 1 dan 500.");
  if (!(menit >= 5 && menit <= 720)) return say("Target menit harus antara 5 dan 720.");
  const ok = Lula.profile.save({ name, snbtDate: date, goalSoal: soal, goalMenit: menit, reminder: $("fRemind").value });
  say(ok ? "Tersimpan! 💜" : "Gagal menyimpan. Penyimpanan browser mungkin penuh atau diblokir.");
});

$("notifBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) return say("Browser ini tidak mendukung notifikasi.");
  const r = await Notification.requestPermission();
  say(r === "granted" ? "Notifikasi diizinkan 🔔" : "Notifikasi tidak diizinkan. Pengingat tetap muncul sebagai pesan di halaman.");
});

$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(Lula.exportAll(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `lulastudy-cadangan-${Lula.dateKey()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  say("Cadangan diunduh ✨");
});

$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const obj = JSON.parse(await file.text());
    if (!confirm("Data di perangkat ini akan ditimpa dengan isi cadangan. Lanjut?")) return;
    const n = Lula.importAll(obj);
    if (!n) return say("File bukan cadangan Lulastudy yang valid.");
    paintTheme();
fillForm();
    say(`Berhasil memulihkan ${n} data 💜`);
  } catch { say("File tidak bisa dibaca. Pastikan itu file cadangan Lulastudy (.json)."); }
});

$("resetBtn2").addEventListener("click", () => {
  if (!confirm("Hapus SEMUA data belajar di perangkat ini? Tindakan ini tidak bisa dibatalkan.")) return;
  Lula.resetAll(); fillForm(); say("Semua data dihapus.");
});
paintTheme();
fillForm();
