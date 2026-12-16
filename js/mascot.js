// Maskot Lula. Placeholder SVG; kalau ada gambar 3D di assets/lula/lula-<mood>.png, gambar itu dipakai otomatis.
// Mood: happy, cheer, think
Lula.mascot = {
  svg(mood = "happy") {
    const mouth = {
      happy: '<path d="M52 78q8 8 16 0" stroke="#3b2a66" stroke-width="3" fill="none" stroke-linecap="round"/>',
      cheer: '<path d="M50 76q10 14 20 0z" fill="#3b2a66"/><path d="M54 80q6 4 12 0" fill="#ff8fa8"/>',
      think: '<path d="M54 80h12" stroke="#3b2a66" stroke-width="3" stroke-linecap="round"/>'
    }[mood] || "";
    return `<svg viewBox="0 0 120 120" role="img" aria-label="Lula"><circle cx="60" cy="60" r="56" fill="#ffe3ef"/>
      <path d="M22 62c0-30 18-44 38-44s38 14 38 44c-8-16-20-22-38-22s-30 6-38 22z" fill="#6d4fc2"/>
      <circle cx="60" cy="66" r="30" fill="#ffe9d6"/>
      <circle cx="49" cy="66" r="4" fill="#3b2a66"/><circle cx="71" cy="66" r="4" fill="#3b2a66"/>
      <circle cx="50.5" cy="64.5" r="1.3" fill="#fff"/><circle cx="72.5" cy="64.5" r="1.3" fill="#fff"/>
      <circle cx="42" cy="76" r="5" fill="#ffb3cf" opacity=".8"/><circle cx="78" cy="76" r="5" fill="#ffb3cf" opacity=".8"/>
      ${mouth}<path d="M84 26l8-8 4 10-8 2z" fill="#ffb3cf"/><path d="M84 26l-6-6 10-2z" fill="#ff8fa8"/></svg>`;
  },
  mount(el, mood = "happy") {
    if (!el) return;
    el.innerHTML = this.svg(mood);
    const img = new Image();
    img.alt = "Lula";
    img.onload = () => { el.innerHTML = ""; el.appendChild(img); };
    img.src = (document.body.dataset.root || "") + `assets/lula/lula-${mood}.png`;
  }
};
