// PlanRa — Incremental housing: ELEMENTAL, Quinta Monroy (36 → 72 m²). 9 s, no voice.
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
const DURATION = 9;
const T0 = .1, OUTL = 2.0, FILL = 3.3, FDUR = .75, FSTEP = .55, END = 8.2;
const SFX = [];
const cue = (type, t) => SFX.push({ type, t });
cue('whoosh', .1); cue('pop', .9); cue('tick', OUTL); cue('tick', OUTL + .15);
for (let i = 0; i < 4; i++) cue('pop', FILL + i * FSTEP + .1);
cue('ding', FILL + 3 * FSTEP + FDUR); cue('ding', END);

// ---------- defs ----------
const DEFS = `<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="12" dy="16" stdDeviation="12" flood-color="#000" flood-opacity=".12"/></filter>
<filter id="shs" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#000" flood-opacity=".13"/></filter>
<pattern id="cutH" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${C.cut}"/><line x1="0" y1="0" x2="0" y2="7" stroke="#B9B8B3" stroke-width="1"/></pattern>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#F1F0EB"/><circle cx="3" cy="4" r="1.2" fill="#A6A5A0"/><circle cx="10" cy="10" r=".9" fill="#B9B8B3"/><circle cx="11" cy="3" r=".7" fill="#C4C3BE"/></pattern>
<filter id="shw" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="5" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".12"/></filter>
<pattern id="hatchG" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#B9B8B3" stroke-width="1.4"/></pattern>
<clipPath id="draw"><rect x="0" y="575" width="1080" height="880"/></clipPath>
</defs>`;
const BG = `<image href="../assets/paper.jpg" width="1080" height="1920"/>`;
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || FB}" font-size="${o.size || 36}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}"${o.op != null ? ` opacity="${r2(clamp(o.op))}"` : ''}>${s}</text>`;
const mctx = document.createElement('canvas').getContext('2d');
const measure = (s, font, ls = 0) => { mctx.font = font; return mctx.measureText(s).width + ls * s.length; };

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
const wallsOut = ws => ws.map(w => Rr(...w, ` fill="${WALLS}" stroke="${WALLS}" stroke-width="3.2"`)).join('');
const wallsIn = ws => ws.map(w => Rr(...w, ` fill="${WALLF}"`)).join('');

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
const logoMark = (cx, cy, sc) => `<g transform="translate(${cx},${cy}) scale(${sc})"><circle r="19" fill="#F3F3F1"/><circle r="8.5" fill="${C.dot}"/></g>`;
const HF = 84, HFONT = `800 ${HF}px 'Inter Display'`, HLS = -2.2;

// ---------- elevation (cm; z up). Diagram after ELEMENTAL's Quinta Monroy, not to scale ----------
const BAY = 300, NB = 5, HG = 250, HT = 750; // bay width, ground storey, total height
const INK = '#2B2B2A', CONC = '#DCDAD0', LIGHT = '#B9B8B3';
const Z = z => -z; // svg y
const Rz = (x0, z0, x1, z1, a) => `<rect x="${x0}" y="${Z(z1)}" width="${x1 - x0}" height="${z1 - z0}"${a}/>`;
const Lz = (x0, z0, x1, z1, col = LIGHT, w = 1) => `<line x1="${x0}" y1="${Z(z0)}" x2="${x1}" y2="${Z(z1)}" stroke="${col}" stroke-width="${w}"/>`;
const winz = (x0, z0, x1, z1, col = INK) => Rz(x0, z0, x1, z1, ` fill="#F4F3EF" stroke="${col}" stroke-width="1.6"`) + Lz((x0 + x1) / 2, z0, (x0 + x1) / 2, z1, col, 1) + Lz(x0, z0 + 6, x1, z0 + 6, col, 1);
function builtBay(x0) {
  let o = Rz(x0, 0, x0 + BAY, HT, ` fill="#FFFFFF" stroke="none"`);
  for (let z = 40; z < HT; z += 40) o += Lz(x0, z, x0 + BAY, z, '#ECEBE7', 1);       // block coursing
  o += Rz(x0, HG - 15, x0 + BAY, HG, ` fill="${CONC}" stroke="${INK}" stroke-width="1.2"`) + Rz(x0, 2 * HG - 15, x0 + BAY, 2 * HG, ` fill="${CONC}" stroke="${INK}" stroke-width="1.2"`);
  o += Rz(x0 - 12, HT, x0 + BAY + 12, HT + 18, ` fill="${CONC}" stroke="${INK}" stroke-width="1.4"`);
  o += Rz(x0 + 40, 0, x0 + 125, 210, ` fill="#F4F3EF" stroke="${INK}" stroke-width="1.6"`) + Lz(x0 + 108, 100, x0 + 114, 100, INK, 2);
  o += winz(x0 + 175, 95, x0 + 260, 200) + winz(x0 + 40, 320, x0 + 140, 440) + winz(x0 + 180, 320, x0 + 260, 440) + winz(x0 + 40, 580, x0 + 140, 690) + winz(x0 + 180, 600, x0 + 260, 690);
  return o + Rz(x0, 0, x0 + BAY, HT, ` fill="none" stroke="${INK}" stroke-width="3"`);
}
// resident infill: warm tint, siding lines, its own windows; drawn growing upward
function infill(x0, z0, z1, kind, p) {
  if (p <= 0) return '';
  const top = lerp(z0, z1, eOut(p)), id = `cl${x0}_${z0}`;
  let o = `<clipPath id="${id}">${Rz(x0, z0, x0 + BAY, top, '')}</clipPath><g clip-path="url(#${id})">`;
  o += Rz(x0, z0, x0 + BAY, z1, ` fill="#F6EFE3" stroke="none"`);
  if (kind === 0) { for (let x = x0 + 15; x < x0 + BAY; x += 15) o += Lz(x, z0, x, z1, '#E4D7C2', 1); o += winz(x0 + 50, 90, x0 + 190, 190, C.acc) + Rz(x0 + 210, z0, x0 + 270, z0 + 200, ` fill="#F4F3EF" stroke="${C.acc}" stroke-width="1.6"`); }
  else { for (let z = z0 + 18; z < z1; z += 18) o += Lz(x0, z, x0 + BAY, z, '#E4D7C2', 1); o += winz(x0 + 30, z0 + 70, x0 + 230, z0 + 180, C.acc) + winz(x0 + 60, z0 + 320, x0 + 130, z0 + 420, C.acc) + winz(x0 + 170, z0 + 320, x0 + 250, z0 + 420, C.acc) + Rz(x0 + 20, z0 + 238, x0 + 280, z0 + 250, ` fill="${CONC}" stroke="${C.acc}" stroke-width="1.2"`); }
  o += Rz(x0, z0, x0 + BAY, z1, ` fill="none" stroke="${C.acc}" stroke-width="2.6"`);
  return o + '</g>';
}
function voidOutline(x0, op) {
  if (op <= 0) return '';
  return `<g opacity="${r2(op)}">` + Rz(x0 + 4, 4, x0 + BAY - 4, HG - 4, ` fill="rgba(199,149,78,.06)" stroke="${C.dot}" stroke-width="2.4" stroke-dasharray="10 8"`)
    + Rz(x0 + 4, HG + 4, x0 + BAY - 4, HT - 4, ` fill="rgba(199,149,78,.06)" stroke="${C.dot}" stroke-width="2.4" stroke-dasharray="10 8"`) + '</g>';
}
const fillP = i => P(globalT, FILL + i * FSTEP, FDUR);
let globalT = 0;
const filled = t => clamp((t - FILL) / (3 * FSTEP + FDUR));

// ---------- people + chrome ----------
function people(t) {
  const by = 506, set = [['adult', 140], ['adult', 132], ['child', 92], ['child', 84]];
  const ws = set.map(([, h]) => h * .45);
  let x = 990 - ws.reduce((a, b) => a + b, 0), o = '';
  set.forEach(([k, h], j) => { const cx = x + ws[j] / 2; x += ws[j]; o += figure(k, cx, by, h, eOut(P(t, .55 + j * .08, .45))); });
  return o;
}
function chrome() {
  let o = `<rect x="90" y="150" width="226" height="66" rx="33" fill="#fff" filter="url(#shs)"/>` + logoMark(128, 183, 1) + txt(156, 195, 'PlanRa', { size: 32, w: 600, ls: -.5 });
  o += txt(90, 292, 'INCREMENTAL HOUSING', { size: 25, w: 600, fill: C.mute, ls: 4 });
  ['ELEMENTAL · Quinta Monroy, Iquique, Chile, 2004', 'Diagram, not to scale', 'Drawn by PlanRa · @planra.archive'].forEach((s, i) => { o += txt(990, 1640 + i * 30, s, { size: 21, w: 400, fill: C.grey, anchor: 'end' }); });
  return o;
}
function headline(t) {
  const pin = eOut(P(t, .1, .45)), f = filled(t), k = ease(clamp(f));
  const swap = P(t, FILL + 1.2, .3), a = 1 - swap, b = P(t, FILL + 1.5, .3);
  let o = `<g opacity="${r2(pin)}" transform="translate(0,${r1((1 - pin) * 22)})">`;
  if (a > 0) o += txt(90, 400, 'Half a house.', { f: FH, size: HF, w: 800, ls: HLS, op: a });
  if (b > 0) o += txt(90, 400, 'The rest is theirs.', { f: FH, size: HF, w: 800, ls: HLS, op: b });
  const s = `${Math.round(lerp(36, 72, k))} m²`, w = measure(s, HFONT, HLS);
  return o + `<rect x="80" y="426" width="${r1(w + 18)}" height="92" rx="6" fill="${C.dot}"/>` + txt(90, 496, s, { f: FH, size: HF, w: 800, ls: HLS }) + '</g>';
}
function chips(t) {
  const f = ease(filled(t)), pin = eOut(P(t, .35, .5));
  let o = `<g opacity="${r2(pin)}">`;
  [['Day one', '36 m²'], ['Grown', '72 m²']].forEach(([n, a], i) => {
    const cx = 315 + i * 450, y = 1530, cw = 420, h = 66, k = i ? f : 1 - f;
    o += `<rect x="${cx - cw / 2}" y="${y - h / 2}" width="${cw}" height="${h}" rx="${h / 2}" fill="#fff" filter="url(#shs)"/>`;
    if (k > 0) o += `<rect x="${cx - cw / 2}" y="${y - h / 2}" width="${cw}" height="${h}" rx="${h / 2}" fill="${C.dot}" opacity="${r2(k)}"/>`;
    o += txt(cx - 10, y + 10, n, { size: 28, w: 700, fill: k > .5 ? C.ink : C.acc, anchor: 'end' }) + txt(cx + 8, y + 10, a, { size: 28, w: 500, fill: k > .5 ? C.ink : C.mute });
  });
  return o + '</g>';
}

// ---------- frame ----------
function renderAt(t) {
  globalT = t;
  let el = '';
  // ground
  el += `<rect x="-120" y="0" width="${NB * BAY + 240}" height="40" fill="url(#hatchG)"/>` + Lz(-120, 0, NB * BAY + 120, 0, INK, 3);
  for (let i = 0; i < NB; i++) {
    const x0 = i * BAY;
    if (i % 2 === 0) {
      const p = eOut(P(t, T0 + i * .12, .6));
      el += `<g opacity="${r2(clamp(p * 2))}" transform="translate(0,${r1((1 - p) * 40)})">${builtBay(x0)}</g>`;
    } else {
      const vi = (i - 1) / 2; // 0,1
      el += voidOutline(x0, P(t, OUTL + vi * .15, .35) * (1 - P(t, FILL + vi * 2 * FSTEP + FDUR, .3)));
      el += infill(x0, 0, HG, 0, fillP(vi * 2)) + infill(x0, HG, HT - 10, 1, fillP(vi * 2 + 1));
    }
  }
  // scale figure on the street
  el += figure('adult', -70, 0, 170, eOut(P(t, .9, .4)));
  const s = .62, gx = 540 - s * NB * BAY / 2, gy = 1265;
  svg.innerHTML = DEFS + BG + `<g transform="translate(${r1(gx)},${gy}) scale(${s})">${el}</g>` + chrome() + headline(t) + people(t) + chips(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
