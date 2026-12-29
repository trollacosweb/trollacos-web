{
const cv=document.getElementById('mapa'),x=cv.getContext('2d'),W=1000,H=640;
const B={carcel:[95,85,'Cárcel','#6b6f7a'],comisaria:[360,135,'Comisaría','#2f6fd6'],oficinas:[500,135,'Oficinas','#8a7cff'],bomberos:[640,135,'Bomberos','#d63b2f'],
 mant:[300,245,'Mantenimiento','#e88b2c'],ayto:[500,250,'Ayuntamiento','#d9b25a'],salud:[700,245,'Centro de salud','#e8e8f0'],
 tienda:[290,355,'Tiendas','#ff8ad8'],plaza:[500,350,'Plaza','#7a6a8f'],gym:[710,355,'Gimnasio','#29c6a8'],
 bar:[400,440,'Bar del Néctar de Grog','#c9782b'],rest:[600,440,'Restaurante','#c94a5a'],
 granja:[880,160,'Granja','#b8442f'],barrio:[125,345,'Barrio de Glitch','#6a2a9a'],garito:[75,300,'Garito','#4b1a6e'],lab:[175,395,'Lab. Glitchina','#3a1a55'],
 playa:[840,515,'Playa','#e9cf8a']};
const OBRA={comis:[318,105],parque:[440,520],parque2:[560,520],depu:[470,585],negocio:[780,300],bomb:[690,105],salud:[760,215],limpia:[255,215]};
const SOLAR=Object.values(B).map(b=>[b[0],b[1]]).concat(Object.values(OBRA));
const CASAS=[];for(let yy=40;yy<=480&&CASAS.length<34;yy+=44)for(let xx=250;xx<=690&&CASAS.length<34;xx+=44){if(SOLAR.every(([a,b])=>Math.abs(a-xx)>48||Math.abs(b-yy)>40))CASAS.push([xx,yy])}
const COL={policia:'#2f6fd6',bomberos:'#e8372b',sanidad:'#f4f4ff',mant:'#ff9a2e',secuaz:'#a64dff',bar:'#ffd23f',rest:'#ff6b81',gym:'#29e0b8',tienda:'#ff8ad8',oficina:'#9aa6ff',granja:'#8bd16a',parado:'#b9add9'};
function luz(C){const h=C.hora+(window._frac||0);return h<6||h>=21?1:h<8?1-(h-6)/2:h>=19?(h-19)/2:0} // 1 = noche
function destino(v){if(v.lugar==='casa'){const c=CASAS[v.casa]||[500,300];return[c[0],c[1]+12]}const b=B[v.lugar]||B.plaza;const a=v.id*2.399,r=16+(v.id%4)*7;return[b[0]+Math.cos(a)*r,b[1]+18+Math.sin(a)*r*.5]}
function casa(px,py,col,n,iluminada){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px-13,py+9,28,5);x.fillStyle='#e6d3b3';x.fillRect(px-12,py-6,24,16);x.fillStyle=col;x.beginPath();x.moveTo(px-15,py-5);x.lineTo(px,py-17);x.lineTo(px+15,py-5);x.fill();
 x.fillStyle=n>.4&&iluminada?'#ffd66b':'#3a3550';x.fillRect(px-7,py-1,5,5);x.fillRect(px+3,py-1,5,5)}
function edificio(k,n,C){const [px,py,nom,col]=B[k];if(k==='plaza'||k==='barrio'||k==='playa')return;
 const w=k==='ayto'?70:k==='granja'?52:48,h=k==='ayto'?44:34;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(px-w/2+4,py+h/2-2,w,6);
 x.fillStyle=col;x.fillRect(px-w/2,py-h/2,w,h);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px-w/2,py-h/2,w,7);
 for(let i=0;i<3;i++){x.fillStyle=n>.4?(k==='lab'?'#f7ff3c':'#ffd66b'):'#2b2540';x.fillRect(px-w/2+7+i*(w-14)/3,py-4,8,9)}
 if(k==='carcel'){x.fillStyle='#2b2d33';for(let i=0;i<6;i++)x.fillRect(px-22+i*8,py-17,2,34)}
 if(k==='lab'){for(let i=0;i<4;i++){x.fillStyle='#f7ff3c';x.shadowColor='#f7ff3c';x.shadowBlur=12;x.fillRect(px-14+i*8,py-28,4,11)}x.shadowBlur=0}
 if(n>.4&&['bar','garito','rest','gym','tienda'].includes(k)){x.strokeStyle=k==='garito'?'#ff2bd6':'#1ff2ff';x.lineWidth=3;x.shadowColor=x.strokeStyle;x.shadowBlur=14;x.strokeRect(px-w/2-3,py-h/2-3,w+6,h+6);x.shadowBlur=0}
 x.font='bold 12px Rajdhani,sans-serif';x.textAlign='center';x.fillStyle='rgba(7,2,26,.75)';const tw=x.measureText(nom).width+8;x.fillRect(px-tw/2,py+h/2+3,tw,15);x.fillStyle='#fff';x.fillText(nom,px,py+h/2+14)}
function fuego(px,py,t){for(let i=0;i<6;i++){x.fillStyle=i%2?'#ffd23f':'#ff5a2b';const fy=Math.sin(t*9+i)*4;x.fillRect(px-14+i*5,py-24-fy-(i%3)*5,6,12+fy)}}
function pintaMapa(C,t){
 const n=luz(C),contam=C.contam/100;
 // suelo: zonas
 x.fillStyle='#3f7d45';x.fillRect(0,0,W,H);
 x.fillStyle='#4d8f4f';for(let i=0;i<120;i++){x.fillRect((i*137)%W,(i*71)%480,3,3)}
 x.fillStyle='#5b6e3a';x.fillRect(720,20,270,190);x.fillStyle='#d8b84a';for(let i=0;i<4;i++)x.fillRect(730+i*62,30,52,80);x.fillStyle='#7fae4a';x.fillRect(730,120,120,60);
 // molino
 x.fillStyle='#ddd';x.fillRect(955,70,14,40);x.save();x.translate(962,70);x.rotate(t*.8);x.fillStyle='#f4f0e6';for(let i=0;i<4;i++){x.rotate(Math.PI/2);x.fillRect(-2,0,4,26)}x.restore();
 // barrio de Glitch
 x.fillStyle='#2b1640';x.fillRect(10,225,235,235);x.strokeStyle='#ff2bd6';x.globalAlpha=.4;x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(20+i*45,230);x.lineTo(40+i*45,455);x.stroke()}x.globalAlpha=1;
 // cárcel
 x.fillStyle='#55585f';x.fillRect(30,30,135,110);x.strokeStyle='#888';x.lineWidth=3;x.strokeRect(30,30,135,110);
 // caminos
 x.strokeStyle='#c8b48a';x.lineWidth=14;x.beginPath();x.moveTo(140,345);x.lineTo(860,345);x.moveTo(500,60);x.lineTo(500,480);x.moveTo(500,480);x.lineTo(840,500);x.stroke();
 // lago
 const tox=`rgb(${60+80*contam|0},${200+40*contam|0},${40})`;x.fillStyle=tox;x.beginPath();x.ellipse(250,600,330,85,0,0,7);x.fill();
 x.fillStyle='#2f7fd6';x.beginPath();x.ellipse(720,605,330,80,0,0,7);x.fill();
 x.fillStyle='#e9cf8a';x.beginPath();x.ellipse(860,520,120,26,0,0,7);x.fill();
 for(let i=0;i<5;i++){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(560+i*70+Math.sin(t+i)*6,600+(i%2)*14,22,2)}
 for(let i=0;i<4;i++){x.fillStyle='rgba(247,255,60,.6)';x.beginPath();x.arc(160+i*60,590+Math.sin(t*2+i)*6,4+contam*4,0,7);x.fill()}
 x.fillStyle='#7a5a3a';x.fillRect(700,520,70,8); // muelle
 x.fillStyle='#4a4a4a';x.fillRect(40,505,40,40);x.fillStyle='#777';x.fillRect(80,525,50,10); // fábrica de Glitch
 for(let i=0;i<3;i++){x.fillStyle=`rgba(140,255,90,${.35-i*.1})`;x.beginPath();x.arc(55+i*6,490-i*18-(t*20%18),10+i*4,0,7);x.fill()}
 // fuente de la plaza
 x.fillStyle='#8a7fa6';x.beginPath();x.arc(500,350,26,0,7);x.fill();x.fillStyle='#1ff2ff';x.beginPath();x.arc(500,350,18,0,7);x.fill();
 // casas
 CASAS.forEach(([px,py],i)=>casa(px,py,['#c0392b','#2e6fb7','#8e44ad','#d35400'][i%4],n,(i*7)%3));
 // obras construidas
 for(const e of C.edif){const p=OBRA[e.id];if(!p)continue;const [px,py]=p;
  if(e.id.startsWith('parque')){x.fillStyle='#2f8f3f';x.fillRect(px-30,py-18,60,36);x.fillStyle='#1f6a2c';for(let i=0;i<4;i++){x.beginPath();x.arc(px-20+i*13,py-4+(i%2)*8,7,0,7);x.fill()}}
  else{x.fillStyle=e.id==='depu'?'#3fa3c6':'#b39ddb';x.fillRect(px-20,py-14,40,28);x.fillStyle='#ffd23f';x.fillRect(px-20,py-14,40,5)}}
 for(const k in B)edificio(k,n,C);
 if(C.fuego){const f=C.fuego;const p=f.sitio==='casa'?CASAS[f.casa]:B[f.sitio];if(p)fuego(p[0],p[1],t)}
 // vecinos
 for(const v of C.V){const [tx,ty]=destino(v);if(v._x==null){v._x=tx;v._y=ty}v._x+=(tx-v._x)*.08;v._y+=(ty-v._y)*.08;
  const px=Math.round(v._x),py=Math.round(v._y),col=COL[v.oficio]||'#ddd';
  if(v.lugar==='casa'&&n>.5&&Math.hypot(tx-v._x,ty-v._y)<2)continue; // dentro de casa durmiendo
  x.fillStyle='rgba(0,0,0,.3)';x.fillRect(px-4,py+8,9,3);x.fillStyle=col;x.fillRect(px-3,py,7,8);x.fillStyle='#f1c9a5';x.fillRect(px-3,py-6,7,6);
  if(v.orden==='glitch'&&!v.secuaz){x.fillStyle='#a64dff';x.fillRect(px-3,py-7,7,2)}}
 // noche
 if(n>0){x.fillStyle=`rgba(18,4,52,${n*.55})`;x.fillRect(0,0,W,H);
  for(const [lx,ly,c] of [[440,330,'#ff2bd6'],[560,330,'#1ff2ff'],[440,380,'#1ff2ff'],[560,380,'#ff2bd6'],[300,345,'#ff2bd6'],[700,345,'#1ff2ff'],[500,200,'#ff2bd6'],[500,460,'#1ff2ff']]){
   const g=x.createRadialGradient(lx,ly,0,lx,ly,40);g.addColorStop(0,c+'aa');g.addColorStop(1,c+'00');x.globalAlpha=n;x.fillStyle=g;x.fillRect(lx-40,ly-40,80,80);x.globalAlpha=1}}
}
window.pintaMapa=pintaMapa;
}
