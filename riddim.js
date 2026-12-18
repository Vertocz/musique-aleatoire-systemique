(() => {
"use strict";
/* Riddim : séquenceur 16 pas et lignes aux dés pour dub, ragga, électro dancehall (4/4). Page sans lien. */
const $ = id => document.getElementById(id);
const d = n => 1 + Math.floor(Math.random() * n);
const mod = (a, n) => ((a % n) + n) % n;

/* ---------- Tables ---------- */
const STYLES = { dub: "Dub", ragga: "Ragga", edh: "Électro dancehall" };
const STYLE_TEMPO = { dub: 76, ragga: 92, edh: 102 };
const PCN = ["Do", "Do♯", "Ré", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
const MODES = { aeo: { n: "mineur", iv: [0, 2, 3, 5, 7, 8, 10] }, dor: { n: "dorien", iv: [0, 2, 3, 5, 7, 9, 10] }, ion: { n: "majeur", iv: [0, 2, 4, 5, 7, 9, 11] } };
const PROGS = [[0], [0, 3], [0, 6], [0, 5], [0, 3, 0, 4], [0, 5, 2, 6], [0, 6, 5, 6], [3, 6, 0, 0]];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
// Batterie : une table D6 par style et par piste (pas 0 à 15)
const KICK = {
  dub: [["one drop", [8]], ["one drop", [8]], ["rockers", [0, 8]], ["rockers", [0, 8]], ["steppers", [0, 4, 8, 12]], ["steppers", [0, 4, 8, 12]]],
  ragga: [["rockers", [0, 8]], ["rockers", [0, 8]], ["3-3-2", [0, 6, 12]], ["3-3-2", [0, 6, 12]], ["steppers", [0, 4, 8, 12]], ["one drop", [8]]],
  edh: [["3-3-2", [0, 6, 12]], ["3-3-2", [0, 6, 12]], ["dembow", [0, 4, 8, 12]], ["dembow", [0, 4, 8, 12]], ["bam bam", [0, 3, 8, 11]], ["cassé", [0, 7, 10]]]
};
const SNARE = {
  dub: [["rim sur le 3", [8]], ["rim sur le 3", [8]], ["2 et 4", [4, 12]], ["2 et 4", [4, 12]], ["2 et 4 + fantôme", [4, 12, 15]], ["rim décalé", [8, 14]]],
  ragga: [["2 et 4", [4, 12]], ["2 et 4", [4, 12]], ["2 et 4 + fantôme", [4, 12, 7]], ["dembow", [3, 6, 11, 14]], ["rim sur le 3", [8]], ["2 et 4 + fantôme", [4, 12, 15]]],
  edh: [["dembow", [3, 6, 11, 14]], ["dembow", [3, 6, 11, 14]], ["2 et 4", [4, 12]], ["3-3-2 décalé", [3, 6, 10, 14]], ["dembow + fin", [3, 6, 11, 13, 14]], ["2 et 4 + fantôme", [4, 12, 7]]]
};
const HAT = [["contre-temps", "off"], ["croches", "8"], ["doubles croches", "16"], ["doubles accentuées", "16a"], ["galop", "gal"], ["clairsemé aux dés", "rnd"]];
const FILLS = [["roulement", [12, 13, 14, 15], "s"], ["roulement", [12, 13, 14, 15], "s"], ["grosse caisse / caisse claire", [12, 13, 14, 15], "ks"], ["grosse caisse / caisse claire", [12, 13, 14, 15], "ks"], ["trois coups", [12, 14, 15], "s"], ["silence puis coup", [15], "s"]];
const SKANK = [["contre-temps", [2, 6, 10, 14], 1], ["contre-temps", [2, 6, 10, 14], 1], ["double skank", [2, 3, 6, 7, 10, 11, 14, 15], 1], ["double skank", [2, 3, 6, 7, 10, 11, 14, 15], 1], ["sur 2 et 4", [4, 12], 2], ["contre-temps de 2 et 4", [6, 14], 1]];
const BASS_R = [
  ["roulant", [[0, 3], [3, 3], [6, 2], [10, 4], [14, 2]]],
  ["posé", [[0, 6], [8, 2], [10, 2], [12, 4]]],
  ["one drop", [[2, 2], [4, 4], [10, 2], [12, 2], [14, 2]]],
  ["sautillant", [[0, 2], [3, 1], [4, 4], [8, 2], [11, 1], [12, 4]]],
  ["notes longues", [[0, 8], [8, 8]]],
  ["3-3-2", [[0, 3], [3, 3], [6, 2], [8, 3], [11, 3], [14, 2]]]
];
const MEL_R = [
  [[0, 4], [6, 2], [8, 6]],
  [[2, 2], [4, 2], [6, 4], [12, 4]],
  [[0, 2], [2, 2], [4, 4], [10, 2], [12, 2], [14, 2]],
  [[0, 8], [10, 2], [12, 4]],
  [[4, 4], [8, 2], [10, 2], [12, 4]],
  [[0, 3], [3, 3], [6, 2], [8, 8]]
];
const short = a => a.length > 16 ? a.slice(0, 16).join(" ") + " …" : a.join(" ");
const STEP = { 1: -2, 2: -1, 3: -1, 4: 0, 5: 1, 6: 1, 7: 2 };

/* ---------- État ---------- */
const R = { style: "dub", bars: 4, key: null, prog: null, drums: null, skank: null, bass: null, mel: null, ctr: null };
const LOG = {};
const TRACKS = ["kick", "sy1", "sy2", "skank", "bass", "mel", "ctr"];
const TLBL = { kick: "Kick (Lancet)", sy1: "SY-1 voie 1", sy2: "SY-1 voie 2", skank: "Skank (MPC)", bass: "Basse (Kobol)", mel: "Mélodie (K-2)", ctr: "Contre-chant (Crave)" };
const mute = {}, dubMute = {};
TRACKS.forEach(t => { mute[t] = false; dubMute[t] = false; });

/* ---------- Harmonie ---------- */
function rollStyle() { const v = d(6), s = v <= 2 ? "dub" : v <= 4 ? "ragga" : "edh"; R.style = s; LOG.style = [`D6 ${v} → ${STYLES[s]}`]; $("style").value = s; setTempo(STYLE_TEMPO[s]); }
function rollKey() {
  const a = d(12), b = d(6), m = b <= 4 ? "aeo" : b === 5 ? "dor" : "ion";
  R.key = { tonic: a - 1, mode: m }; LOG.key = [`D12 ${a} → ${PCN[a - 1]}`, `D6 ${b} → ${MODES[m].n}`];
}
function rollProg() { const v = d(8); R.prog = PROGS[v - 1]; LOG.prog = [`D8 ${v} → ${R.prog.map(x => degName(x)).join(" – ")}`]; }
const scaleIv = () => MODES[R.key.mode].iv;
function pcOf(idx) { return mod(R.key.tonic + scaleIv()[mod(idx, 7)], 12); }
function midiOf(base, idx) { return base + scaleIv()[mod(idx, 7)] + 12 * Math.floor(idx / 7); }
function triadQ(deg) { const iv = scaleIv(); const r = iv[deg % 7], t = mod(iv[(deg + 2) % 7] - r, 12), f = mod(iv[(deg + 4) % 7] - r, 12); return t === 3 ? (f === 6 ? "dim" : "m") : (f === 8 ? "aug" : ""); }
function degName(deg) { const q = triadQ(deg); const r = ROMAN[deg]; return q === "m" || q === "dim" ? r.toLowerCase() + (q === "dim" ? "°" : "") : r; }
function chordName(deg) { const q = triadQ(deg); return PCN[pcOf(deg)] + (q === "m" ? " m" : q === "dim" ? " dim" : q === "aug" ? "+" : ""); }
// accord (degré) au pas s de la mesure b
function chordAt(b, s) {
  const P = R.prog, L = P.length, B = R.bars;
  if (B >= L) return P[b % L];
  const k = L / B, len = 16 / k;
  return P[(b * k + Math.floor(s / len)) % L];
}
function chordStart(b, s) { const B = R.bars, L = R.prog.length; if (B >= L) return s === 0; return s % (16 / (L / B)) === 0; }
const chordIdx = deg => [deg, deg + 2, deg + 4];
function nearestChordTone(deg, from, choice) { // choice 0 fondamentale, 1 tierce, 2 quinte
  const t = chordIdx(deg)[choice]; let best = t, bd = 1e9;
  for (let o = -21; o <= 21; o += 7) { const c = t + o; if (Math.abs(c - from) < bd) { bd = Math.abs(c - from); best = c; } }
  return best;
}

/* ---------- Batterie ---------- */
function rollDrumTrack(t) {
  const v = d(6); let steps = [], vel = [];
  if (t === "kick") { const [n, st] = KICK[R.style][v - 1]; steps = st; LOG.kick = [`D6 ${v} → ${n}`]; }
  else if (t === "sy1") { const [n, st] = SNARE[R.style][v - 1]; steps = st; LOG.sy1 = [`D6 ${v} → ${n}`]; }
  else {
    const [n, k] = HAT[v - 1]; const extra = [];
    if (k === "off") steps = [2, 6, 10, 14];
    else if (k === "8") steps = [0, 2, 4, 6, 8, 10, 12, 14];
    else if (k === "16" || k === "16a") steps = [...Array(16).keys()];
    else if (k === "gal") steps = [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15];
    else { for (let s = 0; s < 16; s++) { const r = d(6); extra.push(r); if (r >= 4) steps.push(s); } }
    LOG.sy2 = [`D6 ${v} → ${n}` + (extra.length ? ` (${extra.join("")})` : "")];
    if (k === "16a") vel = steps.map(s => s % 4 === 2 ? 110 : s % 2 ? 55 : 80);
  }
  const row = Array(16).fill(0);
  steps.forEach((s, i) => { row[s] = vel[i] || (s % 4 === 0 ? 110 : s % 2 ? 70 : 92); });
  R.drums[t] = row;
}
function rollFill() { const v = d(6); R.drums.fill = FILLS[v - 1]; LOG.fill = [`D6 ${v} → ${FILLS[v - 1][0]}`]; }
function rollDrums() { R.drums = R.drums || {}; ["kick", "sy1", "sy2"].forEach(rollDrumTrack); rollFill(); }
function drumHitsAt(b, s) { // [[piste, vélocité]]
  const out = [], D = R.drums;
  const fillOn = $("fillOn").checked && b === R.bars - 1 && s >= 12;
  if (fillOn) {
    const [, st, kind] = D.fill;
    if (st.includes(s)) { const v = 70 + (s - 12) * 15; if (kind === "ks" && s % 2 === 0) out.push(["kick", v]); else out.push(["sy1", v]); }
    if (D.sy2[s]) out.push(["sy2", Math.round(D.sy2[s] * .7)]);
    return out;
  }
  ["kick", "sy1", "sy2"].forEach(t => { if (D[t][s]) out.push([t, D[t][s]]); });
  return out;
}

/* ---------- Lignes ---------- */
function rollSkank() { const v = d(6); const [n, st, len] = SKANK[v - 1]; R.skank = { steps: st, len }; LOG.skank = [`D6 ${v} → ${n}`]; }
function rollBass() {
  const v = d(6), [n, cells] = BASS_R[v - 1], notes = [], dice = [];
  let prev = 0;
  for (let b = 0; b < R.bars; b++) {
    cells.forEach(([st, len], i) => {
      const deg = chordAt(b, st);
      let idx;
      const first = i === 0 || chordStart(b, st) || cells.slice(0, i).every(([s2]) => chordAt(b, s2) !== deg);
      if (first) idx = nearestChordTone(deg, prev, 0);
      else {
        const r = d(8); dice.push(r);
        const root = nearestChordTone(deg, prev, 0);
        if (r === 1) idx = root; else if (r === 2) idx = root + 7; else if (r === 3) idx = nearestChordTone(deg, prev, 2);
        else if (r === 4) idx = nearestChordTone(deg, prev, 1); else if (r === 5) idx = prev - 1; else if (r === 6) idx = prev + 1;
        else if (r === 7) idx = root - 1;
        else { const nb = b + (st + len >= 16 ? 1 : 0), nd = chordAt(nb % R.bars, (st + len) % 16), tgt = nearestChordTone(nd, prev, 0); idx = tgt + (tgt > prev ? -1 : 1); }
      }
      while (idx > 9) idx -= 7; while (idx < -4) idx += 7;
      notes.push({ b, s: st, len, idx }); prev = idx;
    });
  }
  R.bass = { notes }; LOG.bass = [`D6 ${v} → ${n}`, dice.length ? `D8 : ${short(dice)}` : ""];
}
function rollMel() {
  const sv = d(6), struct = sv <= 2 ? "même motif" : sv <= 4 ? "A B" : "libre";
  const notes = [], rh = [], dice = [];
  let prev = 4, motif = null, motifB = null;
  for (let b = 0; b < R.bars; b++) {
    const reuse = struct === "même motif" ? motif : struct === "A B" ? (b % 2 ? motifB : motif) : null;
    if (reuse) {
      const deg0 = chordAt(b, 0), shift = nearestChordTone(deg0, reuse.anchor, 0) - reuse.anchorRoot;
      reuse.notes.forEach(x => notes.push({ b, s: x.s, len: x.len, idx: x.idx + shift }));
      prev = notes[notes.length - 1].idx; continue;
    }
    const r = d(6); rh.push(r);
    const cells = MEL_R[r - 1], bar = [];
    cells.forEach(([st, len], i) => {
      const deg = chordAt(b, st); let idx;
      if (i === 0 || chordStart(b, st)) { const c = d(6); dice.push(c); idx = nearestChordTone(deg, prev, c <= 2 ? 0 : c <= 4 ? 1 : 2); }
      else { const m = d(8); dice.push(m); idx = m === 8 ? nearestChordTone(deg, prev + 1, d(3) - 1) : prev + STEP[m]; }
      if (idx > 11) idx -= 3; if (idx < -1) idx += 3;
      bar.push({ b, s: st, len, idx }); prev = idx;
    });
    bar.forEach(x => notes.push(x));
    const pack = { notes: bar.map(x => ({ s: x.s, len: x.len, idx: x.idx })), anchor: bar[0].idx, anchorRoot: nearestChordTone(chordAt(b, 0), bar[0].idx, 0) };
    if (!motif) motif = pack; else if (!motifB) motifB = pack;
  }
  R.mel = { notes }; LOG.mel = [`D6 ${sv} → ${struct}`, `rythmes D6 : ${rh.join(" ")}`, `notes : ${short(dice)}`];
}
function melSounding(b, s) { return R.mel.notes.some(x => x.b === b && s >= x.s && s < x.s + x.len); }
function rollCtr() {
  const v = d(6), notes = [], dice = [];
  let prev = 2;
  if (v <= 3) {
    for (let b = 0; b < R.bars; b++) for (let s = 0; s < 16; s++) {
      if (!(s === 0 || chordStart(b, s))) continue;
      let e = s + 1; while (e < 16 && !chordStart(b, e)) e++;
      const c = d(6); dice.push(c); const deg = chordAt(b, s);
      let idx = c <= 2 ? nearestChordTone(deg, prev, 1) : c <= 4 ? nearestChordTone(deg, prev, 2) : nearestChordTone(deg, prev, 0) + 6;
      while (idx > 8) idx -= 7; while (idx < -2) idx += 7;
      notes.push({ b, s, len: e - s, idx }); prev = idx;
    }
    LOG.ctr = [`D6 ${v} → nappes`, `notes D6 : ${short(dice)}`];
  } else {
    for (let b = 0; b < R.bars; b++) for (let s = 0; s < 16; s += 2) {
      if (melSounding(b, s)) continue;
      const r = d(6); dice.push(r); if (r < 5) continue;
      const deg = chordAt(b, s); let idx = nearestChordTone(deg, prev, d(3) - 1);
      while (idx > 8) idx -= 7; while (idx < -2) idx += 7;
      notes.push({ b, s, len: 2, idx }); prev = idx;
    }
    LOG.ctr = [`D6 ${v} → réponses à la mélodie`, `D6 par croche libre : ${short(dice)}`];
  }
  R.ctr = { notes };
}

/* ---------- Relances ---------- */
function regen(what) {
  if (what === "all") { rollKey(); rollProg(); rollDrums(); rollSkank(); rollBass(); rollMel(); rollCtr(); }
  else if (what === "style") { rollStyle(); rollDrums(); }
  else if (what === "drumsStyle") rollDrums();
  else if (what === "key") rollKey();
  else if (what === "prog" || what === "bars") { if (what === "bars" && pendingBars) { R.bars = pendingBars; pendingBars = null; } if (what === "prog") rollProg(); rollBass(); rollMel(); rollCtr(); }
  else if (what === "kick" || what === "sy1" || what === "sy2") rollDrumTrack(what);
  else if (what === "fill") rollFill();
  else if (what === "skank") rollSkank();
  else if (what === "bass") rollBass();
  else if (what === "mel") { rollMel(); }
  else if (what === "ctr") rollCtr();
  render();
}
let pending = [], pendingBars = null;
function request(what) {
  if (!playing) { regen(what); return; }
  if (what === "all") pending = ["all"]; else if (!pending.includes("all") && !pending.includes(what)) pending.push(what);
  $("status").textContent = "À la fin de la boucle : " + pending.map(w => PLBL[w] || w).join(", ") + ".";
}
const PLBL = { all: "tout", style: "le style", key: "la tonalité", prog: "les accords", bars: "le nombre de mesures", kick: "le kick", sy1: "la SY-1 voie 1", sy2: "la SY-1 voie 2", fill: "le fill", skank: "le skank", bass: "la basse", mel: "la mélodie", ctr: "le contre-chant", load: "le fichier chargé" };

/* ---------- Affichage ---------- */
function setTempo(v) { $("tempo").value = v; $("tempoOut").textContent = v; }
function render() {
  $("keyOut").textContent = PCN[R.key.tonic] + " " + MODES[R.key.mode].n;
  $("log-key").textContent = LOG.key.join(" · ");
  $("log-prog").textContent = LOG.prog.join(" · ");
  $("log-style").textContent = (LOG.style || ["choisi à la main"]).join(" · ");
  const bars = [];
  for (let b = 0; b < R.bars; b++) {
    const names = []; for (let s = 0; s < 16; s++) if (s === 0 || chordStart(b, s)) { const c = chordName(chordAt(b, s)); if (s === 0 || names[names.length - 1] !== c) names.push(c); }
    bars.push(`<span class="bar" data-bar="${b}"><b>${b + 1}</b>${names.join(" · ")}</span>`);
  }
  $("chords").innerHTML = bars.join("");
  ["kick", "sy1", "sy2"].forEach(t => {
    $("steps-" + t).innerHTML = R.drums[t].map((v, s) => `<button type="button" class="step${v ? " on" : ""}${s % 4 === 0 ? " beat" : ""}" data-t="${t}" data-s="${s}" aria-pressed="${!!v}" aria-label="${TLBL[t]} pas ${s + 1}"></button>`).join("");
    $("log-" + t).textContent = LOG[t].join(" · ");
  });
  $("log-fill").textContent = LOG.fill.join(" · ");
  ["skank", "bass", "mel", "ctr"].forEach(t => { $("log-" + t).textContent = LOG[t].filter(Boolean).join(" · "); $("roll-" + t).innerHTML = rollSvg(t); });
  TRACKS.forEach(t => { const r = $("row-" + t); if (r) { r.classList.toggle("muted", mute[t]); r.classList.toggle("dubbed", dubMute[t]); } const m = $("mute-" + t); if (m) m.setAttribute("aria-pressed", mute[t]); });
}
function lineNotes(t) {
  if (t === "skank") { const out = []; for (let b = 0; b < R.bars; b++) R.skank.steps.forEach(s => out.push({ b, s, len: R.skank.len, idx: chordAt(b, s), chord: true })); return out; }
  return R[t].notes;
}
function rollSvg(t) {
  const ns = lineNotes(t), W = R.bars * 16, w = 10, h = 54;
  const ids = ns.map(x => x.idx), lo = Math.min(...ids) - 1, hi = Math.max(...ids) + 1, span = Math.max(4, hi - lo);
  let g = "";
  for (let b = 0; b < R.bars; b++) g += `<rect x="${b * 16 * w}" y="0" width="${16 * w}" height="${h}" fill="${b % 2 ? "var(--tint)" : "transparent"}"/>`;
  for (let s = 0; s < W; s += 4) g += `<line x1="${s * w}" y1="0" x2="${s * w}" y2="${h}" stroke="var(--line)"/>`;
  ns.forEach(x => {
    const y = h - 6 - ((x.idx - lo) / span) * (h - 12);
    if (x.chord) [0, 1, 2].forEach(k => g += `<rect x="${(x.b * 16 + x.s) * w + 1}" y="${(y - 4 - k * 5).toFixed(1)}" width="${x.len * w - 2}" height="4" rx="1.5" fill="var(--deep)"/>`);
    else g += `<rect x="${(x.b * 16 + x.s) * w + 1}" y="${(y - 3).toFixed(1)}" width="${Math.max(3, x.len * w - 2)}" height="6" rx="2" fill="var(--deep)"/>`;
  });
  g += `<line id="ph-${t}" x1="-10" y1="0" x2="-10" y2="${h}" stroke="var(--ink)" stroke-width="2"/>`;
  return `<svg viewBox="0 0 ${W * w} ${h}" preserveAspectRatio="none" width="100%" height="${h}" role="img" aria-label="${TLBL[t]}">${g}</svg>`;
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
  else if (t === "mel") tone(mtof(n), time, dur, { type: "sawtooth", gain: .07, attack: .02, release: .08, cutoff: 2200 });
  else tone(mtof(n), time, dur, { type: "triangle", gain: .1, attack: .04, release: .12, cutoff: 3000 });
}

/* ---------- MIDI ---------- */
const MPARTS = [
  { k: "kick", ch: 11, note: 36 }, { k: "sy1", ch: 12, note: 36 }, { k: "sy2", ch: 12, note: 38 },
  { k: "skank", ch: 1, oct: 0 }, { k: "bass", ch: 2, oct: 0 }, { k: "mel", ch: 3, oct: 0 }, { k: "ctr", ch: 4, oct: 0 }
];
let midi = null, route = {};
try { route = JSON.parse(localStorage.getItem("mas-riddim") || "{}") || {}; } catch (e) { route = {}; }
MPARTS.forEach(p => { if (!route[p.k]) route[p.k] = { out: "", ch: p.ch, note: p.note, oct: p.oct }; });
const saveRoute = () => { try { localStorage.setItem("mas-riddim", JSON.stringify(route)); } catch (e) { } };
const toPerf = t => performance.now() + (t - ctx.currentTime) * 1000;
function outFor(k) { const r = route[k]; if (!midi || !r || !r.out) return null; return midi.outputs.get(r.out) || null; }
function send(k, note, vel, t, dur) {
  const o = outFor(k); if (!o) return false; const c = (route[k].ch - 1) & 15; const nn = Math.max(0, Math.min(127, note));
  try { o.send([0x90 | c, nn, vel], toPerf(t)); o.send([0x80 | c, nn, 0], toPerf(t + dur)); } catch (e) { }
  return true;
}
function usedOuts() { const m = new Map(); MPARTS.forEach(p => { const o = outFor(p.k); if (o) m.set(o.id, o); }); return [...m.values()]; }
function panic() { usedOuts().forEach(o => { try { if (o.clear) o.clear(); } catch (e) { } }); MPARTS.forEach(p => { const o = outFor(p.k); if (!o) return; const c = (route[p.k].ch - 1) & 15; try { o.send([0xB0 | c, 123, 0]); } catch (e) { } }); }
const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function buildMidiRows() {
  const outs = [...midi.outputs.values()];
  const opt = (v, l, sel) => `<option value="${v}"${sel ? " selected" : ""}>${l}</option>`;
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

/* ---------- Notes jouées ---------- */
const BASE = () => ({ bass: 36 + R.key.tonic - (R.key.tonic > 7 ? 12 : 0), mel: 60 + R.key.tonic - (R.key.tonic > 7 ? 12 : 0) });
function skankNotes(deg) { const iv = scaleIv(); const out = chordIdx(deg).map(i => { const pc = mod(R.key.tonic + iv[mod(i, 7)], 12); return 60 + mod(pc - 60, 12) - (mod(pc - 60, 12) > 7 ? 12 : 0); }); return out.sort((a, b) => a - b); }
function noteFor(t, idx) { const B = BASE(); const base = t === "bass" ? B.bass : t === "ctr" ? B.mel - 12 : B.mel; return midiOf(base, idx) + 12 * (route[t].oct || 0); }
function on(t) { return !mute[t] && !dubMute[t]; }

/* ---------- Lecture ---------- */
let playing = false, nextTime = 0, step = 0, bar = 0, uiq = [], raf = 0, worker = null, timer = null;
const stepDur = () => 60 / (Number($("tempo").value) * 4);
function swingOff(s) { return s % 2 ? stepDur() * (Number($("swing").value) / 100) * .66 : 0; }
function loopStart() {
  if (pending.length) {
    const p = pending; pending = [];
    if (p.includes("load") && pendingLoad) { applyLoaded(pendingLoad); pendingLoad = null; }
    else p.forEach(w => regen(w));
    $("status").textContent = "";
  }
  if ($("dubOn").checked) {
    const dice = [];
    TRACKS.forEach(t => { const v = d(6); dice.push(v); dubMute[t] = v === 1; });
    $("dubOut").textContent = "Dés dub : " + dice.join(" ") + (TRACKS.some(t => dubMute[t]) ? " → coupé : " + TRACKS.filter(t => dubMute[t]).map(t => TLBL[t]).join(", ") : " → tout joue");
  } else if (TRACKS.some(t => dubMute[t])) { TRACKS.forEach(t => dubMute[t] = false); $("dubOut").textContent = ""; }
  TRACKS.forEach(t => { const r = $("row-" + t); if (r) r.classList.toggle("dubbed", dubMute[t]); });
}
function schedule(b, s, t0) {
  const sd = stepDur(), t = t0 + swingOff(s);
  if (clockOn()) for (let i = 0; i < 6; i++) usedOuts().forEach(o => { try { o.send([0xF8], toPerf(t0 + i * sd / 6)); } catch (e) { } });
  drumHitsAt(b, s).forEach(([tr, vel]) => { if (!on(tr)) return; if (!send(tr, route[tr].note, vel, t, sd * .5)) drumSound(tr, t, vel); });
  if (on("skank") && R.skank.steps.includes(s)) { const ns = skankNotes(chordAt(b, s)).map(n => n + 12 * (route.skank.oct || 0)); const dur = sd * R.skank.len * .8; ns.forEach(n => { if (!send("skank", n, 90, t, dur)) lineSound("skank", n, t, dur); }); }
  ["bass", "mel", "ctr"].forEach(tr => { if (!on(tr)) return; R[tr].notes.forEach(x => { if (x.b === b && x.s === s) { const n = noteFor(tr, x.idx), dur = sd * x.len * .92; if (!send(tr, n, tr === "bass" ? 105 : 92, t, dur)) lineSound(tr, n, t, dur); } }); });
  uiq.push({ t: t0, b, s });
}
function tick() {
  while (nextTime < ctx.currentTime + .12) {
    if (step === 0 && bar === 0) loopStart();
    schedule(bar, step, nextTime);
    nextTime += stepDur(); step++;
    if (step >= 16) { step = 0; bar = (bar + 1) % R.bars; }
  }
}
function draw() {
  if (!playing) return;
  let cur = null; while (uiq.length && uiq[0].t <= ctx.currentTime) cur = uiq.shift();
  if (cur) {
    document.querySelectorAll(".step.now").forEach(e => e.classList.remove("now"));
    document.querySelectorAll(`.step[data-s="${cur.s}"]`).forEach(e => e.classList.add("now"));
    document.querySelectorAll(".bar.now").forEach(e => e.classList.remove("now")); const bb = document.querySelector(`.bar[data-bar="${cur.b}"]`); if (bb) bb.classList.add("now");
    ["skank", "bass", "mel", "ctr"].forEach(t => { const l = $("ph-" + t); if (l) { const x = (cur.b * 16 + cur.s) * 10; l.setAttribute("x1", x); l.setAttribute("x2", x); } });
  }
  raf = requestAnimationFrame(draw);
}
async function togglePlay() {
  ensureCtx(); await ctx.resume();
  if (playing) {
    playing = false; clearInterval(timer); if (worker) worker.postMessage(0); cancelAnimationFrame(raf); uiq = [];
    if (midi) { if (clockOn()) usedOuts().forEach(o => { try { o.send([0xFC]); } catch (e) { } }); panic(); }
    document.querySelectorAll(".step.now,.bar.now").forEach(e => e.classList.remove("now"));
    $("play").textContent = "▶ Jouer"; $("play").setAttribute("aria-pressed", "false");
    if (pending.length) { const p = pending; pending = []; p.forEach(w => w === "load" ? (pendingLoad && applyLoaded(pendingLoad)) : regen(w)); pendingLoad = null; $("status").textContent = ""; }
    return;
  }
  playing = true; step = 0; bar = 0; nextTime = ctx.currentTime + .1; uiq = [];
  if (clockOn()) usedOuts().forEach(o => { try { o.send([0xFA], toPerf(nextTime)); } catch (e) { } });
  try { if (!worker) { worker = new Worker(URL.createObjectURL(new Blob(["let i=null;onmessage=e=>{clearInterval(i);if(e.data>0)i=setInterval(()=>postMessage(0),e.data);}"], { type: "text/javascript" }))); worker.onmessage = tick; } worker.postMessage(25); }
  catch (e) { timer = setInterval(tick, 25); }
  tick(); draw();
  $("play").textContent = "■ Arrêter"; $("play").setAttribute("aria-pressed", "true");
}

/* ---------- Export / chargement MIDI ---------- */
const TAG = [0x7D, ...new TextEncoder().encode("MASR")];
function buildMidi() {
  const PPQ = 480, ST = 120, ev = [], bpm = Number($("tempo").value), tempo = Math.round(60000000 / bpm);
  ev.push({ t: 0, o: 0, b: [0xFF, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255] });
  ev.push({ t: 0, o: 0, b: [0xFF, 0x58, 4, 4, 2, 24, 8] });
  const add = (k, n, vel, t0, len) => { const c = (route[k].ch - 1) & 15; ev.push({ t: t0, o: 1, b: [0x90 | c, n, vel] }); ev.push({ t: t0 + len, o: 0, b: [0x80 | c, n, 0] }); };
  for (let b = 0; b < R.bars; b++) for (let s = 0; s < 16; s++) {
    const t0 = (b * 16 + s) * ST;
    drumHitsAt(b, s).forEach(([tr, vel]) => add(tr, route[tr].note, vel, t0, 60));
    if (R.skank.steps.includes(s)) skankNotes(chordAt(b, s)).forEach(n => add("skank", n + 12 * (route.skank.oct || 0), 90, t0, R.skank.len * ST - 20));
    ["bass", "mel", "ctr"].forEach(tr => R[tr].notes.forEach(x => { if (x.b === b && x.s === s) add(tr, noteFor(tr, x.idx), 96, t0, x.len * ST - 10); }));
  }
  ev.sort((a, b) => a.t - b.t || a.o - b.o);
  const vlq = v => { const o = [v & 0x7F]; while ((v >>= 7) > 0) o.unshift((v & 0x7F) | 0x80); return o; };
  const st = [...TAG, ...new TextEncoder().encode(JSON.stringify(getState()))];
  const trk = [0, 0xFF, 0x7F, ...vlq(st.length), ...st]; let last = 0;
  ev.forEach(e => { trk.push(...vlq(e.t - last), ...e.b); last = e.t; });
  trk.push(...vlq(R.bars * 16 * ST - last), 0xFF, 0x2F, 0);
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
function getState() { return { v: 1, R, LOG, tempo: Number($("tempo").value), swing: Number($("swing").value), fill: $("fillOn").checked }; }
let pendingLoad = null;
function loadState(st, label) {
  if (playing) { pendingLoad = JSON.parse(JSON.stringify(st)); pending = ["load"]; $("status").textContent = "À la fin de la boucle : " + label + "."; return; }
  applyLoaded(JSON.parse(JSON.stringify(st))); $("status").textContent = "Chargé : " + label;
}
/* ---------- Mes riddims (enregistrés dans le navigateur) ---------- */
const SAVE_KEY = "mas-riddim-saves";
function getSaves() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "[]") || []; } catch (e) { return []; } }
function putSaves(list) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(list)); return true; } catch (e) { $("status").textContent = "Le navigateur refuse d’enregistrer (stockage plein ou désactivé)."; return false; } }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function renderSaves() {
  const list = getSaves();
  $("saves").innerHTML = list.length ? list.map((x, i) => `<li><span class="sv-name">${esc(x.name)}</span><span class="sv-meta">${esc(x.meta)}</span><button class="btn btn-sm btn-line" type="button" data-load="${i}">Charger</button><button class="btn btn-sm btn-line" type="button" data-del="${i}" aria-label="Supprimer ${esc(x.name)}">✕</button></li>`).join("") : `<li class="sv-empty">Aucun riddim enregistré pour l’instant.</li>`;
}
$("saveBtn").addEventListener("click", () => {
  const list = getSaves();
  const name = ($("saveName").value.trim() || `Riddim ${list.length + 1}`).slice(0, 60);
  const meta = `${STYLES[R.style]} · ${PCN[R.key.tonic]} ${MODES[R.key.mode].n} · ${R.bars} mes. · ${$("tempo").value} bpm · ${new Date().toLocaleDateString("fr-FR")}`;
  list.unshift({ name, meta, state: JSON.parse(JSON.stringify(getState())) });
  if (putSaves(list)) { $("saveName").value = ""; renderSaves(); $("status").textContent = `« ${name} » enregistré dans ce navigateur.`; }
});
$("saves").addEventListener("click", e => {
  const l = e.target.closest("[data-load]"), del = e.target.closest("[data-del]"), list = getSaves();
  if (l) { const x = list[Number(l.dataset.load)]; if (x) loadState(x.state, `« ${x.name} »`); }
  if (del) { const i = Number(del.dataset.del); if (del.dataset.confirm !== "1") { del.dataset.confirm = "1"; del.textContent = "Supprimer ?"; return; } list.splice(i, 1); putSaves(list); renderSaves(); }
});
function applyLoaded(st) {
  Object.keys(R).forEach(k => { if (st.R[k] !== undefined) R[k] = st.R[k]; });
  Object.assign(LOG, st.LOG || {});
  $("style").value = R.style; $("bars").value = String(R.bars);
  if (st.tempo) setTempo(st.tempo);
  if (st.swing !== undefined) { $("swing").value = st.swing; $("swingOut").textContent = st.swing + " %"; }
  if (st.fill !== undefined) $("fillOn").checked = st.fill;
  render();
}
$("dl").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([buildMidi()], { type: "audio/midi" }));
  const a = document.createElement("a"); a.href = url; a.download = `riddim-${PCN[R.key.tonic]}-${MODES[R.key.mode].n}-${R.bars}mes.mid`.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/♯/g, "d").replace(/♭/g, "b"); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000); $("status").textContent = "Fichier MIDI téléchargé.";
});
$("loadBtn").addEventListener("click", () => $("loadMidi").click());
$("loadMidi").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
  let st = null; try { st = readState(await f.arrayBuffer()); } catch (err) { $("status").textContent = "Ce fichier n’est pas un MIDI lisible."; return; }
  if (!st || !st.R) { $("status").textContent = "Ce MIDI ne vient pas de cette page : il ne peut pas être rechargé."; return; }
  loadState(st, f.name);
});

/* ---------- Commandes ---------- */
document.addEventListener("click", e => {
  const st = e.target.closest(".step");
  if (st) { const t = st.dataset.t, s = Number(st.dataset.s); R.drums[t][s] = R.drums[t][s] ? 0 : (s % 4 === 0 ? 110 : s % 2 ? 70 : 92); st.classList.toggle("on", !!R.drums[t][s]); st.setAttribute("aria-pressed", !!R.drums[t][s]); LOG[t] = ["modifié à la main"]; $("log-" + t).textContent = LOG[t][0]; return; }
  const rb = e.target.closest("[data-roll]"); if (rb) { request(rb.dataset.roll); return; }
  const mb = e.target.closest("[data-mute]"); if (mb) { const t = mb.dataset.mute; mute[t] = !mute[t]; mb.setAttribute("aria-pressed", mute[t]); $("row-" + t).classList.toggle("muted", mute[t]); }
});
$("play").addEventListener("click", togglePlay);
$("tempo").addEventListener("input", () => { $("tempoOut").textContent = $("tempo").value; });
$("swing").addEventListener("input", () => { $("swingOut").textContent = $("swing").value + " %"; });
$("style").addEventListener("change", e => { R.style = e.target.value; LOG.style = ["choisi à la main"]; setTempo(STYLE_TEMPO[R.style]); request("drumsStyle"); });
PLBL.drumsStyle = "la batterie du nouveau style";
$("bars").addEventListener("change", e => { const v = Number(e.target.value); if (!playing) { R.bars = v; regen("bars"); return; } pendingBars = v; request("bars"); });
$("dubOn").addEventListener("change", e => { if (!e.target.checked) { TRACKS.forEach(t => dubMute[t] = false); $("dubOut").textContent = ""; render(); } });

/* ---------- Départ ---------- */
setTempo(STYLE_TEMPO.dub);
rollKey(); rollProg(); rollDrums(); rollSkank(); rollBass(); rollMel(); rollCtr();
LOG.style = ["choisi à la main"];
render(); renderSaves();
window.__riddim = { R, regen: w => regen(w), buildMidi, readState };
})();
