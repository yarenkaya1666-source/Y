// PlanRa — "Plans Explained · No. 01": Mies van der Rohe, Farnsworth House.
// Same design language as planra-reel-en (see /CLAUDE.md): paper, greyscale 3D line render, ochre accent.
(() => {
const T = window.TIMING, L = T.lines;
const svg = document.getElementById('s');

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const P = (t, a, d) => clamp((t - a) / d);
const vis = (t, a, b, din = .3, dout = .3) => Math.min(P(t, a, din), 1 - P(t, b, dout));
const r1 = v => Math.round(v * 10) / 10;
const r2 = v => Math.round(v * 100) / 100;
const pts = a => a.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wt(i, frag) {
  const tx = L[i].text.toLowerCase(), k = tx.indexOf(frag.toLowerCase());
  if (k < 0) throw new Error('missing fragment: ' + frag);
  return L[i].s + (k / tx.length) * (L[i].e - L[i].s);
}

// ---------- palette (from CLAUDE.md) ----------
const C = {
  ink: '#151515', line: '#2B2B2A', grey: '#8D8C88', mute: '#6E6D69', grid: '#DAD9D4',
  top: '#FFFFFF', side: '#E3E2DD', side2: '#D8D7D2', floor: '#F8F8F6', glass: 'rgba(255,255,255,.22)',
  fig: '#A6A5A0', figB: '#C4C3BE', acc: '#A8742F', dot: '#C7954E', accL: 'rgba(199,149,78,.16)',
};
const FH = "'Inter Display', Inter, sans-serif", FB = 'Inter, sans-serif';

// ---------- timeline ----------
const S = i => L[i].start;
const TL = {
  s1: S(1) - .15, s2: S(2) - .15, s3: S(3) - .15, s4: S(4) - .15, s5: S(5) - .15, s6: S(6) - .15,
  end: L[6].e + .3,
  glass0: wt(0, 'one glass room'), mies: wt(0, 'mies'),
  river: wt(1, 'fox river'), floods: wt(1, 'floods'), up: wt(1, 'one point six'), cols: wt(1, 'eight steel'),
  grass: wt(2, 'from the grass'), terr: wt(2, 'floating terrace'), porch: wt(2, 'to the porch'), into: wt(2, 'into the glass'),
  nowalls: wt(3, 'no room walls'), block: wt(3, 'one wooden block'), baths: wt(3, 'two bathrooms'), kit: wt(3, 'the kitchen'), fire: wt(3, 'fireplace'),
  around: wt(4, 'happens around'), kit4: wt(4, 'kitchen on'), fire4: wt(4, 'fireplace on'), bed4: wt(4, 'the bed'),
  one5: wt(5, 'one service'), flows: wt(5, 'flows'), whole: wt(5, 'whole plan'),
};
const DURATION = T.total;

// ---------- SFX ----------
const SFX = [];
const cue = (type, t) => SFX.push({ type, t: +t.toFixed(3) });
[TL.s1, TL.s2, TL.s3, TL.s4, TL.s5].forEach(t => cue('whoosh', t));
for (let i = 0; i < 5; i++) cue('tick', .2 + i * .12);
cue('pop', TL.glass0); cue('tick', TL.up); cue('tick', TL.cols);
cue('tick', TL.terr); cue('tick', TL.porch); cue('pop', TL.into);
cue('whoosh', TL.nowalls); cue('pop', TL.block); cue('tick', TL.baths); cue('tick', TL.kit); cue('tick', TL.fire);
cue('tick', TL.kit4); cue('tick', TL.fire4); cue('tick', TL.bed4);
cue('ding', TL.whole); cue('pop', TL.end);

// ---------- defs ----------
const DEFS = `<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="14" dy="18" stdDeviation="14" flood-color="#000" flood-opacity=".13"/></filter>
<filter id="shs" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#000" flood-opacity=".13"/></filter>
<pattern id="hatchA" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
<rect width="9" height="9" fill="${C.accL}"/><line x1="0" y1="0" x2="0" y2="9" stroke="${C.dot}" stroke-width="1.6"/></pattern>
<pattern id="hatchG" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${C.grey}" stroke-width="1.2"/></pattern>
<marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="${C.acc}"/></marker>
<clipPath id="draw"><rect x="0" y="575" width="1080" height="935"/></clipPath>
</defs>`;
const BG = `<image href="../assets/paper.jpg" width="1080" height="1920"/>`;

// ---------- text ----------
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || FB}" font-size="${o.size || 36}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}"${o.op != null ? ` opacity="${r2(clamp(o.op))}"` : ''}>${s}</text>`;
const mctx = document.createElement('canvas').getContext('2d');
const measure = (s, font, ls = 0) => { mctx.font = font; return mctx.measureText(s).width + ls * s.length; };
function pill(cx, cy, label, p, o = {}) {
  if (p <= 0) return '';
  const size = o.size || 30, w = measure(label, `600 ${size}px Inter`) + 40, h = size + 26, q = back(p);
  return `<g transform="translate(${r1(cx)},${r1(cy)}) scale(${r2(q)})" opacity="${r2(clamp(p * 2.5))}">
<rect x="${r1(-w / 2)}" y="${r1(-h / 2)}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="#fff" filter="url(#shs)"/>
${txt(0, size * .36, esc(label), { size, w: 600, fill: o.col || C.acc, anchor: 'middle' })}</g>`;
}

// ---------- camera ----------
let CAM = null;
function setCam(c) {
  const th = c.th * Math.PI / 180, ph = c.ph * Math.PI / 180;
  CAM = { ...c, ct: Math.cos(th), st: Math.sin(th), cp: Math.cos(ph), sp: Math.sin(ph) };
  CAM.D = [CAM.st * CAM.cp, CAM.ct * CAM.cp, -CAM.sp];
}
function pr(x, y, z) {
  const c = CAM, dx = x - c.tx, dy = y - c.ty, dz = z - c.tz;
  const u = dx * c.ct - dy * c.st, d = dx * c.st + dy * c.ct, v = dz * c.cp + d * c.sp;
  return [c.cx + c.s * u, c.cy - c.s * v];
}
const depth = (x, y, z) => { const c = CAM, dx = x - c.tx, dy = y - c.ty; return (dx * c.st + dy * c.ct) * c.cp - (z - c.tz) * c.sp; };
const facing = n => n[0] * CAM.D[0] + n[1] * CAM.D[1] + n[2] * CAM.D[2] < -1e-4;
const poly = (a, o) => `<polygon points="${pts(a)}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw == null ? 1.4 : o.sw}" stroke-linejoin="round"${o.op != null ? ` opacity="${r2(o.op)}"` : ''}/>`;
const ln = (a, b, col, w, extra = '') => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${col}" stroke-width="${w}"${extra}/>`;
const rectZ = (x0, y0, x1, y1, z) => [pr(x0, y0, z), pr(x1, y0, z), pr(x1, y1, z), pr(x0, y1, z)];

// ---------- boxes ----------
// b: {x0,x1,y0,y1,z0,z1, top, side, front, sw, op, deco(fn)}
function drawBoxes(list) {
  const vis = list.filter(b => b.op > .005);
  vis.forEach(b => b.dk = depth((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  vis.sort((a, b) => ((a.layer || 0) - (b.layer || 0)) || (b.dk - a.dk));
  let o = '';
  for (const b of vis) {
    const { x0, x1, y0, y1, z0, z1 } = b;
    const F = [
      [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], b.top || C.top],
      [[0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], b.front || C.side],
      [[0, 1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], b.front || C.side],
      [[-1, 0, 0], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], b.side || C.side2],
      [[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], b.side || C.side2],
    ];
    let g = '';
    for (const [n, q, fill] of F) if (facing(n)) g += poly(q.map(p => pr(...p)), { fill, sw: b.sw == null ? 1.3 : b.sw, stroke: b.stroke });
    if (b.deco) g += b.deco(b);
    o += `<g opacity="${r2(b.op)}">${g}</g>`;
  }
  return o;
}
function floorGrid(x0, y0, x1, y1, z, op, tile = 30) {
  if (op <= 0) return '';
  let o = poly(rectZ(x0, y0, x1, y1, z), { fill: C.floor, stroke: C.grid, sw: 1 });
  for (let x = Math.ceil(x0 / tile) * tile; x <= x1; x += tile) o += ln(pr(x, y0, z), pr(x, y1, z), C.grid, .9);
  for (let y = Math.ceil(y0 / tile) * tile; y <= y1; y += tile) o += ln(pr(x0, y, z), pr(x1, y, z), C.grid, .9);
  return `<g opacity="${r2(op)}">${o}</g>`;
}

// ---------- pictogram figure (standing) ----------
function stander(x, y, z, op) {
  if (op <= 0) return '';
  const s = CAM.s, lim = (a, w, col) => `<polyline points="${pts(a.map(q => pr(x + q[0], y, z + q[1])))}" fill="none" stroke="${col}" stroke-width="${r1(Math.max(w * s, w * .5))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let o = `<g opacity="${r2(op)}">`;
  o += lim([[-4, 8], [-2, 50], [0, 90]], 9, C.figB) + lim([[4, 8], [3, 50], [0, 90]], 9.5, C.fig);
  o += lim([[0, 90], [-2, 144]], 15, C.fig) + lim([[-2, 144], [1, 112], [-1, 86]], 6.5, C.fig);
  const hc = pr(x - 4, y, z + 165);
  return o + `<circle cx="${r1(hc[0])}" cy="${r1(hc[1])}" r="${r1(Math.max(11.5 * s, 6))}" fill="${C.fig}"/></g>`;
}

// ---------- Farnsworth model (cm, diagrammatic) ----------
const FZ = 190, FH2 = 500; // floor top, ceiling
const FCORE = { x0: 620, x1: 1180, y0: 300, y1: 560 };
const TER = { x0: -1560, x1: -680, y0: -300, y1: 500, z: 100 };
// walking surface height along the entry path (ground → terrace → porch)
function zAt(x) {
  if (x < -1680) return 0;
  if (x < -1560) return 25 * (Math.floor((x + 1680) / 40) + 1);
  if (x < -680) return TER.z;
  if (x < -560) return TER.z + 22.5 * (Math.floor((x + 680) / 40) + 1);
  return FZ;
}
function farnsworth(op, roofLift, coreHi) {
  if (op <= 0) return '';
  const B = [], add = b => B.push({ op, ...b });
  const col = (x, y, z1) => add({ x0: x, x1: x + 20, y0: y, y1: y + 20, z0: 0, z1, top: C.ink });
  add({ x0: -560, x1: 1760, y0: -40, y1: 890, z0: FZ - 30, z1: FZ, layer: -1 });     // floor slab
  for (const x of [-380, 300, 980, 1660]) for (const y of [-62, 892]) col(x, y, FH2 + 30);
  // lower terrace on short columns + two flights of steps
  add({ x0: TER.x0, x1: TER.x1, y0: TER.y0, y1: TER.y1, z0: TER.z - 30, z1: TER.z, layer: -1 });
  for (const x of [-1500, -760]) for (const y of [-280, 460]) col(x, y, TER.z - 30);
  for (let i = 0; i < 3; i++) add({ x0: -1680 + i * 40, x1: -1560, y0: 150, y1: 450, z0: 0, z1: 25 * (i + 1) });
  for (let i = 0; i < 3; i++) add({ x0: -680 + i * 40, x1: -560, y0: 150, y1: 450, z0: TER.z, z1: TER.z + 22.5 * (i + 1) });
  // glass skin (enclosed part x 0..1700)
  const gl = { top: C.glass, front: C.glass, side: C.glass, stroke: C.grey, sw: 1 };
  add({ ...gl, x0: 0, x1: 1700, y0: 0, y1: 2, z0: FZ, z1: FH2 });
  add({ ...gl, x0: 0, x1: 1700, y0: 848, y1: 850, z0: FZ, z1: FH2 });
  add({ ...gl, x0: 0, x1: 2, y0: 0, y1: 850, z0: FZ, z1: FH2 });
  add({ ...gl, x0: 1698, x1: 1700, y0: 0, y1: 850, z0: FZ, z1: FH2 });
  // service core: bath | services | bath, kitchen run on one face
  const CZ = FZ + 250;
  add({ ...FCORE, z0: FZ, z1: CZ, front: '#DCD8CF', side: '#D2CEC4', deco: () => {
    let o = [800, 1000].map(x => ln(pr(x, FCORE.y0, CZ), pr(x, FCORE.y1, CZ), C.grey, 1)).join('');
    if (coreHi > 0) o += `<g opacity="${r2(coreHi)}">${poly(rectZ(FCORE.x0, FCORE.y0, FCORE.x1, FCORE.y1, CZ), { fill: 'url(#hatchA)', stroke: C.acc, sw: 2.4 })}</g>`;
    return o; } });
  add({ x0: 680, x1: 1120, y0: 240, y1: 300, z0: FZ, z1: FZ + 90 });                 // kitchen counter
  add({ x0: 850, x1: 950, y0: 560, y1: 610, z0: FZ, z1: FZ + 8, top: C.side });     // hearth
  // furniture
  add({ x0: 1350, x1: 1550, y0: 600, y1: 760, z0: FZ, z1: FZ + 45 });               // bed
  add({ x0: 1300, x1: 1340, y0: 120, y1: 300, z0: FZ, z1: FZ + 180 });              // wardrobe
  add({ x0: 250, x1: 430, y0: 110, y1: 250, z0: FZ + 68, z1: FZ + 74 });            // dining table
  add({ x0: 380, x1: 580, y0: 640, y1: 720, z0: FZ, z1: FZ + 40 });                 // daybed
  // roof (lifts off)
  add({ x0: -560, x1: 1760, y0: -40, y1: 890, z0: FH2 + roofLift, z1: FH2 + 30 + roofLift, layer: 1, op: op * clamp(1 - roofLift / 160) });
  return floorGrid(-2300, -700, 2400, 1500, 0, op * clamp(CAM.ph / 6)) + `<g filter="url(#sh)">${drawBoxes(B)}</g>`;
}
// elevation ground: ink line + grey earth hatch
function ground(op) {
  if (op <= 0) return '';
  const a = pr(-2300, 0, 0), b = pr(2400, 0, 0);
  return `<g opacity="${r2(op)}"><rect x="${r1(a[0])}" y="${r1(a[1])}" width="${r1(b[0] - a[0])}" height="26" fill="url(#hatchG)"/>${ln(a, b, C.ink, 2.4)}</g>`;
}
// ochre vertical dimension with 45° ticks
function vdim(x, y, z0, z1, p, label) {
  if (p <= 0) return '';
  const a = pr(x, y, z0), b = pr(x, y, lerp(z0, z1, eOut(p)));
  const tick = q => ln([q[0] - 9, q[1] + 9], [q[0] + 9, q[1] - 9], C.acc, 2.4);
  return `<g opacity="${r2(clamp(p * 3))}">${ln(a, b, C.acc, 2.4)}${tick(a)}${tick(b)}</g>` + pill(a[0] + 95, (a[1] + b[1]) / 2, label, P(p, .5, .5), { size: 28 });
}

// loop arrow around a rectangle on the floor
function loopArrow(x0, y0, x1, y1, z, p, r = 70) {
  if (p <= 0) return '';
  const a = [];
  const corner = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const t = a0 + i / 6 * Math.PI / 2; a.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
  corner(x1 - r, y0 + r, -Math.PI / 2); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, Math.PI / 2); corner(x0 + r, y0 + r, Math.PI);
  a.push(a[0]);
  const sp = a.map(([x, y]) => pr(x, y, z));
  let len = 0; for (let i = 1; i < sp.length; i++) len += Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]);
  const n = Math.max(2, Math.ceil(sp.length * clamp(p) * .93));
  return `<polyline points="${pts(sp.slice(0, n))}" fill="none" stroke="${C.acc}" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 10" marker-end="url(#arr)"/>`;
}

// ---------- camera timeline ----------
const CAMS = {
  farAxo: { th: 30, ph: 24, s: .3, tx: -300, ty: 300, tz: 220, cx: 540, cy: 1080 },
  elev: { th: 0, ph: 0, s: .265, tx: -60, ty: 425, tz: 230, cx: 540, cy: 1110 },
  entry: { th: 38, ph: 23, s: .4, tx: -820, ty: 300, tz: 150, cx: 560, cy: 1080 },
  core: { th: 28, ph: 40, s: .56, tx: 900, ty: 430, tz: 300, cx: 540, cy: 1100 },
  plan: { th: 0, ph: 90, s: .42, tx: 600, ty: 425, tz: FZ, cx: 540, cy: 1050 },
  high: { th: 26, ph: 52, s: .36, tx: 600, ty: 425, tz: FZ, cx: 540, cy: 1080 },
};
function camAt(t) {
  const keys = [[0, CAMS.farAxo], [TL.s1, CAMS.farAxo], [TL.s1 + 1.2, CAMS.elev], [TL.s2, CAMS.elev], [TL.s2 + 1.3, CAMS.entry],
    [TL.s3, CAMS.entry], [TL.s3 + 1.4, CAMS.core], [TL.s4, CAMS.core], [TL.s4 + 1.3, CAMS.plan], [TL.s5, CAMS.plan], [TL.s5 + 1.6, CAMS.high]];
  let c = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ta, ka] = keys[i - 1], [tb, kb] = keys[i];
    if (t >= ta) { const k = ease(P(t, ta, tb - ta)); c = {}; for (const key in ka) c[key] = lerp(ka[key], kb[key], k); }
  }
  const drift = clamp(c.ph / 12) * clamp(1 - c.ph / 90);
  c.th += Math.sin(t * .35) * 2 * drift;
  return c;
}
// figure: on the grass, then walks up terrace → porch → inside
const PATH = [[-1850, 300], [-1200, 300], [-380, 300], [300, 430]];
function figPos(t) {
  const segs = [TL.terr - .5, TL.porch - .5, TL.into - .4];
  let x = PATH[0][0], y = PATH[0][1];
  segs.forEach((ta, i) => { const k = ease(P(t, ta, 1.1)); if (k > 0) { x = lerp(PATH[i][0], PATH[i + 1][0], k); y = lerp(PATH[i][1], PATH[i + 1][1], k); } });
  return [x, y, zAt(x)];
}

// ---------- chrome ----------
const logoMark = (cx, cy, sc) => `<g transform="translate(${cx},${cy}) scale(${sc})"><circle r="19" fill="#F3F3F1"/><circle r="8.5" fill="${C.dot}"/></g>`;
function chrome(t) {
  const op = 1 - P(t, TL.end - .1, .4);
  let o = `<g opacity="${r2(op)}">`;
  o += `<rect x="90" y="150" width="226" height="66" rx="33" fill="#fff" filter="url(#shs)"/>` + logoMark(128, 183, 1) + txt(156, 195, 'PlanRa', { size: 32, w: 600, ls: -.5 });
  o += txt(90, 292, 'PLANS EXPLAINED · NO. 01', { size: 25, w: 600, fill: C.mute, ls: 4 });
  const cap = ['Mies van der Rohe · Farnsworth House, Plano IL, 1951', 'Diagram, not to scale', 'Drawn by PlanRa · @planra.archive'];
  cap.forEach((s, i) => { o += txt(990, 1580 + i * 30, esc(s), { size: 21, w: 400, fill: C.grey, anchor: 'end' }); });
  return o + '</g>';
}
const HEADS = [
  [0, TL.s1, ['One house.', 'One glass room.'], 'glass room'],
  [TL.s1, TL.s2, ['Raised above', 'the flood.'], 'flood'],
  [TL.s2, TL.s3, ['Ground, terrace,', 'porch.'], 'porch'],
  [TL.s3, TL.s4, ['No room walls.', 'One core.'], 'core'],
  [TL.s4, TL.s5, ['Live around it,', 'not through it.'], 'around'],
  [TL.s5, TL.s6, ['One block.', 'Space all around.'], 'block'],
  [TL.s6, TL.end, ['Save this for your', 'next plan study.'], 'plan study'],
];
const HF = 84, HFONT = `800 ${HF}px 'Inter Display'`, HLS = -2.2;
function heads(t) {
  let o = '';
  for (const [a, b, lines, mark] of HEADS) {
    const pin = eOut(P(t, a + .05, .45)), pout = P(t, b - .2, .3);
    if (pin <= 0 || pout >= 1) continue;
    const op = Math.min(pin, 1 - pout), dy = (1 - pin) * 22 - pout * 14;
    o += `<g opacity="${r2(op)}" transform="translate(0,${r1(dy)})">`;
    lines.forEach((line, i) => {
      const y = 400 + i * 96, k = line.indexOf(mark);
      if (k < 0) { o += txt(90, y, esc(line), { f: FH, size: HF, w: 800, ls: HLS }); return; }
      const pre = line.slice(0, k), post = line.slice(k + mark.length);
      const x1 = 90 + measure(pre, HFONT, HLS) + (pre ? 8 : 0), w = measure(mark, HFONT, HLS), pm = eOut(P(t, a + .35, .45));
      if (pre) o += txt(90, y, esc(pre), { f: FH, size: HF, w: 800, ls: HLS });
      o += `<rect x="${r1(x1 - 10)}" y="${y - 70}" width="${r1((w + 18) * pm)}" height="92" rx="6" fill="${C.dot}"/>`;
      o += txt(x1, y, esc(mark), { f: FH, size: HF, w: 800, ls: HLS });
      if (post) o += txt(x1 + w + (post[0] === ' ' ? 14 : 10), y, esc(post), { f: FH, size: HF, w: 800, ls: HLS });
    });
    o += '</g>';
  }
  return o;
}
// before/after card (S3–S4)
// fact card at the bottom: [from, to, label, value, note]
function card(t) {
  const cards = [[TL.up - .1, TL.s2, 'Floor', '+1.6 m', 'on 8 steel columns', TL.cols], [TL.one5, TL.s6, 'Service', '1 block', 'room walls: 0', TL.flows]];
  let o = '';
  for (const [a, b, lab, val, note, tn] of cards) {
    const op = vis(t, a, b, .35, .35);
    if (op <= 0) continue;
    const y = 1440;
    o += `<g opacity="${r2(op)}" transform="translate(0,${r1((1 - eOut(P(t, a, .4))) * 20)})"><rect x="90" y="${y - 62}" width="900" height="96" rx="48" fill="#fff" filter="url(#shs)"/>`;
    o += txt(140, y, lab, { f: FH, size: 46, w: 700 }) + txt(140 + measure(lab, `700 46px 'Inter Display'`) + 28, y, esc(val), { f: FH, size: 50, w: 800, fill: C.acc });
    o += txt(940, y, esc(note), { size: 30, w: 600, fill: C.mute, anchor: 'end', op: P(t, tn, .4) }) + '</g>';
  }
  return o;
}
function endCard(t) {
  const p = P(t, TL.end, .7);
  if (p <= 0) return '';
  const q = eOut(p);
  let o = `<g opacity="${r2(q)}" transform="translate(0,${r1((1 - q) * 18)})">`;
  o += logoMark(540, 850, 4.2);
  o += txt(540, 1040, 'PlanRa', { size: 76, w: 600, anchor: 'middle', ls: -1.5 });
  o += txt(540, 1100, "Architect's drawing library", { size: 32, w: 400, fill: C.mute, anchor: 'middle', op: P(t, TL.end + .3, .5) });
  o += txt(540, 1150, '@planra.archive', { size: 30, w: 500, fill: C.acc, anchor: 'middle', op: P(t, TL.end + .5, .5) });
  return o + '</g>';
}


// ---------- frame ----------
function renderAt(t) {
  setCam(camAt(t));
  const sceneOp = 1 - P(t, TL.end - .1, .4);
  const lift = ease(P(t, TL.nowalls - .2, 1.2)) * 160;
  const coreHi = P(t, TL.block, .5);
  let draw = ground(clamp(1 - CAM.ph / 8)) + farnsworth(1, lift, coreHi), ov = '';
  // figure (not in plan)
  const fp = figPos(t);
  draw += stander(fp[0], fp[1], fp[2], clamp(1.6 - CAM.ph / 45) * (1 - P(t, TL.s4, .5)));
  const tag = (x, y, z, s, p, size = 26) => { if (p <= 0) return ''; const c = pr(x, y, z); return pill(c[0], c[1], s, p, { size }); };
  // S0
  ov += tag(850, 425, FH2 + 60, 'one glass room', vis(t, TL.glass0, TL.s1 - .1, .4, .3));
  // S1 elevation: height + columns
  ov += vdim(640, -80, 0, FZ, vis(t, TL.up - .2, TL.s2, 1, .3) * P(t, TL.up - .2, 1), '1.6 m');
  ov += tag(-370, -62, 330, '8 steel columns', vis(t, TL.cols, TL.s2, .4, .3));
  ov += tag(1550, 425, -60, 'Fox River floods', vis(t, TL.floods, TL.s2, .4, .3), 24);
  // S2 entry
  ov += tag(-1120, 100, TER.z + 70, 'terrace', vis(t, TL.terr, TL.s3, .4, .3));
  ov += tag(-300, 100, FZ + 120, 'porch', vis(t, TL.porch, TL.s3, .4, .3));
  ov += tag(500, 300, FZ + 260, 'glass room', vis(t, TL.into, TL.s3, .4, .3));
  // S3 core
  ov += tag(700, 430, FZ + 300, 'bath', vis(t, TL.baths, TL.s4, .4, .3)) + tag(1100, 430, FZ + 300, 'bath', vis(t, TL.baths + .15, TL.s4, .4, .3));
  ov += tag(900, 180, FZ + 40, 'kitchen', vis(t, TL.kit, TL.s4, .4, .3)) + tag(900, 700, FZ + 330, 'fireplace', vis(t, TL.fire, TL.s4, .4, .3));
  // S4 plan: loop + zones
  const lp = vis(t, TL.around, TL.end - .2, .2, .3);
  if (lp > 0) ov += `<g opacity="${r2(lp)}">` + loopArrow(FCORE.x0 - 230, FCORE.y0 - 210, FCORE.x1 + 230, FCORE.y1 + 200, FZ + 2, P(t, TL.around, 1.4), 120) + '</g>';
  ov += tag(900, 430, FZ + 250, 'core', vis(t, TL.around + .2, TL.s5, .4, .3));
  ov += tag(900, 150, FZ, 'kitchen', vis(t, TL.kit4, TL.s5, .4, .3)) + tag(900, 700, FZ, 'fireplace', vis(t, TL.fire4, TL.s5, .4, .3));
  ov += tag(1450, 430, FZ, 'bed', vis(t, TL.bed4, TL.s5, .4, .3)) + tag(330, 430, FZ, 'living', vis(t, TL.bed4 + .3, TL.s5, .4, .3));
  ov += tag(900, 430, FZ + 250, 'service block', vis(t, TL.one5 + .2, TL.s6, .4, .3));
  svg.innerHTML = DEFS + BG + `<g clip-path="url(#draw)" opacity="${r2(sceneOp)}">${draw}${ov}</g>` + chrome(t) + heads(t) + card(t) + endCard(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
