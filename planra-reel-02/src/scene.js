// PlanRa — "Plan Secrets in 30 · No. 01": the Farnsworth core.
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
  wet0: wt(0, 'wet rooms'),
  mies: wt(1, 'mies'), glass: wt(1, 'one glass room'), baths: wt(1, 'two bathrooms'), block: wt(1, 'one block'),
  nowalls: wt(2, 'no walls'), around: wt(2, 'walk around'), side: wt(2, 'each side'),
  bath3: wt(3, 'bathroom by'), kit3: wt(3, 'kitchen at'), corr3: wt(3, 'eight square'),
  pull: wt(4, 'pull the'), b2b: wt(4, 'back to back'), gone: wt(4, 'corridor disappears'), loop4: wt(4, 'one loop'),
  c1: wt(5, 'shade'), c2: wt(5, 'slide'), c3: wt(5, 'walk a loop'),
};
const DURATION = T.total;

// ---------- SFX ----------
const SFX = [];
const cue = (type, t) => SFX.push({ type, t: +t.toFixed(3) });
[TL.s1, TL.s2, TL.s3, TL.s5].forEach(t => cue('whoosh', t));
for (let i = 0; i < 5; i++) cue('tick', .2 + i * .12);
cue('pop', TL.wet0); cue('tick', TL.glass); cue('pop', TL.baths); cue('tick', TL.block);
cue('tick', TL.around); cue('tick', TL.side); cue('tick', TL.side + .35); cue('tick', TL.side + .7);
cue('tick', TL.bath3); cue('tick', TL.kit3); cue('buzz', TL.corr3);
cue('whoosh', TL.pull); cue('ding', TL.gone); cue('tick', TL.loop4);
[TL.c1, TL.c2, TL.c3].forEach(t => cue('tick', t));
cue('pop', TL.end);

// ---------- defs ----------
const DEFS = `<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="14" dy="18" stdDeviation="14" flood-color="#000" flood-opacity=".13"/></filter>
<filter id="shs" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#000" flood-opacity=".13"/></filter>
<pattern id="hatchA" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
<rect width="9" height="9" fill="${C.accL}"/><line x1="0" y1="0" x2="0" y2="9" stroke="${C.dot}" stroke-width="1.6"/></pattern>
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
  vis.sort((a, b) => b.dk - a.dk);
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
  const s = CAM.s, lim = (a, w, col) => `<polyline points="${pts(a.map(q => pr(x + q[0], y, z + q[1])))}" fill="none" stroke="${col}" stroke-width="${r1(w * s)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let o = `<g opacity="${r2(op)}">`;
  o += lim([[-4, 8], [-2, 50], [0, 90]], 9, C.figB) + lim([[4, 8], [3, 50], [0, 90]], 9.5, C.fig);
  o += lim([[0, 90], [-2, 144]], 15, C.fig) + lim([[-2, 144], [1, 112], [-1, 86]], 6.5, C.fig);
  const hc = pr(x - 4, y, z + 165);
  return o + `<circle cx="${r1(hc[0])}" cy="${r1(hc[1])}" r="${r1(11.5 * s)}" fill="${C.fig}"/></g>`;
}

// ---------- Farnsworth model (cm, diagrammatic) ----------
const FZ = 190, FH2 = 500; // floor top, ceiling
const FCORE = { x0: 620, x1: 1180, y0: 300, y1: 560 };
function farnsworth(op, roofLift, coreHi) {
  if (op <= 0) return { svg: '' };
  const B = [];
  const add = (b) => B.push({ op, ...b });
  add({ x0: -560, x1: 1760, y0: -40, y1: 890, z0: FZ - 30, z1: FZ, front: C.side, side: C.side2 }); // floor slab
  for (const x of [-380, 300, 980, 1660]) for (const y of [-62, 892]) add({ x0: x, x1: x + 20, y0: y, y1: y + 20, z0: 0, z1: FH2 + 30, top: C.ink, front: C.side, side: C.side2 });
  // glass skin (enclosed part x 0..1700)
  const gl = { top: C.glass, front: C.glass, side: C.glass, stroke: C.grey, sw: 1 };
  add({ ...gl, x0: 0, x1: 1700, y0: 0, y1: 2, z0: FZ, z1: FH2 });
  add({ ...gl, x0: 0, x1: 1700, y0: 848, y1: 850, z0: FZ, z1: FH2 });
  add({ ...gl, x0: 0, x1: 2, y0: 0, y1: 850, z0: FZ, z1: FH2 });
  add({ ...gl, x0: 1698, x1: 1700, y0: 0, y1: 850, z0: FZ, z1: FH2 });
  // core
  add({ ...FCORE, z0: FZ, z1: FZ + 250, top: coreHi > 0 ? C.top : C.top, front: '#DCD8CF', side: '#D2CEC4',
    deco: () => coreHi > 0 ? `<g opacity="${r2(coreHi)}">${poly(rectZ(FCORE.x0, FCORE.y0, FCORE.x1, FCORE.y1, FZ + 250), { fill: 'url(#hatchA)', stroke: C.acc, sw: 2.4 })}</g>` : '' });
  // furniture
  add({ x0: 1350, x1: 1550, y0: 600, y1: 760, z0: FZ, z1: FZ + 45 });           // bed
  add({ x0: 250, x1: 430, y0: 110, y1: 250, z0: FZ + 68, z1: FZ + 74 });         // table top
  add({ x0: 260, x1: 460, y0: 640, y1: 720, z0: FZ, z1: FZ + 40 });              // daybed
  add({ x0: 520, x1: 580, y0: 640, y1: 700, z0: FZ, z1: FZ + 40 });              // chair
  // roof (lifts off)
  add({ x0: -560, x1: 1760, y0: -40, y1: 890, z0: FH2 + roofLift, z1: FH2 + 30 + roofLift, op: op * clamp(1 - roofLift / 160), front: C.side, side: C.side2 });
  // steps to porch
  for (let i = 0; i < 4; i++) add({ x0: -760 + i * 50, x1: -560, y0: 250, y1: 600, z0: 0, z1: (i + 1) * FZ / 4 - (i === 3 ? 30 : 0) });
  return { svg: floorGrid(-1100, -360, 2200, 1200, 0, op) + `<g filter="url(#sh)">${drawBoxes(B)}</g>` + stander(-300, 420, FZ, op * clamp(1 - Math.abs(CAM.ph - 28) / 30)) };
}

// ---------- apartment model: A (corridor) → B (wet core) ----------
const AW = 1000, AD = 600, WH = 110; // interior size, cut height
const lerpBox = (a, b, k) => ({ x0: lerp(a[0], b[0], k), x1: lerp(a[1], b[1], k), y0: lerp(a[2], b[2], k), y1: lerp(a[3], b[3], k) });
const WALL = { top: C.ink, front: '#ECEBE6', side: '#E2E1DC', sw: 1 };
function apartment(op, k, hi) {
  if (op <= 0) return { svg: '' };
  const B = [], add = b => B.push({ op, ...b });
  const wall = (x0, x1, y0, y1, o = 1) => add({ ...WALL, x0, x1, y0, y1, z0: 0, z1: WH, op: op * o });
  // outer walls (door at x 20..110 on y=0 side)
  wall(-20, 20, -20, 0); wall(110, AW + 20, -20, 0); wall(-20, AW + 20, AD, AD + 20); wall(-20, 0, 0, AD); wall(AW, AW + 20, 0, AD);
  // A partitions
  const a = 1 - ease(clamp(k * 1.6)), b = ease(clamp(k * 1.6 - .6));
  if (a > 0) { wall(0, 160, 115, 125, a); wall(240, 560, 115, 125, a); wall(640, 700, 115, 125, a); wall(260, 270, 125, AD, a); wall(700, 710, 125, AD, a); wall(0, 260, 400, 410, a); }
  // B partitions: wet core walls + bedroom screen
  if (b > 0) { wall(380, 390, 150, 450, b); wall(630, 640, 150, 250, b); wall(630, 640, 330, 450, b); wall(390, 630, 150, 160, b); wall(390, 630, 440, 450, b); wall(760, 770, 130, 470, b); }
  // bath fixtures move as one group
  const bo = [lerp(0, 395, ease(k)), lerp(125, 160, ease(k))];
  const fx = (x0, x1, y0, y1, z1, deco) => add({ x0: bo[0] + x0, x1: bo[0] + x1, y0: bo[1] + y0, y1: bo[1] + y1, z0: 0, z1, deco });
  fx(15, 185, 195, 270, 55, bb => poly(rectZ(bb.x0 + 10, bb.y0 + 10, bb.x1 - 10, bb.y1 - 10, 55), { sw: 1, stroke: C.grey }));
  fx(200, 250, 15, 65, 40, bb => { const c = pr((bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2 + 6, 40); return `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="${r1(16 * CAM.s)}" ry="${r1(16 * CAM.s * Math.max(.45, CAM.sp))}" fill="none" stroke="${C.grey}" stroke-width="1"/>`; });
  fx(15, 75, 10, 60, 85, bb => { const c = pr((bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2, 85); return `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="${r1(15 * CAM.s)}" ry="${r1(15 * CAM.s * Math.max(.45, CAM.sp))}" fill="none" stroke="${C.grey}" stroke-width="1"/>`; });
  // kitchen counter (moves to the core's living face)
  const kc = lerpBox([940, 1000, 60, 420], [320, 380, 150, 450], ease(k));
  add({ ...kc, z0: 0, z1: 90, deco: bb => [0.3, 0.7].map(u => { const c = pr((bb.x0 + bb.x1) / 2, lerp(bb.y0, bb.y1, u), 90); return `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="${r1(10 * CAM.s)}" ry="${r1(10 * CAM.s * Math.max(.45, CAM.sp))}" fill="none" stroke="${C.grey}" stroke-width="1"/>`; }).join('') });
  // furniture
  add({ ...lerpBox([420, 620, 430, 590], [790, 990, 220, 380], ease(k)), z0: 0, z1: 48 });   // bed
  add({ ...lerpBox([720, 800, 440, 590], [20, 100, 270, 490], ease(k)), z0: 0, z1: 42 });    // sofa
  add({ ...lerpBox([780, 890, 130, 240], [160, 260, 220, 330], ease(k)), z0: 70, z1: 75 }); // table
  let ov = '';
  // overlays on the floor (z = 1)
  const wetA = hi.wet * (1 - ease(k)), wetB = hi.wet * ease(k);
  if (wetA > 0) ov += `<g opacity="${r2(wetA)}">` + poly(rectZ(0, 125, 260, 400, 1), { fill: 'url(#hatchA)', stroke: C.acc, sw: 2 }) + poly(rectZ(900, 40, 1000, 440, 1), { fill: 'url(#hatchA)', stroke: C.acc, sw: 2 }) + '</g>';
  if (wetB > 0) ov += `<g opacity="${r2(wetB)}">` + poly(rectZ(320, 150, 640, 450, 1), { fill: 'url(#hatchA)', stroke: C.acc, sw: 2 }) + '</g>';
  if (hi.corr > 0) ov += `<g opacity="${r2(hi.corr)}">` + poly(rectZ(0, 0, 700, 115, 1), { fill: 'url(#hatchA)', stroke: C.acc, sw: 2 }) + '</g>';
  return { svg: floorGrid(-140, -120, AW + 140, AD + 140, 0, op) + `<g opacity="${r2(op)}">${ov}</g>` + `<g filter="url(#sh)">${drawBoxes(B)}</g>` + stander(170, 80, 0, op * hi.fig) };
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
const AXO = { th: 34, ph: 30 };
const CAMS = {
  aptAxo: { ...AXO, s: .78, tx: 500, ty: 300, tz: 30, cx: 540, cy: 1060 },
  farAxo: { th: 30, ph: 24, s: .34, tx: 600, ty: 425, tz: 260, cx: 540, cy: 1050 },
  farPlan: { th: 0, ph: 90, s: .4, tx: 600, ty: 425, tz: FZ, cx: 560, cy: 1040 },
  aptPlan: { th: 0, ph: 90, s: .8, tx: 500, ty: 300, tz: 0, cx: 540, cy: 1000 },
  aptAxo2: { ...AXO, s: .64, tx: 500, ty: 300, tz: 30, cx: 560, cy: 1215 },
};
function camAt(t) {
  const keys = [[0, CAMS.aptAxo], [TL.s1, CAMS.aptAxo], [TL.s1 + 1.3, CAMS.farAxo], [TL.s2, CAMS.farAxo], [TL.s2 + 1.4, CAMS.farPlan], [TL.s3, CAMS.farPlan], [TL.s3 + 1.0, CAMS.aptPlan], [TL.s5, CAMS.aptPlan], [TL.s5 + 1.3, CAMS.aptAxo2]];
  let c = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ta, ka] = keys[i - 1], [tb, kb] = keys[i];
    if (t >= ta) { const k = ease(P(t, ta, tb - ta)); c = {}; for (const key in ka) c[key] = lerp(ka[key], kb[key], k); }
  }
  c.th += Math.sin(t * .35) * 1.4 * clamp(1 - c.ph / 90) ;
  return c;
}

// ---------- chrome ----------
const logoMark = (cx, cy, sc) => `<g transform="translate(${cx},${cy}) scale(${sc})"><circle r="19" fill="#F3F3F1"/><circle r="8.5" fill="${C.dot}"/></g>`;
function chrome(t) {
  const op = 1 - P(t, TL.end - .1, .4);
  let o = `<g opacity="${r2(op)}">`;
  o += `<rect x="90" y="150" width="226" height="66" rx="33" fill="#fff" filter="url(#shs)"/>` + logoMark(128, 183, 1) + txt(156, 195, 'PlanRa', { size: 32, w: 600, ls: -.5 });
  o += txt(90, 292, 'PLAN SECRETS IN 30 · NO. 01', { size: 25, w: 600, fill: C.mute, ls: 4 });
  const cap = ['Mies van der Rohe · Farnsworth House, Plano IL, 1951', 'Diagrams, not to scale', 'Drawn by PlanRa · @planra.archive'];
  cap.forEach((s, i) => { o += txt(990, 1580 + i * 30, esc(s), { size: 21, w: 400, fill: C.grey, anchor: 'end' }); });
  return o + '</g>';
}
const HEADS = [
  [0, TL.s1, ['Feels small?', 'Check the wet rooms.'], 'wet rooms'],
  [TL.s1, TL.s2, ['One glass room.', 'One core.'], 'core'],
  [TL.s2, TL.s3, ['Walk around it,', 'not through it.'], 'around'],
  [TL.s3, TL.s4, ['Yours: 8 m² of', 'corridor.'], 'corridor'],
  [TL.s4, TL.s5, ['Back to back.', 'One loop.'], 'loop'],
  [TL.s5, TL.s6, ['Shade. Slide.', 'Loop.'], 'Loop'],
  [TL.s6, TL.end, ['Save this for your', 'next small plan.'], 'small'],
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
function card(t) {
  const op = vis(t, TL.corr3 - .2, TL.s5, .35, .35);
  if (op <= 0) return '';
  const k = P(t, TL.gone, .9), y = 1440, area = Math.round(lerp(8, 0, ease(k)));
  let o = `<g opacity="${r2(op)}"><rect x="90" y="${y - 62}" width="900" height="96" rx="48" fill="#fff" filter="url(#shs)"/>`;
  o += txt(140, y, 'Corridor', { f: FH, size: 46, w: 700 });
  o += txt(370, y, `${area} m²`, { f: FH, size: 50, w: 800, fill: area > 0 ? C.acc : C.ink });
  o += txt(940, y, '+8 m² to live in', { size: 30, w: 600, fill: C.acc, anchor: 'end', op: P(t, TL.gone + .5, .4) });
  return o + '</g>';
}
function checklist(t) {
  const op = vis(t, TL.s5 + .4, TL.s6, .3, .3);
  if (op <= 0) return '';
  const items = [[TL.c1, '1', 'Shade every wet room.'], [TL.c2, '2', 'Slide them together.'], [TL.c3, '3', 'Walk a loop around them.']];
  let o = `<g opacity="${r2(op)}">`;
  items.forEach(([ta, n, a], i) => {
    const p = eOut(P(t, ta, .45)), y = 650 + i * 84;
    o += `<g opacity="${r2(p)}" transform="translate(${r1((1 - p) * -20)},0)">`;
    o += `<circle cx="112" cy="${y - 13}" r="22" fill="none" stroke="${C.acc}" stroke-width="2.4"/>` + txt(112, y - 3, n, { size: 26, w: 700, fill: C.acc, anchor: 'middle' });
    o += txt(152, y, esc(a), { size: 38, w: 600 }) + '</g>';
  });
  return o + '</g>';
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
  // model visibility
  const farOp = vis(t, TL.s1 + .2, TL.s3 + .35, .8, .55);
  const aptOp = Math.max(1 - P(t, TL.s1 + .1, .6), P(t, TL.s3 + .3, .6)) * P(t, .05, .5);
  const k = P(t, TL.pull, TL.gone - TL.pull + .4); // morph A → B
  let draw = '', ov = '';
  if (farOp > 0) {
    const lift = ease(P(t, TL.baths - .3, 1.1)) * 160;
    draw += farnsworth(farOp, lift, P(t, TL.block, .5)).svg;
    // loop + zone tags on the plan
    const pl = vis(t, TL.around, TL.s3 + .2, .2, .3);
    if (pl > 0) {
      ov += `<g opacity="${r2(pl)}">` + loopArrow(FCORE.x0 - 170, FCORE.y0 - 160, FCORE.x1 + 170, FCORE.y1 + 160, FZ + 2, P(t, TL.around, 1.4), 120) + '</g>';
      const tag = (x, y, s, ta) => { const c = pr(x, y, FZ); return pill(c[0], c[1], s, P(t, ta, .4) * pl, { size: 26 }); };
      ov += tag(900, 430, 'core', TL.around + .2) + tag(900, 120, 'kitchen', TL.side) + tag(330, 640, 'living', TL.side + .35) + tag(1450, 420, 'sleeping', TL.side + .7);
    }
  }
  if (aptOp > 0) {
    const hi = { wet: Math.max(vis(t, TL.wet0, TL.s1, .3, .3), vis(t, TL.bath3 - .1, TL.s5 + .2, .3, .4)), corr: vis(t, TL.corr3, TL.gone + .3, .3, .6), fig: clamp(camAt(t).ph < 60 ? 1 : 0) * (t < TL.s1 || t > TL.s5 + .8 ? 1 : 0) };
    const A = apartment(aptOp, k, hi);
    draw += A.svg;
    if (t > TL.s3) {
      const c = pr(350, 58, 0);
      ov += pill(c[0], c[1], 'corridor ≈ 8 m²', vis(t, TL.corr3 + .1, TL.gone, .4, .4), { size: 26 });
      const b1 = pr(130, 262, 0), k1 = pr(950, 240, 0);
      ov += pill(b1[0], b1[1], 'bath', vis(t, TL.bath3, TL.pull, .4, .3), { size: 26 }) + pill(k1[0], k1[1] - 0, 'kitchen', vis(t, TL.kit3, TL.pull, .4, .3), { size: 26 });
      ov += loopArrow(220, 60, 820, 540, 2, P(t, TL.loop4 - .3, 1.3) * (t < TL.s6 + .3 ? 1 : 0), 90);
      const cc = pr(480, 300, 0);
      ov += pill(cc[0], cc[1], 'wet core', vis(t, TL.b2b, TL.s5 + .2, .4, .3), { size: 26 });
    }
    if (t < TL.s1) { const c = pr(500, 300, WH + 60); void c; }
  }
  svg.innerHTML = DEFS + BG + `<g clip-path="url(#draw)" opacity="${r2(sceneOp)}">${draw}${ov}</g>` + chrome(t) + heads(t) + card(t) + checklist(t) + endCard(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
