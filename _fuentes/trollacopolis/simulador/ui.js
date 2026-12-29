{
const $=i=>document.getElementById(i);
const M=[['orden','🚓 Orden','#1ff2ff'],['caos','😈 Caos','#ff5a5a'],['prosp','💰 Prosperidad','#ffd23f'],['feli','😄 Felicidad','#7cffb2'],['contam','🏭 Contaminación','#c08bff']];
const CTRL=['impuestos','p_policia','p_mant','p_bomberos','p_sanidad','limpio','glitch','semilla'];
const cfg=()=>Object.fromEntries(CTRL.map(k=>[k,+$(k).value]));
let C;
function reiniciar(){C=nuevaCiudad(cfg());simularDias(C,1);pintar()}
function etiquetas(){for(const k of CTRL)$('v-'+k).textContent=$(k).value+(k==='semilla'?'':'%')}
var pintar=function(){
  $('marc').innerHTML=M.map(([k,n,c])=>{const v=Math.round(C.m[k]);return `<div class="m"><span>${n}</span><b style="color:${c}">${v}</b><i><em style="width:${v}%;background:${c}"></em></i></div>`}).join('');
  $('dia').textContent=C.dia-1;$('caja').textContent=Math.round(C.caja).toLocaleString('es-ES')+' 🪙';
  $('barrio').textContent=C.barrioCaos>70?'muy chungo':C.barrioCaos>50?'chungo':'más tranquilo';
  const H=C.hist[C.hist.length-1]||{};
  $('serv').innerHTML=Object.entries(SERV).map(([k,n])=>{const v=Math.round(Math.min(1.5,C._ultCob?.[k]||0)/1.5*100);return `<div><span>${n}</span><u><em style="width:${v}%"></em></u><span>${Math.round((C._ultCob?.[k]||0)*100)}%</span></div>`}).join('');
  const V=C.V;$('pob').innerHTML=[['Vecinos',V.length],['En la cárcel',V.filter(v=>v.carcel).length],['Enfermos',V.filter(v=>v.enfermo>0).length],['En el paro',V.filter(v=>v.oficio==='parado').length],['Con Glitch',V.filter(v=>v.orden==='glitch').length],['Chanchullos ayer',H.delitos??0]].map(([a,b])=>`<span>${a}: <b>${b}</b></span>`).join('');
  $('diario').innerHTML=C.diario.length?C.diario.slice(0,30).map(d=>`<li><small>Día ${d.dia}</small>${d.t}</li>`).join(''):'<li>Todo tranquilo… de momento.</li>';
  $('obras').innerHTML=C.edif.length?C.edif.map(e=>`<li><small>Día ${e.dia}</small>${e.nom}</li>`).join(''):'<li>Aún no hay obras.</li>';
  grafica();
}
function grafica(){
  const s=$('graf'),W=s.clientWidth||600,Hh=260,p=28,h=C.hist,n=Math.max(h.length,2);
  const x=i=>p+(W-p-8)*i/(n-1),y=v=>Hh-p-(Hh-p-10)*v/100;
  let g=`<line x1="${p}" x2="${W-8}" y1="${y(50)}" y2="${y(50)}" stroke="#3a1d73" stroke-dasharray="4 4"/><text x="2" y="${y(50)+5}" fill="#b9add9" font-size="13">50</text><text x="2" y="${y(100)+10}" fill="#b9add9" font-size="13">100</text><text x="6" y="${y(0)}" fill="#b9add9" font-size="13">0</text>`;
  for(const [k,,c] of M)g+=`<polyline fill="none" stroke="${c}" stroke-width="3" points="${h.map((d,i)=>x(i)+','+y(d[k])).join(' ')}"/>`;
  g+=`<text x="${W-8}" y="${Hh-6}" fill="#b9add9" font-size="13" text-anchor="end">día ${h.length}</text>`;
  s.setAttribute('viewBox',`0 0 ${W} ${Hh}`);s.innerHTML=g;
}
const _fin=finDia;finDia=function(C){C._ultCob={...C.hoy.cob};_fin(C)};
function avanzar(d){Object.assign(C.cfg,cfg());simularDias(C,d);pintar()}
$('b1').onclick=()=>avanzar(1);$('b7').onclick=()=>avanzar(7);$('b30').onclick=()=>avanzar(30);$('breset').onclick=reiniciar;
for(const k of CTRL)$(k).addEventListener('input',etiquetas);
$('ley').innerHTML=M.map(([,n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('');
const ro=new ResizeObserver(()=>C&&grafica());ro.observe($('graf'));
let play=false,vel=.25,acc=0,ult=0;
const RELOJ=$('reloj'),VELS=[[.25,'tranquila'],[1,'normal'],[4,'rápida']];let iv=0;
function reloj(){RELOJ.textContent=`Día ${C.dia} · ${String(C.hora).padStart(2,'0')}:00`}
function bucle(ts){const dt=Math.min(100,ts-(ult||ts));ult=ts;
  if(play){acc+=dt*vel;while(acc>500){acc-=500;const d=C.dia;turno(C);if(C.dia!==d)pintar();reloj()}window._frac=acc/500}else window._frac=0;
  pintaMapa(C,ts/1000);requestAnimationFrame(bucle)}
$('bplay').onclick=()=>{play=!play;$('bplay').textContent=play?'⏸ Pausa':'▶ Ver en directo'};
$('bvel').onclick=()=>{iv=(iv+1)%VELS.length;vel=VELS[iv][0];$('bvel').textContent='Velocidad: '+VELS[iv][1]};
const _p=pintar;pintar=function(){_p();reloj()};
window.ciudad=()=>C;
etiquetas();reiniciar();Object.assign(C.cfg,cfg());C.hora=8;requestAnimationFrame(bucle);
}
