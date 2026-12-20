// מוזיקה מובנית: ביט שנוצר בזמן אמת בדפדפן (Web Audio), בלי קבצים ובלי זכויות יוצרים.
// לכל סגנון יש קצב, תופים, בס, אקורדים ומנגינה קצרה. המהירות של הנגן משנה גם את הקצב.
// תבנית = 16 צעדים. 'x' = מכה, '.' = שקט. במנגינה: ספרה = איזה צליל מתוך האקורד.

const N = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const chord = (root, kind) => { const r = N[root] + 48; const iv = { M: [0, 4, 7], m: [0, 3, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], d7: [0, 4, 7, 10] }[kind]; return iv.map(i => r + i); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

export const STYLE_MUSIC = {
  hiphop: {
    name: 'ביט היפ-הופ', bpm: 90, swing: 0.16,
    chords: [chord('A', 'm7'), chord('F', 'M7'), chord('D', 'm7'), chord('E', 'd7')],
    kick: 'x......xx.....x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', ohat: '................',
    bass: 'x......xx.....x.', keys: 'x......x........', mel: '..0..2....1..3..', bassType: 'sine'
  },
  pop: {
    name: 'פופ', bpm: 116, swing: 0,
    chords: [chord('C', 'M'), chord('G', 'M'), chord('A', 'm'), chord('F', 'M')],
    kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', ohat: '..x...x...x...x.',
    bass: '..x...x...x...x.', arp: 'x.x.x.x.x.x.x.x.', mel: '0..1..2...2.1...', bassType: 'sawtooth'
  },
  salsa: {
    name: 'סלסה', bpm: 92, swing: 0,
    chords: [chord('C', 'M'), chord('F', 'M'), chord('G', 'd7'), chord('F', 'M')],
    clave: 'x..x..x...x.x...', bell: 'x.x.x.x.x.x.x.x.', conga: '..h...oo..h...oo',
    bass: '...x..x....x..x.', montuno: 'x.xx.x.xx.xx.x.x', bassType: 'triangle', latin: true
  },
  tiktok: {
    name: 'טראפ', bpm: 140, swing: 0,
    chords: [chord('F', 'm'), chord('Db', 'M'), chord('Ab', 'M'), chord('Eb', 'M')],
    kick: 'x......x..x.....', snare: '........x.......', hat: 'xxxxxxxxxxxxxxxx', ohat: '................',
    bass808: 'x......x..x.....', pad: true, mel: '0..2..1...0.2...', bassType: '808'
  },
  workout: {
    name: 'דאנס', bpm: 124, swing: 0,
    chords: [chord('A', 'm'), chord('F', 'M'), chord('C', 'M'), chord('G', 'M')],
    kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', ohat: '..x...x...x...x.',
    bass: '..x...x...x...x.', arp: 'xxxxxxxxxxxxxxxx', mel: '2...1...0..1.2..', bassType: 'sawtooth'
  }
};

export function createMusic(ctx) {
  const out = ctx.createGain();
  out.gain.value = 0.7;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  out.connect(comp); comp.connect(ctx.destination);
  // הד קטן לכלים המלודיים
  const echo = ctx.createDelay(1); const fb = ctx.createGain(); const wet = ctx.createGain();
  fb.gain.value = 0.28; wet.gain.value = 0.22;
  echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(out);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const env = (g, t, a, peak, d) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };
  const osc = (type, f, t, len, dest) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + len + 0.05); return o; };
  const gain = (dest = out) => { const g = ctx.createGain(); g.connect(dest); return g; };
  const noiseHit = (t, type, f, q, peak, d, dest = out) => {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = gain(dest); s.connect(fl); fl.connect(g); env(g, t, 0.001, peak, d); s.start(t); s.stop(t + d + 0.05);
  };

  const kick = (t, v = 1) => { const g = gain(); env(g, t, 0.002, 0.95 * v, 0.32); const o = osc('sine', 150, t, 0.4, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); };
  const snare = (t, v = 1) => { noiseHit(t, 'highpass', 1400, 0.7, 0.5 * v, 0.17); const g = gain(); env(g, t, 0.001, 0.3 * v, 0.09); osc('triangle', 190, t, 0.12, g); };
  const clap = t => { [0, 0.011, 0.022].forEach((d, i) => noiseHit(t + d, 'bandpass', 1500, 1.2, i === 2 ? 0.55 : 0.35, i === 2 ? 0.16 : 0.012)); };
  const hat = (t, open, v = 1) => noiseHit(t, 'highpass', 7500, 0.5, (open ? 0.16 : 0.11) * v, open ? 0.22 : 0.035);
  const bass = (t, m, len, type) => {
    const g = gain();
    if (type === '808') { env(g, t, 0.004, 0.8, len * 1.6); const o = osc('sine', hz(m + 12), t, len * 1.7, g); o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.06); return; }
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(type === 'sawtooth' ? 900 : 1600, t); fl.frequency.exponentialRampToValueAtTime(220, t + len); fl.Q.value = 3;
    fl.connect(g); env(g, t, 0.005, type === 'sine' ? 0.7 : 0.42, len); osc(type, hz(m), t, len, fl);
  };
  const pluck = (t, m, len, v = 0.18, bright = 3200) => {
    const g = gain(); g.connect(echo);
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(bright, t); fl.frequency.exponentialRampToValueAtTime(500, t + len); fl.connect(g);
    env(g, t, 0.004, v, len); osc('triangle', hz(m), t, len, fl); const o = osc('square', hz(m) * 1.003, t, len, fl); o.detune.value = 6;
  };
  const keys = (t, notes, len) => notes.forEach(m => { const g = gain(); g.connect(echo); env(g, t, 0.01, 0.07, len); osc('sine', hz(m + 12), t, len, g); osc('triangle', hz(m + 24), t, len * 0.5, g); });
  const pad = (t, notes, len) => notes.forEach(m => { const g = gain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + len * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + len); osc('sawtooth', hz(m + 12), t, len, g).detune.value = 8; });
  const conga = (t, open) => { const g = gain(); env(g, t, 0.002, open ? 0.5 : 0.35, open ? 0.22 : 0.08); const o = osc('sine', open ? 330 : 420, t, 0.25, g); o.frequency.exponentialRampToValueAtTime(open ? 260 : 300, t + 0.08); };
  const bell = (t, accent) => { const g = gain(); const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 2600; fl.connect(g); env(g, t, 0.001, accent ? 0.16 : 0.08, 0.12); osc('square', 562, t, 0.15, fl); osc('square', 845, t, 0.15, fl); };
  const clave = t => { const g = gain(); env(g, t, 0.001, 0.32, 0.06); osc('sine', 2450, t, 0.08, g); };

  let S = null, rate = 1, step = 0, next = 0, timer = 0, on = false;
  const hit = (p, i) => p && p[i] && p[i] !== '.';

  function play(i, t) {
    const bar = Math.floor(i / 16), s = i % 16, ch = S.chords[bar % S.chords.length];
    const dur = 60 / (S.bpm * rate) / 4;
    const section = bar % 8, drop = section === 7 && s >= 8; // בכל 8 תיבות: מעבר קטן
    if (S.latin) {
      if (hit(S.clave, s)) clave(t);
      if (hit(S.bell, s)) bell(t, s % 4 === 0);
      if (hit(S.conga, s)) conga(t, S.conga[s] === 'o');
      if (s % 8 === 6) kick(t, 0.5);
      if (hit(S.montuno, s)) { const k = [0, 2, 1, 2][s % 4]; pluck(t, ch[k] + 12, dur * 1.6, 0.13, 2600); if (s % 4 === 0) pluck(t, ch[0] + 24, dur * 1.6, 0.08, 2600); }
      if (hit(S.bass, s)) { const nb = S.chords[(bar + (s > 10 ? 1 : 0)) % S.chords.length]; bass(t, nb[s === 6 || s === 14 ? 2 : 0] - 12, dur * 2.5, S.bassType); }
      if (drop && s % 2 === 0) conga(t, s > 12);
      return;
    }
    if (!drop && hit(S.kick, s)) kick(t);
    if (hit(S.snare, s)) snare(t);
    if (hit(S.clap, s)) clap(t);
    if (drop && s >= 12) snare(t, 0.3 + (s - 12) * 0.15);
    if (hit(S.hat, s)) hat(t, false, s % 4 === 0 ? 1 : 0.7);
    if (S.bassType === '808' && hit(S.hat, s) && section % 2 === 1 && s >= 12) hat(t + dur / 2, false, 0.6); // גלגול היי-האט של טראפ
    if (hit(S.ohat, s)) hat(t, true);
    if (!drop && hit(S.bass, s)) bass(t, ch[0] - 12 + (S.bassType === 'sawtooth' && s % 4 === 2 && section % 2 ? 12 : 0), dur * 1.8, S.bassType);
    if (!drop && hit(S.bass808, s)) bass(t, ch[0] - 24, dur * 3, '808');
    if (hit(S.keys, s)) keys(t, ch, dur * 6);
    if (S.pad && s === 0) pad(t, ch, dur * 16);
    if (hit(S.arp, s)) pluck(t, ch[(s >> 1) % ch.length] + 12, dur * 1.2, 0.08, 2400);
    if (S.mel && section >= 2 && hit(S.mel, s)) pluck(t, ch[+S.mel[s]] + 24, dur * 2.5, 0.12, 4200);
  }

  function tick() {
    if (!on) return;
    while (next < ctx.currentTime + 0.15) {
      const d = 60 / (S.bpm * rate) / 4;
      const sw = step % 2 ? S.swing * d : 0;
      play(step, next + sw);
      next += d; step++;
    }
  }

  return {
    start(style) {
      const ns = STYLE_MUSIC[style] || STYLE_MUSIC.pop;
      if (on && ns === S) return;
      if (ns !== S) step = 0;
      S = ns; on = true;
      echo.delayTime.value = 60 / S.bpm * 0.75;
      next = ctx.currentTime + 0.05;
      clearInterval(timer); timer = setInterval(tick, 25); tick();
    },
    stop() { on = false; clearInterval(timer); },
    setRate(r) { rate = r; },
    setVolume(v) { out.gain.setTargetAtTime(v, ctx.currentTime, 0.05); }
  };
}
