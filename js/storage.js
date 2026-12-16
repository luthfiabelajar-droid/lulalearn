// Lulastudy – penyimpanan bersama (localStorage). Dimuat setelah config.js.
// Semua data ada di browser ini saja: tidak ada server, tidak ada kata sandi.

const Lula = (() => {
  const PREFIX = "lulastudy:";
  const KEYS = {
    days: PREFIX + "v1",          // { days: { "2026-12-06": ["mat", ...] } }  checklist target harian
    wrong: PREFIX + "wrong",      // [ { id, subtes } ]  soal yang salah
    profile: PREFIX + "profile",  // nama, tanggal SNBT, target, pengingat
    log: PREFIX + "log",          // riwayat aktivitas nyata (sumber semua statistik)
    sched: PREFIX + "sched",      // { "2026-12-06": ["mat","pu"] } checklist jadwal
    materi: PREFIX + "materi",    // { "pk-1": "2026-12-06" } bab yang sudah dipelajari
    custom: PREFIX + "custom",    // soal buatan sendiri
    vocab: PREFIX + "vocab",      // { "resilient": true } kosakata yang sudah hafal
    timer: PREFIX + "timer",      // status timer Focus Mode
    focuscfg: PREFIX + "focuscfg", // durasi fokus & istirahat
    tryout: PREFIX + "tryout",    // riwayat skor tryout (dicatat manual)
    srs: PREFIX + "srs",          // jadwal ulang flashcard { cardId: {ease, ivl, due, reps, lapses, seen} }
    srscfg: PREFIX + "srscfg",    // { perDay, deck }
    cards: PREFIX + "cards",      // kartu buatan sendiri
    timerlast: PREFIX + "timerlast" // subtes terakhir dipakai di timer
  };

  function read(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch { return fallback; }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      localStorage.setItem(PREFIX + "saved", String(Date.now())); // untuk chip "Tersimpan HH:MM"
      return true;
    } catch { return false; }
  }

  function dateKey(d = new Date()) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function parseKey(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }

  /* ----- Profil ----- */
  const profile = {
    defaults() {
      return {
        name: LULA_CONFIG.userName, snbtDate: LULA_CONFIG.snbtDate,
        goalSoal: LULA_CONFIG.goalSoal, goalMenit: LULA_CONFIG.goalMenit,
        goalMateri: 1, reminder: "",
        campus: "", prodi: "", targetSkor: 0, maxSkor: 1000
      };
    },
    get() { return { ...this.defaults(), ...read(KEYS.profile, {}) }; },
    save(p) { return write(KEYS.profile, { ...this.get(), ...p }); }
  };

  /* ----- Riwayat aktivitas -----
     type "quiz":     { subtes, total, correct, secs, mode, lv:{dasar:[total,benar],...} }
     type "focus":    { secs }
     type "external": { app, subtes?, total, correct, minutes, note }   (dicatat manual) */
  const log = {
    all() { return read(KEYS.log, []); },
    add(e) {
      const list = this.all();
      list.push({ t: Date.now(), d: dateKey(), ...e });
      write(KEYS.log, list.slice(-3000));
    }
  };

  /* ----- Soal: bank bawaan + soal sendiri ----- */
  function allQuestions(subtes) {
    const own = read(KEYS.custom, []).filter((q) => !q.pending && (!subtes || q.subtes === subtes));
    const base = Object.entries(typeof BANK_SOAL !== "undefined" ? BANK_SOAL : {})
      .filter(([s]) => !subtes || s === subtes)
      .flatMap(([s, list]) => list.map((q) => ({ ...q, subtes: s })));
    return base.concat(own);
  }
  function findQuestion(id) { return allQuestions().find((q) => q.id === id); }

  /* ----- Cadangan ----- */
  function exportAll() {
    const out = {};
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => { out[k] = read(k, null); });
    return { app: "lulastudy", exportedAt: new Date().toISOString(), data: out };
  }
  // Hanya kunci berawalan "lulastudy:" yang diterima
  function importAll(obj) {
    if (!obj || obj.app !== "lulastudy" || typeof obj.data !== "object" || obj.data === null) return 0;
    let n = 0;
    Object.entries(obj.data).forEach(([k, v]) => {
      if (k.startsWith(PREFIX) && v !== null && write(k, v)) n++;
    });
    return n;
  }
  function resetAll() {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  }

  return { KEYS, read, write, dateKey, parseKey, addDays, profile, log, allQuestions, findQuestion, exportAll, importAll, resetAll };
})();

/* Utilitas kecil dipakai banyak halaman */
const $ = (id) => document.getElementById(id);
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200);
}
