const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1400,height:1400}});
for(const [q,o] of [['','audio-01-linares.jpg'],['?serie=1','portada-serie.jpg']]){await p.goto('file://'+__dirname+'/p.html'+q);await p.waitForTimeout(400);await p.screenshot({path:o,type:'jpeg',quality:92});}
await b.close()})();
