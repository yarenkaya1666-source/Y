// PlanRa — One plan, four lives: the same 60 m² as solo, family, shared and later-life home. 9 s, no voice.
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
const ST = [.3, 2.3, 4.3, 6.3], END = 8.3;
const DURATION = 9;
const SFX = [];
const cue = (type, t) => SFX.push({ type, t });
cue('whoosh', .12); cue('pop', .75); ST.slice(1).forEach(t => { cue('whoosh', t); cue('pop', t + .45); }); cue('ding', END);
const KK = t => ST.slice(1).map(s => ease(P(t, s, .6)));
function weights(t) { const [a, b, c] = KK(t); return [1 - a, a * (1 - b), b * (1 - c), c]; }
const sharp = w => clamp(2 * w - 1); // old fades out before new fades in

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

// ---------- the 60 m² plan (cm, interior 600 × 1000) ----------
const AW = 600, AD = 1000;
function run(horiz, a0, a1, c0, c1, gaps = []) {
  const out = []; let s = a0;
  for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[a1, a1]])) { if (g0 > s) out.push(horiz ? [s, c0, g0, c1] : [c0, s, c1, g0]); s = Math.max(s, g1); }
  return out;
}
const OUTER = [...run(true, -30, AW + 30, -30, 0, [[360, 500]]), ...run(true, -30, AW + 30, AD, AD + 30, [[240, 330], [400, 560]]),
  ...run(false, -30, AD + 30, -30, 0, [[120, 300]]), ...run(false, -30, AD + 30, AW, AW + 30, [[100, 300], [700, 900]]),
  ...run(false, 400, 640, 220, 230, [[450, 530]]), ...run(true, 0, 230, 400, 410), ...run(true, 0, 230, 630, 640)];
const GLZ = [[360, -30, 500, 0], [400, AD, 560, AD + 30], [-30, 120, 0, 300], [AW, 100, AW + 30, 300], [AW, 700, AW + 30, 900]];
const chair = (cx, cy) => Bx(cx - 18, cy - 18, cx + 18, cy + 18, ' rx="5"');
const roundTable = (cx, cy, r, n) => [[0, -1], [0, 1], [-1, 0], [1, 0]].slice(0, n).map(([dx, dy]) => chair(cx + dx * (r + 14), cy + dy * (r + 14))).join('') + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FBFAF6" stroke="${THIN}" stroke-width="1.1"/>`;
const dbl = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + Bx(x0 + 10, y0 + 8, (x0 + x1) / 2 - 5, y0 + 44, ' rx="6"') + Bx((x0 + x1) / 2 + 5, y0 + 8, x1 - 10, y0 + 44, ' rx="6"') + `<polyline points="${x0},${y0 + 70} ${x1},${y0 + 70} ${x1 - 40},${y0 + 110}" fill="none" stroke="${THIN}" stroke-width="1.1"/>`;
const sgl = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + Bx(x0 + 8, y0 + 8, x1 - 8, y0 + 42, ' rx="6"') + Ln(x0, y0 + 66, x1, y0 + 96);
const crib = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + Bx(x0 + 6, y0 + 6, x1 - 6, y1 - 6) + [1, 2, 3, 4, 5, 6, 7].map(i => Ln(x0 + i * (x1 - x0) / 8, y0, x0 + i * (x1 - x0) / 8, y0 + 6)).join('');
const desk = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + `<circle cx="${(x0 + x1) / 2}" cy="${y1 + 26}" r="17" fill="none" stroke="${THIN}" stroke-width="1.1"/>`;
const sofaV = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1, ' rx="6"') + Ln(x1 - 18, y0 + 16, x1 - 18, y1 - 16) + Ln(x0, y0 + 16, x1 - 18, y0 + 16) + Ln(x0, y1 - 16, x1 - 18, y1 - 16) + Ln(x0, (y0 + y1) / 2, x1 - 18, (y0 + y1) / 2);
const armchair = (x0, y0) => Bx(x0, y0, x0 + 75, y0 + 75, ' rx="8"') + Bx(x0 + 12, y0 + 18, x0 + 63, y0 + 75);
const ward = (x0, y0, x1, y1) => Bx(x0, y0, x1, y1) + Ln(x0, y0, x1, y1) + Ln(x0, y1, x1, y0);
// fixed: bath + kitchen + entrance
const FIXED = Bx(10, 418, 80, 622) + Bx(18, 426, 72, 614, ' rx="18"') + Bx(110, 412, 180, 462) + Ov(145, 440, 22, 14)
  + Bx(120, 608, 170, 628) + Ov(145, 584, 18, 23)
  + Bx(0, 660, 60, 940) + [690, 728].map(y => `<circle cx="22" cy="${y}" r="11" fill="none" stroke="${THIN}" stroke-width="1.1"/><circle cx="44" cy="${y}" r="11" fill="none" stroke="${THIN}" stroke-width="1.1"/>`).join('') + Bx(8, 800, 52, 870, ' rx="6"') + Bx(0, 940, 65, 1000) + Ln(0, 940, 65, 1000)
  + arc(230, 450, 310, 450, 230, 530) + arc(330, AD, 330, AD - 90, 240, AD) + Bx(225, AD + 60, 345, AD + 90);
// items: [walls | svg, states]
const PART = [
  [run(false, 0, 400, 300, 310), [1, 2]],
  [run(true, 230, AW, 400, 410, [[235, 295], [480, 560]]), [1, 2]],
  [run(true, 230, AW, 400, 410, [[470, 580]]), [3]],
  [[...run(false, 640, AD, 370, 380, [[660, 740]]), ...run(true, 380, AW, 640, 650)], [2]],
];
const DOORS = [
  [arc(295, 410, 295, 345, 235, 410) + arc(560, 410, 560, 330, 480, 410), [1, 2]],
  [arc(380, 740, 460, 740, 380, 660), [2]],
  [arc(580, 410, 580, 300, 470, 410), [3]],
];
const FURN = [
  // 0 solo
  [dbl(360, 50, 520, 260) + Bx(530, 50, 580, 100) + desk(20, 20, 170, 80) + armchair(40, 250) + sofaV(510, 660, 595, 880) + Bx(380, 720, 450, 830, ' rx="8"') + roundTable(210, 780, 38, 2), [0]],
  // 1 family
  [dbl(400, 40, 560, 250) + Bx(565, 40, 595, 80) + Bx(330, 40, 390, 80) + ward(320, 300, 470, 355) + crib(30, 40, 150, 110) + Bx(30, 300, 130, 360) + armchair(180, 160) + sofaV(510, 660, 595, 880) + roundTable(220, 790, 45, 4), [1]],
  // 2 shared
  [sgl(20, 40, 110, 240) + desk(170, 20, 290, 80) + sgl(500, 40, 590, 240) + desk(320, 20, 440, 80) + sgl(500, 790, 590, 990) + desk(390, 900, 470, 960).replace(/cy="986"/, 'cy="880"') + roundTable(220, 800, 42, 4), [2]],
  // 3 later life
  [sgl(300, 50, 390, 260) + sgl(410, 50, 500, 260) + Bx(510, 50, 560, 100) + Bx(250, 50, 290, 100) + armchair(40, 260) + armchair(130, 260) + sofaV(510, 660, 595, 880) + roundTable(250, 790, 40, 2) + armchair(380, 720), [3]],
];
// accent: 150 cm turning circle in the bath for later life
const TURN = `<circle cx="150" cy="520" r="70" fill="rgba(199,149,78,.10)" stroke="${C.acc}" stroke-width="2.4" stroke-dasharray="7 6"/>`;

// ---------- people ----------
const FAM = [
  [['adult', 140]],
  [['adult', 140], ['adult', 132], ['child', 70]],
  [['adult', 128], ['adult', 128], ['adult', 128]],
  [['elder', 138], ['elder', 132]],
];
function people(t) {
  const w = weights(t), by = 506;
  let o = '';
  FAM.forEach((set, i) => {
    const op = sharp(w[i]);
    if (op <= 0) return;
    const ws = set.map(([k, h]) => h * .45);
    let x = 990 - ws.reduce((a, b) => a + b, 0);
    set.forEach(([k, h], j) => { const cx = x + ws[j] / 2; x += ws[j]; const p = eOut(P(t, ST[i] + .25 + j * .08, .45)) * op; o += figure(k, cx, by, h, p, { cane: k === 'elder' ? 1 : 0 }); });
  });
  return o;
}

// ---------- chrome ----------
function chrome() {
  let o = `<rect x="90" y="150" width="226" height="66" rx="33" fill="#fff" filter="url(#shs)"/>` + logoMark(128, 183, 1) + txt(156, 195, 'PlanRa', { size: 32, w: 600, ls: -.5 });
  o += txt(90, 292, 'ONE PLAN · FOUR LIVES', { size: 25, w: 600, fill: C.mute, ls: 4 });
  o += txt(990, 1700, 'Drawn by PlanRa · @planra.archive', { size: 21, w: 400, fill: C.grey, anchor: 'end' });
  return o;
}
function headline(t) {
  const pin = eOut(P(t, .1, .45));
  let o = `<g opacity="${r2(pin)}" transform="translate(0,${r1((1 - pin) * 22)})">` + txt(90, 400, 'Same plan.', { f: FH, size: HF, w: 800, ls: HLS });
  const s = '60 m²', w = measure(s, HFONT, HLS);
  return o + `<rect x="80" y="426" width="${r1(w + 18)}" height="92" rx="6" fill="${C.dot}"/>` + txt(90, 496, s, { f: FH, size: HF, w: 800, ls: HLS }) + '</g>';
}
function chips(t) {
  const w = weights(t), pin = eOut(P(t, .35, .5));
  let o = `<g opacity="${r2(pin)}">`;
  ['Solo', 'Family', 'Shared', 'Later life'].forEach((n, i) => {
    const cx = 195 + i * 230, y = 1530, cw = 206, h = 66, k = w[i];
    o += `<rect x="${cx - cw / 2}" y="${y - h / 2}" width="${cw}" height="${h}" rx="${h / 2}" fill="#fff" filter="url(#shs)"/>`;
    if (k > 0) o += `<rect x="${cx - cw / 2}" y="${y - h / 2}" width="${cw}" height="${h}" rx="${h / 2}" fill="${C.dot}" opacity="${r2(k)}"/>`;
    o += txt(cx, y + 10, n, { size: 28, w: 700, fill: k > .5 ? C.ink : C.acc, anchor: 'middle' });
  });
  return o + '</g>';
}

// ---------- frame ----------
function renderAt(t) {
  const w = weights(t), inA = ease(P(t, .05, .5));
  const opOf = states => sharp(states.reduce((a, s) => a + w[s], 0));
  const pop = (states) => { const i = states.find(s => w[s] > 0); return i == null ? 0 : opOf(states); };
  let plan = '';
  plan += GLZ.map(q => glz(...q)).join('') + FIXED;
  plan += DOORS.map(([s, st]) => { const op = opOf(st); return op > 0 ? `<g opacity="${r2(op)}">${s}</g>` : ''; }).join('');
  plan += FURN.map(([s, st]) => { const op = opOf(st); return op > 0 ? `<g opacity="${r2(op)}">${s}</g>` : ''; }).join('');
  const tc = sharp(w[3]) * eOut(P(t, ST[3] + .5, .5));
  if (tc > 0) plan += `<g opacity="${r2(tc)}">${TURN}</g>`;
  const allW = [[OUTER, 1], ...PART.map(([ws, st]) => [ws, opOf(st)])].filter(([, op]) => op > 0);
  plan += `<g filter="url(#shw)">` + allW.map(([ws, op]) => `<g opacity="${r2(op)}">${wallsOut(ws)}</g>`).join('') + '</g>';
  plan += allW.map(([ws, op]) => `<g opacity="${r2(op)}">${wallsIn(ws)}</g>`).join('');
  const s = .78;
  const tr = `translate(${r1(540 - s * 300)},${r1(600 + s * 30)}) scale(${s})`;
  const fade = 1 - P(t, DURATION - .35, .35) * 0;
  svg.innerHTML = DEFS + BG + `<g opacity="${r2(inA * fade)}"><g transform="${tr}">${plan}</g></g>` + chrome() + headline(t) + people(t) + chips(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
