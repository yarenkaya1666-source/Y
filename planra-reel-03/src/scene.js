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
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#F1F0EB"/><circle cx="3" cy="4" r="1.2" fill="#A6A5A0"/><circle cx="10" cy="10" r=".9" fill="#B9B8B3"/><circle cx="11" cy="3" r=".7" fill="#C4C3BE"/></pattern>
<filter id="shw" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="5" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".12"/></filter>
<clipPath id="draw"><rect x="0" y="575" width="1080" height="880"/></clipPath>
</defs>`;
const BG = `<image href="../assets/paper.jpg" width="1080" height="1920"/>`;
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || FB}" font-size="${o.size || 36}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}"${o.op != null ? ` opacity="${r2(clamp(o.op))}"` : ''}>${s}</text>`;
const mctx = document.createElement('canvas').getContext('2d');
const measure = (s, font, ls = 0) => { mctx.font = font; return mctx.measureText(s).width + ls * s.length; };

// ---------- plans traced from the owner's "Tipologie" board (units = board px × 3) ----------
const WALLF = '#DCDAD0', WALLS = '#4A4943', THIN = '#A9A8A2';
const Rr = (x0, y0, x1, y1, a) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"${a}/>`;
const Ln = (x0, y0, x1, y1, w = 1.1, col = THIN) => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${w}"/>`;
const Bx = (x0, y0, x1, y1, extra = '') => Rr(x0, y0, x1, y1, ` fill="none" stroke="${THIN}" stroke-width="1.1"${extra}`);
const Ov = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${THIN}" stroke-width="1.1"/>`;
const arc = (hx, hy, lx, ly, fx, fy) => { const r = Math.hypot(lx - hx, ly - hy), sw = ((lx - hx) * (fy - hy) - (ly - hy) * (fx - hx)) > 0 ? 1 : 0;
  return Ln(hx, hy, lx, ly, 1.6, '#8D8C88') + `<path d="M${lx},${ly} A${r},${r} 0 0 ${sw} ${fx},${fy}" fill="none" stroke="${THIN}" stroke-width="1.1"/>`; };
// glazing in an opening: frame + two panes lines
const glz = (x0, y0, x1, y1) => { const h = (x1 - x0) > (y1 - y0);
  return Rr(x0, y0, x1, y1, ` fill="#FBFAF6" stroke="${THIN}" stroke-width="1"`) + (h ? Ln(x0, (y0 + y1) / 2 - 4, x1, (y0 + y1) / 2 - 4) + Ln(x0, (y0 + y1) / 2 + 4, x1, (y0 + y1) / 2 + 4) : Ln((x0 + x1) / 2 - 4, y0, (x0 + x1) / 2 - 4, y1) + Ln((x0 + x1) / 2 + 4, y0, (x0 + x1) / 2 + 4, y1)); };
const singleBed = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + Bx(x0 + 4, y0 + 6, x0 + 32, y1 - 6, ' rx="4"') + Ln(x0 + 70, y0, x0 + 95, y1);
const slider = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + Ln(x0, y1, x1, y0 + (y1 - y0) * .35) + Ln(x0, y0 + (y1 - y0) * .65, x1, y0);
const BASE_GLZ = [[370, 37, 432, 75], [442, 37, 505, 75], [515, 37, 578, 75], [442, 790, 505, 830], [515, 790, 578, 830], [258, 510, 298, 572], [258, 583, 298, 646], [258, 657, 298, 718]];
const G3 = {
  common: {
    walls: [[258, 718, 298, 830], [258, 790, 370, 830], [432, 37, 442, 75], [505, 37, 515, 75], [578, 37, 690, 75], [650, 37, 690, 830], [432, 790, 442, 830], [505, 790, 515, 830], [578, 790, 690, 830], [258, 572, 298, 583], [258, 646, 298, 657]],
    glz: BASE_GLZ,
    lines: () =>
      // bath: tub, radiator, bidet + wc, basin, shower, partitions, door
      Bx(305, 78, 425, 125) + Bx(312, 85, 418, 118, ' rx="14"') + Bx(302, 140, 318, 280)
      + Ov(408, 172, 14, 11) + Bx(424, 160, 434, 185) + Ov(408, 212, 14, 11) + Bx(424, 200, 434, 225)
      + Bx(400, 240, 434, 300) + Ov(417, 270, 10, 18) + Bx(390, 310, 436, 356) + Ln(390, 310, 436, 356) + Ln(436, 310, 390, 356)
      + Ln(435, 75, 435, 362) + Ln(442, 75, 442, 362) + Ln(365, 355, 442, 355) + Ln(365, 362, 442, 362) + arc(300, 360, 300, 300, 360, 360)
      // bedroom: bed with pillows and folded quilt, nightstands, sliding wardrobe, door, glass partition
      + Bx(500, 155, 645, 298) + Bx(607, 165, 640, 222, ' rx="4"') + Bx(607, 230, 640, 288, ' rx="4"') + `<polyline points="555,155 600,200 600,155" fill="none" stroke="${THIN}" stroke-width="1.1"/>`
      + Bx(612, 105, 645, 145) + Bx(612, 305, 645, 345) + slider(515, 398, 645, 465)
      + Rr(435, 430, 495, 437, ` fill="${WALLF}" stroke="${WALLS}" stroke-width="1"`) + `<path d="M435,370 A60,60 0 0 1 495,430" fill="none" stroke="${THIN}" stroke-width="1.1"/>`
      + Ln(360, 430, 435, 430) + Ln(360, 437, 435, 437) + Ln(495, 430, 650, 430) + Ln(495, 437, 650, 437)
      // living: sofa, coffee table, dining set
      + Bx(372, 488, 434, 652) + Ln(386, 488, 386, 652) + Ln(386, 530, 434, 530) + Ln(386, 570, 434, 570) + Ln(386, 612, 434, 612)
      + `<circle cx="507" cy="545" r="22" fill="none" stroke="${THIN}" stroke-width="1.1"/>`
      + Bx(565, 625, 612, 685) + Bx(575, 610, 602, 625) + Bx(575, 685, 602, 700) + Bx(548, 640, 565, 670) + Bx(612, 640, 629, 670)
      // kitchen run, entrance door, step
      + Bx(440, 745, 645, 790) + [485, 530, 575, 600].map(x => Ln(x, 745, x, 790)).join('') + Ln(440, 705, 440, 745)
      + arc(372, 790, 372, 735, 427, 790) + Bx(345, 845, 455, 870),
  },
  A: { walls: [[258, 37, 370, 75], [258, 37, 298, 510]], glz: [], lines: () => '' },
  BC: { walls: [[191, 37, 370, 75], [258, 37, 298, 362], [191, 430, 298, 465], [258, 430, 298, 510]], glz: [], lines: () => '' },
  B: {
    walls: [[18, 37, 56, 465], [118, 37, 128, 75], [18, 430, 191, 465]],
    glz: [[56, 37, 118, 75], [128, 37, 191, 75]],
    lines: () => singleBed(61, 135, 201, 210) + Bx(61, 210, 96, 250) + Bx(58, 260, 91, 390) + slider(61, 395, 191, 420) + arc(258, 420, 208, 420, 258, 370),
  },
  C: {
    walls: [[-199, 37, -161, 465], [-97, 37, -87, 75], [-24, 37, 58, 75], [119, 37, 129, 75], [-97, 430, -87, 465], [-24, 430, 58, 465], [119, 430, 129, 465]],
    glz: [[-161, 37, -97, 75], [-87, 37, -24, 75], [58, 37, 119, 75], [129, 37, 191, 75], [-161, 430, -97, 465], [-87, 430, -24, 465], [58, 430, 119, 465], [129, 430, 191, 465]],
    lines: () => singleBed(-152, 135, -9, 210) + Bx(-152, 210, -116, 250) + slider(-154, 325, -19, 360)
      + singleBed(61, 135, 201, 210) + Bx(61, 210, 96, 250) + slider(56, 325, 196, 360)
      + Ln(41, 75, 41, 360) + Ln(51, 75, 51, 360)
      + Ln(-161, 355, -19, 355) + Ln(-161, 362, -19, 362) + Ln(51, 355, 196, 355) + Ln(51, 362, 196, 362)
      + arc(41, 358, 41, 300, -19, 358) + arc(256, 358, 256, 300, 196, 358),
  },
};
const wallsOut = ws => ws.map(w => Rr(...w, ` fill="${WALLS}" stroke="${WALLS}" stroke-width="3.2"`)).join('');
const wallsIn = ws => ws.map(w => Rr(...w, ` fill="${WALLF}"`)).join('');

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
  const k1 = K1(t), k2 = K2(t);
  const inA = ease(P(t, .08, .55));
  const opA = inA * (1 - P(t, TL.ab, .35));
  const opBC = P(t, TL.ab + .1, .35);
  const opB = P(t, TL.ab + .1, .35) * (1 - P(t, TL.ac, .3)), dxB = -60 * (1 - eOut(P(t, TL.ab + .1, .7))) - 60 * ease(P(t, TL.ac, .45));
  const opC = P(t, TL.ac + .2, .35), dxC = -60 * (1 - eOut(P(t, TL.ac + .2, .7)));
  const groups = [[G3.common, inA, 0], [G3.A, opA, 0], [G3.BC, opBC, 0], [G3.B, opB, dxB], [G3.C, opC, dxC]];
  const G = (op, dx, inner) => op > .003 ? `<g opacity="${r2(op)}" transform="translate(${r1(dx)},0)">${inner}</g>` : '';
  // garden
  const gx0 = lerp(18, -199, k2), gy0 = lerp(37, 465, Math.max(k1, k2));
  let plan = `<g opacity="${r2(inA)}">` + Rr(r1(gx0), r1(gy0), 258, 830, ` fill="url(#dots)" stroke="${THIN}" stroke-width="1"`) + '</g>';
  plan += groups.map(([g, op, dx]) => G(op, dx, g.glz.map(q => glz(...q)).join('') + g.lines())).join('');
  plan += `<g filter="url(#shw)">` + groups.map(([g, op, dx]) => G(op, dx, wallsOut(g.walls))).join('') + '</g>';
  plan += groups.map(([g, op, dx]) => G(op, dx, wallsIn(g.walls))).join('');
  const tx = lerp(354, 245, k2);
  svg.innerHTML = DEFS + BG + `<g transform="translate(${r1(540 - tx)},563)">${plan}</g>` + chrome() + headline(t) + people(t) + chips(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
