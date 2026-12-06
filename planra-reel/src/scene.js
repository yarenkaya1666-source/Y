// Planra — "2a + b" stair rule reel. Architectural line-drawing explainer.
// renderAt(t) draws the frame at time t (s). Driven frame-by-frame by render.js.
(() => {
const T = window.TIMING, L = T.lines;
const svg = document.getElementById('s');

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const P = (t, a, d) => clamp((t - a) / d);
const vis = (t, a, b, din = .3, dout = .3) => Math.min(P(t, a, din), 1 - P(t, b, dout));
const r1 = v => Math.round(v * 10) / 10;
const pts = a => a.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ');
const plen = a => { let s = 0; for (let i = 1; i < a.length; i++) s += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); return s; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wt(i, frag) {
  const tx = L[i].text.toLocaleLowerCase('tr'), k = tx.indexOf(frag.toLocaleLowerCase('tr'));
  if (k < 0) throw new Error('missing fragment: ' + frag);
  return L[i].s + (k / tx.length) * (L[i].e - L[i].s);
}

const C = {
  bg: '#F1EEE7', ink: '#1C1C1C', mid: '#6E6A62', grey: '#A29D93', rule: '#D8D2C6',
  acc: '#2747D6', accL: '#DCE2FA', bad: '#D2452A', badL: '#F7DDD6', good: '#1F8A5B', goodL: '#D9F0E4',
};
const F = 'Inter, sans-serif';

// ---------- timeline ----------
const S = i => L[i].start;
const TL = {
  s0: 0, s1: S(1) - 0.1, s2: S(2) - 0.1, s3: S(3) - 0.1, s4: S(4) - 0.1, s5: S(5) - 0.1, s6: S(6) - 0.1, s7: S(7) - 0.1,
  end: L[7].e + 0.35,
  // S1 — formula
  r1: wt(1, 'iki rıht'), b1: wt(1, 'artı bir'), range1: wt(1, 'altmış ile'),
  // S2 — stride
  stride: wt(2, 'düz zeminde'), stride2: wt(2, 'insan adımı'),
  // S3 — shallow
  r3: wt(3, 'on beş'), b3: wt(3, 'kırk santim'), sum3: wt(3, 'toplam yetmiş'), short3: wt(3, 'her basamakta'),
  // S4 — steep
  r4: wt(4, 'yirmi santim'), b4: wt(4, 'on sekiz santim'), sum4: wt(4, 'toplam elli'), steep4: wt(4, 'dik,'), foot4: wt(4, 've ayak'),
  // S5 — good
  r5: wt(5, 'on yedi santim'), b5: wt(5, 'yirmi sekiz santim'), m5: wt(5, 'iki kere'), add5: wt(5, 'artı yirmi'), sum5: wt(5, 'altmış iki'),
  // S6 — checklist
  c1: wt(6, 'rıhtı ölç'), c2: wt(6, 'ikiyle çarp'), c3: wt(6, 'basamağı ekle'), c4: wt(6, 'altmış ile'), c5: wt(6, 'merdiveni yeniden'),
};
const DURATION = T.total;

// ---------- SFX cues (read by render.js) ----------
const SFX = [];
const cue = (type, t) => SFX.push({ type, t: +t.toFixed(3) });
[TL.s1, TL.s2, TL.s3, TL.s6, TL.s7].forEach(t => cue('whoosh', t - 0.05));
cue('tick', 0.45); cue('tick', TL.r1); cue('tick', TL.r1 + 0.5); cue('tick', TL.b1); cue('pop', TL.range1);
cue('tick', TL.stride); cue('tick', TL.stride + 0.45); cue('pop', TL.stride2);
cue('tick', TL.r3); cue('tick', TL.b3); cue('buzz', TL.sum3);
cue('tick', TL.r4); cue('tick', TL.b4); cue('buzz', TL.sum4); cue('tick', TL.foot4);
cue('tick', TL.r5); cue('tick', TL.b5); cue('tick', TL.m5); cue('tick', TL.add5); cue('ding', TL.sum5);
[TL.c1, TL.c2, TL.c3, TL.c5].forEach(t => cue('tick', t));
cue('pop', TL.end);

// ---------- static defs: paper grain + hatch ----------
const grain = (() => {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960;
  const g = c.getContext('2d'), d = g.createImageData(540, 960);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.data.length; i += 4) { const v = 120 + rnd() * 135; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 16; }
  g.putImageData(d, 0, 0); return c.toDataURL();
})();
const DEFS = `<defs>
<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<rect width="14" height="14" fill="${C.bg}"/><line x1="0" y1="0" x2="0" y2="14" stroke="${C.ink}" stroke-width="1.6" opacity=".55"/></pattern>
<pattern id="hatchB" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
<rect width="10" height="10" fill="${C.badL}"/><line x1="0" y1="0" x2="0" y2="10" stroke="${C.bad}" stroke-width="2"/></pattern>
</defs>`;
const BG = `<rect width="1080" height="1920" fill="${C.bg}"/><image href="${grain}" width="1080" height="1920" preserveAspectRatio="none"/>`;

// ---------- primitives ----------
const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-family="${F}" font-size="${o.size || 40}" font-weight="${o.w || 500}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls || 0}" opacity="${o.op == null ? 1 : r1(o.op * 100) / 100}"${o.extra || ''}>${s}</text>`;
const poly = (a, o = {}) => `<polyline points="${pts(a)}" fill="none" stroke="${o.stroke || C.ink}" stroke-width="${o.sw || 4}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round" opacity="${o.op == null ? 1 : o.op}"${o.extra || ''}/>`;
function drawOn(a, p, o = {}) { // stroke a polyline progressively
  if (p <= 0) return '';
  const len = plen(a);
  return poly(a, { ...o, extra: ` stroke-dasharray="${r1(len)}" stroke-dashoffset="${r1(len * (1 - clamp(p)))}"` });
}
const tick = (x, y, sz = 11, col = C.ink) => `<line x1="${r1(x - sz)}" y1="${r1(y + sz)}" x2="${r1(x + sz)}" y2="${r1(y - sz)}" stroke="${col}" stroke-width="3"/>`;
function dimH(x1, x2, y, label, p, col = C.acc, below = false) {
  if (p <= 0) return '';
  const q = eOut(p), xm = (x1 + x2) / 2, xa = lerp(xm, x1, q), xb = lerp(xm, x2, q);
  return `<g opacity="${r1(Math.min(1, p * 3) * 100) / 100}"><line x1="${r1(xa)}" y1="${r1(y)}" x2="${r1(xb)}" y2="${r1(y)}" stroke="${col}" stroke-width="3"/>${tick(xa, y, 10, col)}${tick(xb, y, 10, col)}`
    + txt(xm, below ? y + 52 : y - 18, label, { size: 38, w: 700, fill: col, anchor: 'middle', op: P(p, .4, .6) }) + '</g>';
}
function dimV(x, y1, y2, label, p, col = C.acc, side = -1) {
  if (p <= 0) return '';
  const q = eOut(p), ym = (y1 + y2) / 2, ya = lerp(ym, y1, q), yb = lerp(ym, y2, q);
  return `<g opacity="${r1(Math.min(1, p * 3) * 100) / 100}"><line x1="${r1(x)}" y1="${r1(ya)}" x2="${r1(x)}" y2="${r1(yb)}" stroke="${col}" stroke-width="3"/>${tick(x, ya, 10, col)}${tick(x, yb, 10, col)}`
    + txt(x + side * 20, ym + 13, label, { size: 38, w: 700, fill: col, anchor: side < 0 ? 'end' : 'start', op: P(p, .4, .6) }) + '</g>';
}
function pill(x, y, label, col, colL, p, size = 40) {
  if (p <= 0) return '';
  const w = label.length * size * 0.62 + 44, h = size + 30, sc = back(p);
  return `<g transform="translate(${r1(x)},${r1(y)}) scale(${r1(sc * 100) / 100})" opacity="${r1(clamp(p * 2.5) * 100) / 100}">
<rect x="${r1(-w / 2)}" y="${r1(-h / 2)}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="${colL}" stroke="${col}" stroke-width="3"/>
${txt(0, size * 0.36, esc(label), { size, w: 700, fill: col, anchor: 'middle' })}</g>`;
}

// ---------- stair section ----------
// bottom-left nosing of first riser at (x0,y0). R,B in cm, s px/cm. Returns geometry.
function stairGeo(x0, y0, R, B, n, s) {
  const out = [[x0 - 90, y0], [x0, y0]];
  let x = x0, y = y0;
  for (let i = 0; i < n; i++) { y -= R * s; out.push([x, y]); x += B * s; out.push([x, y]); }
  const xEnd = x + 70; out.push([xEnd, y]);
  const yTop = y, th = 16 * s, m = R / B, off = th * Math.sqrt(1 + m * m);
  // underside: parallel to nosing line, offset by slab thickness
  const uy = xx => y0 - R * s - m * (xx - x0) + off;
  const xFloor = x0 + (off - R * s) / m;
  const xLand = Math.min(xEnd, x0 + ((n - 1) * R * s + off - th) / m); // where underside meets landing slab underside (yTop + th)
  const under = [[xEnd, yTop], [xEnd, yTop + th], [xLand, yTop + th], [xFloor, y0]];
  return { steps: out, under, xEnd, yTop, uy };
}
function stair(x0, y0, R, B, n, s, pDraw, pFill, op = 1) {
  const g = stairGeo(x0, y0, R, B, n, s);
  const solid = g.steps.slice(1).concat(g.under.slice(1));
  let o = `<g opacity="${r1(op * 100) / 100}">`;
  if (pFill > 0) o += `<polygon points="${pts(solid)}" fill="url(#hatch)" opacity="${r1(pFill * 100) / 100}"/>`;
  o += drawOn(g.steps, pDraw, { sw: 5 });
  o += drawOn(g.under, P(pDraw, .55, .45), { sw: 5 });
  // floor line
  o += drawOn([[x0 - 150, y0], [g.xEnd + 120, y0]], pDraw, { sw: 2.5, stroke: C.grey });
  return o + '</g>';
}
// side-view shoe on tread k (0-based), toe 2cm off the next riser
function shoe(x0, y0, R, B, s, k, p, warn) {
  if (p <= 0) return '';
  const ty = y0 - (k + 1) * R * s, tx1 = x0 + (k + 1) * B * s; // tread top y, next riser x
  const Lf = 26 * s, H = 8 * s, toe = tx1 - 2 * s, heel = toe - Lf, nose = x0 + k * B * s;
  const y = ty - lerp(40, 0, eOut(p));
  const path = `M${r1(heel)},${r1(y)} L${r1(toe - H * .6)},${r1(y)} Q${r1(toe)},${r1(y)} ${r1(toe)},${r1(y - H * .45)} Q${r1(toe - H * .2)},${r1(y - H)} ${r1(toe - Lf * .45)},${r1(y - H)} L${r1(heel + H * .2)},${r1(y - H * 1.15)} Q${r1(heel)},${r1(y - H * 1.1)} ${r1(heel)},${r1(y - H * .5)} Z`;
  let o = `<g opacity="${r1(clamp(p * 2) * 100) / 100}"><path d="${path}" fill="${C.bg}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`;
  if (warn > 0 && heel < nose) {
    o += `<rect x="${r1(heel)}" y="${r1(y - H * 1.15)}" width="${r1(nose - heel)}" height="${r1(H * 1.15)}" fill="url(#hatchB)" opacity="${r1(warn * 100) / 100}"/>`;
    o += `<line x1="${r1(nose)}" y1="${r1(y - H * 1.6)}" x2="${r1(nose)}" y2="${r1(ty + 30)}" stroke="${C.bad}" stroke-width="3" stroke-dasharray="8 8" opacity="${r1(warn * 100) / 100}"/>`;
    o += txt(heel - 18, y - H * 0.2, Math.round((nose - heel) / s) + ' cm boşta', { size: 32, w: 700, fill: C.bad, anchor: 'end', op: warn });
  }
  return o + '</g>';
}

// ---------- range bar 50..75 cm, band 60–64 ----------
function rangeBar(y, val, p, pMark, col) {
  if (p <= 0) return '';
  const xa = 170, xb = 910, v2x = v => lerp(xa, xb, (v - 50) / 25);
  let o = `<g opacity="${r1(p * 100) / 100}">`;
  o += `<line x1="${xa}" y1="${y}" x2="${r1(lerp(xa, xb, eOut(p)))}" y2="${y}" stroke="${C.grey}" stroke-width="3"/>`;
  o += `<rect x="${r1(v2x(60))}" y="${y - 16}" width="${r1(v2x(64) - v2x(60))}" height="32" rx="6" fill="${C.accL}" stroke="${C.acc}" stroke-width="2.5"/>`;
  for (const v of [50, 55, 60, 64, 70, 75]) {
    o += `<line x1="${r1(v2x(v))}" y1="${y - 10}" x2="${r1(v2x(v))}" y2="${y + 10}" stroke="${C.mid}" stroke-width="2.5"/>`;
    o += txt(v2x(v), y + 52, v, { size: 28, w: v === 60 || v === 64 ? 700 : 500, fill: v === 60 || v === 64 ? C.acc : C.mid, anchor: 'middle' });
  }
  if (pMark > 0 && val != null) {
    const x = v2x(clamp(val, 50, 75)), q = back(pMark);
    o += `<g transform="translate(${r1(x)},${y - 30}) scale(${r1(q * 100) / 100})"><path d="M0,0 L-16,-26 L16,-26 Z" fill="${col}"/></g>`;
  }
  return o + '</g>';
}

// ---------- footprints (plan) ----------
function foot(cx, cy, s, p, right) {
  if (p <= 0) return '';
  const q = back(p), dy = right ? 1 : -1;
  return `<g transform="translate(${r1(cx)},${r1(cy)}) scale(${r1(q * 100) / 100})" opacity="${r1(clamp(p * 2) * 100) / 100}">
<ellipse cx="0" cy="0" rx="${r1(11 * s)}" ry="${r1(4.2 * s)}" fill="${C.ink}"/>
<circle cx="${r1(13.5 * s)}" cy="${r1(-1.5 * s * dy)}" r="${r1(1.5 * s)}" fill="${C.ink}"/>
<circle cx="${r1(13.2 * s)}" cy="${r1(1.6 * s * dy)}" r="${r1(1.2 * s)}" fill="${C.ink}"/>
<circle cx="${r1(12.4 * s)}" cy="${r1(3.6 * s * dy)}" r="${r1(1 * s)}" fill="${C.ink}"/></g>`;
}

// ---------- headline per scene ----------
// each: [tStart, tEnd, tag, lines[[ [text,acc?], ... ]]]
const HEADS = [
  [TL.s0, TL.s1, 'KURAL', [[['Tek bir '], ['toplama', 1], [',']], [['rahat bir merdiven.']]]],
  [TL.s1, TL.s2, 'KURAL', [[['2a + b = '], ['60–64', 1], [' cm']]]],
  [TL.s2, TL.s3, 'NEDEN', [[['Bir adım ≈ '], ['63 cm', 1], ['.']]]],
  [TL.s3, TL.s4, 'SENİNKİ · 15 / 40', [[['Çok '], ['yayvan', 2], ['.']]]],
  [TL.s4, TL.s5, 'YA DA · 20 / 18', [[['Çok '], ['dik', 2], ['.']]]],
  [TL.s5, TL.s6, 'KONUT · 17 / 28', [[['Tam '], ['adımında', 3], ['.']]]],
  [TL.s6, TL.s7, 'KESİTTEN ÖNCE', [[['Ölç. Çarp. '], ['Ekle', 1], ['.']]]],
  [TL.s7, TL.end, 'PAYLAŞ', [[['Merdiven çizen'], []], [['arkadaşına '], ['gönder', 1], ['.']]]],
];
const accCol = k => [C.ink, C.acc, C.bad, C.good][k || 0];
function heads(t) {
  let o = '';
  for (const [a, b, tag, lines] of HEADS) {
    const pin = eOut(P(t, a, .45)), pout = P(t, b - .15, .3);
    if (pin <= 0 || pout >= 1) continue;
    const op = Math.min(pin, 1 - pout), dy = (1 - pin) * 26 - pout * 20;
    o += `<g opacity="${r1(op * 100) / 100}" transform="translate(0,${r1(dy)})">`;
    o += txt(90, 318, tag, { size: 28, w: 600, fill: C.mid, ls: 3 });
    lines.forEach((ln, i) => {
      const spans = ln.filter(x => x.length).map(([s, k]) => `<tspan fill="${accCol(k)}">${esc(s)}</tspan>`).join('');
      o += `<text x="90" y="${420 + i * 104}" font-family="${F}" font-size="92" font-weight="800" letter-spacing="-3" fill="${C.ink}">${spans}</text>`;
    });
    o += '</g>';
  }
  return o;
}

// ---------- subtitles ----------
const SUBS = [];
L.forEach(l => {
  const parts = l.text.match(/[^.,:?]+[.,:?]?/g).map(s => s.trim()).filter(Boolean);
  // merge tiny parts
  const segs = [];
  parts.forEach(p => { if (segs.length && (segs[segs.length - 1].length < 14 || p.length < 10) && segs[segs.length - 1].length + p.length < 44) segs[segs.length - 1] += ' ' + p; else segs.push(p); });
  const tot = segs.reduce((a, s) => a + s.length, 0);
  let acc = 0;
  segs.forEach(sg => { const a = l.s + (acc / tot) * (l.e - l.s); acc += sg.length; const b = l.s + (acc / tot) * (l.e - l.s); SUBS.push([a, b + .12, sg.replace(/[,:]$/, '')]); });
});
function subs(t) {
  const s = SUBS.find(([a, b]) => t >= a && t < b);
  if (!s) return '';
  const op = Math.min(P(t, s[0], .12), 1 - P(t, s[1] - .1, .1));
  return txt(540, 1640, esc(s[2]), { size: 40, w: 600, fill: C.ink, anchor: 'middle', op });
}

// ---------- chrome: brand + series + source ----------
function chrome(t) {
  const op = 1 - P(t, TL.end - .2, .35);
  let o = `<g opacity="${r1(op * 100) / 100}">`;
  o += `<rect x="90" y="150" width="232" height="66" rx="33" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`;
  o += logoMark(126, 183, 0.62, C.ink);
  o += txt(166, 197, 'planra', { size: 38, w: 700, ls: -1 });
  o += txt(990, 197, '30 SANİYEDE KURAL · NO. 01', { size: 24, w: 600, fill: C.mid, ls: 2, anchor: 'end' });
  o += `<line x1="90" y1="1530" x2="990" y2="1530" stroke="${C.rule}" stroke-width="2"/>`;
  o += txt(90, 1574, 'Blondel bağıntısı · Planlı Alanlar İmar Yönetmeliği: 2a + b = 60–64 cm', { size: 24, w: 500, fill: C.mid });
  return o + '</g>';
}
// simple plan-like mark: square room with door swing
function logoMark(cx, cy, sc, col) {
  return `<g transform="translate(${cx},${cy}) scale(${sc})"><rect x="-26" y="-26" width="52" height="52" fill="none" stroke="${col}" stroke-width="7"/>
<path d="M-26,26 L-26,-4 A30,30 0 0 1 4,26" fill="none" stroke="${col}" stroke-width="5"/><rect x="2" y="-26" width="24" height="24" fill="${col}"/></g>`;
}

// ---------- scenes ----------
const Y0 = 1245; // floor line for stair scenes
function sceneStair(t) {
  // one stair object shared across S0, S1, S3–S5, with tweened R, B, scale
  const states = [
    [TL.s0, { R: 17, B: 28, s: 6.4, n: 4 }],
    [TL.s1, { R: 17, B: 28, s: 8.4, n: 3 }],
    [TL.s3, { R: 15, B: 40, s: 5.0, n: 4 }],
    [TL.s4, { R: 20, B: 18, s: 5.0, n: 4 }],
    [TL.s5, { R: 17, B: 28, s: 5.0, n: 4 }],
  ];
  let st = states[0][1];
  for (let i = 1; i < states.length; i++) {
    const [ta, sb] = states[i], k = ease(P(t, ta, .7));
    if (t >= ta) st = { R: lerp(st.R, sb.R, k), B: lerp(st.B, sb.B, k), s: lerp(st.s, sb.s, k), n: k > .5 ? sb.n : st.n };
  }
  const { R, B, s, n } = st;
  const visA = vis(t, 0.05, TL.s2, .01, .35), visB = vis(t, TL.s3, TL.s6, .3, .4);
  const opv = t < TL.s2 + .3 ? visA : visB;
  if (opv <= 0) return '';
  const x0 = 540 - (n * B * s) / 2;
  const pDraw = t < TL.s2 ? ease(P(t, .2, 1.6)) : ease(P(t, TL.s3, 1.0));
  const pFill = t < TL.s2 ? P(t, 1.5, .6) : P(t, TL.s3 + .6, .5);
  let o = stair(x0, Y0, R, B, n, s, pDraw, pFill, opv);
  const stepTop = k => Y0 - (k + 1) * R * s, rx = k => x0 + k * B * s;

  // S1: highlight two risers + one tread
  if (t >= TL.s1 - .1 && t < TL.s2 + .3) {
    const op = vis(t, TL.s1, TL.s2, .2, .3);
    const pa = eOut(P(t, TL.r1, .4)), pb = eOut(P(t, TL.r1 + .5, .4)), pc = eOut(P(t, TL.b1, .5));
    o += `<g opacity="${r1(op * 100) / 100}">`;
    o += drawOn([[rx(0), Y0], [rx(0), stepTop(0)]], pa, { stroke: C.acc, sw: 12 });
    o += drawOn([[rx(1), stepTop(0)], [rx(1), stepTop(1)]], pb, { stroke: C.acc, sw: 12 });
    o += drawOn([[rx(0), stepTop(0)], [rx(1), stepTop(0)]], pc, { stroke: C.acc, sw: 12 });
    o += dimV(rx(0) - 46, Y0, stepTop(0), 'a', pa, C.acc, -1);
    o += dimV(rx(1) - 46, stepTop(0), stepTop(1), 'a', pb, C.acc, -1);
    o += dimH(rx(0), rx(1), Y0 + 60, 'b', pc, C.acc, true);
    o += '</g>';
    // formula strip
    const pf = P(t, TL.range1, .5);
    o += rangeBar(1455, null, pf * op, 0, C.acc);
  }

  // S3–S5: dims, shoe, sum, range
  if (t >= TL.s3) {
    const sc = t < TL.s4 ? 3 : t < TL.s5 ? 4 : 5;
    const ta = sc === 3 ? [TL.r3, TL.b3, TL.sum3] : sc === 4 ? [TL.r4, TL.b4, TL.sum4] : [TL.r5, TL.b5, TL.sum5];
    const tS = [0, 0, 0, TL.s3, TL.s4, TL.s5][sc];
    const op = vis(t, tS, sc === 5 ? TL.s6 : 99, .3, .35);
    const Ri = Math.round(R), Bi = Math.round(B), sum = 2 * Ri + Bi;
    const ok = sum >= 60 && sum <= 64, col = ok ? C.good : C.bad, colL = ok ? C.goodL : C.badL;
    const pR = sc === 3 ? P(t, ta[0], .4) : 1, pB = sc === 3 ? P(t, ta[1], .4) : 1;
    o += `<g opacity="${r1(op * 100) / 100}">`;
    o += dimV(rx(0) - 46, Y0, stepTop(0), 'a ' + Ri, pR);
    o += dimH(rx(1), rx(2), stepTop(1) - 44, 'b ' + Bi, pB);
    // shoe on tread 2
    const pShoe = sc === 3 ? P(t, ta[1] + .3, .5) : 1, warn = sc === 4 ? P(t, TL.foot4, .4) : 0;
    o += shoe(x0, Y0, R, B, s, 2, pShoe, warn);
    // equation
    const pE1 = P(t, sc === 5 ? TL.m5 : ta[0] + .2, .3), pE2 = P(t, sc === 5 ? TL.add5 : ta[1] + .2, .3), pE3 = P(t, ta[2], .35);
    const y = 1370;
    o += txt(90, y, `2 × ${Ri}`, { size: 56, w: 700, op: pE1 });
    o += txt(300, y, `+ ${Bi}`, { size: 56, w: 700, op: pE2 });
    o += txt(470, y, '=', { size: 56, w: 700, op: pE3 });
    o += pill(620, y - 20, sum + ' cm', col, colL, P(t, ta[2], .45), 50);
    o += txt(780, y, ok ? '✓' : '✕', { size: 64, w: 800, fill: col, op: P(t, ta[2] + .35, .3) });
    o += rangeBar(1455, sum, Math.max(pE3, sc > 3 ? 1 : 0), P(t, ta[2] + .1, .4), col);
    o += '</g>';
  }
  return o;
}

function sceneStride(t) {
  const op = vis(t, TL.s2, TL.s3, .3, .3);
  if (op <= 0) return '';
  const s = 7, y = 1060, xa = 540 - 31.5 * s, xb = 540 + 31.5 * s;
  let o = `<g opacity="${r1(op * 100) / 100}">`;
  o += drawOn([[110, y + 170], [970, y + 170]], P(t, TL.s2, .6), { stroke: C.grey, sw: 2.5 });
  // heel-to-heel stride dimension
  o += foot(xa + 11 * s, y + 60, s, P(t, TL.stride, .4), false);
  o += foot(xb + 11 * s, y - 60, s, P(t, TL.stride + .45, .4), true);
  const pd = P(t, TL.stride2 - .2, .5);
  o += `<g opacity="${r1(pd * 100) / 100}"><line x1="${xa}" y1="${y - 150}" x2="${xa}" y2="${y + 110}" stroke="${C.acc}" stroke-width="2" stroke-dasharray="6 8"/><line x1="${xb}" y1="${y - 150}" x2="${xb}" y2="${y + 110}" stroke="${C.acc}" stroke-width="2" stroke-dasharray="6 8"/></g>`;
  o += dimH(xa, xb, y - 150, '≈ 63 cm', pd);
  // stride arc
  const pa = P(t, TL.stride + .45, .6);
  const arc = []; for (let i = 0; i <= 30; i++) { const u = i / 30; arc.push([lerp(xa, xb, u) + 11 * s, lerp(y + 20, y - 100, u) - Math.sin(u * Math.PI) * 140]); }
  o += drawOn(arc, pa, { stroke: C.acc, sw: 3 });
  o += txt(540, y + 240, 'PLAN · DÜZ ZEMİNDE BİR ADIM', { size: 26, w: 600, fill: C.mid, ls: 3, anchor: 'middle', op: P(t, TL.s2 + .3, .4) });
  return o + '</g>';
}

function sceneList(t) {
  const op = vis(t, TL.s6, TL.s7, .3, .3);
  if (op <= 0) return '';
  const items = [
    [TL.c1, '1', 'Rıhtı ölç', 'a = 17'],
    [TL.c2, '2', 'İkiyle çarp', '2a = 34'],
    [TL.c3, '3', 'Basamağı ekle', '2a + b = 62'],
  ];
  let o = `<g opacity="${r1(op * 100) / 100}">`;
  items.forEach(([ta, n, label, val], i) => {
    const p = eOut(P(t, ta, .4)), y = 760 + i * 170;
    o += `<g opacity="${r1(p * 100) / 100}" transform="translate(${r1((1 - p) * -30)},0)">`;
    o += `<circle cx="140" cy="${y}" r="44" fill="${C.acc}"/>` + txt(140, y + 16, n, { size: 46, w: 800, fill: '#fff', anchor: 'middle' });
    o += txt(214, y + 18, label, { size: 58, w: 700 });
    o += txt(990, y + 16, val, { size: 44, w: 600, fill: C.acc, anchor: 'end' });
    o += `<line x1="214" y1="${y + 70}" x2="990" y2="${y + 70}" stroke="${C.rule}" stroke-width="2"/></g>`;
  });
  const p4 = eOut(P(t, TL.c4, .4)), p5 = P(t, TL.c5, .4);
  o += `<g opacity="${r1(p4 * 100) / 100}"><rect x="90" y="1250" width="900" height="170" rx="24" fill="${C.badL}" stroke="${C.bad}" stroke-width="3"/>`;
  o += txt(130, 1320, '60–64 değil mi?', { size: 46, w: 700, fill: C.bad });
  o += txt(130, 1385, '→ Merdiveni yeniden böl.', { size: 46, w: 700, fill: C.ink, op: p5 });
  return o + '</g></g>';
}

function sceneCTA(t) {
  const op = vis(t, TL.s7, TL.end, .3, .25);
  if (op <= 0) return '';
  const p = eOut(P(t, TL.s7 + .2, .6));
  // paper-plane line drawing flying across
  const fx = lerp(260, 820, ease(P(t, TL.s7 + .2, 1.8))), fy = lerp(1180, 900, ease(P(t, TL.s7 + .2, 1.8)));
  let o = `<g opacity="${r1(op * 100) / 100}">`;
  const trail = []; for (let i = 0; i <= 24; i++) { const u = i / 24; trail.push([lerp(150, fx, u), lerp(1260, fy, u) + Math.sin(u * Math.PI * 2) * 40]); }
  o += poly(trail, { stroke: C.acc, sw: 3, extra: ' stroke-dasharray="10 12"' });
  o += `<g transform="translate(${r1(fx)},${r1(fy)}) rotate(-28) scale(${r1(back(p) * 100) / 100})"><path d="M-70,-10 L70,-40 L-10,40 L-20,10 Z M-20,10 L70,-40" fill="${C.bg}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/></g>`;
  return o + '</g>';
}

function endCard(t) {
  const p = P(t, TL.end, .6);
  if (p <= 0) return '';
  const q = eOut(p);
  let o = `<g opacity="${r1(q * 100) / 100}">`;
  o += logoMark(540, 880, lerp(2.2, 2.6, q), C.ink);
  o += txt(540, 1080, 'planra', { size: 120, w: 800, ls: -4, anchor: 'middle' });
  o += txt(540, 1150, 'Kaydet, bir sonraki kesitinde dene.', { size: 34, w: 500, fill: C.mid, anchor: 'middle', op: P(t, TL.end + .4, .5) });
  return o + '</g>';
}

function renderAt(t) {
  svg.innerHTML = DEFS + BG + chrome(t) + heads(t) + sceneStair(t) + sceneStride(t) + sceneList(t) + sceneCTA(t) + endCard(t) + subs(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SFX = SFX;
renderAt(0);
})();
