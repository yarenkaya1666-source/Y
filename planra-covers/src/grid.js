const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const ids=JSON.parse(fs.readFileSync(path.join(__dirname,'covers.json'))).map(c=>c.id).slice(0,9);
const cells=ids.map(i=>`<div style="width:360px;height:480px;background:url(../out/${i}.png) center/360px 640px"></div>`).join('');
fs.writeFileSync(path.join(__dirname,'grid.html'),`<body style="margin:0;display:grid;grid-template-columns:repeat(3,360px);gap:3px;background:#fff;width:1086px">${cells}</body>`);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1086,height:1446},deviceScaleFactor:1});
await p.goto('file://'+path.join(__dirname,'grid.html'));await p.waitForTimeout(300);
await p.screenshot({path:path.join(__dirname,'..','out','_grid-preview.png')});await b.close();})();
