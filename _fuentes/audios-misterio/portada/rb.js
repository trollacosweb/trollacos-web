const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:2560,height:1440}});
await p.goto('file://'+__dirname+'/b.html');await p.waitForTimeout(400);await p.screenshot({path:'banner-youtube.jpg',type:'jpeg',quality:90});await b.close()})();
