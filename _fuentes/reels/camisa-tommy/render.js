const {chromium}=require('playwright');const fs=require('fs');
const [out,a,b,lista]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
(async()=>{const br=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+__dirname+'/escena.html');await p.evaluate(()=>document.fonts.ready);await p.evaluate(async()=>{await document.fonts.load('90px Righteous');await document.fonts.load('54px VT');await document.fonts.load('40px PS')});await p.waitForTimeout(400);
 const ts=lista?lista.split(',').map(Number):[...Array(+b-+a).keys()].map(i=>(i+ +a)/30);
 for(let i=0;i<ts.length;i++){const d=await p.evaluate(t=>frame(t),ts[i]);
  fs.writeFileSync(`${out}/${String(lista?i:i+ +a).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
 await br.close()})();
