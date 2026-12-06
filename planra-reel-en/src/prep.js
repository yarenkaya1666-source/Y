// Build timing.js: per-line timings + speech bounds from the voiceover PCM.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const FPS = 30, END_CARD = 2.6;
const lines = [
 ["A stair can fit the floor height perfectly, and still feel wrong under your feet.",0,5.146122],
 ["In 1675, François Blondel tied every step to the human stride. Two risers, plus one tread, should make one easy step: about sixty-three centimetres.",5.146122,12.277551],
 ["Yours: fifteen centimetre risers, forty centimetre treads. That's seventy. Too long for one stride, too short for two.",17.423673,9.717551],
 ["Twenty and eighteen? Fifty-eight. Steep, and your heel hangs off the edge.",27.141224,6.034286],
 ["Seventeen and twenty-eight makes sixty-two. A stride your body already knows.",33.17551,6.034286],
 ["Before your next section: double the riser, add the tread. Outside sixty to sixty-four? Re-divide the flight.",39.209796,8.045714],
 ["Save this for your next stair detail.",47.25551,2.507755],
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
