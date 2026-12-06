// Build timing.js: per-line timings + speech bounds from the voiceover PCM.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const FPS = 30, END_CARD = 2.6;
const lines = [
 ["A stair can fit the floor height perfectly, and still feel wrong under your feet.",0.000000,4.619804],
 ["In 1675, François Blondel tied every step to the human stride. Two risers, plus one tread, should make one easy step: about sixty-three centimetres.",4.619804,10.255480],
 ["Yours: fifteen centimetre risers, forty centimetre treads. That's seventy. Too long for one stride, too short for two.",14.875283,7.885109],
 ["Twenty and eighteen? Fifty-eight. Steep, and your heel hangs off the edge.",22.760393,5.297052],
 ["Seventeen and twenty-eight makes sixty-two. A stride your body already knows.",28.057445,4.764928],
 ["Before your next section: double the riser, add the tread. Outside sixty to sixty-four? Re-divide the flight.",32.822373,6.554800],
 ["Save this for your next stair detail.",39.377173,2.249433],
];
const buf = fs.readFileSync(path.join(root,'assets/voice.pcm'));
const pcm = new Int16Array(buf.buffer, buf.byteOffset, buf.length/2);
const SR = 16000, total = pcm.length/SR;
const nF = Math.ceil(total*FPS)+2;
let env = [];
for (let f=0; f<nF; f++){
  const a = Math.floor(f/FPS*SR), b = Math.min(pcm.length, Math.floor((f+1)/FPS*SR));
  let s=0; for (let i=a;i<b;i++) s+=pcm[i]*pcm[i];
  env.push(b>a? Math.sqrt(s/(b-a))/32768 : 0);
}
const mx = Math.max(...env); env = env.map(v=>Math.min(1, v/(mx*0.6)));
const out = lines.map(([text,start,dur])=>{
  const f0=Math.floor(start*FPS), f1=Math.min(nF-1, Math.floor((start+dur)*FPS));
  let s=f0, e=f1;
  while (s<f1 && env[s]<0.06) s++;
  while (e>s && env[e]<0.06) e--;
  return {text, start, end:start+dur, s:+(s/FPS).toFixed(3), e:+((e+1)/FPS).toFixed(3)};
});
fs.writeFileSync(path.join(__dirname,'timing.js'),
 'window.TIMING='+JSON.stringify({fps:FPS,voice:+total.toFixed(3),total:+(total+END_CARD).toFixed(3),lines:out})+';');
console.log(out.map(l=>`${l.start.toFixed(2)} speech ${l.s.toFixed(2)}-${l.e.toFixed(2)}`).join('\n'), '\ntotal', total);
