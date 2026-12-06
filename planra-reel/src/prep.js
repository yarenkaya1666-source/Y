// Build timing.js: per-line timings + speech bounds from the voiceover PCM.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const FPS = 30, END_CARD = 2.6;
const lines = [
 ["Bir merdivenin rahat olup olmadığını, tek bir toplama söyler.",0,3.866122],
 ["İki rıht yüksekliği, artı bir basamak genişliği. Sonuç, altmış ile altmış dört santim arasında olmalı.",3.866122,7.549388],
 ["Çünkü bu, düz zeminde ortalama bir insan adımı.",11.41551,3.552653],
 ["Seninki: on beş santim rıht, kırk santim basamak. Toplam yetmiş. Her basamakta adımın kısa kalır.",14.968163,7.967347],
 ["Ya da yirmi santim rıht, on sekiz santim basamak. Toplam elli sekiz. Dik, ve ayak basamağa sığmaz.",22.93551,8.045714],
 ["Konut için rahat olanı: on yedi santim rıht, yirmi sekiz santim basamak. İki kere on yedi, otuz dört. Artı yirmi sekiz, altmış iki.",30.981224,9.795918],
 ["Bir sonraki kesitinden önce: rıhtı ölç, ikiyle çarp, basamağı ekle. Altmış ile altmış dört arasında değilse, merdiveni yeniden böl.",40.777143,9.952653],
 ["Bunu, merdiven çizen arkadaşına gönder.",50.729796,2.507755],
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
