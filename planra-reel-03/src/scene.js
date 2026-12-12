// PlanRa — Typologies (plan view): one base module that grows (A 46 m² → A+B 60 m² → A+C 69 m²). 7 s, no voice.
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
<filter id="shw" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="5" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".12"/></filter>
<clipPath id="draw"><rect x="0" y="575" width="1080" height="880"/></clipPath>
</defs>`;
const BG = `<image href="../assets/paper.jpg" width="1080" height="1920"/>`;
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || FB}" font-size="${o.size || 36}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}"${o.op != null ? ` opacity="${r2(clamp(o.op))}"` : ''}>${s}</text>`;
const mctx = document.createElement('canvas').getContext('2d');
const measure = (s, font, ls = 0) => { mctx.font = font; return mctx.measureText(s).width + ls * s.length; };

// ---------- 2D plan (drawn in cm inside a scaled group; strokes don't scale) ----------
const NS = ' vector-effect="non-scaling-stroke"';
const D = 910; // depth of the base module (interior 0..500 × 0..910)
const R = (x0, y0, x1, y1, a = '') => `<rect x="${x0}" y="${y0}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}"${a}${NS}/>`;
const FUR = ` fill="#fff" stroke="${C.line}" stroke-width="1.3"`, DET = ` fill="none" stroke="${C.grey}" stroke-width="1"`;
const Lc = (x0, y0, x1, y1, col = C.grey, w = 1) => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${w}"${NS}/>`;
const Ci = (cx, cy, r, a) => `<circle cx="${cx}" cy="${cy}" r="${r}"${a}${NS}/>`;
const El = (cx, cy, rx, ry, a) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${a}${NS}/>`;
// symbols
const tub = (x0, y0, x1, y1) => R(x0, y0, x1, y1, FUR) + R(x0 + 8, y0 + 8, x1 - 8, y1 - 8, ` rx="22"${DET}`) + Ci((x0 + x1) / 2, y1 - 26, 4, DET);
const shower = (x0, y0, x1, y1) => R(x0, y0, x1, y1, FUR) + Lc(x0, y0, x1, y1) + Lc(x1, y0, x0, y1) + Ci((x0 + x1) / 2, (y0 + y1) / 2, 5, ` fill="#fff"` + DET.slice(10));
const wc = (cx, y0, dir = 1) => R(cx - 24, y0, cx + 24, y0 + 18 * dir, FUR).replace(/height="-/, 'height="') + El(cx, y0 + 46 * dir, 19, 25, FUR);
const basin = (x0, y0, x1, y1) => R(x0, y0, x1, y1, FUR) + El((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - 9, (y1 - y0) / 2 - 8, DET);
function bed(x0, y0, x1, y1, n = 2) {
  let o = R(x0, y0, x1, y1, FUR) + Lc(x0, y0 + 62, x1, y0 + 62, C.grey) + Lc(x0, y0 + 62, x1, y0 + 92, C.grey);
  const pw = (x1 - x0 - 12 * (n + 1)) / n;
  for (let i = 0; i < n; i++) o += R(x0 + 12 + i * (pw + 12), y0 + 10, x0 + 12 + i * (pw + 12) + pw, y0 + 48, ` rx="8"${DET}`);
  return o;
}
const wardrobe = (x0, y0, x1, y1) => R(x0, y0, x1, y1, FUR) + Lc(x0, y0, x1, y1) + ((x1 - x0) > (y1 - y0) ? Lc((x0 + x1) / 2, y0, (x0 + x1) / 2, y1) : Lc(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2));
const sofa = (x0, y0, x1, y1) => R(x0, y0, x1, y1, ` rx="6"` + FUR) + R(x0 + 20, y0 + 20, x1, y1 - 20, DET) + Lc(x0 + 20, y0 + (y1 - y0) / 2, x1, y0 + (y1 - y0) / 2);
function table(cx, cy, r) {
  let o = '';
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) o += R(cx + dx * (r + 14) - 19, cy + dy * (r + 14) - 19, cx + dx * (r + 14) + 19, cy + dy * (r + 14) + 19, ` rx="6"` + FUR);
  return o + Ci(cx, cy, r, FUR);
}
function kitchen(x0, y0, x1, y1) {
  let o = R(x0, y0, x1, y1, FUR);
  for (const [a, b] of [[22, 16], [60, 16], [22, 44], [60, 44]]) o += Ci(x0 + a, y0 + b, 11, DET);
  return o + R(x0 + 120, y0 + 8, x0 + 180, y1 - 8, ` rx="6"${DET}`) + Ci(x0 + 150, y0 + 30, 3.5, DET);
}
const desk = (x0, y0, x1, y1) => R(x0, y0, x1, y1, FUR) + R((x0 + x1) / 2 - 20, y0 - 30, (x0 + x1) / 2 + 20, y0 - 2, ` rx="6"` + FUR);
// door: hinge (hx,hy), leaf end (lx,ly), free jamb (fx,fy)
const door = (hx, hy, lx, ly, fx, fy) => { const r = Math.hypot(lx - hx, ly - hy), sw = ((lx - hx) * (fy - hy) - (ly - hy) * (fx - hx)) > 0 ? 0 : 1;
  return `<line x1="${hx}" y1="${hy}" x2="${lx}" y2="${ly}" stroke="${C.line}" stroke-width="2"${NS}/><path d="M${lx},${ly} A${r},${r} 0 0 ${sw} ${fx},${fy}" fill="none" stroke="${C.grey}" stroke-width="1" stroke-dasharray="4 3"${NS}/>`; };
const win = (x0, y0, x1, y1) => R(x0, y0, x1, y1, ` fill="#fff" stroke="${C.line}" stroke-width="1"`) + ((x1 - x0) > (y1 - y0) ? Lc(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, C.line) : Lc((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, C.line));
// a wall run with openings → list of rects
function run(horiz, a0, a1, c0, c1, gaps = []) {
  const out = []; let s = a0;
  for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[a1, a1]])) { if (g0 > s) out.push(horiz ? [s, c0, g0, c1] : [c0, s, c1, g0]); s = Math.max(s, g1); }
  return out;
}
const MOD = {
  A: {
    walls: [...run(true, -30, 530, -30, 0, [[170, 240], [330, 400]]), ...run(true, -30, 530, D, D + 30, [[170, 250], [320, 390]]),
      ...run(false, -30, D + 30, -30, 0, [[440, 520], [640, 700], [760, 820]]), ...run(false, -30, D + 30, 500, 530, [[560, 640], [700, 780]]),
      ...run(true, 0, 500, 400, 410, [[40, 120], [300, 380]]), ...run(false, 0, 400, 205, 215)],
    floor: [[0, 0, 500, D]],
    open: () => win(170, -30, 240, 0) + win(330, -30, 400, 0) + win(320, D, 390, D + 30) + win(-30, 640, 0, 700) + win(-30, 760, 0, 820) + win(500, 560, 530, 640) + win(500, 700, 530, 780)
      + door(170, D, 170, D - 80, 250, D) + door(0, 440, 80, 440, 0, 520) + door(120, 400, 120, 320, 40, 400) + door(380, 400, 380, 320, 300, 400),
    furn: [tub(12, 18, 82, 200), wc(158, 0), basin(150, 225, 205, 300), bed(300, 20, 470, 230), R(240, 20, 285, 65, FUR), wardrobe(400, 335, 495, 395),
      sofa(10, 540, 100, 760), table(380, 670, 45), kitchen(260, D - 62, 470, D)],
  },
  B: {
    walls: [...run(true, -310, -30, -30, 0, [[-210, -130]]), ...run(false, -30, 580, -310, -280, [[170, 250]]), ...run(true, -310, 0, 550, 580)],
    floor: [[-280, 0, -30, 550]],
    open: () => win(-210, -30, -130, 0) + win(-310, 170, -280, 250),
    furn: [bed(-260, 20, -165, 225, 1), R(-155, 20, -115, 60, FUR), wardrobe(-95, 20, -35, 230), desk(-270, 475, -150, 545)],
  },
  C: {
    walls: [...run(true, -480, -30, -30, 0, [[-410, -330], [-150, -90]]), ...run(false, -30, 580, -480, -450, [[170, 260]]), ...run(true, -480, 0, 550, 580),
      ...run(false, 0, 550, -200, -190, [[380, 460]]), ...run(true, -190, -30, 300, 310, [[-170, -100]])],
    floor: [[-450, 0, -30, 550]],
    open: () => win(-410, -30, -330, 0) + win(-150, -30, -90, 0) + win(-480, 170, -450, 260) + door(-200, 380, -280, 380, -200, 460) + door(-100, 300, -100, 230, -170, 300),
    furn: [bed(-430, 20, -270, 230), R(-262, 20, -215, 65, FUR), wardrobe(-440, 485, -290, 545), shower(-185, 5, -95, 95), wc(-57, 0), basin(-185, 175, -135, 245)],
  },
};
function floorSvg(m) {
  let o = '';
  for (const [x0, y0, x1, y1] of m.floor) {
    o += R(x0, y0, x1, y1, ` fill="#FCFCFA" stroke="none"`);
    for (let x = x0 + 30; x < x1; x += 30) o += Lc(x, y0, x, y1, '#E9E8E4', .8);
    for (let y = y0 + 30; y < y1; y += 30) o += Lc(x0, y, x1, y, '#E9E8E4', .8);
  }
  return o;
}

// ---------- camera ----------
function camAt(t) {
  const k1 = K1(t), k2 = K2(t);
  return { s: .82, tx: lerp(lerp(250, 110, k1), 25, k2), ty: 455, cx: 540, cy: 1010 };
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
  const c = camAt(t), k1 = K1(t), k2 = K2(t);
  const inA = ease(P(t, .08, .55));
  const gB = { op: P(t, TL.ab, .35) * (1 - P(t, TL.ac, .3)), dx: -90 * (1 - eOut(P(t, TL.ab, .7))) - 90 * ease(P(t, TL.ac, .45)) };
  const gC = { op: P(t, TL.ac + .2, .35), dx: -90 * (1 - eOut(P(t, TL.ac + .2, .7))) };
  const fA = i => eOut(P(t, .35 + i * .05, .35));
  const groups = [[MOD.A, { op: inA, dx: 0 }, fA], [MOD.B, gB, i => eOut(P(t, TL.ab + .35 + i * .06, .35)) * gB.op], [MOD.C, gC, i => eOut(P(t, TL.ac + .55 + i * .06, .35)) * gC.op]];
  const G = (g, inner) => g.op > .003 ? `<g opacity="${r2(g.op)}" transform="translate(${r1(g.dx)},0)">${inner}</g>` : '';
  // garden (dotted) to the left of the base
  const gx0 = lerp(lerp(-300, -310, k1), -480, k2), gy0 = lerp(lerp(-30, 580, k1), 580, k2);
  let plan = `<g opacity="${r2(inA)}">` + R(gx0, gy0, -30, D + 30, ` fill="url(#dots)" stroke="#C4C3BE" stroke-width="1"`) + '</g>';
  plan += groups.map(([m, g]) => G(g, floorSvg(m))).join('');
  plan += groups.map(([m, g, f]) => G({ op: g.op, dx: g.dx }, m.furn.map((s, i) => `<g opacity="${r2(f(i) / Math.max(g.op, .001))}">${s}</g>`).join(''))).join('');
  // walls: outline pass for all, then hatch-fill pass (union, no seams)
  plan += `<g filter="url(#shw)">` + groups.map(([m, g]) => G(g, m.walls.map(w => R(...w, ` fill="${C.ink}" stroke="${C.ink}" stroke-width="2.6"`)).join(''))).join('') + '</g>';
  plan += groups.map(([m, g]) => G(g, m.walls.map(w => R(...w, ` fill="url(#cutH)" stroke="none"`)).join(''))).join('');
  plan += groups.map(([m, g]) => G(g, m.open())).join('');
  const T = `translate(${r1(c.cx - c.s * c.tx)},${r1(c.cy - c.s * c.ty)}) scale(${c.s})`;
  svg.innerHTML = DEFS + BG + `<g clip-path="url(#draw)"><g transform="${T}">${plan}</g></g>` + chrome() + headline(t) + people(t) + chips(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
