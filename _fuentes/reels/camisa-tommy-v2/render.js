const {chromium}=require('playwright');const fs=require('fs');
const [out,fps,dur,fin]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
(async()=>{const br=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:720,height:1280}});
 await p.goto('file://'+__dirname+'/capa.html');await p.evaluate(async()=>{await document.fonts.load('26px Righteous');await document.fonts.load('17px PS');await document.fonts.load('40px VT')});await p.waitForTimeout(400);
 const n=Math.ceil(+dur*+fps);
 for(let i=0;i<n;i++){const d=await p.evaluate(([t,f])=>frame(t,f),[i/ +fps,fin=='1']);fs.writeFileSync(`${out}/${String(i).padStart(5,'0')}.png`,Buffer.from(d.split(',')[1],'base64'))}
 await br.close()})();
