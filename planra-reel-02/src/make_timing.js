// Estimated timing (no voiceover yet): 15.5 chars/s + 0.35 s per line.
const fs = require('fs'), lines = require('./script.js');
let t = 0; const L = lines.map(text => { const d = text.length / 15.5 + .35, o = { text, start: +t.toFixed(3), end: +(t + d).toFixed(3), s: +(t + .07).toFixed(3), e: +(t + d - .3).toFixed(3) }; t += d; return o; });
const T = { fps: 30, voice: +t.toFixed(3), total: +(t + 2.6).toFixed(3), lines: L, estimated: true };
fs.writeFileSync(__dirname + '/timing.js', 'window.TIMING=' + JSON.stringify(T) + ';');
console.log('chars', lines.join(' ').length, 'voice', T.voice, 'total', T.total);
