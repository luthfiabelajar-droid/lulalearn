// Lulastudy – inti flashcard dengan jadwal ulang (spaced repetition ringan, gaya SM-2).
// Membutuhkan: kartu-data.js dan bacaan-data.js (KOSAKATA) dimuat lebih dulu.
Lula.srs = (() => {
  const L = Lula;
  const T = () => L.dateKey();
  const DECKS = [["vocab", "🔤 Kosakata"], ["konsep", "📐 Rumus & Konsep"], ["saya", "⭐ Kartu Saya"], ["semua", "Semua"]];

  function allCards() {
    const vocab = (typeof KOSAKATA !== "undefined" ? KOSAKATA : []).concat(KARTU_VOCAB_EXTRA).map((v) => ({ id: "v:" + v.w, deck: "vocab", front: v.w, ans: v.id, extra: v.ex }));
    const konsep = KARTU_KONSEP.map((k) => ({ id: "k:" + k.id, deck: "konsep", front: k.q, ans: k.a, extra: "", sub: k.sub }));
    const saya = L.read(L.KEYS.cards, []).map((c) => ({ id: "c:" + c.id, deck: "saya", front: c.front, ans: c.back, extra: "", own: true }));
    return vocab.concat(konsep, saya);
  }
  const cfg = () => ({ perDay: 10, deck: "vocab", ...L.read(L.KEYS.srscfg, {}) });
  const saveCfg = (c) => L.write(L.KEYS.srscfg, { ...cfg(), ...c });
  const state = () => L.read(L.KEYS.srs, {});
  const inDeck = (c, deck) => deck === "semua" || c.deck === deck;

  function counts(deck = cfg().deck) {
    const st = state(), t = T(), c = cfg(), cards = allCards().filter((x) => inDeck(x, deck));
    const seenToday = Object.values(st).filter((e) => e.seen === t).length;
    const unseen = cards.filter((x) => !st[x.id]);
    let re = 0, due = 0, tomorrow = 0;
    const tm = L.dateKey(L.addDays(new Date(), 1));
    cards.forEach((x) => { const e = st[x.id]; if (!e) return; if (e.due <= t) { if (e.reps === 0) re++; else due++; } else if (e.due === tm) tomorrow++; });
    return { baru: Math.min(unseen.length, Math.max(0, c.perDay - seenToday)), ulang: re, due, tomorrow, total: cards.length, unseen: unseen.length };
  }
  function queue(deck = cfg().deck) {
    const st = state(), t = T(), c = cfg(), cards = allCards().filter((x) => inDeck(x, deck));
    const seenToday = Object.values(st).filter((e) => e.seen === t).length;
    const due = cards.filter((x) => st[x.id] && st[x.id].due <= t);
    const fresh = cards.filter((x) => !st[x.id]).slice(0, Math.max(0, c.perDay - seenToday));
    return due.concat(fresh);
  }
  function next(e, g) { // hitung keadaan berikutnya tanpa menyimpan
    const x = { ease: 2.5, ivl: 0, reps: 0, lapses: 0, ...e };
    if (g === 1) { x.reps = 0; x.ivl = 0; x.lapses++; x.ease = Math.max(1.3, x.ease - 0.2); }
    else if (g === 2) { x.ivl = Math.max(1, Math.round(Math.max(x.ivl, 1) * 1.2)); x.ease = Math.max(1.3, x.ease - 0.15); x.reps++; }
    else if (g === 3) { x.ivl = x.reps === 0 ? 1 : x.reps === 1 ? 3 : Math.round(x.ivl * x.ease); x.reps++; }
    else { x.ivl = x.reps === 0 ? 3 : Math.max(4, Math.round(x.ivl * x.ease * 1.3)); x.ease += 0.15; x.reps++; }
    return x;
  }
  function grade(id, g) {
    const st = state(), old = st[id], x = next(old || {}, g);
    x.seen = old ? old.seen : T();
    x.due = g === 1 ? T() : L.dateKey(L.addDays(new Date(), x.ivl));
    st[id] = x;
    L.write(L.KEYS.srs, st);
    return x;
  }
  const ivlText = (e, g) => { const x = next(e || {}, g); return g === 1 ? "sesi ini" : x.ivl === 1 ? "1 hari" : x.ivl + " hari"; };

  function stats() {
    const st = state(), cards = allCards(), t = T();
    const e = cards.map((c) => st[c.id]).filter(Boolean);
    const reps = e.reduce((a, x) => a + x.reps, 0), lap = e.reduce((a, x) => a + x.lapses, 0);
    const days = Array.from({ length: 7 }, (_, i) => { const k = L.dateKey(L.addDays(new Date(), i)); return { d: k, n: e.filter((x) => (i === 0 ? x.due <= t : x.due === k)).length }; });
    return { total: cards.length, learned: e.length, mature: e.filter((x) => x.ivl >= 21).length, lapses: lap,
             retention: reps + lap >= 10 ? Math.round((reps / (reps + lap)) * 100) : null, days };
  }
  return { DECKS, allCards, cfg, saveCfg, state, counts, queue, grade, next, ivlText, stats };
})();
