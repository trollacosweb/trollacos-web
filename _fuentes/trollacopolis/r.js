const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1600,height:1100}});
await p.goto('file://'+__dirname+'/mapa.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'mapa-trollacopolis.png'});await b.close()})();
