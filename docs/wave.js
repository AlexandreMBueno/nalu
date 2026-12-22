// The wave: one analytic surface shared by rendering, physics, camera and particles.
// Axes: +x = down the line (surfer travels this way), +z = toward shore, +y = up.
// Each x-station is a B-spline cross-section (param t: 0 = far shoreward flats, ~5 trough,
// ~8 vertical wall, ~10 roof, ~13 lip tip, ~16 crown, 21 = open ocean behind).
export const NP = 22;
const head = [[90,0],[30,0],[9,0],[4,0]], tail = [[-14,0],[-60,0]];
const K = (...m) => { const p = [...head, ...m, ...tail]; return { z: p.map(a => a[0]), y: p.map(a => a[1]) }; };
const K0 = K([2.6,0],[1.9,.02],[1.4,.09],[1.0,.2],[.66,.33],[.38,.44],[.15,.51],[.02,.54],[-.06,.555],[-.13,.56],[-.2,.56],[-.32,.55],[-.55,.52],[-1.2,.41],[-2.3,.2],[-5,.02]);
const K1 = K([2.0,0],[1.2,0],[.7,.07],[.35,.24],[.12,.48],[0,.7],[-.05,.86],[-.06,.95],[-.05,1],[-.04,1.03],[-.08,1.045],[-.16,1.04],[-.36,1],[-1,.8],[-2.1,.42],[-5,.06]);
const K2 = K([1.9,0],[1.05,-.02],[.45,.04],[.05,.22],[-.16,.48],[-.18,.76],[-.03,.97],[.2,1.06],[.43,1.05],[.6,.95],[.65,1],[.48,1.12],[.05,1.16],[-.8,.96],[-2,.5],[-5,.08]);
const K3 = K([2.2,0],[1.2,-.03],[.5,-.02],[-.02,.12],[-.34,.4],[-.38,.74],[-.14,1.03],[.3,1.14],[.75,1.0],[1.12,.5],[1.36,-.05],[1.36,.45],[.95,1.08],[.3,1.28],[-.9,1.02],[-2.1,.52]);
const fix = k => { while (k.z.length < NP) { k.z.splice(NP - 3, 0, -5); k.y.splice(NP - 3, 0, .08); } return k; };
fix(K3);
const K4 = K([2.9,0],[2.2,0],[1.8,.05],[1.6,.2],[1.45,.36],[1.35,.46],[1.3,.52],[1.28,.55],[1.25,.57],[1.2,.6],[1.1,.65],[.9,.72],[.3,.78],[-.7,.65],[-2,.33],[-5,.05]);
const K5 = K([3.2,0],[2.6,0],[2.3,.06],[2.15,.17],[2.05,.26],[1.95,.31],[1.85,.34],[1.7,.36],[1.5,.38],[1.3,.39],[1,.4],[.6,.39],[.1,.36],[-.8,.26],[-2,.12],[-5,0]);

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

const NX = 224, TS = [];
const ST = Float32Array.from({ length: 4097 }, (_, i) => Math.sin(i / 4096 * Math.PI * 2)), fs = v => { v *= 651.8986469; const i = Math.floor(v), k = i & 4095; return ST[k] + (ST[k + 1] - ST[k]) * (v - i); }; // fast table sine

{ // cross-section sampling: dense on face, lip and crown
  const seg = (a, b, n) => { for (let i = 0; i < n; i++) TS.push(a + (b - a) * i / n); };
  seg(1, 4, 14); seg(4, 6, 12); seg(6, 11, 32); seg(11, 15, 30); seg(15, 18, 14); seg(18, 20, 12); TS.push(20);
}
export const NT = TS.length;
const BP = TS.map(t => { const b = (a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
  return [b(3.2, 5, 17, 19.6), b(3.3, 4.6, 5.1, 6.8) * .85, b(11.9, 12.8, 14, 16.2) * .8, b(6, 8, 13, 15), b(15, 17, 19.2, 20), b(8, 12.6, 14.2, 16.5), .25 * b(6.5, 8.5, 12, 14), b(4.6, 6.8, 12.6, 13.6)]; });

export class Wave {
  constructor() {
    this.H = 7; this.curlX = 0; this.tube = 3; this.time = 0; this.flow = 7; this.arcOff = 0;
    this.cz = new Float64Array(NP); this.cy = new Float64Array(NP);
    this.data = new Float32Array(NX * NT * 10);
    const idx = new Uint32Array((NX - 1) * (NT - 1) * 6); let k = 0;
    for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NT - 1; j++) {
      const a = i * NT + j, b = a + NT; idx.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6;
    }
    this.idx = idx;
    this.W = TS.map(t => this.basis(t));
  }
  basis(t) {
    const i = clamp(Math.floor(t), 1, NP - 3), f = t - i, g = 1 - f;
    return [i - 1, g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6, f * f * f / 6];
  }
  sAt(x) { return (x - this.curlX) / this.H; }
  station(s) { // blend key profiles for distance s (in wave heights) ahead of the curl
    const T = this.tube; let a, b, k, m = 1;
    if (s > 1.7) { a = K1; b = K0; k = smooth(1.7, 6.5, s); m = lerp(1, .5, smooth(7, 40, s)); }
    else if (s > .55) { a = K2; b = K1; k = smooth(.55, 1.7, s); }
    else if (s > -.6) { a = K3; b = K2; k = smooth(-.6, .55, s); }
    else if (s > -T) { a = b = K3; k = 0; }
    else if (s > -T - 1.1) { a = K4; b = K3; k = smooth(-T - 1.1, -T, s); }
    else { a = K5; b = K4; k = smooth(-T - 4.5, -T - 1.1, s); m = lerp(.55, 1, smooth(-40, -8, s)); }
    const H = this.H, cz = this.cz, cy = this.cy;
    for (let i = 0; i < NP; i++) { cz[i] = lerp(a.z[i], b.z[i], k) * H; cy[i] = lerp(a.y[i], b.y[i], k) * H * m; }
    this.white = 1 - smooth(-T - 1, -T + .15, s);
  }
  chop(x, z, t, o) { // small displacement; o.y/o.z are modified
    const T = this.time, flat = 1 - smooth(4, 6, t) * (1 - smooth(16, 18.5, t));
    const a = (.05 + .2 * flat) * this.chopAmp;
    o.y += a * (fs(x * .31 + T * 1.1 + z * .13) + .7 * fs(z * .47 - T * 1.4 + x * .17) + .45 * fs(x * .9 - z * .6 + T * 2.1));
    if (this.white > .01 && t > 5 && t < 18) {
      const w = this.white * smooth(5, 6.5, t) * (1 - smooth(16, 18, t)) * this.H * .05;
      const n = fs(x * 1.3 + T * 5 + t * 2.1) * fs(t * 3.7 - T * 7 + x * .4) + .6 * fs(x * 2.9 - T * 9 + t * 5) + .8 * fs(x * .55 + T * 2.3);
      o.y += w * n; o.z += w * n * .8;
    }
  }
  at(x, t, o = {}) { // surface position
    this.station(this.sAt(x));
    return this.cur(x, t, o);
  }
  cur(x, t, o) {
    const [i, a, b, c, d] = this.basis(t), cz = this.cz, cy = this.cy;
    o.x = x; o.z = cz[i] * a + cz[i + 1] * b + cz[i + 2] * c + cz[i + 3] * d; o.y = cy[i] * a + cy[i + 1] * b + cy[i + 2] * c + cy[i + 3] * d;
    this.chop(x, o.z, t, o); return o;
  }
  frame(x, t) { // position + tangent up the face + normal (smooth, no chop in derivatives)
    const e = .06, amp = this.chopAmp, p = this.at(x, t, {});
    this.chopAmp = 0; const w = this.white; 
    const a = this.at(x, t - e), b = this.at(x, t + e), c = this.at(x - .3, t), d = this.at(x + .3, t);
    this.chopAmp = amp;
    let ty = b.y - a.y, tz = b.z - a.z; const l = Math.hypot(ty, tz) || 1e-4;
    p.dl = l / (2 * e); p.ty = ty / l; p.tz = tz / l;
    const X = [.6, d.y - c.y, d.z - c.z], U = [0, p.ty, p.tz];
    // normal = U x X  (points to the air side)
    let n = [U[1] * X[2] - U[2] * X[1], U[2] * X[0] - U[0] * X[2], U[0] * X[1] - U[1] * X[0]];
    if (n[1] * -p.tz + n[2] * p.ty < 0) n = n.map(v => -v);
    const q = Math.hypot(...n) || 1; p.n = n.map(v => v / q); p.white = w; return p;
  }
  nearest(x, y, z, t0 = 2, t1 = 14, n = 60) { // closest t on the cross-section at x
    this.station(this.sAt(x)); const o = {}; let best = 1e9, bt = t0;
    for (let i = 0; i <= n; i++) { const t = lerp(t0, t1, i / n); this.cur(x, t, o); const d = (o.y - y) ** 2 + (o.z - z) ** 2; if (d < best) { best = d; bt = t; } }
    return { t: bt, d: Math.sqrt(best) };
  }
  build(cx) { // refill the vertex buffer around cx
    const D = this.data, H = this.H, o = {}, T = this.tube;
    for (let i = 0; i < NX; i++) {
      const q = (i / (NX - 1)) * 2.2 - 1, x = cx + H * .85 * Math.sinh(q * 6.4) / 1.1 * .55;
      const s = this.sAt(x); this.station(s);
      let arc = 0, pz = 0, py = 0, base = 0; const st = i * NT * 10;
      const imp = smooth(.1, -.7, s), wh = this.white, pitch = smooth(1.5, .2, s), rise = .3 * smooth(6, 0, s), back = .42 * smooth(1, -3, s), thin = .5 + .5 * smooth(4, .5, s), shade = smooth(.35, -1.2, s) * (1 - wh * .7) * lerp(.65, 1, smooth(0, -T, s));
      for (let j = 0; j < NT; j++) {
        const w = this.W[j], t = TS[j], cz = this.cz, cy = this.cy, k = w[0];
        o.z = cz[k] * w[1] + cz[k + 1] * w[2] + cz[k + 2] * w[3] + cz[k + 3] * w[4];
        o.y = cy[k] * w[1] + cy[k + 1] * w[2] + cy[k + 2] * w[3] + cy[k + 3] * w[4];
        this.chop(x, o.z, t, o);
        if (j) arc += Math.sqrt((o.z - pz) * (o.z - pz) + (o.y - py) * (o.y - py)); pz = o.z; py = o.y;
        if (j === 20) base = arc;
        const v = st + j * 10; D[v] = x; D[v + 1] = o.y; D[v + 2] = o.z; D[v + 6] = arc;
        const B = BP[j]; // foam coverage, translucency, tube shade
        let f = wh * B[0], g = imp * B[1]; if (g > f) f = g; g = pitch * B[2]; if (g > f) f = g; g = rise * B[3]; if (g > f) f = g; g = back * B[4]; if (g > f) f = g;
        D[v + 7] = f < .13 ? .13 : f; D[v + 8] = B[5] * thin + B[6]; D[v + 9] = shade * B[7];
      }
      for (let j = 0; j < NT; j++) D[st + j * 10 + 6] += -base;
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) {
      const v = (i * NT + j) * 10, a = i ? v - NT * 10 : v, b = i < NX - 1 ? v + NT * 10 : v, c = j ? v - 10 : v, d = j < NT - 1 ? v + 10 : v;
      const ax = D[b] - D[a], ay = D[b + 1] - D[a + 1], az = D[b + 2] - D[a + 2], by = D[d + 1] - D[c + 1], bz = D[d + 2] - D[c + 2];
      let nx = by * az - bz * ay, ny = bz * ax, nz = -by * ax; // U x X, U=(0,by,bz)
      const l = -(Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); D[v + 3] = nx / l; D[v + 4] = ny / l; D[v + 5] = nz / l;
    }
    return D;
  }
}
Wave.prototype.chopAmp = 1;
export const COUNT = (NX - 1) * (NT - 1) * 6;
