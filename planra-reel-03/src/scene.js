// PlanRa — Typologies: one base module that grows (A 46 m² → A+B 60 m² → A+C 69 m²). 7 s, no voice.
// Design language: /CLAUDE.md (paper, greyscale 3D line render, light section cut, single ochre accent).
(() => {
const svg = document.getElementById('s');

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const P = (t, a, d) => clamp((t - a) / d);
const r1 = v => Math.round(v * 10) / 10;
const r2 = v => Math.round(v * 100) / 100;
const pts = a => a.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ');

const C = {
  ink: '#151515', line: '#2B2B2A', grey: '#8D8C88', mute: '#6E6D69', grid: '#DAD9D4',
  top: '#FFFFFF', side: '#E3E2DD', side2: '#D8D7D2', floor: '#F8F8F6', cut: '#E6E5E0',
  fig: '#A6A5A0', figB: '#C4C3BE', acc: '#A8742F', dot: '#C7954E',
};
const FH = "'Inter Display', Inter, sans-serif", FB = 'Inter, sans-serif';

// ---------- timeline (s) ----------
const TL = { a: .25, ab: 2.25, ac: 4.45, end: 6.4 };
const DURATION = 7;
const SFX = [];
const cue = (type, t) => SFX.push({ type, t });
cue('whoosh', .15); cue('pop', .7); cue('pop', .82);
cue('whoosh', TL.ab); cue('tick', TL.ab + .45); cue('pop', TL.ab + .6);
cue('whoosh', TL.ac); cue('tick', TL.ac + .45); cue('pop', TL.ac + .6);
cue('ding', TL.end);

// state weights: k1 = A→A+B, k2 = A+B→A+C
const K1 = t => ease(P(t, TL.ab, .8)), K2 = t => ease(P(t, TL.ac, .8));

// ---------- defs ----------
const DEFS = `<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="12" dy="16" stdDeviation="12" flood-color="#000" flood-opacity=".12"/></filter>
<filter id="shs" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#000" flood-opacity=".13"/></filter>
<pattern id="cutH" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${C.cut}"/><line x1="0" y1="0" x2="0" y2="7" stroke="#B9B8B3" stroke-width="1"/></pattern>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#F1F0EB"/><circle cx="3" cy="4" r="1.1" fill="#A6A5A0"/><circle cx="10" cy="10" r=".9" fill="#B9B8B3"/><circle cx="11" cy="3" r=".7" fill="#C4C3BE"/></pattern>
<clipPath id="draw"><rect x="0" y="580" width="1080" height="840"/></clipPath>
</defs>`;
const BG = `<image href="../assets/paper.jpg" width="1080" height="1920"/>`;
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || FB}" font-size="${o.size || 36}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}"${o.op != null ? ` opacity="${r2(clamp(o.op))}"` : ''}>${s}</text>`;
const mctx = document.createElement('canvas').getContext('2d');
const measure = (s, font, ls = 0) => { mctx.font = font; return mctx.measureText(s).width + ls * s.length; };

// ---------- camera ----------
let CAM = null;
function setCam(c) {
  const th = c.th * Math.PI / 180, ph = c.ph * Math.PI / 180;
  CAM = { ...c, ct: Math.cos(th), st: Math.sin(th), cp: Math.cos(ph), sp: Math.sin(ph) };
  CAM.D = [CAM.st * CAM.cp, CAM.ct * CAM.cp, -CAM.sp];
}
// plan coordinates: x right, y down the page (front = larger y). Convert to camera's y (depth away from viewer).
function pr(x, y, z) {
  const c = CAM, dx = x - c.tx, dy = -(y - c.ty), dz = z;
  const u = dx * c.ct - dy * c.st, d = dx * c.st + dy * c.ct, v = dz * c.cp + d * c.sp;
  return [c.cx + c.s * u, c.cy - c.s * v];
}
const depth = (x, y, z) => { const c = CAM, dx = x - c.tx, dy = -(y - c.ty); return (dx * c.st + dy * c.ct) * c.cp - z * c.sp; };
const facing = n => n[0] * CAM.D[0] + n[1] * CAM.D[1] + n[2] * CAM.D[2] < -1e-4;
const poly = (a, o) => `<polygon points="${pts(a)}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw == null ? 1.3 : o.sw}" stroke-linejoin="round"${o.op != null ? ` opacity="${r2(o.op)}"` : ''}/>`;
const ln = (a, b, col, w) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const rectZ = (x0, y0, x1, y1, z) => [pr(x0, y0, z), pr(x1, y0, z), pr(x1, y1, z), pr(x0, y1, z)];

// boxes in plan coords; faces: top, ±x, ±y (plan y: front face is y1 → camera normal [0,-1,0] in camera space)
function drawBoxes(list) {
  const L = list.filter(b => b.op > .005 && b.z1 - b.z0 > .5);
  L.forEach(b => b.dk = depth((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  L.sort((a, b) => b.dk - a.dk);
  let o = '';
  for (const b of L) {
    const { x0, x1, y0, y1, z0, z1 } = b;
    const F = [
      [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], b.top || C.top, b.topSw],
      [[0, -1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], b.front || C.side],
      [[0, 1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], b.front || C.side],
      [[-1, 0, 0], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], b.side || C.side2],
      [[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], b.side || C.side2],
    ];
    let g = '';
    for (const [n, q, fill, sw] of F) if (facing(n)) g += poly(q.map(p => pr(...p)), { fill, sw: sw || b.sw || 1.1 });
    if (b.deco) g += b.deco(b);
    o += `<g opacity="${r2(b.op)}">${g}</g>`;
  }
  return o;
}

// ---------- model (cm) ----------
const WT = 30, WH = 115; // wall thickness, cut height
const WALL = { top: 'url(#cutH)', topSw: 2.4, front: '#ECEBE6', side: '#E2E1DC', sw: 1 };
// a wall run with gaps (openings) along its length
function wallRun(B, horiz, a0, a1, c0, c1, gaps, h, op) {
  let s = a0;
  const cuts = [...gaps].sort((p, q) => p[0] - q[0]);
  for (const [g0, g1] of [...cuts, [a1, a1]]) {
    if (g0 > s) B.push(horiz ? { ...WALL, x0: s, x1: g0, y0: c0, y1: c1, z0: 0, z1: h, op } : { ...WALL, x0: c0, x1: c1, y0: s, y1: g0, z0: 0, z1: h, op });
    s = Math.max(s, g1);
  }
}
// window sill in a gap: low box + glass line
const sill = (B, x0, x1, y0, y1, op) => B.push({ x0, x1, y0, y1, z0: 0, z1: 40, top: C.top, op, sw: 1 });
const furn = (B, x0, x1, y0, y1, z1, op, deco) => B.push({ x0, x1, y0, y1, z0: 0, z1, op, deco });
const D = 910; // depth of the base module

function base(B, h) {
  // outer walls of module A (interior 0..500 × 0..910)
  wallRun(B, true, -WT, 500 + WT, -WT, 0, [[170, 240], [330, 400]], h, 1);              // back
  wallRun(B, true, -WT, 500 + WT, D, D + WT, [[170, 250], [320, 390]], h, 1);          // front (door 170..250)
  wallRun(B, false, -WT, D + WT, -WT, 0, [[430, 510], [620, 680], [740, 800]], h, 1);   // left (door 430..510)
  wallRun(B, false, -WT, D + WT, 500, 500 + WT, [[560, 640], [700, 780]], h, 1);       // right
  for (const [a, b] of [[170, 240], [330, 400]]) sill(B, a, b, -WT, 0, 1);
  for (const [a, b] of [[560, 640], [700, 780]]) sill(B, 500, 500 + WT, a, b, 1);
  sill(B, 320, 390, D, D + WT, 1);
  // partitions: bath | bedroom over living
  wallRun(B, true, 0, 500, 400, 412, [[40, 120], [300, 380]], h, 1);
  wallRun(B, false, 0, 400, 205, 215, [], h, 1);
  // bath
  furn(B, 12, 82, 18, 200, 55, 1, b => poly(rectZ(b.x0 + 9, b.y0 + 9, b.x1 - 9, b.y1 - 9, 55), { sw: .9, stroke: C.grey }));
  furn(B, 130, 185, 15, 70, 40, 1);
  furn(B, 125, 195, 330, 392, 85, 1);
  // bedroom
  furn(B, 300, 470, 30, 230, 48, 1, b => poly(rectZ(b.x0 + 10, b.y0 + 8, b.x1 - 10, b.y0 + 45, 48), { sw: .9, stroke: C.grey }));
  furn(B, 230, 280, 30, 80, 45, 1); furn(B, 450, 490, 300, 395, 110, 1);
  // living + kitchen
  furn(B, 18, 100, 540, 760, 42, 1);
  furn(B, 330, 430, 620, 720, 75, 1);
  furn(B, 260, 470, D - 62, D, 90, 1);
}
function moduleB(B, h, op) {
  if (op <= 0) return;
  wallRun(B, true, -310, -WT, -WT, 0, [[-230, -160]], h, op);
  wallRun(B, false, -WT, 550, -310, -280, [[150, 230]], h, op);
  wallRun(B, true, -310, 0, 520, 550, [], h, op);
  sill(B, -230, -160, -WT, 0, op); sill(B, -310, -280, 150, 230, op);
  furn(B, -260, -110, 40, 240, 46, op, b => poly(rectZ(b.x0 + 9, b.y0 + 8, b.x1 - 9, b.y0 + 42, 46), { sw: .9, stroke: C.grey }));
  furn(B, -90, -20, 30, 260, 110, op);
}
function moduleC(B, h, op) {
  if (op <= 0) return;
  wallRun(B, true, -565, -WT, -WT, 0, [[-480, -410], [-200, -140]], h, op);
  wallRun(B, false, -WT, 500, -565, -535, [[150, 240]], h, op);
  wallRun(B, true, -565, 0, 470, 500, [[-460, -380]], h, op);
  wallRun(B, false, 0, 470, -275, -265, [[380, 450]], h, op);
  sill(B, -480, -410, -WT, 0, op); sill(B, -200, -140, -WT, 0, op); sill(B, -565, -535, 150, 240, op);
  furn(B, -500, -330, 40, 240, 46, op, b => poly(rectZ(b.x0 + 9, b.y0 + 8, b.x1 - 9, b.y0 + 42, 46), { sw: .9, stroke: C.grey }));
  furn(B, -255, -185, 18, 200, 55, op, b => poly(rectZ(b.x0 + 9, b.y0 + 9, b.x1 - 9, b.y1 - 9, 55), { sw: .9, stroke: C.grey }));
  furn(B, -150, -95, 15, 70, 40, op); furn(B, -150, -80, 240, 300, 85, op);
  furn(B, -120, -20, 330, 460, 46, op);
}

// ---------- camera ----------
function camAt(t) {
  const k1 = K1(t), k2 = K2(t);
  const tx = lerp(lerp(250, 110, k1), -20, k2);
  return { th: 22 + Math.sin(t * .5) * 2.5, ph: 58, s: .68, tx, ty: 455, cx: 520, cy: 1010 };
}

// ---------- people pictograms: outline silhouettes (capsules unioned by a two-pass stroke) ----------
// unit figure is 100 tall, feet at y = 0. Each part: [x0,y0,x1,y1,width] or ['c',cx,cy,r].
const FIG = {
  adult: [['c', 0, -98, 10], [0, -69, 0, -47, 25], [-6, -44, -6.5, -4, 10], [6, -44, 6.5, -4, 10], [-14.5, -68, -16.5, -43, 7.5], [14.5, -68, 16.5, -43, 7.5]],
  elder: [['c', 5.5, -95, 10], [2.5, -67, 0, -46, 25], [-6, -44, -4, -4, 10], [6, -44, 7.5, -4, 10], [-13, -66, -15, -43, 7.5], [16, -65, 22, -45, 7.5]],
  child: [['c', 0, -89.5, 13.5], [0, -58, 0, -42, 27], [-6.5, -40, -7, -4, 11], [6.5, -40, 7, -4, 11], [-15, -57, -18, -36, 8.5], [15, -57, 18, -36, 8.5]],
};
function figure(kind, cx, by, h, p, o = {}) {
  if (p <= 0) return '';
  const s = h / 100, q = back(p), parts = FIG[kind], t = 2.4 / s; // outline thickness in unit space
  const col = o.col || C.mute, fill = '#FFFFFF';
  const seg = (a, w, c) => `<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" stroke="${c}" stroke-width="${r2(w)}" stroke-linecap="round"/>`;
  let outer = '', inner = '';
  for (const a of parts) {
    if (a[0] === 'c') { outer += `<circle cx="${a[1]}" cy="${a[2]}" r="${r2(a[3] + t)}" fill="${col}"/>`; inner += `<circle cx="${a[1]}" cy="${a[2]}" r="${a[3]}" fill="${fill}"/>`; continue; }
    outer += seg(a, a[4] + 2 * t, col); inner += seg(a, a[4], fill);
  }
  let cane = '';
  if (o.cane > 0) cane = `<g opacity="${r2(o.cane)}">${seg([22, -45, 26, 0], 2.6 / s, col)}${seg([22, -45, 17, -47], 2.6 / s, col)}</g>`;
  return `<g opacity="${r2(clamp(p * 3))}" transform="translate(${r1(cx)},${r1(by)}) scale(${r2(s * q)})">${outer}${inner}${cane}</g>`;
}
// family next to the headline, right-aligned
function people(t) {
  const k1 = K1(t), by = 506;
  const pa = eOut(P(t, .55, .5)), pb = eOut(P(t, .68, .5));
  const kid1 = P(t, TL.ab + .5, .55), kid2 = P(t, TL.ac + .5, .55);
  const hiCol = (ta) => { const k = P(t, ta + .9, .6); return k < 1 ? C.acc : C.mute; };
  const slots = [{ w: 62, p: 1 }, { w: 62, p: 1 }, { w: 50, p: kid1 }, { w: 50, p: kid2 }];
  let total = 0; slots.forEach(s => total += s.w * ease(clamp(s.p * 1.4)));
  let x = 990 - total;
  const xs = slots.map(s => { const c = x + s.w / 2; x += s.w * ease(clamp(s.p * 1.4)); return c; });
  const adult = k1 < .5 ? 'elder' : 'adult', swap = Math.abs(k1 - .5) * 2;
  let o = '';
  o += `<g opacity="${r2(k1 > 0 && k1 < 1 ? swap : 1)}">` + figure(adult, xs[0], by, 138, pa, { cane: 1 - k1 }) + figure(adult, xs[1], by, 132, pb, { cane: 1 - k1 }) + '</g>';
  o += figure('child', xs[2], by, 88, kid1, { col: hiCol(TL.ab + .5) }) + figure('child', xs[3], by, 82, kid2, { col: hiCol(TL.ac + .5) });
  return o;
}

// ---------- chrome ----------
const logoMark = (cx, cy, sc) => `<g transform="translate(${cx},${cy}) scale(${sc})"><circle r="19" fill="#F3F3F1"/><circle r="8.5" fill="${C.dot}"/></g>`;
function chrome() {
  let o = `<rect x="90" y="150" width="226" height="66" rx="33" fill="#fff" filter="url(#shs)"/>` + logoMark(128, 183, 1) + txt(156, 195, 'PlanRa', { size: 32, w: 600, ls: -.5 });
  o += txt(90, 292, 'TYPOLOGIES', { size: 25, w: 600, fill: C.mute, ls: 4 });
  o += txt(990, 1700, 'Drawn by PlanRa · @planra.archive', { size: 21, w: 400, fill: C.grey, anchor: 'end' });
  return o;
}
const HF = 84, HFONT = `800 ${HF}px 'Inter Display'`, HLS = -2.2;
function headline(t) {
  const k1 = K1(t), k2 = K2(t), pin = eOut(P(t, .1, .45));
  const names = ['Module A', 'A + B', 'A + C'];
  const idx = k2 > .5 ? 2 : k1 > .5 ? 1 : 0;
  const sw = idx === 2 ? K2(t) : idx === 1 ? K1(t) : 1, tw = Math.abs(sw - .5) * 2; // text swap fade around the midpoint
  const area = Math.round(lerp(lerp(46, 60, k1), 69, k2));
  let o = `<g opacity="${r2(pin)}" transform="translate(0,${r1((1 - pin) * 22)})">`;
  o += `<g opacity="${r2(idx === 0 && k1 === 0 ? 1 : tw)}">` + txt(90, 400, names[idx], { f: FH, size: HF, w: 800, ls: HLS }) + '</g>';
  const s = `${area} m²`, w = measure(s, HFONT, HLS);
  o += `<rect x="80" y="${496 - 70}" width="${r1(w + 18)}" height="92" rx="6" fill="${C.dot}"/>` + txt(90, 496, s, { f: FH, size: HF, w: 800, ls: HLS });
  return o + '</g>';
}
// typology chips: A 46 · A+B 60 · A+C 69, the current one in ochre
function chips(t) {
  const k1 = K1(t), k2 = K2(t), pin = eOut(P(t, .35, .5));
  const act = [1 - k1, k1 * (1 - k2), k2];
  const items = [['A', '46 m²'], ['A+B', '60 m²'], ['A+C', '69 m²']];
  let o = `<g opacity="${r2(pin)}">`;
  items.forEach(([n, a], i) => {
    const cx = 230 + i * 310, y = 1530, w = 270, h = 66, k = act[i];
    o += `<rect x="${cx - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" filter="url(#shs)"/>`;
    if (k > 0) o += `<rect x="${cx - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${C.dot}" opacity="${r2(k)}"/>`;
    const col = k > .5 ? C.ink : C.acc;
    o += txt(cx - 14, y + 10, n, { size: 28, w: 700, fill: col, anchor: 'end' }) + txt(cx + 2, y + 10, a, { size: 28, w: 500, fill: k > .5 ? C.ink : C.mute });
  });
  return o + '</g>';
}
function endFade(t) { return ''; }

// ---------- frame ----------
function renderAt(t) {
  setCam(camAt(t));
  const k1 = K1(t), k2 = K2(t);
  const rise = ease(P(t, .1, .7));
  const hB = WH * ease(P(t, TL.ab + .05, .6)) * (1 - ease(P(t, TL.ac, .45)));
  const opB = clamp(P(t, TL.ab, .3)) * (1 - P(t, TL.ac + .1, .35));
  const hC = WH * ease(P(t, TL.ac + .2, .6)), opC = P(t, TL.ac + .15, .3);
  const B = [];
  base(B, WH * rise); B.forEach(b => { if (b.z1 > 40 || b.top === WALL.top) b.z1 = b.top === WALL.top ? WH * rise : b.z1; b.op *= clamp(rise * 1.5); });
  moduleB(B, hB, opB); moduleC(B, hC, opC);
  // ground: floor plate, garden (dotted) to the left
  const gx0 = lerp(lerp(-300, -310, k1), -565, k2), gy0 = lerp(lerp(-WT, 550, k1), 500, k2);
  let draw = `<g opacity="${r2(clamp(rise * 2))}">`;
  draw += poly(rectZ(-WT, -WT, 500 + WT, D + WT, 0), { fill: C.floor, stroke: C.grid, sw: 1 });
  for (let x = 0; x <= 500; x += 30) draw += ln(pr(x, 0, 0), pr(x, D, 0), C.grid, .8);
  for (let y = 0; y <= D; y += 30) draw += ln(pr(0, y, 0), pr(500, y, 0), C.grid, .8);
  draw += poly(rectZ(gx0, gy0, -WT, D + WT, 0), { fill: 'url(#dots)', stroke: '#C4C3BE', sw: 1 });
  // floors of the added modules
  if (opB > 0) draw += poly(rectZ(-310, -WT, -WT, 550, 0), { fill: C.floor, stroke: C.grid, sw: 1, op: opB });
  if (opC > 0) draw += poly(rectZ(-565, -WT, -WT, 500, 0), { fill: C.floor, stroke: C.grid, sw: 1, op: opC });
  draw += '</g>';
  draw += `<g filter="url(#sh)">${drawBoxes(B)}</g>`;
  svg.innerHTML = DEFS + BG + `<g clip-path="url(#draw)">${draw}</g>` + chrome() + headline(t) + people(t) + chips(t) + endFade(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
