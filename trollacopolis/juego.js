// Trollacópolis · cliente del mapa (fase 1: la ciudad vive sola y el alcalde decide)
(function(){
'use strict';
const API='/api/trollacopolis.php',W0=1344,H0=752;
const $=id=>document.getElementById(id);
const cv=$('juego'),x=cv.getContext('2d');
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// --- lugares del mapa (coordenadas sobre la imagen de 1344×752) ---
const L={carcel:[222,70,'Cárcel'],comisaria:[350,118,'Comisaría'],salud:[540,205,'Centro de salud'],oficinas:[545,328,'Oficinas'],
 ayto:[722,268,'Ayuntamiento'],plaza:[703,372,'Plaza'],tienda:[698,425,'Mercado y tiendas'],bar:[893,340,'Taberna del Néctar de Grog'],
 bomberos:[390,420,'Bomberos'],mant:[563,482,'Mantenimiento'],rest:[942,450,'Restaurante'],gym:[1210,400,'Gimnasio'],
 granja:[1180,190,'Granja'],barrio:[185,380,'Barrio de Glitch'],garito:[203,430,'Garito de Glitch'],lab:[155,305,'Laboratorio de Glitchina'],
 fabrica:[112,595,'Fábrica de Glitch'],muelle:[1040,555,'Muelle'],playa:[1170,632,'Playa'],oficinas2:[0,0,'']};
const CASAS=[[480,185],[610,175],[830,215],[1000,255],[1150,305],[1255,385],[1100,425],[985,405],[865,425],[785,470],[450,470],[330,470],
 [300,385],[420,255],[645,190],[1080,520],[950,515],[1180,465],[700,515],[560,535],[380,520],[1000,190],[860,165],[760,135]];
const HACE={casa:'En casa',carcel:'En la cárcel 😬',comisaria:'Currando en la comisaría',salud:'En el centro de salud',oficinas:'Currando en las oficinas',
 plaza:'Dando una vuelta por la plaza',tienda:'De tiendas',bar:'En la taberna con un Néctar de Grog',bomberos:'De guardia en el parque de bomberos',
 mant:'Limpiando las calles',rest:'Comiendo en el restaurante',gym:'Sudando en el gimnasio',granja:'Trabajando en la granja',barrio:'En el barrio de Glitch… ojo',playa:'En la playa del lago'};
const OFICIO={policia:'Policía',mant:'Mantenimiento',bomberos:'Bombero/a',sanidad:'Sanitario/a',bar:'Camarero/a',rest:'Cocinero/a',gym:'Monitor/a',tienda:'Dependiente/a',oficina:'Oficinista',granja:'Granjero/a',parado:'En el paro',secuaz:'Secuaz de Glitch'};
const COL={policia:'#2f6fd6',bomberos:'#e8372b',sanidad:'#f4f4ff',mant:'#ff9a2e',secuaz:'#8b2fd6',bar:'#c58a2a',rest:'#d94f6a',gym:'#25b89c',tienda:'#e06ab8',oficina:'#6c7ae0',granja:'#6aa84f',parado:'#9a8fb5'};
const MET=[['orden','ORDEN','#1ff2ff','🚓'],['caos','CAOS','#ff4d6d','😈'],['prosp','PROSPERIDAD','#ffd23f','💰'],['feli','FELICIDAD','#7cffb2','😄'],['contam','CONTAMINACIÓN','#b07cff','🏭']];
// --- estado ---
let S=null,t0=0,cam={x:W0/2,y:H0/2,z:1},sel=null,gestos={};const P={};
const dia=new Image(),noche=new Image();let listas=0;
dia.onload=noche.onload=()=>{listas++;if(listas>=1)$('carga').hidden=true};
dia.onerror=noche.onerror=()=>{$('carga').textContent='No se ha podido cargar el mapa'};
dia.src='img/mapa-dia.webp';noche.src='img/mapa-noche.webp';
function ajusta(){const d=devicePixelRatio||1;cv.width=innerWidth*d;cv.height=innerHeight*d;x.setTransform(d,0,0,d,0,0);
 const zmin=Math.max(innerWidth/W0,innerHeight/H0);if(cam.z<zmin)cam.z=zmin;limita()}
function zmin(){return Math.max(innerWidth/W0,innerHeight/H0)}
function limita(){const hw=innerWidth/2/cam.z,hh=innerHeight/2/cam.z;cam.x=Math.max(hw,Math.min(W0-hw,cam.x));cam.y=Math.max(hh,Math.min(H0-hh,cam.y))}
addEventListener('resize',ajusta);
// --- tiempo de la ciudad ---
function ahora(){if(!S)return{dia:1,h:8};const f=S.frac+(performance.now()-t0)/1000/S.seg_turno;const ht=S.hora+f;return{dia:S.dia+Math.floor(ht/24),h:ht%24}}
function noche_(h){return h<6||h>=21.5?1:h<8?1-(h-6)/2:h>=19.5?(h-19.5)/2:0}
// --- destinos y caminos ---
function destino(v){if(v.l==='casa'){const c=CASAS[v.c]||CASAS[v.id%CASAS.length];return[c[0],c[1]+6]}
 const b=L[v.l]||L.plaza;const a=v.id*2.399,r=10+(v.id%4)*5;return[b[0]+Math.cos(a)*r,b[1]+10+Math.sin(a)*r*.5]}
function ruta(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return d>320?[[703,385],b]:[b]}
function mueve(v,dt){let p=P[v.id];const des=destino(v);
 if(!p){p=P[v.id]={x:des[0],y:des[1],cola:[],dest:des.join(),paso:0}}
 if(p.dest!==des.join()){p.dest=des.join();p.cola=ruta([p.x,p.y],des)}
 if(p.cola.length){const [tx,ty]=p.cola[0],dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),vel=22*dt;
  if(d<=vel){p.x=tx;p.y=ty;p.cola.shift()}else{p.x+=dx/d*vel;p.y+=dy/d*vel;p.paso+=dt*8;p.dir=dx<0?-1:1}}
 return p}
// --- dibujo ---
function muneco(v,p,t){const camina=p.cola.length>0,pie=camina?Math.round(Math.sin(p.paso))*1:0,c=COL[v.of]||'#ddd';
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(p.x,p.y+1,3.2,1.2,0,0,7);x.fill();
 x.fillStyle='#3a2a20';x.fillRect(p.x-1.6,p.y-3+pie,1.3,3-pie);x.fillRect(p.x+.3,p.y-3-pie,1.3,3+pie);
 x.fillStyle=c;x.fillRect(p.x-2,p.y-7.5,4,4.8);
 x.fillStyle='#f0c8a0';x.beginPath();x.arc(p.x,p.y-9.2,1.8,0,7);x.fill();
 if(v.o==='glitch'&&v.of!=='secuaz'){x.fillStyle='#b14dff';x.fillRect(p.x-2,p.y-11,4,1)}
 const g=gestos[v.id];if(g&&t<g.hasta){x.fillStyle=c;x.fillRect(p.x+2,p.y-11+Math.sin(t*14),1.4,4);
  x.font='bold 7px Rajdhani,sans-serif';const tw=x.measureText(g.txt).width+6;x.fillStyle='#fff';x.strokeStyle='#1ff2ff';x.lineWidth=.6;
  x.beginPath();x.roundRect(p.x-tw/2,p.y-25,tw,10,3);x.fill();x.stroke();x.fillStyle='#160a33';x.textAlign='center';x.fillText(g.txt,p.x,p.y-17.6)}
 if(sel===v.id){x.strokeStyle='#1ff2ff';x.lineWidth=.8;x.beginPath();x.ellipse(p.x,p.y+1,5,2,0,0,7);x.stroke()}}
function fuego(px,py,t){for(let i=0;i<6;i++){x.fillStyle=i%2?'#ffd23f':'#ff5a2b';const fy=Math.sin(t*9+i)*2;x.fillRect(px-7+i*2.5,py-14-fy-(i%3)*3,3,7+fy)}}
const LUCES=[[640,330,'#ff2bd6'],[760,330,'#1ff2ff'],[650,410,'#1ff2ff'],[760,410,'#ff2bd6'],[893,320,'#ffb347'],[200,420,'#ff2bd6'],[150,300,'#f7ff3c'],[470,380,'#1ff2ff'],[1040,540,'#ff2bd6']];
function pinta(t,dt){const w=innerWidth,h=innerHeight;x.fillStyle='#0b0326';x.fillRect(0,0,w,h);
 x.save();x.translate(w/2,h/2);x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);
 const T=ahora(),n=noche_(T.h);
 if(dia.complete&&dia.naturalWidth)x.drawImage(dia,0,0,W0,H0);else{x.fillStyle='#3f7d45';x.fillRect(0,0,W0,H0)}
 if(n>0&&noche.complete&&noche.naturalWidth){x.globalAlpha=n;x.drawImage(noche,0,0,W0,H0);x.globalAlpha=1}
 if(S){if(S.fuego){const f=S.fuego,p=f.sitio==='casa'?CASAS[f.casa%CASAS.length]:L[f.sitio];if(p)fuego(p[0],p[1],t)}
  const vis=S.V.map(v=>[v,mueve(v,dt)]).sort((a,b)=>a[1].y-b[1].y);
  for(const [v,p] of vis){if((v.l==='casa'||v.l==='carcel')&&!p.cola.length&&v.id!==sel)continue;muneco(v,p,t)}}
 if(n>.2){x.globalCompositeOperation='lighter';for(const [lx,ly,c] of LUCES){const g=x.createRadialGradient(lx,ly,0,lx,ly,28);g.addColorStop(0,c+'66');g.addColorStop(1,c+'00');x.globalAlpha=n;x.fillStyle=g;x.fillRect(lx-28,ly-28,56,56)}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 if(cam.z>1.6){const k1=1/cam.z;x.font=`bold ${13*k1}px Rajdhani,sans-serif`;x.textAlign='center';for(const k in L){const [lx,ly,nom]=L[k];if(!nom||k==='plaza'||k==='barrio')continue;const tw=x.measureText(nom).width+8*k1;x.fillStyle='rgba(18,6,52,.78)';x.fillRect(lx-tw/2,ly-24-17*k1,tw,17*k1);x.fillStyle='#fff';x.fillText(nom,lx,ly-24-4.5*k1)}}
 x.restore()}
// --- HUD ---
function hud(){if(!S)return;const T=ahora(),hh=Math.floor(T.h),mm=Math.floor((T.h%1)*60);
 const peq=innerWidth<640;
 $('hud').innerHTML=MET.map(([k,n,c,ic])=>`<div class="met" title="${n}"><b>${peq?ic:n} ${S.m[k]}</b><i><em style="width:${S.m[k]}%;background:${c}"></em></i></div>`).join('')+
  `<div class="reloj">DÍA ${T.dia} · ${String(hh).padStart(2,'0')}:${String(mm-mm%10).padStart(2,'0')}</div><div class="caja">🪙 ${S.caja.toLocaleString('es-ES')}</div>`}
let tit=0;function diario(){if(!S||!S.diario.length)return;const d=S.diario[tit%S.diario.length];$('titular').textContent=`Día ${d.dia}: ${d.t}`;tit++}
function ficha(){const f=$('ficha');if(sel==null||!S){f.hidden=true;return}const v=S.V.find(q=>q.id===sel);if(!v){f.hidden=true;return}
 const b=(n,val,c)=>`<div class="barra"><span>${n}</span><i><em style="width:${val}%;background:${c}"></em></i></div>`;
 f.hidden=false;f.innerHTML=`<button class="cerrar" id="fcerrar" aria-label="Cerrar">✕</button><h3>${esc(v.n)}</h3><div class="hace">${esc(OFICIO[v.of]||'')} · ${esc(HACE[v.l]||'Por ahí')}</div>`+
  b('Salud',v.s,'#ff4d6d')+b('Energía',v.e,'#ffd23f')+b('Ánimo',v.d,'#7cffb2')+b('Amigos',v.a,'#1ff2ff')+`<div class="barra"><span>Monedas</span><span>🪙 ${v.m}</span></div>`+
  `<div class="acc"><button class="btn" id="g-hola">👋 Saludar</button><button class="btn" id="g-grog">🍺 Invitar a un Grog</button><button class="btn" disabled title="Llega en la fase 2">📜 Órdenes</button></div>`;
 $('fcerrar').onclick=()=>{sel=null;ficha()};
 $('g-hola').onclick=()=>{gestos[v.id]={txt:'¡Hola, vecino!',hasta:performance.now()/1000+4}};
 $('g-grog').onclick=()=>{gestos[v.id]={txt:'¡Gracias por el Grog! 🍺',hasta:performance.now()/1000+4}}}
// --- datos ---
function carga(){return fetch(API+'?accion=estado',{cache:'no-store'}).then(r=>r.json()).then(j=>{if(!j.ok)return;S=j;t0=performance.now();hud();ficha();if(!tit)diario()}).catch(()=>{})}
setInterval(carga,20000);setInterval(hud,2000);setInterval(diario,7000);
// --- cámara: arrastrar, pellizcar, rueda ---
const dedos=new Map();let mov=0,dist0=0,z0=1;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);mov=0;cv.classList.add('arrastra');
 if(dedos.size===2){const [a,b]=[...dedos.values()];dist0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=cam.z}});
cv.addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;const [px,py]=dedos.get(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);
 if(dedos.size===1){cam.x-=(e.clientX-px)/cam.z;cam.y-=(e.clientY-py)/cam.z;mov+=Math.abs(e.clientX-px)+Math.abs(e.clientY-py);limita()}
 else if(dedos.size===2){const [a,b]=[...dedos.values()];zoom(z0*Math.hypot(a[0]-b[0],a[1]-b[1])/dist0,true);mov=99}});
function suelta(e){dedos.delete(e.pointerId);cv.classList.remove('arrastra');if(e.type==='pointerup'&&mov<8)toca(e.clientX,e.clientY)}
cv.addEventListener('pointerup',suelta);cv.addEventListener('pointercancel',suelta);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(cam.z*(e.deltaY<0?1.15:1/1.15),true)},{passive:false});
function zoom(z,abs){cam.z=Math.max(zmin(),Math.min(6,abs?z:cam.z*z));limita()}
$('zmas').onclick=()=>zoom(1.4);$('zmenos').onclick=()=>zoom(1/1.4);
function toca(cx,cy){if(!S)return;const wx=cam.x+(cx-innerWidth/2)/cam.z,wy=cam.y+(cy-innerHeight/2)/cam.z;let mejor=null,md=14/cam.z+6;
 for(const v of S.V){const p=P[v.id];if(!p)continue;if((v.l==='casa'||v.l==='carcel')&&!p.cola.length)continue;const d=Math.hypot(p.x-wx,p.y-5-wy);if(d<md){md=d;mejor=v.id}}
 sel=mejor;ficha();if(mejor!=null&&cam.z<2.2){cam.z=2.6;const p=P[mejor];cam.x=p.x;cam.y=p.y;limita()}}
// --- alcalde (solo la cuenta del administrador; el servidor lo comprueba) ---
let yo=null;try{yo=JSON.parse(localStorage.getItem('porraCuenta')||'null')}catch(e){}
if(yo&&yo.nombre)$('balc').hidden=false;
const CTRL=['impuestos','p_policia','p_mant','p_bomberos','p_sanidad'];
function etq(){for(const k of CTRL)$('v-'+k).textContent=$(k).value+'%'}
CTRL.forEach(k=>$(k).addEventListener('input',etq));
$('balc').onclick=()=>{if(!S)return;for(const k of CTRL)$(k).value=S.cfg[k];etq();$('alc-msg').textContent='';$('alc').hidden=false};
$('alc-no').onclick=()=>$('alc').hidden=true;
$('alc-ok').onclick=()=>{const b={nombre:yo.nombre,codigo:yo.codigo};for(const k of CTRL)b[k]=+$(k).value;$('alc-msg').textContent='Firmando…';
 fetch(API+'?accion=alcalde',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json()).then(j=>{
  if(j.ok){S=j;t0=performance.now();hud();tit=0;diario();$('alc-msg').textContent='¡Decreto firmado!';setTimeout(()=>$('alc').hidden=true,900)}else $('alc-msg').textContent=j.mensaje||'Error'}).catch(()=>$('alc-msg').textContent='Error de conexión')};
// --- bucle ---
let ult=0;function bucle(ms){const t=ms/1000,dt=Math.min(.1,t-(ult||t));ult=t;pinta(t,dt);requestAnimationFrame(bucle)}
ajusta();cam.z=Math.max(zmin(),Math.min(1.6,zmin()*1.25));cam.x=703;cam.y=360;limita();carga();requestAnimationFrame(bucle);
})();
