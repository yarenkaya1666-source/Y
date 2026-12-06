// PlanRa — "Stair Rules in 30 · No. 01": 2R + T = one stride.
// Greyscale 3D line render on paper, one accent colour, orthographic camera axo → section.
// renderAt(t) draws the frame at time t (s). Driven frame-by-frame by render.js.
(() => {
const T = window.TIMING, L = T.lines;
const svg = document.getElementById('s');

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eio = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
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

// ---------- palette ----------
const C = {
  ink: '#151515', line: '#2B2B2A', grey: '#8D8C88', mute: '#6E6D69', grid: '#DAD9D4',
  tread: '#FFFFFF', riser: '#E3E2DD', wall: '#F2F1ED', floor: '#F8F8F6',
  fig: '#A6A5A0', figB: '#C4C3BE', acc: '#A8742F', accL: 'rgba(199,149,78,.16)', dot: '#C7954E', cut: '#E6E5E0',
};
const FH = "'Inter Display', Inter, sans-serif", FB = 'Inter, sans-serif';

// ---------- timeline ----------
const S = i => L[i].start;
const TL = {
  s1: S(1) - .15, s2: S(2) - .15, s3: S(3) - .15, s4: S(4) - .15, s5: S(5) - .15, s6: S(6) - .15,
  end: L[6].e + .3,
  blondel: wt(1, 'françois'), r1: wt(1, 'two risers'), r2: wt(1, 'risers, plus') + .25,
  t1: wt(1, 'one tread'), s63: wt(1, 'sixty-three'),
  r3: wt(2, 'fifteen'), b3: wt(2, 'forty'), sum3: wt(2, 'seventy'),
  r4: wt(3, 'twenty and'), sum4: wt(3, 'fifty-eight'), heel4: wt(3, 'your heel'),
  r5: wt(4, 'seventeen'), sum5: wt(4, 'sixty-two'),
  c1: wt(5, 'double'), c2: wt(5, 'add the'), c3: wt(5, 'outside'),
};
const DURATION = T.total;

// ---------- SFX ----------
const SFX = [];
const cue = (type, t) => SFX.push({ type, t: +t.toFixed(3) });
[TL.s1, TL.s2, TL.s5].forEach(t => cue('whoosh', t));
for (let i = 0; i < 6; i++) cue('tick', .25 + i * .13);
cue('pop', TL.blondel); cue('tick', TL.r1); cue('tick', TL.r2); cue('tick', TL.t1); cue('pop', TL.s63);
cue('tick', TL.r3); cue('tick', TL.b3); cue('buzz', TL.sum3);
cue('tick', TL.r4); cue('buzz', TL.sum4); cue('tick', TL.heel4);
cue('tick', TL.r5); cue('ding', TL.sum5);
[TL.c1, TL.c2, TL.c3].forEach(t => cue('tick', t));
cue('pop', TL.end);

// ---------- defs ----------
const DEFS = `<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="16" dy="20" stdDeviation="16" flood-color="#000" flood-opacity=".14"/></filter>
<filter id="shs" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#000" flood-opacity=".13"/></filter>
<pattern id="hatchA" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
<rect width="8" height="8" fill="${C.accL}"/><line x1="0" y1="0" x2="0" y2="8" stroke="${C.acc}" stroke-width="2"/></pattern>
<pattern id="hatchG" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#8D8C88" stroke-width="1.1"/></pattern>
<clipPath id="draw"><rect x="0" y="575" width="1080" height="960"/></clipPath>
</defs>`;
const BG = `<image href="../assets/paper.jpg" width="1080" height="1920"/>`;

// ---------- text ----------
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || FB}" font-size="${o.size || 36}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}"${o.op != null ? ` opacity="${r2(clamp(o.op))}"` : ''}>${s}</text>`;
const mctx = document.createElement('canvas').getContext('2d');
const measure = (s, font, ls = 0) => { mctx.font = font; return mctx.measureText(s).width + ls * s.length; };
function pill(cx, cy, label, p, o = {}) { // white rounded tag with soft shadow
  if (p <= 0) return '';
  const size = o.size || 30, w = measure(label, `600 ${size}px Inter`) + 40, h = size + 26, q = back(p);
  return `<g transform="translate(${r1(cx)},${r1(cy)}) scale(${r2(q)})" opacity="${r2(clamp(p * 2.5))}">
<rect x="${r1(-w / 2)}" y="${r1(-h / 2)}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="#fff" filter="url(#shs)"/>
${txt(0, size * .36, esc(label), { size, w: 600, fill: o.col || C.acc, anchor: 'middle' })}</g>`;
}

// ---------- camera / projection ----------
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
const facing = n => n[0] * CAM.D[0] + n[1] * CAM.D[1] + n[2] * CAM.D[2] < -1e-4;
const poly = (a, o) => `<polygon points="${pts(a)}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw || 1.6}" stroke-linejoin="round"${o.op != null ? ` opacity="${r2(o.op)}"` : ''}/>`;
const ln = (a, b, col, w, extra = '') => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${col}" stroke-width="${w}"${extra}/>`;

// ---------- stair model (cm) ----------
const W = 120, LAND = 120, N = 6, FY = W * 0.42, TILE = 30;
function profile(R, B) {
  const p = [[0, 0]];
  for (let i = 0; i < N; i++) { p.push([i * B, (i + 1) * R]); p.push([(i + 1) * B, (i + 1) * R]); }
  p.push([N * B + LAND, N * R]); p.push([N * B + LAND, 0]);
  return p;
}
function drawStair(R, B, build) {
  const prof = profile(R, B);
  const gx0 = -180, gx1 = N * B + LAND + 90, gy0 = -70, gy1 = W, wallH = N * R + 190;
  let o = '';
  const fop = clamp(build * 2);
  o += poly([[gx0, gy0, 0], [gx1, gy0, 0], [gx1, gy1, 0], [gx0, gy1, 0]].map(q => pr(...q)), { fill: C.floor, stroke: C.grid, sw: 1.2, op: fop });
  let g = '';
  for (let x = Math.ceil(gx0 / TILE) * TILE; x <= gx1; x += TILE) g += ln(pr(x, gy0, 0), pr(x, gy1, 0), C.grid, 1);
  for (let y = gy0 + 10; y <= gy1; y += TILE) g += ln(pr(gx0, y, 0), pr(gx1, y, 0), C.grid, 1);
  const wx0 = gx0 + 40, wx1 = gx1 - 30;
  o += poly([[wx0, W, 0], [wx1, W, 0], [wx1, W, wallH], [wx0, W, wallH]].map(q => pr(...q)), { fill: C.wall, stroke: C.grey, sw: 1.2, op: fop });
  for (let x = wx0 + TILE; x < wx1; x += TILE) g += ln(pr(x, W, 0), pr(x, W, wallH), C.grid, 1);
  for (let z = TILE / 2; z < wallH; z += TILE / 2) g += ln(pr(wx0, W, z), pr(wx1, W, z), C.grid, .8);
  o += `<g opacity="${r2(fop * .9)}">${g}</g>`;
  const faces = [];
  for (let i = 0; i < prof.length - 1; i++) {
    const a = prof[i], b = prof[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez);
    if (len < 1e-6) continue;
    faces.push({ a, b, n: [-ez / len, 0, ex / len], key: (a[0] + b[0]) / 2 + (a[1] + b[1]) * .001, i });
  }
  faces.sort((p, q) => q.key - p.key);
  let st = '';
  for (const f of faces) {
    if (!facing(f.n)) continue;
    const pb = clamp(build * (N + 2) - Math.floor(f.i / 2) * .9);
    if (pb <= 0) continue;
    const q = [pr(f.a[0], 0, f.a[1]), pr(f.b[0], 0, f.b[1]), pr(f.b[0], W, f.b[1]), pr(f.a[0], W, f.a[1])];
    const top = f.n[2] > .5;
    st += poly(q, { fill: top ? C.tread : C.riser, stroke: C.line, sw: 1.5, op: pb });
    if (top && f.i < 2 * N) st += ln(pr(f.a[0] + 4, 0, f.a[1]), pr(f.a[0] + 4, W, f.a[1]), C.grey, .9, ` opacity="${r2(pb)}"`);
  }
  const pc = P(build, .25, .6);
  if (pc > 0) {
    const cap = prof.map(([x, z]) => pr(x, 0, z));
    st += poly(cap, { fill: C.cut, stroke: 'none', sw: 0, op: pc }) + poly(cap, { fill: 'url(#hatchG)', stroke: 'none', sw: 0, op: pc * .55 }) + poly(cap, { stroke: C.ink, sw: 3.2, op: pc });
    const fin = []; for (let i = 0; i < N; i++) { fin.push(pr(i * B + 1.5, 0, (i + 1) * R - 2.5)); fin.push(pr((i + 1) * B + 1.5, 0, (i + 1) * R - 2.5)); }
    st += `<polyline points="${pts(fin)}" fill="none" stroke="${C.ink}" stroke-width="1.1" opacity="${r2(pc * .6)}"/>`;
  }
  o += `<g filter="url(#sh)">${st}</g>`;
  const rp = P(build, .55, .45);
  if (rp > 0) {
    const yr = W - 7, a = pr(B * .5, yr, R + 90), b = pr((N - .5) * B, yr, N * R + 90), c = pr(N * B + LAND - 12, yr, N * R + 90);
    o += `<polyline points="${pts([a, b, c])}" fill="none" stroke="${C.line}" stroke-width="2.6" stroke-linecap="round" opacity="${r2(rp)}"/>`;
    for (let i = 0; i < N; i++) o += ln(pr((i + .5) * B, yr, (i + 1) * R), pr((i + .5) * B, yr, (i + 1) * R + 90), C.line, 1, ` opacity="${r2(rp)}"`);
    for (let x = N * B + 25; x < N * B + LAND - 10; x += 30) o += ln(pr(x, yr, N * R), pr(x, yr, N * R + 90), C.line, 1, ` opacity="${r2(rp)}"`);
  }
  return o;
}

// ---------- figures ----------
const SEG = { thigh: 46, shin: 46, torso: 54, neck: 9, head: 11.5, uarm: 30, farm: 28, ank: 8 };
function treadPt(k, R, B) { const toe = (k + 1) * B - 2, z = k < 0 ? 0 : (k + 1) * R; return [toe - 20, z + SEG.ank]; }
function ik(hip, ank, l1, l2) {
  const dx = ank[0] - hip[0], dz = ank[1] - hip[1];
  let d = Math.hypot(dx, dz); d = Math.min(d, l1 + l2 - .01);
  const a = Math.atan2(dz, dx), c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [hip[0] + l1 * Math.cos(a + c), hip[1] + l1 * Math.sin(a + c)];
}
function limb(a, w, col, y = FY) { return `<polyline points="${pts(a.map(q => pr(q[0], y, q[1])))}" fill="none" stroke="${col}" stroke-width="${r1(w * CAM.s)}" stroke-linecap="round" stroke-linejoin="round"/>`; }
function walker(p, R, B, op) {
  const j = Math.floor(p), f = p - j, fe = eio(f);
  const planted = treadPt(j, R, B), from = treadPt(j - 1, R, B), to = treadPt(j + 1, R, B);
  const moving = [lerp(from[0], to[0], fe), lerp(from[1], to[1], fe) + Math.sin(Math.PI * f) * (R * .9 + 6)];
  const Lm = (SEG.thigh + SEG.shin) * .96, hx = (planted[0] + moving[0]) / 2 + 2;
  const hz = Math.min(...[planted, moving].map(a => a[1] + Math.sqrt(Math.max(0, Lm * Lm - (a[0] - hx) ** 2))));
  const hip = [hx, hz], lean = (12 + (R / B) * 14) * Math.PI / 180;
  const sh = [hip[0] + Math.sin(lean) * SEG.torso, hip[1] + Math.cos(lean) * SEG.torso];
  const head = [sh[0] + Math.sin(lean) * (SEG.neck + SEG.head), sh[1] + Math.cos(lean) * (SEG.neck + SEG.head)];
  const sw = Math.sin(Math.PI * (f - .5)) * .35;
  const arm = s => { const el = [sh[0] + Math.sin(s) * SEG.uarm, sh[1] - Math.cos(s) * SEG.uarm]; return [sh, el, [el[0] + Math.sin(s + .6) * SEG.farm, el[1] - Math.cos(s + .6) * SEG.farm]]; };
  let o = '';
  if (op > 0) {
    o += `<g opacity="${r2(op)}">`;
    o += limb(arm(sw), 6.5, C.figB) + limb([hip, ik(hip, moving, SEG.thigh, SEG.shin), moving], 9, C.figB) + limb([moving, [moving[0] + 20, moving[1] - SEG.ank + 1]], 6, C.figB);
    o += limb([hip, sh], 15, C.fig) + limb([hip, ik(hip, planted, SEG.thigh, SEG.shin), planted], 9.5, C.fig);
    o += limb([[planted[0] - 6, planted[1] - SEG.ank + 1.5], [planted[0] + 20, planted[1] - SEG.ank + 1.5]], 6, C.fig);
    o += limb(arm(-sw), 6.5, C.fig);
    const hc = pr(head[0], FY, head[1]);
    o += `<circle cx="${r1(hc[0])}" cy="${r1(hc[1])}" r="${r1(SEG.head * CAM.s)}" fill="${C.fig}"/></g>`;
  }
  return { svg: o, planted, moving };
}
function stander(x, z, y, op) { // standing figure on the landing, facing −x
  if (op <= 0) return '';
  const hip = [x, z + 90], sh = [x - 2, z + 144], hd = [x - 4, z + 165];
  let o = `<g opacity="${r2(op)}">`;
  o += limb([[x - 4, z + SEG.ank], [x - 2, z + 50], hip], 9, C.figB, y) + limb([[x + 4, z + SEG.ank], [x + 3, z + 50], hip], 9.5, C.fig, y);
  o += limb([hip, sh], 15, C.fig, y) + limb([sh, [x + 1, z + 112], [x - 1, z + 86]], 6.5, C.fig, y);
  const hc = pr(hd[0], y, hd[1]);
  return o + `<circle cx="${r1(hc[0])}" cy="${r1(hc[1])}" r="${r1(SEG.head * CAM.s)}" fill="${C.fig}"/></g>`;
}

// ---------- dimensions ----------
const tk = (x, y, col, sz = 8) => ln([x - sz, y + sz], [x + sz, y - sz], col, 2.4);
function dimS(a, b, p, off) {
  if (p <= 0) return '';
  const col = C.acc, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len * off, ny = dx / len * off;
  const A = [a[0] + nx, a[1] + ny], Bp = [b[0] + nx, b[1] + ny], q = eOut(p), M = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2];
  const A2 = [lerp(M[0], A[0], q), lerp(M[1], A[1], q)], B2 = [lerp(M[0], Bp[0], q), lerp(M[1], Bp[1], q)];
  let s = `<g opacity="${r2(clamp(p * 3))}">`;
  if (off) s += ln(a, A, col, 1, ' opacity=".5"') + ln(b, Bp, col, 1, ' opacity=".5"');
  return s + ln(A2, B2, col, 2.4) + tk(A2[0], A2[1], col) + tk(B2[0], B2[1], col) + '</g>';
}

// ---------- camera + stair timelines ----------
const AXO = { th: 36, ph: 27 }, SEC = { th: 0, ph: 0 };
function camAt(t, R, B) {
  const axo0 = { ...AXO, s: 2.0, tx: (N * B + LAND) / 2 - 10, ty: W / 2, tz: N * R / 2 + 25, cx: 540, cy: 1060 };
  const sec1 = { ...SEC, s: 3.1, tx: 1.9 * B, ty: 0, tz: 120, cx: 560, cy: 1030 };
  const sec2 = { ...SEC, s: 2.5, tx: 2.1 * B, ty: 0, tz: 2 * R + 92, cx: 560, cy: 945 };
  const axo5 = { ...AXO, s: 1.45, tx: (N * B + LAND) / 2, ty: W / 2, tz: N * R / 2, cx: 610, cy: 1265 };
  const keys = [[0, axo0], [TL.s1 + .25, axo0], [TL.s1 + 1.65, sec1], [TL.s2, sec1], [TL.s2 + .9, sec2], [TL.s5, sec2], [TL.s5 + 1.3, axo5]];
  let c = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ta, ka] = keys[i - 1], [tb, kb] = keys[i];
    if (t >= ta) { const k = ease(P(t, ta, tb - ta)); c = {}; for (const key in ka) c[key] = lerp(ka[key], kb[key], k); }
  }
  c.th += Math.sin(t * .35) * 1.4 * (c.ph / AXO.ph);
  return c;
}
function stairAt(t) {
  const keys = [[0, [17, 28]], [TL.r3 - .2, [17, 28]], [TL.r3 + .7, [15, 40]], [TL.r4 - .2, [15, 40]], [TL.r4 + .7, [20, 18]], [TL.r5 - .2, [20, 18]], [TL.r5 + .7, [17, 28]]];
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ta, a] = keys[i - 1], [tb, b] = keys[i];
    if (t >= ta) { const k = ease(P(t, ta, tb - ta)); v = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
  }
  return v;
}
function figP(t) {
  if (t < TL.s1 + .5) return lerp(-1, 2, eio(P(t, .9, TL.s1 - .4)));
  if (t < TL.s5 + .2) return 2;
  return lerp(2, N - 1, eio(P(t, TL.s5 + .6, TL.end - TL.s5 - 1.2)));
}

// ---------- chrome ----------
function logoMark(cx, cy, sc) {
  return `<g transform="translate(${cx},${cy}) scale(${sc})"><circle r="19" fill="#F3F3F1"/><circle r="8.5" fill="${C.dot}"/></g>`;
}
function chrome(t) {
  const op = 1 - P(t, TL.end - .1, .4);
  let o = `<g opacity="${r2(op)}">`;
  o += `<rect x="90" y="150" width="226" height="66" rx="33" fill="#fff" filter="url(#shs)"/>` + logoMark(128, 183, 1) + txt(156, 195, 'PlanRa', { size: 32, w: 600, ls: -.5 });
  o += txt(90, 292, 'STAIR RULES IN 30 · NO. 01', { size: 25, w: 600, fill: C.mute, ls: 4 });
  const cap = ["Blondel's rule · Cours d'architecture, 1675", 'Typical range: 2R + T = 60–64 cm', 'Drawn by PlanRa · @planra.archive'];
  cap.forEach((s, i) => { o += txt(990, 1580 + i * 30, esc(s), { size: 21, w: 400, fill: C.grey, anchor: 'end' }); });
  return o + '</g>';
}

// ---------- headline (accent word boxed) ----------
const HEADS = [
  [0, TL.s1, ['Fits the floor.', 'Fights your feet.'], 'feet'],
  [TL.s1, TL.s2, ['Two risers + a tread', '= one stride.'], 'stride'],
  [TL.s2, TL.s3, ['Yours, 15 / 40:', 'too long a stride.'], 'too long'],
  [TL.s3, TL.s4, ['20 / 18: steep,', 'and your heel hangs.'], 'heel'],
  [TL.s4, TL.s5, ['17 / 28: a stride', 'you already know.'], 'know'],
  [TL.s5, TL.s6, ['Double. Add.', 'Check.'], 'Check'],
  [TL.s6, TL.end, ['Save this for your', 'next stair detail.'], 'stair'],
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
      o += txt(x1, y, esc(mark), { f: FH, size: HF, w: 800, ls: HLS, fill: C.ink });
      if (post) o += txt(x1 + w + (post[0] === ' ' ? 14 : 10), y, esc(post), { f: FH, size: HF, w: 800, ls: HLS });
    });
    o += '</g>';
  }
  return o;
}

// ---------- equation callout + range ----------
function equation(t, R, B) {
  const sc = t < TL.s3 ? 3 : t < TL.s4 ? 4 : 5;
  const tm = sc === 3 ? [TL.r3, TL.b3, TL.sum3] : sc === 4 ? [TL.r4, TL.r4 + .5, TL.sum4] : [TL.r5, TL.r5 + .5, TL.sum5];
  const op = vis(t, TL.s2 + .2, TL.s5, .3, .35);
  if (op <= 0) return '';
  const Ri = Math.round(R), Bi = Math.round(B), sum = 2 * Ri + Bi, ok = sum >= 60 && sum <= 64;
  const y = 1420, pA = sc === 3 ? P(t, tm[0], .3) : 1, pB = sc === 3 ? P(t, tm[1], .3) : 1, pC = P(t, tm[2], .35);
  let o = `<g opacity="${r2(op)}">`;
  o += `<rect x="90" y="${y - 62}" width="900" height="96" rx="48" fill="#fff" filter="url(#shs)"/>`;
  const EF = "700 50px 'Inter Display'", e1 = `2 × ${Ri}`, e2 = `+ ${Bi}`, x2 = 140 + measure(e1, EF) + 26, x3 = x2 + measure(e2, EF) + 26;
  o += txt(140, y, e1, { f: FH, size: 50, w: 700, op: pA });
  o += txt(x2, y, e2, { f: FH, size: 50, w: 700, op: pB });
  o += txt(x3, y, `= ${sum} cm`, { f: FH, size: 50, w: 800, fill: ok ? C.ink : C.acc, op: pC });
  o += txt(940, y, ok ? 'in range' : 'out of range', { size: 26, w: 600, fill: ok ? C.mute : C.acc, anchor: 'end', ls: 1, op: P(t, tm[2] + .25, .3) });
  const ry = 1488, xa = 140, xb = 940, v2x = v => lerp(xa, xb, (v - 50) / 25);
  o += ln([xa, ry], [xb, ry], C.grey, 1.4);
  o += `<rect x="${r1(v2x(60))}" y="${ry - 8}" width="${r1(v2x(64) - v2x(60))}" height="16" fill="${C.accL}" stroke="${C.acc}" stroke-width="1.6"/>`;
  for (let v = 50; v <= 75; v++) {
    const big = v % 5 === 0 || v === 64;
    o += ln([v2x(v), ry - (big ? 7 : 4)], [v2x(v), ry + (big ? 7 : 4)], C.grey, big ? 1.6 : 1);
    if ([50, 55, 60, 64, 70, 75].includes(v)) o += txt(v2x(v), ry + 30, v, { size: 19, w: v === 60 || v === 64 ? 700 : 400, fill: v === 60 || v === 64 ? C.acc : C.grey, anchor: 'middle' });
  }
  if (pC > 0) o += `<g transform="translate(${r1(v2x(sum))},${ry - 12}) scale(${r2(back(P(t, tm[2] + .1, .4)))})"><path d="M0,0 L-11,-16 L11,-16 Z" fill="${C.acc}"/></g>`;
  return o + '</g>';
}

// ---------- checklist ----------
function checklist(t) {
  const op = vis(t, TL.s5 + .4, TL.s6, .3, .3);
  if (op <= 0) return '';
  const items = [[TL.c1, '1', 'Double the riser.', '2 × 17 = 34'], [TL.c2, '2', 'Add the tread.', '34 + 28 = 62'], [TL.c3, '3', 'Outside 60–64?', 'Re-divide the flight.']];
  let o = `<g opacity="${r2(op)}">`;
  items.forEach(([ta, n, a, b], i) => {
    const p = eOut(P(t, ta, .45)), y = 650 + i * 84;
    o += `<g opacity="${r2(p)}" transform="translate(${r1((1 - p) * -20)},0)">`;
    o += `<circle cx="112" cy="${y - 13}" r="22" fill="none" stroke="${C.acc}" stroke-width="2.4"/>` + txt(112, y - 3, n, { size: 26, w: 700, fill: C.acc, anchor: 'middle' });
    o += txt(152, y, esc(a), { size: 38, w: 600 }) + txt(152 + measure(a, '600 38px Inter') + 18, y, esc(b), { size: 38, w: 400, fill: C.mute });
    o += '</g>';
  });
  return o + '</g>';
}

// ---------- end card ----------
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
  const [R, B] = stairAt(t);
  const cam = camAt(t, R, B); setCam(cam);
  const sceneOp = 1 - P(t, TL.end - .1, .4);
  const build = clamp(P(t, .15, 1.3));
  let draw = drawStair(R, B, build);
  draw += stander(N * B + 70, N * R, W * .62, P(t, 1.0, .5) * clamp(cam.ph / 12));
  const fg = walker(figP(t), R, B, P(t, .7, .5));
  draw += fg.svg;
  let ov = '';
  if (t > TL.s1 && t < TL.s2 + .2) {
    const op = vis(t, TL.s1 + 1.2, TL.s2, .3, .3), k = 0;
    const A = pr(k * B, 0, k * R), Bq = pr(k * B, 0, (k + 1) * R), C2 = pr((k + 1) * B, 0, (k + 1) * R), D = pr((k + 1) * B, 0, (k + 2) * R);
    const hp = (pp, a, b) => pp > 0 ? `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(lerp(a[0], b[0], eOut(pp)))}" y2="${r1(lerp(a[1], b[1], eOut(pp)))}" stroke="${C.acc}" stroke-width="7" stroke-linecap="round"/>` : '';
    ov += `<g opacity="${r2(op)}">` + hp(P(t, TL.r1, .4), A, Bq) + hp(P(t, TL.r2, .4), C2, D) + hp(P(t, TL.t1, .45), Bq, C2);
    const sx = CAM.s, F0 = pr(0, 0, 0);
    ov += dimS(A, Bq, P(t, TL.r1, .4), -60) + dimS(C2, D, P(t, TL.r2, .4), -60 - B * sx) + dimS(Bq, C2, P(t, TL.t1, .45), R * sx + 60);
    ov += pill(A[0] - 120, (A[1] + Bq[1]) / 2, 'R', P(t, TL.r1, .4)) + pill(A[0] - 120, (C2[1] + D[1]) / 2, 'R', P(t, TL.r2, .4)) + pill((Bq[0] + C2[0]) / 2, F0[1] + 60, 'T', P(t, TL.t1, .4)) + '</g>';
    const ps = vis(t, TL.s63 - .3, TL.s2, .4, .3);
    if (ps > 0) {
      const a = pr(fg.moving[0], FY, fg.moving[1] - SEG.ank), b = pr(fg.planted[0] + 20, FY, fg.planted[1] - SEG.ank);
      const arc = []; for (let i = 0; i <= 28; i++) { const u = i / 28; arc.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * 110]); }
      ov += `<polyline points="${pts(arc)}" fill="none" stroke="${C.acc}" stroke-width="3" stroke-dasharray="9 8" opacity="${r2(ps)}"/>`;
      ov += pill((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 150, '≈ 63 cm step', ps);
    }
    ov += pill(820, 650, 'F. Blondel, 1675', vis(t, TL.blondel, TL.s2, .4, .3), { col: C.ink, size: 28 });
  }
  if (t > TL.s2 + .3 && t < TL.s5 + .3) {
    const op = vis(t, TL.s2 + .5, TL.s5, .4, .3), k = 0;
    const A = pr(k * B, 0, k * R), Bq = pr(k * B, 0, (k + 1) * R), C2 = pr((k + 1) * B, 0, (k + 1) * R);
    const sx = CAM.s, F0 = pr(0, 0, 0);
    ov += `<g opacity="${r2(op)}">` + dimS(A, Bq, 1, -60) + pill(A[0] - 130, (A[1] + Bq[1]) / 2, 'R ' + Math.round(R), 1);
    ov += dimS(Bq, C2, 1, R * sx + 50) + pill((Bq[0] + C2[0]) / 2 + 10, F0[1] + 50, 'T ' + Math.round(B), 1) + '</g>';
    const ph = vis(t, TL.heel4, TL.r5, .35, .3);
    if (ph > 0) {
      const ank = fg.planted, nose = 2 * B, heel = ank[0] - 6;
      if (heel < nose) {
        const q = [[heel, ank[1] - SEG.ank], [nose, ank[1] - SEG.ank], [nose, ank[1] - SEG.ank - 12], [heel, ank[1] - SEG.ank - 12]].map(([x, z]) => pr(x, 0, z));
        ov += `<g opacity="${r2(ph)}"><polygon points="${pts(q)}" fill="url(#hatchA)" stroke="${C.acc}" stroke-width="1.5"/>`;
        ov += ln(pr(nose, 0, ank[1] - SEG.ank), pr(nose, 0, ank[1] + 40), C.acc, 2.4, ' stroke-dasharray="7 7"') + '</g>';
        ov += pill(q[0][0] - 150, q[0][1] - 60, 'heel off the edge', ph, { size: 26 });
      }
    }
  }
  svg.innerHTML = DEFS + BG + `<g clip-path="url(#draw)" opacity="${r2(sceneOp)}">${draw}</g><g opacity="${r2(sceneOp)}">${ov}</g>` + chrome(t) + heads(t) + equation(t, R, B) + checklist(t) + endCard(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
