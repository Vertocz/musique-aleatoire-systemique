(() => {
"use strict";
/* Riddim : séquenceur 16 pas et lignes pour dub, ragga, électro dancehall (4/4). Page sans lien.
   Tout réagit en direct : les options choisissent le caractère de chaque ligne, les dés proposent des variantes. */
const $ = id => document.getElementById(id);
const d = n => 1 + Math.floor(Math.random() * n);
const pick = a => a[Math.floor(Math.random() * a.length)];
const mod = (a, n) => ((a % n) + n) % n;

/* ---------- Tables ---------- */
const STYLES = { dub: "Dub", ragga: "Ragga", edh: "Électro dancehall" };
const STYLE_TEMPO = { dub: 76, ragga: 92, edh: 102 };
const PCN = ["Do", "Do♯", "Ré", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
const MODES = { aeo: { n: "mineur", iv: [0, 2, 3, 5, 7, 8, 10] }, dor: { n: "dorien", iv: [0, 2, 3, 5, 7, 9, 10] }, ion: { n: "majeur", iv: [0, 2, 4, 5, 7, 9, 11] } };
const PROGS = [[0], [0, 3], [0, 6], [0, 5], [0, 3, 0, 4], [0, 5, 2, 6], [0, 6, 5, 6], [3, 6, 0, 0]];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
const HARM = { 1: "un seul accord", 2: "toutes les 2 mesures", 3: "à chaque mesure", 4: "à chaque demi-mesure", 5: "à chaque temps" };
const SEG = { 2: 32, 3: 16, 4: 8, 5: 4 };
const KICK = {
  dub: { "one drop": [8], "rockers": [0, 8], "steppers": [0, 4, 8, 12], "3-3-2": [0, 6, 12] },
  ragga: { "rockers": [0, 8], "3-3-2": [0, 6, 12], "steppers": [0, 4, 8, 12], "one drop": [8] },
  edh: { "3-3-2": [0, 6, 12], "dembow": [0, 4, 8, 12], "bam bam": [0, 3, 8, 11], "cassé": [0, 7, 10] }
};
const SNARE = {
  dub: { "rim sur le 3": [8], "2 et 4": [4, 12], "2 et 4 + fantôme": [4, 12, 15], "rim décalé": [8, 14] },
  ragga: { "2 et 4": [4, 12], "2 et 4 + fantôme": [4, 7, 12], "dembow": [3, 6, 11, 14], "rim sur le 3": [8] },
  edh: { "dembow": [3, 6, 11, 14], "2 et 4": [4, 12], "3-3-2 décalé": [3, 6, 10, 14], "dembow + fin": [3, 6, 11, 13, 14] }
};
const HAT = { "contre-temps": [2, 6, 10, 14], "croches": [0, 2, 4, 6, 8, 10, 12, 14], "doubles croches": [...Array(16).keys()], "galop": [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], "silence": [] };
const DTABLE = { kick: () => KICK[R.style], sy1: () => SNARE[R.style], sy2: () => HAT };
const FILLS = { none: ["aucun"], roll: ["roulement", [12, 13, 14, 15], "s"], ks: ["grosse caisse / caisse claire", [12, 13, 14, 15], "ks"], three: ["trois coups", [12, 14, 15], "s"], last: ["silence puis coup", [15], "s"] };
const SKANK = { off: ["aucun", [], 1], ct: ["contre-temps", [2, 6, 10, 14], 1], dbl: ["double skank", [2, 3, 6, 7, 10, 11, 14, 15], 1], b24: ["sur 2 et 4", [4, 12], 2], ct24: ["contre-temps de 2 et 4", [6, 14], 1] };
const BASS_R = [
  ["roulant", [[0, 3], [3, 3], [6, 2], [10, 4], [14, 2]]],
  ["posé", [[0, 6], [8, 2], [10, 2], [12, 4]]],
  ["one drop", [[2, 2], [4, 4], [10, 2], [12, 2], [14, 2]]],
  ["sautillant", [[0, 2], [3, 1], [4, 4], [8, 2], [11, 1], [12, 4]]],
  ["notes longues", [[0, 8], [8, 8]]],
  ["3-3-2", [[0, 3], [3, 3], [6, 2], [8, 3], [11, 3], [14, 2]]]
];
const BASS_N = { root: "fondamentale", r5: "fondamentale + quinte", r8: "fondamentale + octave", walk: "marche vers l’accord suivant" };
const MEL_R = [
  ["posée", [[0, 4], [6, 2], [8, 6]]],
  ["syncopée", [[2, 2], [4, 2], [6, 4], [12, 4]]],
  ["bavarde", [[0, 2], [2, 2], [4, 4], [10, 2], [12, 2], [14, 2]]],
  ["longue", [[0, 8], [10, 2], [12, 4]]],
  ["en retard", [[4, 4], [8, 2], [10, 2], [12, 4]]],
  ["galop", [[0, 3], [3, 3], [6, 2], [8, 8]]]
];
const MEL_S = { same: "même motif à chaque mesure", ab: "deux motifs en alternance (A B)", free: "libre" };
const K2_M = { rep: "répond dans les silences", third: "tierce sous la mélodie", oct: "double à l’octave en dessous", pad: "nappes (tierce de l’accord)" };
const STEP = { 1: -2, 2: -1, 3: -1, 4: 0, 5: 1, 6: 1, 7: 2 };

/* ---------- État ---------- */
const R = {
  v: 2, style: "dub", bars: 4, tonic: 9, mode: "aeo", prog: 1, harm: 3,
  drums: { kick: [], sy1: [], sy2: [], names: {} }, fill: "none",
  skank: "ct", bass: { lock: true, rh: 0, notes: "root" },
  mel: { rh: 0, struct: "same", notes: [] }, k2: { mode: "rep", notes: [] }
};
const TRACKS = ["kick", "sy1", "sy2", "skank", "bass", "crave", "k2"];
const TLBL = { kick: "Kick (Lancet)", sy1: "SY-1 voie 1", sy2: "SY-1 voie 2", skank: "Skank (MPC)", bass: "Basse (Kobol)", crave: "Mélodie (Crave)", k2: "Complément (K-2)" };
const mute = {}, dubMute = {};
TRACKS.forEach(t => { mute[t] = false; dubMute[t] = false; });

/* ---------- Harmonie (calculée en direct) ---------- */
const scaleIv = () => MODES[R.mode].iv;
const pcOf = idx => mod(R.tonic + scaleIv()[mod(idx, 7)], 12);
const midiOf = (base, idx) => base + scaleIv()[mod(idx, 7)] + 12 * Math.floor(idx / 7);
function triadQ(deg) { const iv = scaleIv(); const r = iv[deg % 7], t = mod(iv[(deg + 2) % 7] - r, 12), f = mod(iv[(deg + 4) % 7] - r, 12); return t === 3 ? (f === 6 ? "dim" : "m") : (f === 8 ? "aug" : ""); }
function degName(deg) { const q = triadQ(deg); const r = ROMAN[deg]; return q === "m" || q === "dim" ? r.toLowerCase() + (q === "dim" ? "°" : "") : r; }
function chordName(deg) { const q = triadQ(deg); return PCN[pcOf(deg)] + (q === "m" ? " m" : q === "dim" ? " dim" : q === "aug" ? "+" : ""); }
const LOOP = () => R.bars * 16;
function chordAtG(g) { const P = PROGS[R.prog]; g = mod(g, LOOP()); if (R.harm === 1) return P[0]; return P[Math.floor(g / SEG[R.harm]) % P.length]; }
const chordChangesAt = g => mod(g, LOOP()) === 0 ? chordAtG(0) !== chordAtG(LOOP() - 1) : chordAtG(g) !== chordAtG(g - 1);
const segStart = g => mod(g, LOOP()) === 0 || (R.harm > 1 && mod(g, SEG[R.harm]) === 0);
function nearest(target, from) { let best = target, bd = 1e9; for (let k = -3; k <= 3; k++) { const c = target + 7 * k; if (Math.abs(c - from) < bd) { bd = Math.abs(c - from); best = c; } } return best; }

/* ---------- Batterie ---------- */
function setDrum(t, name) {
  const steps = DTABLE[t]()[name]; if (!steps) return;
  R.drums.names[t] = name;
  R.drums[t] = Array.from({ length: 16 }, (_, s) => steps.includes(s) ? (t === "sy2" ? (s % 4 === 2 ? 100 : s % 2 ? 60 : 80) : (s % 4 === 0 ? 110 : s % 2 ? 80 : 95)) : 0);
}
function drumHitsAt(b, s) {
  const out = [], D = R.drums, F = FILLS[R.fill];
  if (R.fill !== "none" && b === R.bars - 1 && s >= 12) {
    const [, st, kind] = F;
    if (st.includes(s)) { const v = 70 + (s - 12) * 15; out.push([kind === "ks" && s % 2 === 0 ? "kick" : "sy1", v]); }
    if (D.sy2[s]) out.push(["sy2", Math.round(D.sy2[s] * .7)]);
    return out;
  }
  ["kick", "sy1", "sy2"].forEach(t => { if (D[t][s]) out.push([t, D[t][s]]); });
  return out;
}

/* ---------- Basse : calée sur la grosse caisse ou sur un rythme ---------- */
let bassCache = null;
function bassEvents() {
  if (bassCache) return bassCache;
  const L = LOOP(), starts = new Map();
  if (R.bass.lock) { for (let g = 0; g < L; g++) if (R.drums.kick[g % 16]) starts.set(g, null); }
  else for (let b = 0; b < R.bars; b++) BASS_R[R.bass.rh][1].forEach(([s, len]) => starts.set(b * 16 + s, len));
  for (let g = 0; g < L; g++) if (chordChangesAt(g) && !starts.has(g)) starts.set(g, null);
  if (!starts.size) starts.set(0, null);
  const gs = [...starts.keys()].sort((a, b) => a - b), ev = [];
  gs.forEach((g, i) => {
    const next = i + 1 < gs.length ? gs[i + 1] : gs[0] + L;
    let len = next - g; const fixed = starts.get(g); if (fixed) len = Math.min(len, fixed);
    ev.push({ g, len, deg: chordAtG(g) });
  });
  let j = 0;
  ev.forEach((e, i) => {
    if (i === 0 || e.deg !== ev[i - 1].deg) j = 0; else j++;
    const nxt = ev[(i + 1) % ev.length], lastBefore = nxt.deg !== e.deg && ev.length > 1;
    let idx;
    if (R.bass.notes === "walk" && lastBefore && j > 0) idx = nxt.deg > e.deg ? nxt.deg - 1 : nxt.deg + 1;
    else idx = e.deg + (R.bass.notes === "r5" || R.bass.notes === "walk" ? (j % 2 ? 4 : 0) : R.bass.notes === "r8" ? (j % 2 ? 7 : 0) : 0);
    while (idx > 9) idx -= 7; while (idx < -2) idx += 7;
    e.idx = idx;
  });
  bassCache = ev; return ev;
}

/* ---------- Mélodie (Crave) : degrés relatifs à l'accord, elle suit les accords en direct ---------- */
function genMel() {
  const notes = [], cells = MEL_R[R.mel.rh][1];
  let prev = 2, motifA = null, motifB = null;
  for (let b = 0; b < R.bars; b++) {
    const reuse = R.mel.struct === "same" ? motifA : R.mel.struct === "ab" ? (b % 2 ? motifB : motifA) : null;
    if (reuse) { reuse.forEach(x => notes.push({ b, s: x.s, len: x.len, rel: x.rel })); continue; }
    const bar = [];
    cells.forEach(([s, len], i) => {
      let rel;
      if (i === 0 || segStart(b * 16 + s)) rel = nearest(pick([0, 2, 4]), prev);
      else { const m = d(8); rel = m === 8 ? nearest(pick([0, 2, 4]), prev + 1) : prev + STEP[m]; }
      while (rel > 9) rel -= 7; while (rel < -2) rel += 7;
      bar.push({ b, s, len, rel }); prev = rel;
    });
    bar.forEach(x => notes.push(x));
    const m = bar.map(x => ({ s: x.s, len: x.len, rel: x.rel }));
    if (!motifA) motifA = m; else if (!motifB) motifB = m;
  }
  R.mel.notes = notes;
}
const melIdx = x => chordAtG(x.b * 16 + x.s) + x.rel;
const melSounding = g => R.mel.notes.some(x => { const s = x.b * 16 + x.s; return g >= s && g < s + x.len; });
function genK2() {
  const notes = []; let prev = 2;
  for (let g = 0; g < LOOP(); g += 2) {
    if (melSounding(g) || melSounding(g + 1)) continue;
    if (d(6) < 4) continue;
    const rel = nearest(pick([0, 2, 4]), prev); notes.push({ b: Math.floor(g / 16), s: g % 16, len: 2, rel }); prev = rel;
  }
  R.k2.notes = notes;
}
function k2Events() {
  const m = R.k2.mode;
  if (m === "rep") return R.k2.notes.map(x => ({ g: x.b * 16 + x.s, len: x.len, idx: melIdx(x) }));
  if (m === "third" || m === "oct") return R.mel.notes.map(x => ({ g: x.b * 16 + x.s, len: x.len, idx: melIdx(x) - (m === "third" ? 2 : 7) }));
  const ev = [], L = LOOP(); let g = 0;
  while (g < L) { let e = g + 1; while (e < L && !segStart(e) && e - g < 16) e++; ev.push({ g, len: e - g, idx: nearest(chordAtG(g) + 2, 3) }); g = e; }
  return ev;
}
const melEvents = () => R.mel.notes.map(x => ({ g: x.b * 16 + x.s, len: x.len, idx: melIdx(x) }));

/* ---------- Notes jouées ---------- */
function bases() { const t = R.tonic; return { bass: 36 + t - (t > 7 ? 12 : 0), mel: 60 + t - (t > 7 ? 12 : 0) }; }
function skankNotes(deg) { return [deg, deg + 2, deg + 4].map(i => { const pc = pcOf(i), o = mod(pc - 60, 12); return 60 + o - (o > 7 ? 12 : 0); }).sort((a, b) => a - b); }
function noteFor(t, idx) { const B = bases(); return midiOf(t === "bass" ? B.bass : B.mel, idx) + 12 * (route[t].oct || 0); }
const on = t => !mute[t] && !dubMute[t];
function lineEvents(t) {
  if (t === "bass") return bassEvents();
  if (t === "crave") return melEvents();
  if (t === "k2") return k2Events();
  const [, st, len] = SKANK[R.skank], ev = [];
  for (let b = 0; b < R.bars; b++) st.forEach(s => ev.push({ g: b * 16 + s, len, idx: chordAtG(b * 16 + s), chord: true }));
  return ev;
}

/* ---------- Affichage ---------- */
const opt = (v, l, sel) => `<option value="${v}"${sel ? " selected" : ""}>${l}</option>`;
function fillSelect(id, entries, cur) { $(id).innerHTML = entries.map(([v, l]) => opt(v, l, String(v) === String(cur))).join(""); }
function setTempo(v) { $("tempo").value = v; $("tempoOut").textContent = v; }
function changed() { bassCache = null; }
function render() {
  changed();
  $("style").value = R.style; $("bars").value = String(R.bars);
  fillSelect("tonic", PCN.map((n, i) => [i, n]), R.tonic);
  fillSelect("mode", Object.entries(MODES).map(([k, m]) => [k, m.n]), R.mode);
  fillSelect("prog", PROGS.map((p, i) => [i, p.map(degName).join(" – ")]), R.prog);
  $("harm").value = R.harm; $("harmOut").textContent = HARM[R.harm];
  fillSelect("fill", Object.entries(FILLS).map(([k, f]) => [k, f[0]]), R.fill);
  ["kick", "sy1", "sy2"].forEach(t => {
    const names = Object.keys(DTABLE[t]()), cur = R.drums.names[t];
    fillSelect("opt-" + t, (names.includes(cur) ? [] : [["", "personnalisé"]]).concat(names.map(n => [n, n])), names.includes(cur) ? cur : "");
  });
  fillSelect("opt-skank", Object.entries(SKANK).map(([k, s]) => [k, s[0]]), R.skank);
  $("opt-bassLock").checked = R.bass.lock;
  fillSelect("opt-bassRh", BASS_R.map((r, i) => [i, r[0]]), R.bass.rh); $("opt-bassRh").disabled = R.bass.lock;
  fillSelect("opt-bassNotes", Object.entries(BASS_N), R.bass.notes);
  fillSelect("opt-melRh", MEL_R.map((r, i) => [i, r[0]]), R.mel.rh);
  fillSelect("opt-melStruct", Object.entries(MEL_S), R.mel.struct);
  fillSelect("opt-k2", Object.entries(K2_M), R.k2.mode);
  $("roll-k2-btn").hidden = R.k2.mode !== "rep";
  renderChords(); renderSteps(); renderRolls();
  TRACKS.forEach(t => { const r = $("row-" + t); if (r) { r.classList.toggle("muted", mute[t]); r.classList.toggle("dubbed", dubMute[t]); } const m = $("mute-" + t); if (m) m.setAttribute("aria-pressed", mute[t]); });
}
function renderChords() {
  const bars = [];
  for (let b = 0; b < R.bars; b++) {
    const names = []; for (let s = 0; s < 16; s++) { const g = b * 16 + s; if (s === 0 || chordChangesAt(g)) { const c = chordName(chordAtG(g)); if (names[names.length - 1] !== c) names.push(c); } }
    bars.push(`<span class="bar" data-bar="${b}"><b>${b + 1}</b>${names.join(" · ")}</span>`);
  }
  $("chords").innerHTML = bars.join("");
}
function renderSteps() {
  ["kick", "sy1", "sy2"].forEach(t => {
    $("steps-" + t).innerHTML = R.drums[t].map((v, s) => `<button type="button" class="step${v ? " on" : ""}${s % 4 === 0 ? " beat" : ""}" data-t="${t}" data-s="${s}" aria-pressed="${!!v}" aria-label="${TLBL[t]} pas ${s + 1}"></button>`).join("");
  });
}
function renderRolls() { ["skank", "bass", "crave", "k2"].forEach(t => { $("roll-" + t).innerHTML = rollSvg(t); }); }
function rollSvg(t) {
  const ns = lineEvents(t), W = LOOP(), w = 10, h = 54;
  const ids = ns.map(x => x.idx); const lo = (ids.length ? Math.min(...ids) : 0) - 1, hi = (ids.length ? Math.max(...ids) : 4) + 1, span = Math.max(4, hi - lo);
  let g = "";
  for (let b = 0; b < R.bars; b++) g += `<rect x="${b * 16 * w}" y="0" width="${16 * w}" height="${h}" fill="${b % 2 ? "var(--tint)" : "transparent"}"/>`;
  for (let s = 0; s < W; s += 4) g += `<line x1="${s * w}" y1="0" x2="${s * w}" y2="${h}" stroke="var(--line)"/>`;
  ns.forEach(x => {
    const y = h - 6 - ((x.idx - lo) / span) * (h - 12);
    if (x.chord) [0, 1, 2].forEach(k => g += `<rect x="${x.g * w + 1}" y="${(y - 4 - k * 5).toFixed(1)}" width="${x.len * w - 2}" height="4" rx="1.5" fill="var(--deep)"/>`);
    else g += `<rect x="${x.g * w + 1}" y="${(y - 3).toFixed(1)}" width="${Math.max(3, x.len * w - 2)}" height="6" rx="2" fill="var(--deep)"/>`;
  });
  g += `<line id="ph-${t}" x1="-10" y1="0" x2="-10" y2="${h}" stroke="var(--ink)" stroke-width="2"/>`;
  return `<svg viewBox="0 0 ${W * w} ${h}" preserveAspectRatio="none" width="100%" height="${h}" role="img" aria-label="${TLBL[t]}">${g}</svg>`;
}

/* ---------- Actions ---------- */
function randomKey() { R.tonic = d(12) - 1; const b = d(6); R.mode = b <= 4 ? "aeo" : b === 5 ? "dor" : "ion"; }
function randomDrum(t) { setDrum(t, pick(Object.keys(DTABLE[t]()).filter(n => n !== "silence" && n !== R.drums.names[t]))); }
function act(what) {
  if (what === "all") { randomKey(); R.prog = d(8) - 1; ["kick", "sy1", "sy2"].forEach(randomDrum); R.skank = pick(["ct", "ct", "dbl", "b24", "ct24"]); R.bass.notes = pick(Object.keys(BASS_N)); R.bass.rh = d(6) - 1; R.mel.rh = d(6) - 1; R.mel.struct = pick(Object.keys(MEL_S)); genMel(); genK2(); }
  else if (what === "style") { const v = d(6); R.style = v <= 2 ? "dub" : v <= 4 ? "ragga" : "edh"; setTempo(STYLE_TEMPO[R.style]); setDrum("kick", Object.keys(KICK[R.style])[0]); setDrum("sy1", Object.keys(SNARE[R.style])[0]); }
  else if (what === "key") randomKey();
  else if (what === "prog") { const old = R.prog; while (R.prog === old) R.prog = d(8) - 1; }
  else if (what === "kick" || what === "sy1" || what === "sy2") randomDrum(what);
  else if (what === "skank") R.skank = pick(Object.keys(SKANK).filter(k => k !== "off" && k !== R.skank));
  else if (what === "bass") { R.bass.notes = pick(Object.keys(BASS_N).filter(k => k !== R.bass.notes)); if (!R.bass.lock) R.bass.rh = d(6) - 1; }
  else if (what === "crave") { genMel(); genK2(); }
  else if (what === "k2") genK2();
  render();
}

/* ---------- Sons du navigateur ---------- */
let ctx = null, master = null;
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
function ensureCtx() { if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = .6; master.connect(c); c.connect(ctx.destination); }
function tone(f, t, dur, o) {
  const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = o.type || "sine"; osc.frequency.value = f;
  let node = osc; if (o.cutoff) { const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.cutoff; osc.connect(lp); node = lp; }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + (o.attack || .005)); g.gain.setValueAtTime(o.gain, t + Math.max(.01, dur - (o.release || .05))); g.gain.linearRampToValueAtTime(0, t + dur);
  node.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + .05);
}
let noiseBuf = null;
function noise(t, dur, hp, gain, decay) {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const c = noiseBuf.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + decay); src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + dur);
}
function drumSound(t, time, vel) {
  const v = vel / 127;
  if (t === "kick") { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, time); o.frequency.exponentialRampToValueAtTime(40, time + .15); g.gain.setValueAtTime(v, time); g.gain.exponentialRampToValueAtTime(.001, time + .45); o.connect(g); g.connect(master); o.start(time); o.stop(time + .5); }
  else if (t === "sy1") { noise(time, .15, 1800, .3 * v, .12); tone(330, time, .06, { type: "triangle", gain: .25 * v, attack: .001, release: .05 }); }
  else noise(time, .05, 8000, .14 * v, .04);
}
function lineSound(t, n, time, dur) {
  if (t === "skank") tone(mtof(n), time, dur, { type: "square", gain: .045, attack: .003, release: .03, cutoff: 1800 });
  else if (t === "bass") tone(mtof(n), time, dur, { type: "sine", gain: .45, attack: .01, release: .06 });
  else if (t === "crave") tone(mtof(n), time, dur, { type: "sawtooth", gain: .07, attack: .02, release: .08, cutoff: 2200 });
  else tone(mtof(n), time, dur, { type: "triangle", gain: .1, attack: .03, release: .1, cutoff: 3000 });
}

/* ---------- MIDI ---------- */
const MPARTS = [
  { k: "kick", ch: 11, note: 36 }, { k: "sy1", ch: 12, note: 36 }, { k: "sy2", ch: 12, note: 38 },
  { k: "skank", ch: 1, oct: 0 }, { k: "bass", ch: 2, oct: 0 }, { k: "crave", ch: 4, oct: 0 }, { k: "k2", ch: 3, oct: 0 }
];
let midi = null, route = {};
try { route = JSON.parse(localStorage.getItem("mas-riddim") || "{}") || {}; } catch (e) { route = {}; }
// version précédente : « mel » allait au K-2 et « ctr » au Crave ; chaque synthé garde son canal
if (route.mel && !route.k2) route.k2 = route.mel; if (route.ctr && !route.crave) route.crave = route.ctr; delete route.mel; delete route.ctr;
MPARTS.forEach(p => {
  const r = route[p.k] = route[p.k] || { out: "", ch: p.ch };
  if (r.ch === undefined) r.ch = p.ch;
  if (p.note !== undefined && r.note === undefined) r.note = p.note;
  if (p.note === undefined && r.oct === undefined) r.oct = 0;
});
const saveRoute = () => { try { localStorage.setItem("mas-riddim", JSON.stringify(route)); } catch (e) { } };
saveRoute();
const toPerf = t => performance.now() + (t - ctx.currentTime) * 1000;
function outFor(k) { const r = route[k]; if (!midi || !r || !r.out) return null; return midi.outputs.get(r.out) || null; }
function send(k, note, vel, t, dur) {
  const o = outFor(k); if (!o) return false; const c = (route[k].ch - 1) & 15, nn = Math.max(0, Math.min(127, note));
  try { o.send([0x90 | c, nn, vel], toPerf(t)); o.send([0x80 | c, nn, 0], toPerf(t + dur)); } catch (e) { }
  return true;
}
function usedOuts() { const m = new Map(); MPARTS.forEach(p => { const o = outFor(p.k); if (o) m.set(o.id, o); }); return [...m.values()]; }
function panic() { usedOuts().forEach(o => { try { if (o.clear) o.clear(); } catch (e) { } }); MPARTS.forEach(p => { const o = outFor(p.k); if (!o) return; const c = (route[p.k].ch - 1) & 15; try { o.send([0xB0 | c, 123, 0]); } catch (e) { } }); }
const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function buildMidiRows() {
  const outs = [...midi.outputs.values()];
  $("midiRows").innerHTML = MPARTS.map(p => {
    const r = route[p.k];
    const ports = opt("", "Son du navigateur", !r.out) + outs.map(o => opt(o.id, (o.name || "Port MIDI").replace(/</g, ""), r.out === o.id)).join("");
    const chans = Array.from({ length: 16 }, (_, i) => opt(i + 1, "Canal " + (i + 1), r.ch === i + 1)).join("");
    const third = p.note !== undefined
      ? `<select id="mn-${p.k}" aria-label="Note ${TLBL[p.k]}">${Array.from({ length: 128 }, (_, i) => opt(i, `${i} · ${NN[i % 12]}${Math.floor(i / 12) - 2}`, r.note === i)).join("")}</select>`
      : `<select id="mo-${p.k}" aria-label="Octave ${TLBL[p.k]}">${[-2, -1, 0, 1, 2].map(v => opt(v, (v > 0 ? "+" : "") + v + " oct.", r.oct === v)).join("")}</select>`;
    return `<span class="lbl">${TLBL[p.k]}</span><select class="port" id="mp-${p.k}" aria-label="Sortie ${TLBL[p.k]}">${ports}</select><select id="mc-${p.k}" aria-label="Canal ${TLBL[p.k]}">${chans}</select>${third}`;
  }).join("");
  MPARTS.forEach(p => {
    $("mp-" + p.k).addEventListener("change", e => { panic(); route[p.k].out = e.target.value; saveRoute(); });
    $("mc-" + p.k).addEventListener("change", e => { panic(); route[p.k].ch = Number(e.target.value); saveRoute(); });
    const n = $("mn-" + p.k); if (n) n.addEventListener("change", e => { panic(); route[p.k].note = Number(e.target.value); saveRoute(); });
    const o = $("mo-" + p.k); if (o) o.addEventListener("change", e => { route[p.k].oct = Number(e.target.value); saveRoute(); });
  });
  $("midiRows").hidden = false; $("clockLbl").hidden = false;
  $("midiStatus").textContent = outs.length ? `${outs.length} sortie${outs.length > 1 ? "s" : ""} MIDI trouvée${outs.length > 1 ? "s" : ""}.` : "Aucune sortie MIDI trouvée.";
}
$("midiOn").addEventListener("click", async () => {
  if (!navigator.requestMIDIAccess) { $("midiStatus").textContent = "Ce navigateur ne gère pas le MIDI. Ouvre la page dans Chrome ou Edge."; return; }
  try { midi = await navigator.requestMIDIAccess({ sysex: false }); midi.onstatechange = () => buildMidiRows(); buildMidiRows(); $("midiOn").hidden = true; }
  catch (e) { $("midiStatus").textContent = "L’accès au MIDI a été refusé. Autorise le MIDI pour ce site dans le navigateur."; }
});
const clockOn = () => midi && $("clock").checked;

/* ---------- Lecture ---------- */
let playing = false, nextTime = 0, gpos = 0, uiq = [], raf = 0, worker = null, timer = null, pendingLoad = null;
const stepDur = () => 60 / (Number($("tempo").value) * 4);
const swingOff = s => s % 2 ? stepDur() * (Number($("swing").value) / 100) * .66 : 0;
function loopStart() {
  if (pendingLoad) { applyLoaded(pendingLoad); pendingLoad = null; $("status").textContent = ""; }
  if ($("dubOn").checked) {
    const dice = TRACKS.map(t => { const v = d(6); dubMute[t] = v === 1; return v; });
    $("dubOut").textContent = "Dés dub : " + dice.join(" ") + (TRACKS.some(t => dubMute[t]) ? " → coupé : " + TRACKS.filter(t => dubMute[t]).map(t => TLBL[t]).join(", ") : " → tout joue");
  } else if (TRACKS.some(t => dubMute[t])) { TRACKS.forEach(t => dubMute[t] = false); $("dubOut").textContent = ""; }
  TRACKS.forEach(t => { const r = $("row-" + t); if (r) r.classList.toggle("dubbed", dubMute[t]); });
}
function schedule(g, t0) {
  const sd = stepDur(), b = Math.floor(g / 16), s = g % 16, t = t0 + swingOff(s);
  if (clockOn()) for (let i = 0; i < 6; i++) usedOuts().forEach(o => { try { o.send([0xF8], toPerf(t0 + i * sd / 6)); } catch (e) { } });
  drumHitsAt(b, s).forEach(([tr, vel]) => { if (!on(tr)) return; if (!send(tr, route[tr].note, vel, t, sd * .5)) drumSound(tr, t, vel); });
  if (on("skank") && SKANK[R.skank][1].includes(s)) { const dur = sd * SKANK[R.skank][2] * .8; skankNotes(chordAtG(g)).forEach(n0 => { const n = n0 + 12 * (route.skank.oct || 0); if (!send("skank", n, 90, t, dur)) lineSound("skank", n, t, dur); }); }
  ["bass", "crave", "k2"].forEach(tr => {
    if (!on(tr)) return;
    lineEvents(tr).forEach(x => { if (x.g === g) { const n = noteFor(tr, x.idx), dur = sd * x.len * (tr === "bass" ? .95 : .9); if (!send(tr, n, tr === "bass" ? 105 : 92, t, dur)) lineSound(tr, n, t, dur); } });
  });
  uiq.push({ t: t0, g });
}
function tick() {
  while (nextTime < ctx.currentTime + .12) {
    if (gpos >= LOOP()) gpos = 0;
    if (gpos === 0) loopStart();
    schedule(gpos, nextTime);
    nextTime += stepDur(); gpos++;
  }
}
function draw() {
  if (!playing) return;
  let cur = null; while (uiq.length && uiq[0].t <= ctx.currentTime) cur = uiq.shift();
  if (cur) {
    const s = cur.g % 16, b = Math.floor(cur.g / 16);
    document.querySelectorAll(".step.now").forEach(e => e.classList.remove("now"));
    document.querySelectorAll(`.step[data-s="${s}"]`).forEach(e => e.classList.add("now"));
    document.querySelectorAll(".bar.now").forEach(e => e.classList.remove("now")); const bb = document.querySelector(`.bar[data-bar="${b}"]`); if (bb) bb.classList.add("now");
    ["skank", "bass", "crave", "k2"].forEach(t => { const l = $("ph-" + t); if (l) { l.setAttribute("x1", cur.g * 10); l.setAttribute("x2", cur.g * 10); } });
  }
  raf = requestAnimationFrame(draw);
}
async function togglePlay() {
  ensureCtx(); await ctx.resume();
  if (playing) {
    playing = false; clearInterval(timer); if (worker) worker.postMessage(0); cancelAnimationFrame(raf); uiq = [];
    if (midi) { if (clockOn()) usedOuts().forEach(o => { try { o.send([0xFC]); } catch (e) { } }); panic(); }
    document.querySelectorAll(".step.now,.bar.now").forEach(e => e.classList.remove("now"));
    if (pendingLoad) { applyLoaded(pendingLoad); pendingLoad = null; $("status").textContent = ""; }
    $("play").textContent = "▶ Jouer"; $("play").setAttribute("aria-pressed", "false"); return;
  }
  playing = true; gpos = 0; nextTime = ctx.currentTime + .1; uiq = [];
  if (clockOn()) usedOuts().forEach(o => { try { o.send([0xFA], toPerf(nextTime)); } catch (e) { } });
  try { if (!worker) { worker = new Worker(URL.createObjectURL(new Blob(["let i=null;onmessage=e=>{clearInterval(i);if(e.data>0)i=setInterval(()=>postMessage(0),e.data);}"], { type: "text/javascript" }))); worker.onmessage = tick; } worker.postMessage(25); }
  catch (e) { timer = setInterval(tick, 25); }
  tick(); draw();
  $("play").textContent = "■ Arrêter"; $("play").setAttribute("aria-pressed", "true");
}

/* ---------- Enregistrement, export et chargement ---------- */
const TAG = [0x7D, ...new TextEncoder().encode("MASR")];
const getState = () => JSON.parse(JSON.stringify({ v: 2, R, tempo: Number($("tempo").value), swing: Number($("swing").value) }));
function applyLoaded(st) {
  if (st.v === 2) Object.keys(R).forEach(k => { if (st.R[k] !== undefined) R[k] = st.R[k]; });
  else { // ancien format : on garde style, mesures, tonalité, accords et batterie ; les lignes sont recréées
    const o = st.R || {}; R.style = o.style || R.style; R.bars = o.bars || R.bars;
    if (o.key) { R.tonic = o.key.tonic; R.mode = o.key.mode; }
    if (o.prog) { const i = PROGS.findIndex(p => p.join() === o.prog.join()); if (i >= 0) R.prog = i; }
    R.harm = 3; if (o.drums) ["kick", "sy1", "sy2"].forEach(t => { if (o.drums[t]) { R.drums[t] = o.drums[t]; R.drums.names[t] = ""; } });
    R.fill = st.fill ? "roll" : "none"; genMel(); genK2();
  }
  if (st.tempo) setTempo(st.tempo);
  if (st.swing !== undefined) { $("swing").value = st.swing; $("swingOut").textContent = st.swing + " %"; }
  render();
}
function loadState(st, label) {
  if (playing) { pendingLoad = JSON.parse(JSON.stringify(st)); $("status").textContent = "À la fin de la boucle : " + label + "."; return; }
  applyLoaded(JSON.parse(JSON.stringify(st))); $("status").textContent = "Chargé : " + label;
}
function buildMidi() {
  const PPQ = 480, ST = 120, ev = [], bpm = Number($("tempo").value), tempo = Math.round(60000000 / bpm);
  ev.push({ t: 0, o: 0, b: [0xFF, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255] });
  ev.push({ t: 0, o: 0, b: [0xFF, 0x58, 4, 4, 2, 24, 8] });
  const add = (k, n, vel, t0, len) => { const c = (route[k].ch - 1) & 15; n = Math.max(0, Math.min(127, n)); ev.push({ t: t0, o: 1, b: [0x90 | c, n, vel] }); ev.push({ t: t0 + len, o: 0, b: [0x80 | c, n, 0] }); };
  for (let g = 0; g < LOOP(); g++) {
    const b = Math.floor(g / 16), s = g % 16, t0 = g * ST;
    drumHitsAt(b, s).forEach(([tr, vel]) => add(tr, route[tr].note, vel, t0, 60));
    if (SKANK[R.skank][1].includes(s)) skankNotes(chordAtG(g)).forEach(n => add("skank", n + 12 * (route.skank.oct || 0), 90, t0, SKANK[R.skank][2] * ST - 20));
  }
  ["bass", "crave", "k2"].forEach(tr => lineEvents(tr).forEach(x => add(tr, noteFor(tr, x.idx), 96, x.g * ST, x.len * ST - 10)));
  ev.sort((a, b) => a.t - b.t || a.o - b.o);
  const vlq = v => { const o = [v & 0x7F]; while ((v >>= 7) > 0) o.unshift((v & 0x7F) | 0x80); return o; };
  const st = [...TAG, ...new TextEncoder().encode(JSON.stringify(getState()))];
  const trk = [0, 0xFF, 0x7F, ...vlq(st.length), ...st]; let last = 0;
  ev.forEach(e => { trk.push(...vlq(e.t - last), ...e.b); last = e.t; });
  trk.push(...vlq(Math.max(0, LOOP() * ST - last)), 0xFF, 0x2F, 0);
  const L = trk.length;
  return new Uint8Array([0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (PPQ >> 8) & 255, PPQ & 255, 0x4D, 0x54, 0x72, 0x6B, (L >>> 24) & 255, (L >> 16) & 255, (L >> 8) & 255, L & 255, ...trk]);
}
function readState(buf) {
  const u = new Uint8Array(buf);
  if (u.length < 14 || String.fromCharCode(...u.slice(0, 4)) !== "MThd") throw new Error("pas un MIDI");
  for (let i = 14; i < u.length - 6; i++) {
    if (u[i] !== 0xFF || u[i + 1] !== 0x7F) continue;
    let j = i + 2, len = 0, b; do { b = u[j++]; len = (len << 7) | (b & 0x7F); } while (b & 0x80 && j < u.length);
    if (TAG.every((x, k) => u[j + k] === x)) return JSON.parse(new TextDecoder().decode(u.slice(j + TAG.length, j + len)));
  }
  return null;
}
$("dl").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([buildMidi()], { type: "audio/midi" }));
  const a = document.createElement("a"); a.href = url; a.download = `riddim-${PCN[R.tonic]}-${MODES[R.mode].n}-${R.bars}mes.mid`.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/♯/g, "d").replace(/♭/g, "b"); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000); $("status").textContent = "Fichier MIDI téléchargé.";
});
$("loadBtn").addEventListener("click", () => $("loadMidi").click());
$("loadMidi").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
  let st = null; try { st = readState(await f.arrayBuffer()); } catch (err) { $("status").textContent = "Ce fichier n’est pas un MIDI lisible."; return; }
  if (!st || !st.R) { $("status").textContent = "Ce MIDI ne vient pas de cette page : il ne peut pas être rechargé."; return; }
  loadState(st, f.name);
});
const SAVE_KEY = "mas-riddim-saves";
function getSaves() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "[]") || []; } catch (e) { return []; } }
function putSaves(list) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(list)); return true; } catch (e) { $("status").textContent = "Le navigateur refuse d’enregistrer (stockage plein ou désactivé)."; return false; } }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function renderSaves() {
  const list = getSaves();
  $("saves").innerHTML = list.length ? list.map((x, i) => `<li><span class="sv-name">${esc(x.name)}</span><span class="sv-meta">${esc(x.meta)}</span><button class="btn btn-sm btn-line" type="button" data-load="${i}">Charger</button><button class="btn btn-sm btn-line" type="button" data-del="${i}" aria-label="Supprimer ${esc(x.name)}">✕</button></li>`).join("") : `<li class="sv-empty">Aucun riddim enregistré pour l’instant.</li>`;
}
$("saveBtn").addEventListener("click", () => {
  const list = getSaves(), name = ($("saveName").value.trim() || `Riddim ${list.length + 1}`).slice(0, 60);
  const meta = `${STYLES[R.style]} · ${PCN[R.tonic]} ${MODES[R.mode].n} · ${R.bars} mes. · ${$("tempo").value} bpm · ${new Date().toLocaleDateString("fr-FR")}`;
  list.unshift({ name, meta, state: getState() });
  if (putSaves(list)) { $("saveName").value = ""; renderSaves(); $("status").textContent = `« ${name} » enregistré dans ce navigateur.`; }
});
$("saves").addEventListener("click", e => {
  const l = e.target.closest("[data-load]"), del = e.target.closest("[data-del]"), list = getSaves();
  if (l) { const x = list[Number(l.dataset.load)]; if (x) loadState(x.state, `« ${x.name} »`); }
  if (del) { if (del.dataset.confirm !== "1") { del.dataset.confirm = "1"; del.textContent = "Supprimer ?"; return; } list.splice(Number(del.dataset.del), 1); putSaves(list); renderSaves(); }
});

/* ---------- Commandes ---------- */
document.addEventListener("click", e => {
  const st = e.target.closest(".step");
  if (st) {
    const t = st.dataset.t, s = Number(st.dataset.s);
    R.drums[t][s] = R.drums[t][s] ? 0 : (s % 4 === 0 ? 110 : s % 2 ? 75 : 95);
    R.drums.names[t] = ""; st.classList.toggle("on", !!R.drums[t][s]); st.setAttribute("aria-pressed", !!R.drums[t][s]);
    fillSelect("opt-" + t, [["", "personnalisé"]].concat(Object.keys(DTABLE[t]()).map(n => [n, n])), "");
    if (t === "kick") { changed(); $("roll-bass").innerHTML = rollSvg("bass"); }
    return;
  }
  const rb = e.target.closest("[data-roll]"); if (rb) { act(rb.dataset.roll); return; }
  const mb = e.target.closest("[data-mute]"); if (mb) { const t = mb.dataset.mute; mute[t] = !mute[t]; mb.setAttribute("aria-pressed", mute[t]); $("row-" + t).classList.toggle("muted", mute[t]); }
});
const onChange = (id, fn) => $(id).addEventListener("change", e => { fn(e.target); render(); });
onChange("style", el => { R.style = el.value; setTempo(STYLE_TEMPO[R.style]); setDrum("kick", Object.keys(KICK[R.style])[0]); setDrum("sy1", Object.keys(SNARE[R.style])[0]); });
onChange("bars", el => { R.bars = Number(el.value); genMel(); genK2(); });
onChange("tonic", el => { R.tonic = Number(el.value); });
onChange("mode", el => { R.mode = el.value; });
onChange("prog", el => { R.prog = Number(el.value); });
$("harm").addEventListener("input", e => { R.harm = Number(e.target.value); render(); });
onChange("fill", el => { R.fill = el.value; });
["kick", "sy1", "sy2"].forEach(t => onChange("opt-" + t, el => { if (el.value) setDrum(t, el.value); }));
onChange("opt-skank", el => { R.skank = el.value; });
onChange("opt-bassLock", el => { R.bass.lock = el.checked; });
onChange("opt-bassRh", el => { R.bass.rh = Number(el.value); });
onChange("opt-bassNotes", el => { R.bass.notes = el.value; });
onChange("opt-melRh", el => { R.mel.rh = Number(el.value); genMel(); genK2(); });
onChange("opt-melStruct", el => { R.mel.struct = el.value; genMel(); genK2(); });
onChange("opt-k2", el => { R.k2.mode = el.value; if (el.value === "rep") genK2(); });
$("play").addEventListener("click", togglePlay);
$("tempo").addEventListener("input", () => { $("tempoOut").textContent = $("tempo").value; });
$("swing").addEventListener("input", () => { $("swingOut").textContent = $("swing").value + " %"; });
$("dubOn").addEventListener("change", e => { if (!e.target.checked) { TRACKS.forEach(t => dubMute[t] = false); $("dubOut").textContent = ""; render(); } });

/* ---------- Départ ---------- */
setTempo(STYLE_TEMPO.dub);
randomKey(); R.prog = d(8) - 1;
setDrum("kick", "one drop"); setDrum("sy1", "rim sur le 3"); setDrum("sy2", "contre-temps");
genMel(); genK2();
render(); renderSaves();
window.__riddim = { R, act, buildMidi, readState, bassEvents, lineEvents };
})();
