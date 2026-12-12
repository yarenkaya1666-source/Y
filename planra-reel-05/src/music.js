// Synthesize a soft lo-fi bed (pads + gentle kick/hat) -> assets/music.wav
const fs = require('fs'), path = require('path');
const dur = +process.argv[2] || 56, SR = 44100, N = Math.ceil(dur * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const bar = 3.0, beat = bar / 4; // 80 bpm
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]; // Fmaj7 Em7 Dm7 Cmaj7
let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
for (let c = 0; c * bar < dur; c++) {
  const ch = chords[c % 4], t0 = c * bar, len = bar + 0.6;
  ch.concat([ch[0] - 12]).forEach((m, k) => {
    const f = mtof(m), det = 1 + (k % 2 ? 0.0025 : -0.0025);
    for (let i = Math.floor(t0 * SR); i < Math.min(N, (t0 + len) * SR); i++) {
      const t = i / SR - t0, env = Math.min(1, t / 0.5) * Math.min(1, (len - t) / 0.7);
      const v = 0.035 * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * det * t));
      L[i] += v * (k % 2 ? 0.8 : 1); R[i] += v * (k % 2 ? 1 : 0.8);
    }
  });
}
for (let b = 0; b * beat < dur; b++) {
  const t0 = b * beat, i0 = Math.floor(t0 * SR);
  if (b % 4 === 0 || b % 4 === 2) for (let i = 0; i < 0.35 * SR && i0 + i < N; i++) { const t = i / SR, v = 0.22 * Math.sin(2 * Math.PI * (55 + 60 * Math.exp(-t * 30)) * t) * Math.exp(-t * 9); L[i0 + i] += v; R[i0 + i] += v; }
  const h0 = Math.floor((t0 + beat / 2) * SR);
  let lp = 0; for (let i = 0; i < 0.06 * SR && h0 + i < N; i++) { const n = rnd(); const hp = n - lp; lp = n; const v = 0.03 * hp * Math.exp(-i / SR * 70); L[h0 + i] += v; R[h0 + i] += v * 0.9; }
}
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4); }
fs.writeFileSync(path.join(__dirname, '../assets/music.wav'), buf);
console.log('music', dur);
