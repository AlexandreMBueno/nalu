// Scenery + characters, all procedural.
import { Mesh, V, M } from './gfx.js';
const TAU = Math.PI * 2;
let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (hsh(i, j) * (1 - a) + hsh(i + 1, j) * a) * (1 - b) + (hsh(i, j + 1) * (1 - a) + hsh(i + 1, j + 1) * a) * b; };
const ridge = (x, y) => { let s = 0, a = .5; for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(vn(x, y) * 2 - 1)); x *= 2.03; y *= 2.03; a *= .5; } return s; };

function mountains(volcano) { // fluted Ko'olau / Na Pali style cliffs, polar grid around the camera
  const m = new Mesh(), nu = volcano ? 420 : 230, nv = volcano ? 46 : 28;
  const f = (u, v) => {
    const a = -.16 + u * 3.1, r = 1150 + v * 1500, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const env = Math.pow(Math.max(0, Math.sin(Math.min(1, Math.max(0, u * 1.08)) * Math.PI)), .55) * (.55 + .6 * vn(u * 7 + 3, 1.5)) + .55 * Math.exp(-(((u - .105) / .035) ** 2));
    const flute = ridge(u * 46, v * 1.1 + 2), rise = Math.min(1, v * 3.2) * (1 - .35 * v);
    let y = -12 + 460 * env * rise * (.35 + .8 * flute * (.55 + .45 * v));
    if (volcano) { const dx = u - .15, c = Math.hypot(dx * 5.2, (v - .55) * 1.1), k = Math.max(0, 1 - c * 1.5); y = Math.max(y * .55, 900 * Math.pow(k, 1.5) - (c < .055 ? 90 : 0) + 18 * flute); }
    return [x, y, z];
  };
  m.grid(nu, nv, f, (u, v, p, n) => {
    const st = Math.abs(n[1]), g = vn(u * 160, v * 30), h = p[1];
    let c = V.mix([.10, .26, .09], [.25, .42, .13], g); c = V.mix([.26, .17, .11], c, Math.min(1, Math.max(0, st * 2.2 - .15 + g * .3)));
    if (h < 14) c = [.72, .6, .4];
    if (volcano) { c = V.mul(c, .3); const dx = u - .15, cc = Math.hypot(dx * 5.2, (v - .55) * 1.1), l = Math.abs(Math.sin(Math.atan2(v - .55, dx * 4.7) * 5.5 + vn(u * 70, v * 9) * 1.5 + Math.sin(v * 24) * .35)), hot = Math.max(cc < .075 ? 1 : 0, (1 - Math.min(1, l / (.3 - cc * .3))) * (cc < .56 ? 1 - cc * 1.2 : 0)); if (hot > .02) return [...V.mix(c, [1, .24, .03], Math.min(1, hot * 2)), 1.5 * hot]; }
    return c;
  });
  return m;
}
function palm(m, x, y, z, h, s = 1) {
  const a = rr(0, TAU), bend = rr(.15, .45) * h, pts = []; for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push([x + Math.cos(a) * bend * k * k, y + h * k, z + Math.sin(a) * bend * k * k]); }
  m.tube(pts, .34 * s, .18 * s, [.42, .31, .2], 5); const t = pts[6];
  for (let i = 0; i < 11; i++) { const b = i / 11 * TAU + rr(-.2, .2), L = rr(3.6, 5) * s, up = rr(.2, .9), d = [Math.cos(b), 0, Math.sin(b)], w = [-d[2], 0, d[0]]; let p0 = null;
    const col = V.mix([.13, .36, .1], [.36, .5, .12], R());
    for (let j = 0; j <= 5; j++) { const k = j / 5, c = V.add([t[0], t[1] + up * L * .5 * k - L * .85 * k * k, t[2]], d, L * k * .95), wd = .55 * s * Math.sin(Math.min(1, k * 1.15 + .12) * Math.PI) + .03, l = V.add(V.add(c, w, wd), [0, -wd * .5, 0]), r = V.add(V.add(c, w, -wd), [0, -wd * .5, 0]); if (p0) { m.quad(p0[0], p0[1], c, l, col); m.quad(p0[1], p0[2], r, c, V.mul(col, .82)); } p0 = [l, c, r]; } }
  for (let i = 0; i < 3; i++) m.ball([t[0] + rr(-.3, .3), t[1] - .35, t[2] + rr(-.3, .3)], .2 * s, [.32, .2, .1], 5, 4);
}
function hut(m, x, y, z, s) {
  const wood = [.45, .3, .17], th = [.68, .52, .28];
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.tube([[x + i * 3 * s, y, z + j * 2.4 * s], [x + i * 3 * s, y + 3 * s, z + j * 2.4 * s]], .16, .14, wood, 5);
  const e = [[-4, -3.4], [4, -3.4], [4, 3.4], [-4, 3.4]].map(q => [x + q[0] * s, y + 2.7 * s, z + q[1] * s]), a = [x - 1.6 * s, y + 5.4 * s, z], b = [x + 1.6 * s, y + 5.4 * s, z];
  m.quad(e[0], e[1], b, a, th).quad(e[2], e[3], a, b, V.mul(th, .85)).tri(e[1], e[2], b, th).tri(e[3], e[0], a, th); m.quad([x - 3 * s, y + 1.1, z - 2.4 * s], [x + 3 * s, y + 1.1, z - 2.4 * s], [x + 3 * s, y + 1.1, z - 1.6 * s], [x - 3 * s, y + 1.1, z - 1.6 * s], [.6, .4, .2]);
}
export const BEACH = 640;
function beach(lit) { // repeating shoreline chunk; local z=0 is the waterline
  const m = new Mesh(), L = BEACH;
  m.grid(48, 8, (u, v) => { const x = u * L, w = Math.sin(u * TAU) * 6 + Math.sin(u * TAU * 3) * 3; return [x, -1.6 + 7 * Math.pow(v, .8) + v * v * 6, w * (1 - v) + v * 95]; }, (u, v) => v < .16 ? [.62, .5, .36] : v < .62 ? [.93, .8, .58] : [.2, .4, .14]);
  for (let i = 0; i < 62; i++) palm(m, rr(0, L), 3.5, rr(34, 82), rr(8, 15), rr(1, 1.35));
  for (let i = 0; i < 120; i++) { const s = rr(1.4, 4.2); m.ball([rr(0, L), 6.5, rr(66, 95)], [s * 1.5, s, s], V.mix([.1, .3, .09], [.28, .45, .14], R()), 6, 4); }
  for (let i = 0; i < 5; i++) hut(m, 60 + i * 128 + rr(-20, 20), 3.6, rr(28, 38), rr(1.1, 1.6));
  const cs = [[.95, .25, .3], [1, .75, .1], [.1, .7, .75], [1, .45, .1], [.9, .3, .65], [.95, .95, .9]];
  for (let i = 0; i < 34; i++) { const x = rr(0, L), z = rr(14, 28), y = 1.6 + z * .06, c = cs[i % 6]; m.tube([[x, y, z], [x, y + 2.6, z]], .05, .05, [.9, .9, .9], 4); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, b = (k + 1) / 8 * TAU; m.tri([x, y + 3, z], [x + Math.cos(b) * 1.9, y + 2.3, z + Math.sin(b) * 1.9], [x + Math.cos(a) * 1.9, y + 2.3, z + Math.sin(a) * 1.9], k & 1 ? c : [.96, .94, .88]); } }
  for (let i = 0; i < 70; i++) { const x = rr(0, L), z = rr(7, 26), y = 1.4 + z * .06, c = cs[i % 6], sk = V.mix([.85, .6, .42], [.4, .25, .15], R()); m.ball([x, y + .5, z], [.17, .5, .17], sk, 5, 4).ball([x, y + 1.15, z], [.24, .36, .18], c, 5, 4).ball([x, y + 1.68, z], .15, sk, 5, 4); }
  if (lit) for (let i = 0; i < 26; i++) { const x = i * L / 26, z = 20; m.tube([[x, 2, z], [x, 4.6, z]], .08, .1, [.3, .2, .1], 4); m.ball([x, 5, z], [.28, .55, .28], [1, .5, .12, 1.4], 6, 5); }
  return m;
}
export class World {
  constructor(g) {
    this.g = g; const mk = f => { const m = new Mesh(); f(m); return g.mesh(m); };
    this.mt = g.mesh(mountains(false)); this.vol = g.mesh(mountains(true)); this.beach = g.mesh(beach(true));
    this.ball = mk(m => m.ball([0, 0, 0], 1, [1, 1, 1], 14, 10)); this.cyl = mk(m => m.grid(12, 1, (u, v) => [Math.cos(-u * TAU) * (1 - .22 * v), v, Math.sin(-u * TAU) * (1 - .22 * v)], [1, 1, 1]));
    this.boards = [['#ff5a3c', '#ffd23f', '#fff4dc'], ['#12b5b0', '#ff7fa8', '#fffbe8'], ['#f9c22e', '#e8415c', '#1f3a5f'], ['#7b4fd6', '#38e0c8', '#ffe9f5'], ['#6b3f1d', '#d9a05b', '#f3dcb0'], ['#ffb300', '#fff3b0', '#ffd34d'], ['#ff3b0a', '#ffb52e', '#1a1016']].map(c => g.mesh(this.board(c.map(h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2))))));
    this.flower = mk(m => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.grid(5, 4, (u, v) => { const r = .12 + v * .82, w = (u - .5) * (.45 + 1.1 * Math.sin(Math.min(1, v + .1) * 2.4)) * .75, b = a + w / Math.max(.45, r); return [Math.cos(b) * r, Math.sin(b) * r, .3 * v * v + .07 * Math.sin(u * 12)]; }, (u, v) => V.mix([.75, .02, .16], [1, .22, .42], v)); } m.tube([[0, 0, 0], [.05, .08, .35], [.04, .2, .75]], .05, .04, [1, .8, .2], 5); m.ball([.04, .22, .78], .1, [1, .75, .1], 6, 5); });
    this.honu = mk(m => { m.ball([0, 0, 0], [.85, .32, .66], (u, v) => Math.sin(u * 38) * Math.sin(v * 16) > 0 ? [.24, .3, .1] : [.42, .4, .15], 18, 9).ball([.98, .05, 0], [.24, .17, .17], [.35, .4, .2], 8, 6); for (const s of [-1, 1]) m.ball([.5, -.05, s * .85], [.22, .06, .55], [.33, .38, .18], 8, 5).ball([-.68, -.05, s * .5], [.26, .05, .22], [.33, .38, .18], 7, 5); });
    this.dolphin = mk(m => { m.grid(10, 14, (u, v) => { const a = -u * TAU, k = v * 2 - 1, r = .36 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 2.2)), .7) * (k > 0 ? 1 : .85); return [k * 1.5, Math.sin(a) * r - k * k * .5, Math.cos(a) * r * .8]; }, (u) => u > .55 && u < .95 ? [.75, .8, .85] : [.2, .28, .36]); m.tri([.1, .3, 0], [-.5, .28, 0], [-.45, .75, 0], [.18, .25, .33]); for (const s of [-1, 1]) m.tri([-1.4, -.45, 0], [-1.95, -.75, s * .5], [-1.7, -.72, 0], [.18, .25, .33]).tri([.5, -.2, s * .2], [.1, -.2, s * .25], [0, -.6, s * .6], [.18, .25, .33]); });
    this.wing = mk(m => m.tri([.25, 0, 0], [-.25, 0, 0], [-.05, 0, 1], [.95, .95, .95]).tri([.12, 0, .55], [-.12, 0, .6], [-.4, 0, 1.6], [.35, .35, .38]));
    this.canoe = mk(m => { m.ball([0, .2, 0], [5, .7, .6], [.45, .16, .07], 12, 6).ball([0, .1, 3], [3.4, .3, .28], [.7, .5, .25], 10, 5); for (const x of [-1.6, 1.6]) m.tube([[x, .6, 0], [x, 1, 1.6], [x, .2, 3]], .09, .09, [.6, .4, .2], 5); m.tube([[.6, .4, 0], [.4, 7, 0]], .12, .07, [.6, .4, .2], 5); const A = [1.6, .9, 0]; let p = null; for (let i = 0; i <= 8; i++) { const k = i / 8, q = [[A[0] + .6 * Math.sin(k * 3), A[1] + 7.6 * k, .1], [A[0] - 3.8 * Math.sin(k * 1.7) - .3 * k, A[1] + 6.4 * k + .3 * Math.sin(k * 3), .5 * Math.sin(k * 3)]]; if (p) m.quad(p[0], p[1], q[1], q[0], i & 1 ? [.86, .3, .13] : [.92, .55, .2]); p = q; } });
  }
  jet(x, y, z, t) { const g = this.g, b = this.ball, B = (p, r, c) => g.obj(b, M.basis([r[0], 0, 0], [0, r[1], 0], [0, 0, r[2]], V.add([x, y, z], p)), [...c, .7]), j = Math.sin(t * 5) * .06; B([0, .25 + j, 0], [1.5, .34, .55], [.95, .85, .1]); B([.35, .62 + j, 0], [.6, .28, .3], [.08, .1, .14]); B([-.35, 1.15 + j, 0], [.24, .42, .26], [.9, .2, .1]); B([-.3, 1.72 + j, 0], [.16, .19, .16], [.42, .25, .15]); B([-.3, 1.84 + j, 0], [.2, .08, .2], [.95, .95, .9]); B([-.08, 1.5 + j, -.32], [.2, .11, .12], [.05, .05, .06]); this.limb(V.add([x, y, z], [-.35, 1.4 + j, -.2]), V.add([x, y, z], [-.1, 1.46 + j, -.34]), .06, [.42, .25, .15]); }
  board(c) { const m = new Mesh(), L = 1.12, W = .275; // +x nose, y up
    const o = k => W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), k > 0 ? 2.1 : 3.4)), .62), rk = k => .16 * Math.pow(Math.max(0, k), 2.6) + .05 * Math.pow(Math.max(0, -k), 3);
    for (const s of [1, -1]) m.grid(26, 8, (u, v) => { const k = u * 1.996 - .998, w = (v * 2 - 1) * s; return [k * L, rk(k) + s * .032 * Math.sqrt(Math.max(0, 1 - w * w * .98)), w * o(k)]; }, (u, v) => { const w = Math.abs(v * 2 - 1), k = u * 2 - 1; if (Math.abs(w) < .07) return [.25, .15, .08]; const z = k + w * .35; return z > .62 ? c[0] : z > .5 ? c[1] : z > .42 ? c[0] : z < -.55 ? c[1] : z < -.68 ? c[0] : c[2]; });
    for (const [x, z] of [[-.92, 0], [-.68, .14], [-.68, -.14]]) m.tri([x + .1, 0, z], [x - .08, 0, z], [x - .13, -.17, z], c[1]); return m; }
  limb(a, b, r, c) { const g = this.g, d = V.sub(b, a), l = V.len(d) || 1e-3, y = V.mul(d, 1 / l), x = V.norm(V.cross(y, Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), z = V.cross(x, y); g.obj(this.cyl, M.basis(V.mul(x, r), d, V.mul(z, r), a), [...c, 1]); g.obj(this.ball, M.trs(b, 0, r * .8), [...c, 1]); }
  joint(a, b, L, hint) { const d = V.sub(b, a), l = Math.min(V.len(d), L * 1.98), m = V.mix(a, b, .5), h = Math.sqrt(Math.max(0, L * L - l * l / 4)); const u = V.norm(d), k = V.norm(V.sub(hint, V.mul(u, V.dot(hint, u)))); return V.add(m, k, h); }
  // B: {p,f,u,r} board frame (f nose, u up, r toward the shore side); pose: crouch, lean, tube, air, stall, time
  surfer(B, q, who, boardIdx) {
    const g = this.g, W = (f, u, r) => V.add(V.add(V.add(B.p, B.f, f), B.u, u), B.r, r);
    g.obj(this.boards[boardIdx], M.basis(B.f, B.u, B.r, B.p), [1, 1, 1, 1]);
    const sk = who.skin, sh = who.short, cr = q.crouch, t = q.time, sway = Math.sin(t * 3.1) * .03;
    const hipH = .86 - cr * .42, fF = W(.36, .1, .02), fB = W(-.42, .1, -.03), wall = V.mul(B.r, -1);
    const hip = V.add(W(-.1 - cr * .06, hipH, .1 + cr * .12 + sway), B.r, q.lean * -.12);
    const td = V.norm(V.add(V.add(V.mul(B.u, 1 - cr * .32), B.f, .16 + cr * .5 + (q.air || 0) * .1), B.r, -.12 - cr * .28 - q.lean * .35));
    const chest = V.add(hip, td, .36), neck = V.add(hip, td, .53), head = V.add(V.add(neck, td, .13), B.f, .06);
    const hintL = V.add(V.mul(B.f, .75), wall, .7); 
    for (const [f, o, s] of [[fF, .08, 1], [fB, -.09, -1]]) { const hp = V.add(hip, B.f, o), kn = this.joint(hp, f, .47, s > 0 ? hintL : V.add(V.mul(B.f, .15), wall, .9)); this.limb(hp, V.mix(hp, kn, .82), .105, sh); this.limb(V.mix(hp, kn, .75), kn, .078, sk); this.limb(kn, f, .066, sk); g.obj(this.ball, M.basis(V.mul(B.f, .055), V.mul(B.u, .04), V.mul(B.r, .13), V.add(f, wall, .05)), [...sk, 1]); }
    this.limb(hip, chest, .15, who.top || sk); this.limb(chest, neck, .165, who.top || sk); g.obj(this.ball, M.trs(hip, 0, .15), [...sh, 1]);
    const shF = V.add(V.add(neck, B.f, .16), td, -.07), shB = V.add(V.add(neck, B.f, -.17), td, -.07); g.obj(this.ball, M.trs(shF, 0, .078), [...(who.top || sk), 1]); g.obj(this.ball, M.trs(shB, 0, .078), [...(who.top || sk), 1]);
    const w = Math.sin(t * 4.3) * .06; let hF = V.add(V.add(V.add(shF, B.f, .48), B.u, .06 + w + q.lean * .15), B.r, .1), hB = V.add(V.add(V.add(shB, B.f, -.36), B.u, .2 - w - q.lean * .1), B.r, .2);
    if (q.tube > .02 || q.stall) { const k = Math.max(q.tube, q.stall ? .9 : 0); hB = V.mix(hB, V.add(V.add(shB, wall, .5), B.f, -.12), k); hF = V.mix(hF, V.add(V.add(shF, B.f, .5), B.u, -.12), k); }
    if (q.air) { hF = V.mix(hF, W(.42, .1, .22), q.air); hB = V.mix(hB, V.add(V.add(shB, B.u, .5), B.f, -.2), q.air); }
    if (q.cheer) { hF = V.mix(hF, V.add(V.add(shF, B.u, .56), B.f, .15), q.cheer); hB = V.mix(hB, V.add(V.add(shB, B.u, .56), B.f, -.15), q.cheer); }
    for (const [s, h, k] of [[shF, hF, 1], [shB, hB, -1]]) { const el = this.joint(s, h, .285, V.add(V.mul(B.u, -.7), B.r, .4)); this.limb(s, el, .056, sk); this.limb(el, h, .046, sk); g.obj(this.ball, M.trs(h, 0, .055), [...sk, 1]); }
    this.limb(neck, head, .06, sk); g.obj(this.ball, M.basis(V.mul(B.f, .115), V.mul(td, .138), V.mul(B.r, .105), V.add(head, td, .03)), [...sk, 1]);
    g.obj(this.ball, M.basis(V.mul(B.f, .125), V.mul(td, .115), V.mul(B.r, .122), V.add(V.add(head, td, .075), B.f, -.028)), [...who.hair, .6]);
    let hp = V.add(V.add(head, td, .04), B.f, -.1); if (who.long) for (let i = 0; i < 5; i++) { const nx = V.add(V.add(hp, B.f, -.09), [0, 1, 0], -.055 + Math.sin(t * 7 - i) * .025); this.limb(hp, nx, .062 - i * .008, who.hair); hp = nx; }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, c = V.add(V.add(V.add(neck, td, -.03 - .05 * Math.cos(a)), B.f, Math.cos(a) * .13), B.r, Math.sin(a) * .13); g.obj(this.ball, M.trs(c, 0, .036), [...(i & 1 ? [1, .85, .2] : [1, .25, .5]), .4]); } // lei
  }
}
