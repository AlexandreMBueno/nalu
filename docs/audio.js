// Everything synthesized: ocean roar, ukulele + steel guitar band, pu (conch) and effects.
export class Sound {
  constructor() { this.on = true; this.ctx = null; this.int = 0; }
  start() {
    if (this.ctx) return this.ctx.resume(); const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0; const cp = c.createDynamicsCompressor(); this.master.connect(cp).connect(c.destination);
    this.mus = c.createGain(); this.mus.gain.value = .5; this.musF = c.createBiquadFilter(); this.musF.type = 'lowpass'; this.musF.frequency.value = 9000; this.mus.connect(this.musF).connect(this.master);
    const n = this.nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = b * 2.6 + w * .22; }
    const loop = (type, f, q, g) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; s.playbackRate.value = .8 + Math.random() * .3; const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q; const G = c.createGain(); G.gain.value = g; s.connect(F).connect(G).connect(this.master); s.start(0, Math.random() * 2); return { F, G }; };
    this.roar = loop('lowpass', 380, .4, .25); this.hiss = loop('bandpass', 2600, .5, .03); this.carve = loop('bandpass', 1500, .8, 0); this.wind = loop('bandpass', 700, 2.5, 0);
    const dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain(); dl.delayTime.value = .29; fb.gain.value = .33; wet.gain.value = .3; this.send = c.createGain(); this.send.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(this.mus);
    this.pl = {}; this.beat = 0; this.next = c.currentTime + .2; this.timer = setInterval(() => this.sched(), 60);
  }
  mute() { this.on = !this.on; if (this.ctx) this.master.gain.setTargetAtTime(this.on ? .8 : 0, this.ctx.currentTime, .05); return this.on; }
  mix(near, tube, speed, turn, air) { if (!this.ctx) return; const t = this.ctx.currentTime, s = (p, v) => p.setTargetAtTime(v, t, .12);
    s(this.roar.G.gain, .16 + near * .5 + tube * .25); s(this.roar.F.frequency, 280 + near * 420 + tube * 200); s(this.hiss.G.gain, .02 + near * .07 * (1 - tube * .6)); s(this.carve.G.gain, turn * .2 * (1 - air)); s(this.carve.F.frequency, 1100 + speed * 60); s(this.wind.G.gain, air * .25 + speed * .003); s(this.musF.frequency, tube > .5 ? 750 : 9000); }
  pluck(f, t, v, pan = 0, dur = 1.1, br = .5) { // Karplus-Strong, cached per pitch
    const c = this.ctx, k = f.toFixed(1) + br; let b = this.pl[k];
    if (!b) { const sr = c.sampleRate, N = Math.round(sr / f), L = sr * 1.6 | 0; b = this.pl[k] = c.createBuffer(1, L, sr); const d = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = (Math.random() * 2 - 1); for (let p = 0; p < 3; p++) for (let i = 1; i < N; i++) d[i] = d[i] * br + d[i - 1] * (1 - br); for (let i = N; i < L; i++) d[i] = (d[i - N] * .5 + d[i - N + (i > N ? -1 : 0)] * .5) * .9945; }
    const s = c.createBufferSource(), g = c.createGain(), P = c.createStereoPanner(); s.buffer = b; P.pan.value = pan; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(g).connect(P).connect(this.mus); g.connect(this.send); s.start(t); s.stop(t + dur); }
  steel(f0, f, t, d, v) { const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o2.type = 'sine'; for (const [q, m] of [[o, 1], [o2, 2.002]]) { q.frequency.setValueAtTime(f0 * m, t); q.frequency.exponentialRampToValueAtTime(f * m, t + .16); } l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .011, t + .45); l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); const h = c.createGain(); h.gain.value = .25; o2.connect(h).connect(g); g.connect(this.mus); g.connect(this.send); for (const q of [o, o2, l]) { q.start(t); q.stop(t + d + .05); } }
  hit(t, f, d, v, type = 'highpass') { const c = this.ctx, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; F.type = type; F.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(F).connect(g).connect(this.mus); s.start(t, Math.random()); s.stop(t + d); }
  drum(t, f, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(this.mus); o.start(t); o.stop(t + .3); }
  sched() { const c = this.ctx; if (c.state !== 'running') return; if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    const mf = m => 440 * Math.pow(2, (m - 69) / 12), prog = [[60, 64, 67, 72], [60, 64, 67, 69], [65, 69, 72, 77], [65, 68, 72, 77], [60, 64, 67, 72], [62, 66, 69, 72], [55, 62, 65, 71], [55, 59, 65, 71]], bass = [36, 45, 41, 41, 36, 38, 43, 43];
    while (this.next < c.currentTime + .25) { const e = 60 / (this.int > .5 ? 116 : 100) / 2, i = this.beat % 8, bar = (this.beat / 8 | 0) % 8, t = this.next + (i & 1 ? e * .22 : 0), ch = prog[bar], act = this.int;
      if ([0, 2, 3, 5, 6, 7].includes(i)) { const up = i & 1; ch.forEach((m, k) => this.pluck(mf(m), t + (up ? 3 - k : k) * .013, (i === 2 || i === 6 ? .3 : .19), -.25, i === 2 || i === 6 ? .35 : .8, .55)); }
      if (i === 0 || i === 4) this.pluck(mf(bass[bar] + (i ? 7 : 0)), t, .75, 0, .8, .22);
      if (act > .3) { if (i % 4 === 0) this.drum(t, 62, .6); if (i % 4 === 2) this.drum(t, 150, .3); this.hit(t, 7000, .05, i & 1 ? .07 : .12); if (i === 3 || i === 6) this.drum(t, 210, .22); }
      const cyc = (this.beat / 64 | 0) % 2; if ((i === 0 || (i === 3 && Math.random() < .7) || (i === 6 && Math.random() < .5)) && (cyc || bar > 3)) { const p = ch[Math.random() * 4 | 0] + 12, q = i === 0 ? p : p + [0, 2, -3, 4][Math.random() * 4 | 0]; this.steel(mf(this.last || q - 2), mf(q), t, i === 0 ? 1.5 : .8, .16); this.last = q; }
      this.beat++; this.next += e; } }
  fx(n, k = 1) { if (!this.ctx) return; const t = this.ctx.currentTime, m = [72, 76, 79, 84, 88, 91];
    if (n === 'flower') { this.pluck(523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][k % 8] / 12), t, .9, 0, .8, .9); this.steel(1046, 1046 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][k % 8] / 12), t, .35, .1); }
    if (n === 'trick') for (let i = 0; i < 4; i++) this.pluck(440 * Math.pow(2, (m[i] - 69) / 12), t + i * .055, .8, .2, .9, .8);
    if (n === 'splash') { this.hit(t, 900, .7 * k, .9 * k, 'lowpass'); this.hit(t, 2500, .4 * k, .3 * k); }
    if (n === 'wipe') { this.hit(t, 500, 2.2, 1.6, 'lowpass'); this.hit(t, 1800, 1.2, .5); this.drum(t, 40, 1); this.steel(500, 110, t, 1.4, .25); }
    if (n === 'hit') { this.drum(t, 80, .9); this.hit(t, 1200, .2, .5, 'lowpass'); }
    if (n === 'mana') { this.steel(220, 880, t, 1.2, .25); this.hit(t, 3000, .8, .4); }
    if (n === 'conch') { const c = this.ctx, o = c.createOscillator(), F = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(196, t); o.frequency.linearRampToValueAtTime(233, t + .35); o.frequency.setValueAtTime(233, t + 1.5); o.frequency.linearRampToValueAtTime(215, t + 1.9); F.type = 'lowpass'; F.frequency.setValueAtTime(300, t); F.frequency.linearRampToValueAtTime(950, t + .5); F.frequency.linearRampToValueAtTime(350, t + 1.9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .25); g.gain.setValueAtTime(.35, t + 1.3); g.gain.linearRampToValueAtTime(0, t + 1.95); o.connect(F).connect(g).connect(this.master); g.connect(this.send); o.start(t); o.stop(t + 2); } }
}
