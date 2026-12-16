// Menerapkan tema sedini mungkin (dimuat di <head>) supaya tidak berkedip.
// Disimpan di localStorage "lulastudy:theme": { palette, mode, glass, wall, dim, blur, glassA }
// wall = "" | "preset:<id>" | data URL gambar dari perangkat.
(function () {
  const KEY = "lulastudy:theme";
  let t = {};
  try { t = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const el = document.documentElement;
  const svg = (inner, a, b) => "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="1200" fill="url(#g)"/>${inner}</svg>`);
  const circles = (cs) => cs.map(([x, y, r, c, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`).join("");
  const PRESETS = {
    langit:  { name: "Langit Lavender", url: svg(circles([[160, 180, 120, "#fff", .5], [620, 120, 70, "#fff", .4], [680, 420, 160, "#ffd6ec", .5], [120, 700, 190, "#e0d4ff", .6], [560, 980, 220, "#ffe3d1", .5]]), "#e8dcff", "#ffdff0") },
    gelembung: { name: "Gelembung", url: svg(circles([[120, 150, 60, "#fff", .55], [300, 300, 30, "#fff", .6], [640, 220, 90, "#fff", .45], [180, 620, 100, "#fff", .4], [560, 700, 50, "#fff", .55], [380, 980, 130, "#fff", .4], [700, 1080, 70, "#fff", .5]]), "#ffd9ec", "#d8e4ff") },
    bintang: { name: "Malam Berbintang", url: svg([[100, 120], [300, 260], [520, 90], [700, 300], [180, 520], [460, 640], [660, 760], [120, 900], [380, 1020], [620, 1120], [250, 780]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 + 2}" fill="#fff" opacity="${.6 + (i % 3) * .15}"/>`).join(""), "#3b2a7a", "#8a5fd0") },
    ombak:   { name: "Ombak Peach", url: svg('<path d="M0 820 Q200 740 400 820 T800 820 V1200 H0Z" fill="#fff" opacity=".35"/><path d="M0 940 Q200 860 400 940 T800 940 V1200 H0Z" fill="#fff" opacity=".35"/><path d="M0 1060 Q200 980 400 1060 T800 1060 V1200 H0Z" fill="#fff" opacity=".4"/>', "#ffe1cc", "#ffc4d9") },
    titik:   { name: "Titik Sage", url: svg(Array.from({ length: 48 }, (_, i) => `<circle cx="${(i % 6) * 150 + 60 + (Math.floor(i / 6) % 2) * 75}" cy="${Math.floor(i / 6) * 150 + 70}" r="14" fill="#fff" opacity=".5"/>`).join(""), "#dff3e3", "#cfe9f5") },
    aurora:  { name: "Aurora", url: svg(circles([[200, 250, 260, "#7ce0c3", .45], [620, 500, 280, "#b79cff", .5], [260, 900, 300, "#ff9fd0", .45], [650, 1100, 200, "#ffd59a", .4]]), "#2a1f5c", "#4a3a9a") }
  };
  const resolve = (w) => (w && w.startsWith("preset:") ? (PRESETS[w.slice(7)] || {}).url || "" : w || "");
  window.LulaTheme = {
    KEY, PRESETS,
    get() { return { palette: "pastel", mode: "light", glass: false, wall: "", dim: 0, blur: 0, glassA: 58, ...t }; },
    apply() {
      const v = this.get(), url = resolve(v.wall);
      el.dataset.palette = v.palette;
      el.dataset.mode = v.mode;
      el.dataset.glass = v.glass ? "on" : "off";
      el.style.setProperty("--wall-dim", String(v.dim / 100));
      el.style.setProperty("--wall-blur", v.blur + "px");
      el.style.setProperty("--glass-a", String(v.glassA / 100));
      if (url) { el.style.setProperty("--wall", `url("${url}")`); el.dataset.wall = "on"; }
      else { el.style.removeProperty("--wall"); el.dataset.wall = "off"; }
    },
    set(p) {
      t = { ...this.get(), ...p };
      try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) { return false; }
      this.apply();
      return true;
    }
  };
  LulaTheme.apply();
})();
