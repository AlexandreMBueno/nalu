import { Wave, COUNT, clamp, lerp, smooth } from './wave.js';
import { GFX, V, M, QUAL } from './gfx.js';
import { World, BEACH } from './world.js';
import { Sound } from './audio.js';
const $ = q => document.querySelector(q), TAU = Math.PI * 2, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const LV = [
  { id: 'waikiki', name: 'Waikīkī', sub: 'Mellow morning rollers', H: 3.4, V: 8.4, tube: 2.3, turn: 1.1, assist: 1.6, star: 1, ref: 24000,
    pal: { uSun: [.72, .52, -.42], uSunC: [1.45, 1.3, 1.02], uTop: [.045, .23, .62], uHor: [.42, .72, .9], uLow: [.8, .88, .88], uDeep: [.0, .075, .15], uScat: [.008, .40, .39], uNight: 0, uFog: .0003, uRain: 1 } },
  { id: 'pipeline', name: 'Pipeline', sub: 'Heavy hollow barrels', H: 5.8, V: 11.2, tube: 3.3, turn: 1, assist: 0.9, star: 2, ref: 25000,
    pal: { uSun: [.93, .27, -.22], uSunC: [1.75, 1.25, .72], uTop: [.05, .2, .5], uHor: [.62, .68, .72], uLow: [1.0, .78, .5], uDeep: [.0, .055, .10], uScat: [.02, .55, .46], uNight: 0, uFog: .00034 } },
  { id: 'jaws', name: 'Pe‘ahi “Jaws”', sub: 'Sunset giants, 50 ft faces', H: 13, V: 16.5, tube: 2.6, turn: .9, assist: 0.6, star: 3, ref: 21000,
    pal: { uSun: [.965, .13, -.17], uSunC: [2.1, .95, .36], uTop: [.10, .10, .34], uHor: [.85, .38, .28], uLow: [1.25, .55, .2], uDeep: [.015, .035, .09], uScat: [.08, .42, .40], uNight: 0, uFog: .00036 } },
  { id: 'pele', name: 'Pele’s Night', sub: 'Glowing surf under the volcano', H: 8.2, V: 13.2, tube: 3.2, turn: .97, assist: 0.75, star: 3, ref: 23000,
    pal: { uSun: [.80, .5, -.38], uSunC: [.34, .42, .66], uTop: [.012, .02, .075], uHor: [.07, .055, .16], uLow: [.34, .09, .08], uDeep: [.002, .012, .04], uScat: [.0, .16, .28], uNight: 1, uFog: .0003 } },
];
const WHO = [
  { name: 'Kai', skin: [.42, .22, .12], short: [.85, .08, .1], top: null, hair: [.03, .02, .015], long: 0 },
  { name: 'Leilani', skin: [.5, .28, .16], short: [.02, .45, .5], top: [.02, .45, .5], hair: [.05, .025, .015], long: 1 },
  { name: 'Makoa', skin: [.3, .15, .08], short: [.95, .5, .05], top: [.05, .06, .09], hair: [.02, .015, .01], long: 1 },
  { name: 'Nalani', skin: [.62, .38, .24], short: [.7, .1, .45], top: [.95, .35, .5], hair: [.35, .17, .05], long: 1 },
];
const store = JSON.parse(localStorage.getItem('nalu') || '{"best":{},"who":0,"board":0}');
Object.assign(store, { stars: {}, inf: {}, q: 0, coach: 0, lang: (navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en', ...store });
const SITE = 'https://alexandrembueno.github.io/nalu/';
const PT = { 'Mellow morning rollers': 'Ondas mansas da manhã', 'Heavy hollow barrels': 'Tubos pesados e ocos', 'Sunset giants, 50 ft faces': 'Gigantes de 15 m ao pôr do sol', 'Glowing surf under the volcano': 'Mar que brilha sob o vulcão', 'No score yet': 'Sem nota ainda', 'Best': 'Recorde', 'Surfer': 'Surfista', 'Board': 'Prancha', 'Graphics': 'Gráficos', 'High': 'Alto', 'Medium': 'Médio', 'Light': 'Leve', 'Mode': 'Modo', 'Heat': 'Bateria', 'Endless': 'Infinito', 'Sound on': 'Som ligado', 'Sound off': 'Som desligado', 'Sunset': 'Pôr do sol', 'Lagoon': 'Lagoa', 'Retro': 'Retrô', 'Twilight': 'Crepúsculo', 'Koa wood': 'Madeira koa', 'Gold': 'Ouro', 'Lava': 'Lava',
  'carve': 'virar', 'tuck': 'agachar', 'stall': 'frear', 'air': 'voar', 'mana': 'mana', 'camera': 'câmera', 'pause': 'pausa', 'retry': 'recomeçar', 'Space': 'Espaço', 'Stall': 'Frear', 'Tuck': 'Agachar', 'Jump': 'Voar', 'Balance': 'Equilíbrio', 'to the channel': 'até o canal', 'Paused': 'Pausado', 'Hang loose.': 'Relaxa aí.', 'Resume': 'Continuar', 'Change break': 'Trocar de praia', 'New personal best!': 'Novo recorde pessoal!', 'Share': 'Compartilhar', 'Copied! Paste it anywhere.': 'Copiado! É só colar.',
  'Wipeout': 'Vaca!', 'Pau! Clean finish': 'Pau! Onda completa', 'Points': 'Pontos', 'Longest barrel': 'Maior tubo', 'Top speed': 'Velocidade máxima', 'Hibiscus': 'Hibiscos', 'Tricks': 'Manobras', 'none yet': 'nenhuma ainda', 'Wave': 'Onda', 'Heat total': 'Total', 'Time': 'Tempo', 'Paddle back out': 'Próxima onda', 'Hana hou! New heat': 'Hana hou! Nova bateria', 'Hana hou! Go again': 'Hana hou! De novo', 'of 3': 'de 3', 'Endless run': 'Modo infinito',
  'Ho‘omaika‘i! Perfect lines.': 'Ho‘omaika‘i! Linhas perfeitas.', 'Maika‘i! The beach is roaring.': 'Maika‘i! A praia foi à loucura.', 'Solid ride, brah.': 'Boa onda, brother.', 'Good warm-up.': 'Bom aquecimento.', 'The ocean always wins some.': 'Às vezes o mar ganha.',
  'WIPEOUT!': 'VACA!', 'MANA SURGE': 'EXPLOSÃO DE MANA', 'IN THE BARREL': 'DENTRO DO TUBO', 'Sketchy landing': 'Pouso torto', 'FOAM BALL! Tuck!': 'ESPUMA! Agacha!', 'Watch the honu!': 'Cuidado com a tartaruga!', 'Golden Plumeria': 'Plumeria dourada', 'Rode it to the channel!': 'Surfou até o canal!', 'Bottom Turn': 'Cavada', 'Cutback': 'Cutback', 'Roundhouse Cutback': 'Cutback completo', 'Critical Lip Smash': 'Batida crítica', 'Off The Lip': 'Batida no lip', 'Lip Tap': 'Toque no lip', 'Honu Hop': 'Pulo da tartaruga', 'LEGENDARY BARREL': 'TUBO LENDÁRIO', 'Deep Barrel': 'Tubo profundo', 'Barrel': 'Tubo', 'Double Backflip': 'Backflip duplo', 'Chase cam': 'Câmera atrás', 'Surfer view': 'Visão do surfista', 'Channel cam': 'Câmera do canal', 'Challenge done': 'Desafio cumprido', 'New board unlocked!': 'Nova prancha liberada!',
  'Landed sideways. Finish the spin before touchdown.': 'Pousou de lado. Termine o giro antes de tocar a água.', 'Sucked up and over the falls!': 'A onda te puxou para cima e jogou junto!', 'Swallowed by the foam ball. Tuck (↑) or surge (Shift) to outrun it.': 'Engolido pela espuma. Agache (↑) ou use mana (Shift) para escapar.', 'Hammered by the lip. Stay mid-face when the wave throws.': 'O lip te acertou. Fique no meio da parede quando a onda quebrar.', 'The foam ball shook you loose. Tuck (↑) sooner to drive out of the barrel.': 'A espuma te derrubou. Agache (↑) antes para sair do tubo.', 'Hammered by the lip. Hold ← to stay mid-face when the wave throws.': 'O lip te acertou. Segure ← para ficar no meio da parede.', 'Bumped a honu. Carve around turtles or hop them with Space.': 'Bateu numa tartaruga. Desvie ou pule com Espaço.', 'Lost your balance.': 'Você perdeu o equilíbrio.',
  'Hold ← to climb the face': 'Segure ← para subir a parede', 'Now → to drop and gain speed': 'Agora → para descer e ganhar velocidade', 'Climb fast, then press Space near the top to fly': 'Suba rápido e aperte Espaço perto do topo para voar', 'Next time in the air: ← → spin, ↓ backflip, ↑ grab': 'No ar: ← → giram, ↓ dá backflip, ↑ segura a prancha', 'Hold ↓ to brake and let the barrel catch you': 'Segure ↓ para frear e deixar o tubo te cobrir', 'You are inside! Hold ↑ to drive out': 'Você está dentro! Segure ↑ para sair', 'Shaka! You know it all now.': 'Shaka! Agora você já sabe tudo.' };
const tr = t => { if (store.lang !== 'pt') return t; if (PT[t]) return PT[t]; if (t.includes(' + ')) return t.split(' + ').map(tr).join(' + '); const m = /^(Method |Mute Grab )?(?:(\d+) Air|Big Air)$/.exec(t); return m ? `Aéreo ${m[2] || 'alto'}${m[1] ? ' ' + m[1].trim() : ''}` : t; };
const has = (P, re) => Object.keys(P.tricks).some(k => re.test(k));
const OBJ = { // three challenges per break, checked live
  waikiki: [['15 hibiscus in one wave', '15 hibiscos numa onda', P => P.flowers >= 15], ['Barrel for 1.5 s', 'Tubo de 1,5 s', P => P.bestTube >= 1.5], ['3 different tricks', '3 manobras diferentes', P => Object.keys(P.tricks).length >= 3]],
  pipeline: [['Barrel for 5 s', 'Tubo de 5 s', P => P.bestTube >= 5], ['Land a 360 air', 'Acerte um aéreo 360', P => has(P, /\d+ Air/)], ['Score 15,000 in one wave', '15.000 pontos numa onda', P => P.score >= 15000]],
  jaws: [['Reach 85 km/h', 'Chegue a 85 km/h', P => P.vmax * 3.6 >= 85], ['Barrel for 4 s', 'Tubo de 4 s', P => P.bestTube >= 4], ['Ride to the channel', 'Surfe até o canal', P => state === 'done']],
  pele: [['Hop a turtle', 'Pule uma tartaruga', P => has(P, /Honu/)], ['Barrel for 8 s', 'Tubo de 8 s', P => P.bestTube >= 8], ['Score 25,000 in one wave', '25.000 pontos numa onda', P => P.score >= 25000]] };
const stars = id => store.stars[id] || 0, bits = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), total = () => LV.reduce((a, l) => a + bits(stars(l.id)), 0), BOARDS = ['Sunset', 'Lagoon', 'Retro', 'Twilight', 'Koa wood', 'Gold', 'Lava'], NEED = [0, 0, 0, 0, 0, 4, 9];
function checkObj() { if (state !== 'ride' && state !== 'done') return; OBJ[L.id].forEach((o, i) => { if (stars(L.id) & 1 << i || !o[2](P)) return; const b = total(); store.stars[L.id] = stars(L.id) | 1 << i; save(); pop('★ ' + tr('Challenge done') + ': ' + o[store.lang === 'pt' ? 1 : 0], 0, 'gold'); snd.fx('mana'); if (NEED.some(n => n > b && n <= total())) pop('New board unlocked!', 0, 'aqua'); }); }
const save = () => localStorage.setItem('nalu', JSON.stringify(store));

let g, world, snd = new Sound(), wave = new Wave(), waterV, farV, partV, ribV;
let L = LV[1], state = 'title', heat = [], T = 0, camMode = 0, paused = false, ts = 1, shake = 0, flash = 0;
const key = {}, inp = { turn: 0, tuck: 0, stall: 0, jump: 0, mana: 0 };
let P, items = [], trail = [], ambient = {}, cam = { off: [-9, 4, 6], look: [10, 0, 0], pos: [0, 5, 0], fov: 1.05, roll: 0 };

// ---------- particles ----------
const PN = 5200, pp = new Float32Array(PN * 12), pd = new Float32Array(PN * 8); let pi = 0;
function emit(x, y, z, vx, vy, vz, size, life, al, grow = 0, grav = 9.8, r = 1, gg = 1, b = 1) { const o = pi * 12; pi = (pi + 1) % PN; pp.set([x, y, z, vx, vy, vz, size, life, life, al, grow, grav], o); const q = (o / 12) * 3; pc[q] = r; pc[q + 1] = gg; pc[q + 2] = b; }
const pc = new Float32Array(PN * 3);
function particles(dt) { let n = 0; const drag = Math.exp(-dt * .9);
  for (let i = 0; i < PN; i++) { const o = i * 12; if (pp[o + 7] <= 0) continue; pp[o + 7] -= dt; pp[o + 4] -= pp[o + 11] * dt; pp[o + 3] *= drag; pp[o + 5] *= drag; pp[o] += pp[o + 3] * dt; pp[o + 1] += pp[o + 4] * dt; pp[o + 2] += pp[o + 5] * dt; pp[o + 6] += pp[o + 10] * dt; if (pp[o + 1] < -1.5) pp[o + 7] = 0;
    const k = pp[o + 7] / pp[o + 8]; if (k <= 0) continue; const q = n * 8; pd[q] = pp[o]; pd[q + 1] = pp[o + 1]; pd[q + 2] = pp[o + 2]; pd[q + 3] = pp[o + 6]; pd[q + 4] = pc[i * 3]; pd[q + 5] = pc[i * 3 + 1]; pd[q + 6] = pc[i * 3 + 2]; pd[q + 7] = pp[o + 9] * Math.min(1, k * 1.6) * Math.min(1, (1 - k) * 9 + .25); n++; }
  return n; }
let acc = 0; const tmp = {};
function sprayWave(dt) { const H = wave.H, Tb = wave.tube, cx = wave.curlX, Vw = wave.vz; acc += dt * 60; const N = Math.min(3, acc | 0); acc -= acc | 0;
  for (let k = 0; k < N; k++) {
    for (let i = 0; i < 7; i++) { const s = rnd(-.3, 1.5), a = wave.at(cx + s * H, rnd(12.6, 14.6), tmp); if (rnd() < 1.1 - s * .6) emit(a.x, a.y + .1, a.z, rnd(-1, 1), rnd(1, 3.4) * Math.sqrt(H / 6), -rnd(2, 8), rnd(.03, .1) * H, rnd(.5, 1.3), .42, .05 * H, 5); }
    for (let i = 0; i < 7; i++) { const s = rnd(-Tb - .2, -.35), a = wave.at(cx + s * H, 14, tmp); emit(a.x, .1, a.z + rnd(-.05, .25) * H, rnd(-2, 2), rnd(.5, 1) * Math.sqrt(H * 9), rnd(-1, 5), rnd(.07, .17) * H, rnd(.5, 1.1), .5, .11 * H, 11); }
    for (let i = 0; i < 9; i++) { const s = -Tb - rnd(.1, 5.5), a = wave.at(cx + s * H, rnd(5.6, 15), tmp); emit(a.x, a.y, a.z, rnd(-2, 3), rnd(.2, 1) * Math.sqrt(H * 8), rnd(0, 5), rnd(.12, .28) * H, rnd(.6, 1.3), .5, .12 * H, 9); }
  } }

// ---------- HUD helpers ----------
let popT;
function pop(txt, pts, cls = '') { const e = document.createElement('div'); e.className = 'pop ' + cls; e.textContent = tr(txt); if (pts) { const b = document.createElement('b'); b.textContent = '+' + Math.round(pts).toLocaleString('en-US'); e.append(b); } const h = $('#pops'); h.append(e); while (h.children.length > 3) h.firstChild.remove(); setTimeout(() => e.remove(), 1700); }
function trick(name, base, cls) { if (state !== 'ride') return; const m = P.combo; const rep = Math.max(.07, Math.pow(.7, P.tricks[name] || 0)), fresh = !P.tricks[name] && Object.keys(P.tricks).length > 1; const p = base * m * rep * (fresh ? 1.25 : 1); P.score += p; P.combo = Math.min(8, P.combo + (rep > .3 ? .5 : .1)); P.comboT = 5; P.mana = Math.min(1, P.mana + base / 5200); P.tricks[name] = (P.tricks[name] || 0) + 1; pop(name, p, cls); snd.fx('trick'); if (document.body.classList.contains('touch')) navigator.vibrate?.(35); if (p > 500) snap(1 + p / 9000); if (p > 900) snd.fx('cheer', Math.min(1, p / 4000)); for (let i = 0; i < 2; i++) flashT = .5; }

// ---------- ride ----------
function newWave() {
  wave.H = L.H * .82; wave.curlX = 0; wave.tube = L.tube; wave.chopAmp = 1; wave.arcOff = 0; wave.vz = L.V * .6;
  P = { x: wave.H * 2.6, t: 11, th: -.75, v: L.V * .85, air: 0, bal: 1, mana: .25, score: 0, combo: 1, comboT: 0, tube: 0, tubeT: 0, bestTube: 0, ride: 0, time: 0, lean: 0, crouch: .6, yaw: 0, spin: 0, maxTh: 0, tricks: {}, flowers: 0, chain: 0, cheer: 0, boost: 0, lipT: 0, top: 0, bot: 0, hurt: 0, jumpBuf: 0, p: [0, 0, 0], n: [0, 1, 0], air3: null, bestAir: 0, vmax: 0 };
  items = []; trail = []; P.nextItem = P.x + 45; place(0); cam.off = [-14, 7, 12];
  ambient = { dol: 4, dols: [], birds: Array.from({ length: 9 }, (_, i) => ({ a: i * .7, r: rnd(14, 40), y: rnd(14, 30), s: rnd(.25, .5) })) };
}
const DUR = 72; let endless = !!store.endless, flashT = 0, wet = 0, under = 0, spd = 0, coachI = 0, coachT = 0;
// best-moment photo, grabbed straight after a frame is drawn
let want = 0, shot = null; const snap = v => { if (state === 'ride' && v > (P.shotV || 0)) { P.shotV = v; want = 1; } };
function grab() { want = 0; const c = $('#gl'), k = 16 / 9, w = Math.min(c.width, c.height * k), h = w / k; shot = shot || document.createElement('canvas'); shot.width = 640; shot.height = 360; shot.getContext('2d').drawImage(c, (c.width - w) * .42, (c.height - h) / 2, w, h, 0, 0, 640, 360); P.photo = 1; }
// first-ride coach: one hint at a time, each clears when the player does it
const COACH = [['Hold ← to climb the face', () => inp.turn > 0 && P.t > 8.6], ['Now → to drop and gain speed', () => inp.turn < 0 && P.t < 7.6], ['Climb fast, then press Space near the top to fly', () => P.air && !P.air3.hop], ['Next time in the air: ← → spin, ↓ backflip, ↑ grab', () => coachT > 5], ['Hold ↓ to brake and let the barrel catch you', () => P.tube > .6], ['You are inside! Hold ↑ to drive out', () => inp.tuck && P.tubeT > .8], ['Shaka! You know it all now.', () => coachT > 3]];
function coach(dt) { const e = $('#coach'); if (store.coach || state !== 'ride' || AI.on) { e.classList.remove('on'); return; } if (P.time < 1.2) return; coachT += dt; const c = COACH[coachI]; let h = tr(c[0]); if (document.body.classList.contains('touch')) h = h.replace('←', '◀').replace('→', '▶').replace('↑', tr('Tuck')).replace('↓', tr('Stall')).replace(tr('Space'), tr('Jump')); if (e.textContent !== h) e.textContent = h; e.classList.add('on'); if (c[1]() || coachT > 16) { coachT = 0; coachI++; if (coachI >= COACH.length) { store.coach = 1; save(); e.classList.remove('on'); } } }
function place() { const f = wave.frame(P.x, P.t), n = V.norm(V.mix(f.n, [0, 1, 0], .22 + clamp(-f.n[1], 0, 1) * .4)); let X = V.norm(V.sub([1, 0, 0], V.mul(n, n[0]))), U = V.cross(n, X); if (U[1] * f.ty + U[2] * f.tz < 0) U = V.mul(U, -1);
  P.p = V.add([f.x, f.y, f.z], f.n, .07); P.n = n; P.X = X; P.U = U; P.fr = f; }
function ai() { const s = wave.sAt(P.x), dp = AI.deep ?? .5; if (P.goal === undefined) P.goal = 6; if (P.t > (AI.air ? 11.5 : 9.7)) P.goal = 6; if (P.t < 6.4) P.goal = AI.air ? 13 : 10.2; const tt = s < .9 ? 7.7 : P.goal, d = clamp((tt - P.t) * .4, -.95, .85);
  return { turn: P.air ? (Math.abs(P.yaw) < (AI.spin ?? 5) ? -1 : 0) : clamp((d - P.th) * 2.6, -1, 1), tuck: s < dp - .2 ? 1 : 0, stall: P.air ? (AI.flip && P.flip < 5.6 ? 1 : 0) : s > dp + .5 ? 1 : 0, jump: AI.air && P.t > 9.8 && P.th > .2 && s > .7 ? 1 : 0, mana: s < -wave.tube + .9 ? 1 : 0 }; }
const AI = {};
function wipe(why) { if (state === 'title' || state === 'result') { newWave(); return; } if (state !== 'ride') return; state = 'wipe'; P.why = why; P.wt = 0; P.wv = [L.V * .6, 4, 3]; shake = 1; snd.fx('wipe'); pop('WIPEOUT!', 0, 'bad'); for (let i = 0; i < 160; i++) emit(P.p[0] + rnd(-1, 1), P.p[1] + rnd(0, 1), P.p[2] + rnd(-1, 1), rnd(-5, 9), rnd(2, 10), rnd(-5, 7), rnd(.15, .7), rnd(.6, 1.6), .7, .5); }
function step(dt) {
  const bg = state === 'title' || state === 'result', I = bg || AI.on ? ai() : inp, H = wave.H; T += dt; wave.time = T; P.time += dt;
  const prog = P.time / DUR, s = wave.sAt(P.x), title = bg;
  // wave evolution: sections race and slacken, the set grows, then fades into the channel
  const sec = Math.sin(P.time * .33 + 1) * .5 + Math.sin(P.time * .71) * .35;
  let vc = L.V * (.9 + .1 * smooth(0, 14, P.time) + .1 * sec + .08 * Math.min(prog, 1)); const ramp = endless && !title ? Math.min(.34, P.time * .0019) + Math.max(0, P.time - 150) * .0016 : 0; vc *= (1 + clamp(s - 3.2, 0, 6) * .09) * (1 + ramp); if (P.time < 3) vc *= .9; 
  wave.curlX += vc * dt; wave.flow = L.V * .55; wave.arcOff += wave.flow * dt; wave.tube = L.tube * (1 + .3 * Math.sin(P.time * .27 + 2)) * smooth(-6, 6, P.time) / (1 + ramp * .6);
  const end = title || endless ? 1 + Math.min(.45, ramp * .9) : 1 - .62 * smooth(DUR - 6, DUR + 1, P.time); wave.H = L.H * (.82 + .26 * smooth(0, 1, Math.min(prog, 1))) * end;
  if (state === 'wipe') { P.wt += dt; P.wv[1] -= 8 * dt; P.p = V.add(P.p, P.wv, dt); if (P.p[1] < .5) { P.p[1] = .5; P.wv[1] = Math.abs(P.wv[1]) * .4 + 1; } P.spin += dt * 7; if (rnd() < .8) emit(P.p[0], P.p[1], P.p[2], rnd(-3, 3), rnd(2, 6), rnd(-3, 3), rnd(.3, .9), 1, .6, .6); if (P.wt > 2.4) finish(); return; }
  if (state === 'done') { P.wt += dt; P.cheer = Math.min(1, P.cheer + dt * 2); if (P.wt > 2.6 && !P.shown) { P.shown = 1; finish(); } }
  if (state === 'ride' && !endless && P.time > DUR) { state = 'done'; P.wt = 0; trick('Rode it to the channel!', 1500, 'gold'); }

  P.jumpBuf = I.jump ? .25 : Math.max(0, P.jumpBuf - dt); inp.jump = 0;
  P.turn = lerp(P.turn || 0, I.turn, 1 - Math.exp(-dt * 9)); P.boost = Math.max(0, P.boost - dt); P.hurt = Math.max(0, P.hurt - dt);
  if (I.mana && P.mana > .5 && !P.boost && !title) { P.mana -= .5; P.boost = 2.6; P.bal = 1; snd.fx('mana'); pop('MANA SURGE', 0, 'gold'); flash = .5; }
  if (P.air) { // ---- airborne
    const a = P.air3; P.airT += dt; a.v[1] -= 9.8 * a.g * dt; a.p = V.add(a.p, a.v, dt); P.yaw += (a.spin = lerp(a.spin, -I.turn * 8.2, 1 - Math.exp(-dt * 7))) * dt; if (!I.turn) { const q = Math.round(P.yaw / TAU) * TAU; P.yaw = lerp(P.yaw, q, 1 - Math.exp(-dt * 3.2)); }
    if (I.tuck) { P.grab = (P.grab || 0) + dt; P.grabN = P.yaw > .3 ? 'Mute Grab' : 'Method'; }
    if (!a.hop) { if (I.stall) P.flip += 7.4 * dt; else { const q = Math.round(P.flip / TAU) * TAU; P.flip = lerp(P.flip, q, 1 - Math.exp(-dt * 4.5)); } } P.p = a.p; P.x = a.p[0]; if (!a.hop && P.airT > .38 && !a.snap) { a.snap = 1; snap(2.2 + Math.min(1, P.bestAir)); }
    const q = wave.nearest(P.x, a.p[1], a.p[2], 4.4, a.hop ? 11 : 10.6, 50), f = wave.frame(P.x, q.t), below = V.dot(V.sub(a.p, [f.x, f.y, f.z]), f.n);
    if ((P.airT > .22 && a.v[1] < 2.5 && below < .16 && (a.hop || q.t < 9 || P.airT > 1.3)) || a.p[1] < -.2 || P.airT > 4) { // land
      const turns = Math.abs(P.yaw) / TAU, off = Math.abs(P.yaw - Math.round(P.yaw / TAU) * TAU); const fl = Math.round(P.flip / TAU), foff = Math.abs(P.flip - fl * TAU); P.flip = 0; P.air = 0; P.t = clamp(q.t, 4.6, 10); P.th = a.hop ? P.th * .5 : clamp(-.55, -1, 1); const at = P.airT; P.yaw = 0; snd.fx('splash', .8); shake = Math.max(shake, .35);
      for (let i = 0; i < 46; i++) emit(P.p[0] + rnd(-.8, .8), P.p[1], P.p[2] + rnd(-.8, .8), P.v * .6 + rnd(-3, 3), rnd(1, 6), rnd(-2, 5), rnd(.1, .4), rnd(.4, 1), .6, .4);
      if ((off > 1.25 || foff > 1.35) && !a.hop) { P.bal -= .55; if (P.bal <= 0) return wipe('Landed sideways. Finish the spin before touchdown.'); pop('Sketchy landing', 0, 'bad'); }
      else if (!a.hop || turns > .8) { const r = Math.round(turns) * 360; let n = (P.grab > .25 ? P.grabN + ' ' : '') + (r ? r + ' Air' : fl && !(P.grab > .25) ? '' : 'Big Air'); if (fl) n += (n ? ' + ' : '') + (fl > 1 ? 'Double Backflip' : 'Backflip'); trick(n, 500 + fl * 1100 + at * 420 + r * 2.6 + (P.grab > .25 ? 350 : 0), r >= 360 || fl ? 'gold' : ''); }
      P.bestAir = Math.max(P.bestAir, at); P.grab = 0; P.v = Math.max(P.v, L.V * .95); place();
    } else { P.n = V.norm(V.mix(P.n, V.norm([0, 1, .15]), dt * 2)); P.X = V.norm(V.sub([1, 0, 0], V.mul(P.n, P.n[0]))); P.U = V.cross(P.n, P.X); if (P.U[2] > 0) P.U = V.mul(P.U, -1); }
  } else { // ---- on the face
    const f = wave.frame(P.x, P.t), slope = clamp(f.ty, -1, 1), S = Math.sin(P.th), C = Math.cos(P.th), sc = Math.sqrt(H / 6);
    const agility = 2.75 * L.turn * (I.stall ? 1.2 : 1) * (I.tuck ? .8 : 1);
    P.th += P.turn * agility * dt; if (Math.abs(I.turn) < .1) P.th -= P.th * (1 - Math.exp(-dt * 1.7)); P.th = clamp(P.th, -2.75, 2.75);
    const power = clamp(slope * 1.2, .16, 1), trim = L.V * (1 + Math.min(.3, ramp) * .62) * (1.17 + (I.tuck ? .1 : 0) + (P.boost ? .32 : 0)) * Math.sqrt(power), k = .03 * 11 / L.V;
    let a = k * trim * trim - k * P.v * P.v * (1 + (I.stall ? 2.6 : 0) + .35 * Math.abs(P.turn)); a -= 9.8 * .62 * slope * S * (S < 0 ? 1.25 : .8); P.v = clamp(P.v + a * dt, 2.5, L.V * 1.9); P.vmax = Math.max(P.vmax, P.v);
    // water draws up the hollow face, the shoulder lets you slide down
    const mid = P.t - 7.6; let draw = lerp(-.75, .55, smooth(2.6, .3, s)) * sc * slope; if (Math.abs(I.turn) < .1) draw -= clamp(mid, -2, 2) * L.assist * sc; if (s < .4) draw -= clamp(mid, -2.5, 2.5) * .75 * sc;
    P.t += (P.v * S * .92 + draw) * dt / Math.max(f.dl, .35 * H / 6); P.x += P.v * C * dt;
    if (P.t < 4.9) { P.t = Math.max(P.t, 4.5); if (S < 0) P.th *= Math.exp(-dt * 7); }
    // trick detection
    if (P.t < 6 && P.th < -.25) P.bot = 1.3; P.bot = Math.max(0, P.bot - dt); if (P.bot && P.th > .7) { P.bot = 0; if (P.v > L.V) trick('Bottom Turn', 160); }
    if (Math.abs(P.th) > 1.85) P.cut = 1; if (P.cut && Math.abs(P.th) < .7) { P.cut = 0; trick(s > 2.4 ? 'Roundhouse Cutback' : 'Cutback', 650); }
    // lip
    const lip = s > .2 ? Math.min(f.n[1] < -.3 ? P.t : 99, lerp(9.5, 11, smooth(.2, 1.5, s))) : 9.5;
    if (P.jumpBuf && P.t < lip - 1.5) launch(true, f); else if (P.t > lip - 1.5 && P.jumpBuf && S > .15) launch(false, f);
    else if (P.t >= lip) { P.t = Math.max(lip, P.t - dt * 9); if (s < .25) { P.lipT += dt; P.th = Math.min(P.th, -.5); P.bal -= dt * .9; if (P.lipT > .55 && P.time > 4) return wipe('Sucked up and over the falls!'); }
      else if (P.v * S > 2.2 && S > .3 && P.time - (P.lipAt || -9) > 1.6) { P.lipAt = P.time; const pw = P.v * S; P.th = -Math.max(.55, Math.abs(P.th) * .8); trick(s < 1.1 ? 'Critical Lip Smash' : pw > L.V * .5 ? 'Off The Lip' : 'Lip Tap', 220 + pw * 38 + (s < 1.1 ? 450 : 0)); snd.fx('splash', .6); shake = Math.max(shake, .25); for (let i = 0; i < 60; i++) emit(P.p[0], P.p[1], P.p[2], P.v * .5 + rnd(-2, 4), rnd(2, 7), rnd(-6, 2), rnd(.1, .35), rnd(.5, 1.1), .65, .5); }
      else P.th = Math.min(P.th, -.12); } else P.lipT = Math.max(0, P.lipT - dt);
    if (!P.air) place();
    // spray off the rail
    const sp = Math.abs(P.turn) * smooth(L.V * .5, L.V * 1.2, P.v) + .12, sd = P.turn > 0 ? 1 : -1; const nE = sp * 7 * dt * 60; for (let i = 0; i < nE; i++) { const b = V.add(P.p, P.F || P.X, rnd(-1, .1)), o = V.add(V.add(V.mul(P.R || [0, 0, 1], sd * rnd(1, 5) * sp), P.n, rnd(1, 4.5) * (sp + .15)), P.F || P.X, P.v * rnd(.3, .65)); emit(...b, ...o, rnd(.05, .2) + sp * .1, rnd(.3, .85), .5, .45); }
    if (!title && P.time > 2.6) hazards(s, f, dt, H);
  }
  if (state === 'wipe') return;
  // tube riding
  const inT = !P.air && s < .12 && s > -wave.tube - .3 && P.t > 5 && P.t < 10.4; P.tube = lerp(P.tube, inT ? 1 : 0, 1 - Math.exp(-dt * 5));
  if (inT) { P.tubeT += dt; if (P.tubeT > 2 && P.tubeT - dt <= 2) snap(2); if (P.tubeT > 4.5 && P.tubeT - dt <= 4.5) snap(3.6); if (P.tubeT > .9) P.bestTube = Math.max(P.bestTube, P.tubeT); const dp = clamp(-s / wave.tube, 0, 1); if (!title) { P.score += dt * (260 + 900 * dp) * P.combo; P.comboT = Math.max(P.comboT, 2.5); P.mana = Math.min(1, P.mana + dt * .035); if (P.tubeT > .7 && !P.tubeOn) { P.tubeOn = 1; pop('IN THE BARREL', 0, 'aqua'); } } }
  else if (P.tubeT > 0) { P.outT = (P.outT || 0) + dt; if (P.outT > .35) { if (P.tubeT > .9 && s > 0) { const t = P.tubeT; P.bestTube = Math.max(P.bestTube, t); trick(t > 6 ? 'LEGENDARY BARREL' : t > 3 ? 'Deep Barrel' : 'Barrel', t * 420 + (t > 6 ? 2500 : 0), 'aqua'); for (let i = 0; i < 170; i++) { const c = [wave.curlX - rnd(H * .4), H * rnd(.2, .7), H * rnd(-.1, .5)]; emit(...c, L.V + rnd(4, 16), rnd(-1, 4), rnd(-1, 5), rnd(.2, .8), rnd(.6, 1.5), .35, 1.2, 3); } P.cheer = .9; wet = 1; } P.tubeT = 0; P.outT = 0; P.tubeOn = 0; } } if (inT) P.outT = 0;
  if (state !== 'done') P.cheer = Math.max(0, P.cheer - dt * .7);
  if (!title) { P.score += dt * P.v * 1.5; P.comboT -= dt; if (P.comboT < 0) { P.combo = Math.max(1, P.combo - dt * 1.5); } P.bal = Math.min(1, P.bal + dt * .06); pickups(dt); }
  // pose
  const tl = clamp(P.turn, -1, 1); P.lean = lerp(P.lean, tl, 1 - Math.exp(-dt * 7)); const cr = P.air ? .85 : clamp((I.tuck ? .9 : .3) + Math.abs(tl) * .35 + P.tube * .5 + (P.time < 1 ? .5 : 0), 0, 1); P.crouch = lerp(P.crouch, cr, 1 - Math.exp(-dt * 8)); P.stall = I.stall;
  if (!P.air && (!trail.length || P.x - trail[trail.length - 1].x > .45 || Math.abs(P.t - trail[trail.length - 1].t) > .12)) { trail.push({ x: P.x - .5 * Math.cos(P.th), t: P.t, a: 0, w: .22 + Math.abs(P.turn) * .3, d: (trail.at(-1)?.d || 0) + 1 }); if (trail.length > 90) trail.shift(); }
}
function launch(hop, f) { P.jumpBuf = 0; P.air = 1; P.airT = 0; P.yaw = 0; P.flip = 0; const S = Math.sin(P.th), H = wave.H; P.air3 = { hop, spin: 0, g: hop ? 1 : .85, p: P.p.slice(), v: hop ? [P.v * Math.cos(P.th), 3.6 + P.v * S * f.ty * .9 + f.n[1] * 1.5, P.v * S * f.tz + f.n[2] * 2.2] : [Math.max(P.v * Math.cos(P.th), L.V * .92), 5.2 + P.v * S * .52 + H * .08, 1.7 + H * .2] }; snd.fx('splash', .5); for (let i = 0; i < 40; i++) emit(...P.p, P.v * .6 + rnd(-2, 2), rnd(1, 6), rnd(-3, 3), rnd(.1, .3), rnd(.4, 1), .6, .4); }
function hazards(s, f, dt, H) {
  if (s < -wave.tube + .35) { P.bal -= dt * (P.boost ? .1 : .75); P.by = 'The foam ball shook you loose. Tuck (↑) sooner to drive out of the barrel.'; shake = Math.max(shake, .3); if (!P.foamW) { P.foamW = 1; pop('FOAM BALL! Tuck!', 0, 'bad'); } if (s < -wave.tube - .55) return wipe('Swallowed by the foam ball. Tuck (↑) or surge (Shift) to outrun it.'); } else P.foamW = 0;
  if (s < -.35 && P.t < 5.35) { P.bal -= dt * 2.4; P.by = 'Hammered by the lip. Hold ← to stay mid-face when the wave throws.'; shake = Math.max(shake, .5); if (s < -wave.tube || P.bal <= 0) return wipe('Hammered by the lip. Stay mid-face when the wave throws.'); }
  if (P.bal <= 0) wipe(P.by || 'Lost your balance.');
}
function pickups(dt) {
  while (P.nextItem < P.x + 130) { const x = P.nextItem, k = rnd(); if (k < .74) { const a = rnd(6.6, 9.6), b = rnd(-2.2, 2.2), n = 6 + (rnd(3) | 0); for (let i = 0; i < n; i++) items.push({ k: 'f', x: x + i * L.V * .24, t: clamp(a + b * Math.sin(i / n * Math.PI), 6, 10.3), gold: i === n - 1 && rnd() < .5, r: rnd(TAU) }); P.nextItem += n * L.V * .24 + rnd(18, 40); } else { items.push({ k: 'h', x, t: rnd(6.4, 9), r: rnd(TAU) }); P.nextItem += rnd(22, 45); } }
  items = items.filter(o => { if (o.x < P.x - 12) { if (o.k === 'f' && !o.got) P.chain = 0; return false; } const f = wave.frame(o.x, o.t); o.p = V.add([f.x, f.y, f.z], f.n, o.k === 'f' ? .75 : .1); o.n = f.n; if (o.k === 'h') o.t = clamp(o.t + Math.sin(T * .8 + o.r) * dt * .5, 6, 9.5);
    const c = V.add(P.p, P.n, .7), d = V.len(V.sub(c, o.p));
    if (o.k === 'f' && d < 1.55) { P.chain++; P.flowers++; P.score += (o.gold ? 400 : 90) * P.combo; P.mana = Math.min(1, P.mana + (o.gold ? .3 : .025)); P.comboT = Math.max(P.comboT, 3); snd.fx('flower', P.chain - 1); if (o.gold) pop('Golden Plumeria', 400 * P.combo, 'gold'); for (let i = 0; i < 12; i++) emit(...o.p, P.v * .7 + rnd(-3, 3), rnd(0, 4), rnd(-3, 3), .14, .7, .9, 0, 5, 1.6, o.gold ? .9 : .35, o.gold ? .2 : .6); return false; }
    if (o.k === 'h' && !o.hit && d < 1.25 && !P.air) { o.hit = 1; P.bal -= .45; P.by = 'Bumped a honu. Carve around turtles or hop them with Space.'; P.hurt = 1; P.v *= .72; P.combo = 1; shake = .7; snd.fx('hit'); pop('Watch the honu!', 0, 'bad'); } else if (o.k === 'h' && P.air && !o.jumped && Math.abs(o.x - P.x) < 1.2 && d < 5) { o.jumped = 1; trick('Honu Hop', 350); }
    return true; });
}
function finish() {
  checkObj(); const pts = Math.round(P.score), sc = 10 * (1 - Math.exp(-P.score / L.ref * 1.5)), j = Array.from({ length: 5 }, () => clamp(Math.round((sc + rnd(-.45, .45)) * 2) / 2, .5, 10)), srt = [...j].sort((a, b) => a - b), av = (srt[1] + srt[2] + srt[3]) / 3, N = n => n.toLocaleString(store.lang === 'pt' ? 'pt-BR' : 'en-US'), F = (n, d) => n.toLocaleString(store.lang === 'pt' ? 'pt-BR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  let isNew = false, last = true, tot = 0; const mode = endless;
  if (mode) { isNew = pts > (store.inf[L.id] || 0); if (isNew) store.inf[L.id] = pts; } else { heat.push({ av, pts }); const top = heat.map(h => h.av).sort((a, b) => b - a); tot = (top[0] || 0) + (top[1] || 0); last = heat.length >= 3; isNew = last && tot > (store.best[L.id] || 0); if (isNew) store.best[L.id] = tot; } save(); state = 'result';
  const word = av >= 9 ? 'Ho‘omaika‘i! Perfect lines.' : av >= 7 ? 'Maika‘i! The beach is roaring.' : av >= 4.5 ? 'Solid ride, brah.' : av >= 2 ? 'Good warm-up.' : 'The ocean always wins some.';
  $('#rTitle').textContent = tr(mode ? 'Endless run' : P.why ? 'Wipeout' : 'Pau! Clean finish'); $('#rWord').textContent = tr(P.why || word); $('#rAvg').textContent = mode ? N(pts) : F(av, 2); $('#rAvg').classList.toggle('big', mode); $('#rJudges').innerHTML = mode ? '' : j.map((v, i) => `<i style="animation-delay:${.15 + i * .12}s">${F(v, 1)}</i>`).join('');
  const best = Object.entries(P.tricks).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => tr(k) + (v > 1 ? ' ×' + v : '')).join(', ') || tr('none yet');
  $('#rStats').innerHTML = [mode ? ['Time', F(P.time, 1) + ' s'] : ['Points', N(pts)], ['Longest barrel', F(P.bestTube, 1) + ' s'], ['Top speed', Math.round(P.vmax * 3.6) + ' km/h'], ['Hibiscus', P.flowers], ['Tricks', best]].map(a => `<dt>${tr(a[0])}</dt><dd>${a[1]}</dd>`).join('');
  $('#rObj').innerHTML = objList(L.id); $('#rHeat').hidden = mode; $('#rHeat').innerHTML = [0, 1, 2].map(i => `<span class="${heat[i] ? '' : 'e'}">${tr('Wave')} ${i + 1}<b>${heat[i] ? F(heat[i].av, 2) : '–'}</b></span>`).join('') + `<span class="t">${tr('Heat total')}<b>${F(tot, 2)}</b></span>`;
  const im = $('#rPhoto'); im.hidden = !P.photo; if (P.photo) im.src = shot.toDataURL('image/jpeg', .86);
  shareTxt = store.lang === 'pt' ? `🌊 Fiz ${mode ? N(pts) + ' pontos no modo infinito' : last ? F(tot, 2) + ' na bateria' : 'nota ' + F(av, 2)} em ${L.name} no NALU! Consegue passar? ${SITE}` : `🌊 I scored ${mode ? N(pts) + ' in endless mode' : last ? F(tot, 2) + ' in my heat' : F(av, 2)} at ${L.name} in NALU! Can you beat it? ${SITE}`; $('#share').textContent = tr('Share');
  $('#rNew').hidden = !isNew; $('#next').textContent = tr(mode ? 'Hana hou! Go again' : last ? 'Hana hou! New heat' : 'Paddle back out'); $('#result').classList.add('on'); $('#hud').classList.remove('on'); setTimeout(() => $('#next').focus(), 450); newWave();
}
let shareTxt = ''; const objList = id => OBJ[id].map((o, i) => `<li class="${stars(id) & 1 << i ? 'ok' : ''}">${o[store.lang === 'pt' ? 1 : 0]}</li>`).join('');
$('#share').onclick = async () => { try { if (navigator.share && document.body.classList.contains('touch')) return await navigator.share({ text: shareTxt }); await navigator.clipboard.writeText(shareTxt); $('#share').textContent = tr('Copied! Paste it anywhere.'); } catch (e) { if (e.name !== 'AbortError') prompt('NALU', shareTxt); } };
function startWave() { if (slow > 22 && g.scale > .6) { g.scale -= .15; slow = 14; } newWave(); // resolution only changes between waves
  state = 'ride'; $('#result').classList.remove('on'); $('#title').classList.remove('on'); $('#hud').classList.add('on'); $('#pops').innerHTML = ''; snd.start(); snd.fx('conch'); pop(endless ? 'Endless' : `${tr('Wave')} ${heat.length + 1} ${tr('of 3')}`, 0, 'aqua'); coachI = 0; coachT = 0; wet = under = 0; }
function startHeat(l) { L = l; heat = []; startWave(); }
function toTitle() { state = 'title'; newWave(); setPause(false); $('#title').classList.add('on'); $('#result').classList.remove('on'); $('#hud').classList.remove('on'); cards(); }
function setPause(v) { paused = v; $('#pause').classList.toggle('on', v); }

// ---------- camera ----------
function camera(dt) {
  const H = wave.H, s = wave.sAt(P.x), p = P.p, k = 1 - Math.exp(-dt * 4.5); let off, look, fov = 1.08 + smooth(L.V, L.V * 1.7, P.v) * .2 + (P.boost ? .12 : 0);
  const cine = state === 'title' || state === 'result' || camMode === 2;
  if (cine) { const a = T * .13; const w = [P.x + H * (.75 + .75 * Math.sin(a)), H * .36 + 1.2 + Math.sin(a * 1.7) * H * .1, H * (2.55 + .35 * Math.cos(a * .8))]; off = V.sub(w, p); look = [-H * .35, H * .5 - p[1] * .6, -p[2] * .5]; fov = .98; }
  else if (camMode === 1 && !P.air && state === 'ride') { const f = P.F || P.X; off = V.add(V.add(V.mul(P.n, 1.62 - P.crouch * .3), f, .25), P.R || [0, 0, 1], .1); look = V.add(V.mul(V.norm(V.mix(f, [1, 0, 0], .45)), 12), [0, 1, 0], 1.1); fov = 1.4; }
  else { const tk = P.air ? 0 : smooth(1.5, .0, s) * smooth(11, 10, P.t); off = V.mix([-(6 + H * .42), 1.7 + H * .13, 2.4 + H * .24], [-4.6, 0, 0], tk);
    if (tk > .01) { const cx = P.x - 4.6, a = wave.at(cx, 8.3), b = wave.at(cx, 12), c = [0, lerp(a.y, b.y, .5) - p[1], lerp(a.z, b.z, .42) - p[2]], cl = Math.min(1, 4.6 / (V.len(c) || 1)), o = V.mix(V.add([0, 0, 0], P.n, 1.9), V.mul(c, cl), .5); off = V.add(off, [0, o[1] + .25, o[2]], tk); } look = [11, V.dot([0, 1, 0], P.n) * 1.1 + .5 + H * .03, .6 - H * .05]; if (P.air) { off[1] += 1; } if (state === 'wipe') { off = [-9, 5, 8]; look = [2, 0, 0]; } }
  const hard = camMode === 1 && !cine ? 1 - Math.exp(-dt * 16) : cine ? 1 - Math.exp(-dt * 2) : k; cam.off = V.mix(cam.off, off, hard); cam.look = V.mix(cam.look, look, hard); let q = V.add(p, cam.off);
  if (!cine && camMode !== 1) { q[0] = Math.max(q[0], wave.curlX - (wave.tube - .45) * H); if (q[0] > P.x - 2.4) q[0] = P.x - 2.4; }
  const nr = wave.nearest(q[0], q[1], q[2], 2.5, 13, 64), f = wave.frame(q[0], nr.t), d = V.dot(V.sub(q, [f.x, f.y, f.z]), f.n), m = camMode === 1 ? .5 : .95; if (d < m && nr.d < 6) q = V.add(q, f.n, m - d);
  cam.pos = q; shake = Math.max(0, shake - dt * 1.6); const sh = shake * shake * .5 + P.tube * .015; q = V.add(q, [rnd(-sh, sh), rnd(-sh, sh), rnd(-sh, sh)]); cam.fov = lerp(cam.fov, fov, k); cam.roll = lerp(cam.roll, cine ? 0 : -P.lean * .07, k);
  const tgt = V.add(p, cam.look), fw = V.norm(V.sub(tgt, q)); let up = V.rot([0, 1, 0], fw, -cam.roll); return { q, tgt, up, fw };
}
// endless mode drifts through day, sunset and night
const mixP = (a, b, k) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? V.mix(a[n], b[n], k) : lerp(a[n], b[n] || 0, k); return o; };
function palette() { if (!endless || state === 'title' || state === 'result') return L.pal; const seq = [L.pal, LV[2].pal, LV[3].pal, LV[1].pal], q = P.time / 45, i = Math.floor(q), k = smooth(.45, 1, q - i); return k ? mixP({ uRain: 0, ...seq[i % 4] }, seq[(i + 1) % 4], k) : seq[i % 4]; }
// ---------- render ----------
function render(dt) {
  const gl = g.gl, asp = g.resize(), c = (g.begin(), camera(dt)), fov = asp < 1 ? cam.fov * 1.25 : cam.fov, pr = M.persp(fov, asp, .12, 7000), vp = M.mul(pr, M.look(c.q, c.tgt, c.up)), H = wave.H, pal = palette();
  const R = V.norm(V.cross(c.fw, c.up)), U = V.cross(R, c.fw), th = Math.tan(fov / 2); g.env = { ...pal, uSun: V.norm(pal.uSun), uCam: c.q, uTime: T, uVP: vp, uTex: 0, uFogK: 1, uShade: 1, uSway: 0 }; gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND);
  // water
  const D = wave.build(cam.pos[0] + (state === 'title' || state === 'result' ? -H * .4 : H * .5)); g.use('water', { uSurf: [...(P.air ? V.add(P.p, [0, -1.2, 0]) : P.p), state === 'wipe' ? 0 : P.air ? .5 : 1], uFlow: wave.arcOff, uH: H, uShore: 70 + H * 7.5, uGlow: pal.uNight * .85 });
  gl.bindVertexArray(waterV.v); gl.bindBuffer(gl.ARRAY_BUFFER, waterV.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D); gl.drawElements(gl.TRIANGLES, COUNT, gl.UNSIGNED_INT, 0);
  const fy = -H * .09 - .8, F = 6500, fd = []; for (const [x, z] of [[-F, -F], [-F, F], [F, F], [-F, -F], [F, F], [F, -F]]) fd.push(c.q[0] + x, fy, z, 0, 1, 0, z, .1, 0, 0); gl.bindVertexArray(farV.v); gl.bindBuffer(gl.ARRAY_BUFFER, farV.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(fd)); gl.drawArrays(gl.TRIANGLES, 0, 6);
  // land
  g.use('obj', { uFogK: .5, uDet: 1 }); g.obj(L.pal.uNight ? world.vol : world.mt, M.trs([c.q[0] - (P.x * .04 % 60), 0, 0]), [1, 1, 1, .15]); g.set({ uSway: 1, uFogK: 1, uDet: .5 }); const bz = 70 + H * 7.5, b0 = Math.floor((c.q[0] - 300) / BEACH); for (let i = 0; i < 4; i++) g.obj(world.beach, M.trs([(b0 + i) * BEACH, 0, bz]), [1, 1, 1, .1]); g.set({ uSway: 0, uDet: 0 }); { const jx = P.x + H * .9 + 9 + Math.sin(T * .4) * 3, jz = H * 2.5 + 7 + Math.sin(T * .27) * 2; world.jet(jx, -.05, jz, T); for (let i = 0; i < 2; i++) emit(jx - 1.4, .15, jz + rnd(-.3, .3), P.v * .35 + rnd(-1, 1), rnd(1, 3.4), rnd(-1.4, 1.4), rnd(.15, .4), rnd(.4, .8), .5, .7); if (flashT > 0) { flashT -= dt; if (rnd() < .4) emit(jx + .1, 1.5, jz - .4, P.v, 0, 0, rnd(.8, 2), .07, 1, 0, 0, 3, 3, 3.2); } }
  // ambient life
  const A = ambient; A.dol -= dt; if (A.dol < 0) { A.dol = rnd(5, 11); const x = P.x + rnd(35, 60), z = H * 2 + rnd(8, 24); for (let i = 0; i < 3; i++) A.dols.push({ x: x + i * 3.4, z: z + i * 1.7, t: -i * .32 }); }
  A.dols = A.dols.filter(d => { d.t += dt; if (d.t < 0) return true; const k = d.t / 1.5; if (k > 1) { for (let i = 0; i < 14; i++) emit(d.x + 9, .2, d.z, rnd(-1, 4), rnd(1, 5), rnd(-2, 2), .3, .8, .6, .5); return false; } const a = 1.05 - 2.1 * k, y = 10.5 * k * (1 - k) * 1.15 - .6; g.obj(world.dolphin, M.basis([Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], [d.x + k * 9, y, d.z]), [1, 1, 1, .8]); return true; });
  for (const b of A.birds) { const a = b.a + T * b.s, x = P.x + 45 + Math.cos(a) * b.r, z = Math.sin(a) * b.r * .8 + 12, fl = Math.sin(T * 6 + b.a * 9) * .45, y = b.y + H * .8; for (const s of [1, -1]) { const h = [-Math.sin(a), 0, Math.cos(a)], o = [h[2] * s, 0, -h[0] * s]; const w = V.norm(V.add(o, [0, 1, 0], fl)); g.obj(world.wing, M.basis(h, V.cross(w, h), w, [x, y, z]), [1, 1, 1, 0]); } }
  const cx = P.x + 120 - ((T * 3.2) % 260), cz = H * 3.5 + 30; g.obj(world.canoe, M.trs([cx, .15 + Math.sin(T) * .15, cz], .2 + Math.sin(T * .7) * .04), [1, 1, 1, .2]);
  for (const o of items) if (o.p) { if (o.k === 'f') { const y = T * 2.2 + o.r, z = o.gold ? .62 : .46; g.obj(world.flower, M.trs(o.p, y, z), o.gold ? [2.6, 3.4, .4, 1] : [1, 1, 1, .8]); } else { const n = o.n, X = V.norm(V.sub([-1, 0, 0], V.mul(n, -n[0]))); g.obj(world.honu, M.basis(X, n, V.cross(X, n), o.p), [1.3, 1.3, 1.3, .8]); } }
  // surfer
  let f = V.add(V.mul(P.X, Math.cos(P.air && !P.air3.hop ? .25 : P.th)), P.U, Math.sin(P.air && !P.air3.hop ? .25 : P.th)), u = P.n; if (P.air) { f = V.rot(f, u, P.yaw); if (P.flip) { const ax = V.norm(V.cross(f, u)); f = V.rot(f, ax, P.flip); u = V.rot(u, ax, P.flip); } } if (state === 'wipe' || (state === 'result' && P.why)) { f = V.rot([1, 0, 0], V.norm([.3, 1, .5]), P.spin); u = V.norm(V.cross(V.cross(f, [.2, .5, 1]), f)); } f = V.norm(f); let r = V.norm(V.cross(f, u)); if (state !== 'wipe') { u = V.rot(u, f, P.lean * -.42 * (P.air ? 0 : 1)); r = V.norm(V.cross(f, u)); u = V.cross(r, f); } P.F = f; P.R = r;
  if (!(camMode === 1 && state === 'ride')) { g.set({ uShade: 1 - P.tube * .45 }); world.surfer({ p: P.p, f, u, r }, { crouch: P.crouch, lean: P.lean, tube: P.tube, stall: P.stall, air: P.air, cheer: P.cheer, time: T }, WHO[store.who], store.board); } else g.obj(world.boards[store.board], M.basis(f, u, r, P.p), [1, 1, 1, 1]);
  g.use('sky', { uR: R, uU: U, uF: c.fw, uP: [th * asp, th], uRain: pal.uRain || 0 }); gl.bindVertexArray(g.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  // wake
  gl.enable(gl.BLEND); gl.depthMask(false); const rb = []; let pv = null; for (const q of trail) { q.a += dt; const fr = wave.frame(q.x, Math.min(q.t, 12)); if (state !== 'wipe') q.t += wave.flow * .55 * smooth(5, 7, q.t) * dt / Math.max(fr.dl, .4); const al = Math.max(0, 1 - q.a / 3.2) * (q.t > 11.5 ? 0 : 1), w = q.w + q.a * .26, a = V.add([fr.x, fr.y, fr.z], fr.n, .05), l = V.add(a, [0, fr.ty, fr.tz], w), m = V.add(a, [0, fr.ty, fr.tz], -w); if (pv) for (const [z, x, h] of [[pv.l, 0, pv], [pv.m, 1, pv], [m, 1, { d: q.d, al }], [pv.l, 0, pv], [m, 1, { d: q.d, al }], [l, 0, { d: q.d, al }]]) rb.push(...z, x, h.d, h.al); pv = { l, m, d: q.d, al }; }
  if (rb.length) { g.use('rib'); gl.bindVertexArray(ribV.v); gl.bindBuffer(gl.ARRAY_BUFFER, ribV.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(rb)); gl.drawArrays(gl.TRIANGLES, 0, rb.length / 6); }
  if (L.pal.uNight && rnd() < .5) emit(c.q[0] + 1790 + rnd(-40, 40), 800, 610, rnd(-4, 4), rnd(30, 70), rnd(-8, 8), rnd(40, 90), 6, .3, 14, 3, 2.2, .5, .12);
  const n = particles(dt); g.use('part', { uPx: g.cv.height / th }); gl.bindVertexArray(partV.v); gl.bindBuffer(gl.ARRAY_BUFFER, partV.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pd, 0, n * 8); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); gl.depthMask(true);
  const sd = g.env.uSun, w4 = [0, 1, 3].map(i => vp[i] * (c.q[0] + sd[0] * 900) + vp[i + 4] * (c.q[1] + sd[1] * 900) + vp[i + 8] * (c.q[2] + sd[2] * 900) + vp[i + 12]), sx = w4[0] / w4[2] * .5 + .5, sy = w4[1] / w4[2] * .5 + .5, off = Math.max(Math.abs(sx - .5), Math.abs(sy - .5)), vis = w4[2] > 0 ? (1 - smooth(.6, 1.1, off)) * (1 - .65 * pal.uNight) : 0;
  wet = Math.max(0, wet - dt * .32); if (P.tubeT > 1 && state === 'ride') wet = Math.max(wet, .35); const ut = state === 'wipe' ? smooth(.45, .8, P.wt) * (1 - smooth(1.9, 2.4, P.wt)) : 0; under = ut; if (state === 'wipe' && P.wt > 1.9) wet = 1; spd = lerp(spd, state === 'ride' ? clamp((P.v / L.V - 1.32) * 1.5, 0, .7) + (P.boost ? .5 : 0) : 0, .08);
  g.end({ uSunS: [sx, sy, vis, 0], uWet: wet, uUnder: under, uSpeed: spd, uAsp: asp }); if (want) grab();
}
// ---------- HUD ----------
let hudN = 0; const el = {}; ['score', 'combo', 'speed', 'mana', 'bal', 'prog', 'tubeT', 'ft', 'vig', 'wv'].forEach(k => el[k] = $('#' + k)); const cacheT = {}; const txt = (k, v) => { if (cacheT[k] !== v) el[k].textContent = cacheT[k] = v; };
function hud(dt) { txt('score', Math.round(P.score).toLocaleString(store.lang === 'pt' ? 'pt-BR' : 'en-US')); txt('combo', P.combo >= 1.5 ? '×' + P.combo.toFixed(1) : ''); txt('speed', String(Math.round(P.v * 3.6))); txt('ft', store.lang === 'pt' ? (wave.H * 1.13).toFixed(1).replace('.', ',') + ' m' : Math.round(wave.H * 3.7) + ' ft'); txt('wv', endless ? tr('Endless') + ' · ' + P.time.toFixed(0) + ' s' : `${tr('Wave')} ${Math.min(3, heat.length + (state === 'result' ? 0 : 1))}/3`); $('.tc').style.visibility = endless ? 'hidden' : ''; coach(dt); if ((hudN = hudN + 1 | 0) % 15 === 0) checkObj(); el.mana.style.transform = `scaleX(${P.mana})`; el.mana.parentNode.classList.toggle('rdy', P.mana > .5); el.bal.style.transform = `scaleX(${Math.max(0, P.bal)})`; el.bal.parentNode.classList.toggle('low', P.bal < .4); el.prog.style.transform = `scaleX(${Math.min(1, P.time / DUR)})`; txt('tubeT', P.tubeT > .7 && state === 'ride' ? P.tubeT.toFixed(1) + ' s' : ''); flash = Math.max(0, flash - dt); el.vig.style.opacity = Math.min(1, P.tube * .55 * (state === 'ride' ? 1 : 0) + flash + P.hurt * .5); }
function noGL(title) { let l = $('#load'); if (!l) { l = document.createElement('div'); l.id = 'load'; document.body.append(l); }
  l.innerHTML = '<div class="nogl"><h2></h2><p>Reload this page first. If that does not help, the browser has probably switched 3D off after a graphics crash, and it stays off until the browser restarts.</p><p>In Chrome, type <b>chrome://restart</b> in the address bar. Your tabs reopen, but unsaved text in them can be lost.</p><button>Reload</button></div>'; l.querySelector('h2').textContent = title; l.querySelector('button').onclick = () => location.reload(); }
function readInput() { const pad = [...(navigator.getGamepads?.() || [])].find(Boolean), k = key, B = i => pad?.buttons[i]?.pressed; let t = (k.ArrowLeft || k.KeyA || k.tL ? 1 : 0) - (k.ArrowRight || k.KeyD || k.tR ? 1 : 0); if (pad && Math.abs(pad.axes[0]) > .15) t = -pad.axes[0]; inp.turn = t; inp.tuck = k.ArrowUp || k.KeyW || k.tU || B(7) ? 1 : 0; inp.stall = k.ArrowDown || k.KeyS || k.tD || B(6) ? 1 : 0; inp.mana = k.ShiftLeft || k.ShiftRight || k.KeyE || k.tM || B(2) ? 1 : 0; if (B(0) && !inp.pj) inp.jump = 1; inp.pj = B(0); }
let fpsN = 0, fpsT = 0, last = 0, slow = 0, frames = 0;
function loop(now) { requestAnimationFrame(loop); let dt = Math.min(.05, (now - last) / 1000 || .016); const raw = now - last; last = now; readInput();
  fpsN++; if (now - fpsT > 500) { if (fpsT) $('#fps').textContent = Math.round(fpsN * 1000 / (now - fpsT)) + ' FPS'; fpsT = now; fpsN = 0; } if (++frames > 60 && raw < 200) { slow = lerp(slow, raw, .02); }
  if (paused || lost) return; const tts = state === 'wipe' ? .55 : P.air && !P.air3.hop ? .72 : P.tube > .6 && state === 'ride' ? .86 : 1; ts = lerp(ts, tts, .1); const d = dt * ts; tick(d); render(d); hud(dt); }
function tick(d) { const n = Math.ceil(d / .017); for (let i = 0; i < n; i++) step(d / n); sprayWave(d); const s = wave.sAt(P.x); snd.int = state === 'ride' ? 1 : 0; snd.under = under; snd.mix(clamp(1 - s / 5, 0, 1) * (state === 'title' ? .3 : 1), state === 'ride' ? P.tube : 0, P.v, Math.abs(P.turn || 0), P.air); }
// ---------- menus ----------
function lang() { document.documentElement.lang = store.lang === 'pt' ? 'pt-BR' : 'en'; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = tr(e.dataset.t); }); $('#lang').textContent = store.lang === 'pt' ? 'English' : 'Português'; $('#snd').textContent = tr(snd.on ? 'Sound on' : 'Sound off'); }
function cards() { lang(); $('#cards').innerHTML = ''; LV.forEach(l => { const b = document.createElement('button'), n = bits(stars(l.id)), best = endless ? store.inf[l.id] : store.best[l.id], f = store.lang === 'pt' ? 'pt-BR' : 'en-US'; b.className = 'card ' + l.id; b.innerHTML = `<span class="art"><span class="st">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s></span></span><strong>${l.name}</strong><em>${tr(l.sub)}</em><ul>${objList(l.id)}</ul><small>${best ? tr('Best') + ' ' + (endless ? best.toLocaleString(f) : best.toLocaleString(f, { minimumFractionDigits: 2, maximumFractionDigits: 2 })) : tr('No score yet')}</small>`; b.onclick = () => startHeat(l); b.onpointerenter = b.onfocus = () => { if (L !== l && state === 'title') { L = l; newWave(); } }; $('#cards').append(b); });
  if (NEED[store.board] > total()) store.board = 0; const nx = NEED.find(n => n > total()); $('#who').textContent = WHO[store.who].name; $('#brd').textContent = tr(BOARDS[store.board]); $('#qual').textContent = tr(['High', 'Medium', 'Light'][store.q]); $('#mode').textContent = tr(endless ? 'Endless' : 'Heat'); $('#tot').textContent = `★ ${total()}/12` + (nx ? (store.lang === 'pt' ? ` · nova prancha com ${nx}` : ` · new board at ${nx}`) : ''); }
$('#whoB').onclick = () => { store.who = (store.who + 1) % WHO.length; save(); cards(); }; $('#brdB').onclick = () => { do store.board = (store.board + 1) % BOARDS.length; while (NEED[store.board] > total()); save(); cards(); };
$('#modeB').onclick = () => { endless = !endless; store.endless = endless; save(); cards(); }; $('#qualB').onclick = () => { store.q = (store.q + 1) % 3; g.q = store.q; g.scale = 1; slow = 14; save(); cards(); }; $('#lang').onclick = () => { store.lang = store.lang === 'pt' ? 'en' : 'pt'; save(); cards(); };
$('#next').onclick = () => endless || heat.length >= 3 ? startHeat(L) : startWave(); $('#menu').onclick = toTitle; $('#resume').onclick = () => setPause(false); $('#quit').onclick = toTitle; $('#snd').onclick = e => { snd.start(); snd.mute(); lang(); e.target.blur(); };
addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && state !== 'title' && state !== 'result') e.preventDefault(); if (e.repeat) return; key[e.code] = 1; if (e.code === 'Space') inp.jump = 1; if ((e.code === 'KeyP' || e.code === 'Escape') && state === 'ride') setPause(!paused); if (e.code === 'KeyC') { camMode = (camMode + 1) % 3; if (state === 'ride') pop(['Chase cam', 'Surfer view', 'Channel cam'][camMode]); } if (e.code === 'KeyM') $('#snd').click(); if (e.code === 'KeyR' && state === 'ride' && !paused) startWave(); });
addEventListener('keyup', e => key[e.code] = 0); addEventListener('blur', () => { for (const k in key) key[k] = 0; if (state === 'ride' && !AI.on) setPause(true); });
document.querySelectorAll('#touch button').forEach(b => { const k = b.dataset.k, s = v => e => { e.preventDefault(); if (k === 'jump') { if (v) inp.jump = 1; } else key[k] = v; }; b.onpointerdown = s(1); b.onpointerup = b.onpointerleave = b.onpointercancel = s(0); }); if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
let lost = false, lostT = 0;
function boot() { const sc = g ? g.scale : 1; g = new GFX($('#gl')); g.scale = sc; g.q = store.q; world = new World(g); waterV = g.vao(wave.data, [3, 3, 4], 10, wave.idx, true); farV = g.vao(new Float32Array(60), [3, 3, 4], 10, null, true); partV = g.vao(pd, [4, 4], 8, null, true); ribV = g.vao(new Float32Array(90 * 36), [3, 3], 6, null, true); $('#load')?.remove(); }
function fail(e) { console.error(e); if (e.noGL) noGL('This browser has 3D graphics turned off'); else { noGL('Could not start'); console.error(e.message); } }
$('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; clearTimeout(lostT); lostT = setTimeout(() => noGL('The graphics driver reset'), 6000); });
$('#gl').addEventListener('webglcontextrestored', () => { clearTimeout(lostT); try { boot(); lost = false; last = performance.now(); if (state === 'ride') setPause(true); render(0); } catch (e) { fail(e); } });
try { boot(); newWave(); cards(); $('#title').classList.add('on'); requestAnimationFrame(loop); } catch (e) { fail(e); }
window.NALU = { snd, palette, get P() { return P; }, wave, AI, LV, startHeat, get state() { return state; }, get L() { return L; }, tick, render, g, setCam: m => camMode = m, get slow() { return slow; }, inp, key, get cam() { return cam; }, set paused(v) { setPause(v); } };
