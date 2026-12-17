const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const covers=JSON.parse(fs.readFileSync(path.join(__dirname,'covers.json')));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const c of covers){await p.goto('file://'+path.join(__dirname,'cover.html'));await p.evaluate(()=>document.fonts.ready);
await p.evaluate(c=>setCover(c),c);await p.waitForTimeout(100);
await p.screenshot({path:path.join(__dirname,'..','out',c.id+'.png')});}
await b.close();})();
