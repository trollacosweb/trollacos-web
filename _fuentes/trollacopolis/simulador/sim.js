// Trollacópolis · motor de simulación (1 turno = 1 hora de la ciudad)
function crearRng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NOMBRES=['Paco','Lola','Nacho','Marta','Rober','Inés','Toni','Sara','Kike','Nuria','Javi','Elena','Dani','Rocío','Fer','Laura','Rubén','Alba','Sergio','Clara','Iker','Paula','Hugo','Irene','Mario','Lucía','Óscar','Noa','Adri','Vega','Luis','Carla','Pablo','Eva','Jorge','Ana','Raúl','Bea','Gonzalo','Tere','Manu','Celia','Álex','Olga','Quique','Pili'];
const SERV={policia:'Policía',mant:'Mantenimiento',bomberos:'Bomberos',sanidad:'Sanitarios'};
const NEG={bar:'Bar del Néctar de Grog',rest:'Restaurante',gym:'Gimnasio',tienda:'Tiendas'};
const OFICIOS=[['policia',4],['mant',3],['bomberos',3],['sanidad',3],['bar',2],['rest',2],['gym',1],['tienda',3],['oficina',6],['granja',5],['parado',4]];
const cl=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const SITIO={policia:'comisaria',mant:'mant',bomberos:'bomberos',sanidad:'salud',bar:'bar',rest:'rest',gym:'gym',tienda:'tienda',oficina:'oficinas',granja:'granja'};

function nuevaCiudad(cfg){
  const r=crearRng(cfg.semilla||1),V=[];let n=0;
  const reparto=()=>{const x=r()*100;return x<cfg.limpio?'limpio':x<cfg.limpio+cfg.glitch?'glitch':'libre'};
  for(const [of,c] of OFICIOS)for(let i=0;i<c;i++){const v=vecino(NOMBRES[n++%NOMBRES.length],of,reparto(),r,false);if(SERV[of])v.ini=[8,16,0][i%3];V.push(v)}
  for(let i=0;i<6;i++)V.push(vecino('Secuaz '+(i+1),'secuaz','glitch',r,true)); // el barrio chungo ya empieza chungo
  V.forEach((v,i)=>{v.id=i;v.casa=v.secuaz?-1:i%34;v.lugar='casa'});
  return {r,cfg,dia:1,hora:8,V,caja:6000,suciedad:30,contam:45,barrioCaos:80,
    m:{orden:50,caos:50,prosp:50,feli:50,contam:45},hist:[],diario:[],edif:[],
    racha:{caos:0,orden:0},hoy:nuevoDia()}
}
function vecino(nombre,oficio,orden,r,secuaz){
  return {nombre,oficio,orden,secuaz,honradez:secuaz?.1:.35+r()*.6,curro:.3+r()*.7,social:r(),
    hambre:30*r(),energia:60+40*r(),diversion:50+30*r(),amigos:40+40*r(),dinero:40+60*r(),salud:90,
    carcel:0,enfermo:0,ini:8}
}
function nuevoDia(){return {delitos:0,pillados:0,incendios:0,apagados:0,enfermos:0,curados:0,ingresos:0,trabajo:{},pres:{},cob:{}}}
function noticia(C,t){C.diario.unshift({dia:C.dia,t});if(C.diario.length>60)C.diario.pop()}

function cobertura(C,serv){ // personal trabajando ahora / necesario, por el presupuesto del alcalde
  const pres=C.hoy.pres[serv]||0, nec=Math.max(1,Math.round(C.V.length/40)), extra=C.edif.filter(e=>e.serv===serv).length*.35;
  return cl(pres/nec*(C.cfg['p_'+serv]/100)+extra,0,1.5)
}
function turno(C){
  const r=C.r,h=C.hora;
  C.hoy.pres={};
  // primero quién está trabajando esta hora (turnos de 8 h; los servicios cubren las 24 h)
  for(const v of C.V){const t=(h-v.ini+24)%24;v._curro=t<8;v._duerme=t>=16;
    v._trab=v._curro&&!v.carcel&&!(v.enfermo>0)&&!['parado','secuaz'].includes(v.oficio)&&r()<(.62+.33*v.curro+(v.orden==='limpio'?.08:0)-(v.energia<20?.3:0));
    if(v._trab)C.hoy.pres[v.oficio]=(C.hoy.pres[v.oficio]||0)+1}
  for(const s in SERV)C.hoy.cob[s]=(C.hoy.cob[s]||0)+cobertura(C,s)/24;
  for(const v of C.V){
    if(v.carcel>0){v.lugar='carcel';v.carcel--;if(!v.carcel&&C.r()<.15)noticia(C,`${v.nombre} sale de la cárcel con la mitad de monedas y cara de pocos amigos.`);continue}
    v.hambre=cl(v.hambre+4);v.diversion=cl(v.diversion-1.6);v.amigos=cl(v.amigos-.8);
    if(v.enfermo>0){v.lugar='salud';v.enfermo-=cobertura(C,'sanidad')>.6?2:1;v.salud=cl(v.salud-.5);if(v.enfermo<=0){v.salud=80;C.hoy.curados++}continue}
    if(v._duerme){v.lugar=v.secuaz?'barrio':'casa';v.energia=cl(v.energia+11);continue}
    const curro=v._curro;
    v.energia=cl(v.energia-3.5);
    // ¿trabaja?
    if(v._trab){v.lugar=SITIO[v.oficio];const sueldo=SERV[v.oficio]?11:v.oficio==='oficina'?13:9;v.dinero+=sueldo;C.hoy.ingresos+=sueldo;continue}
    // chanchullo
    const factor={limpio:.12,libre:1,glitch:3.2}[v.orden]*(v.dinero<25?2:1)*(v.oficio==='parado'?1.6:1)*(C.barrioCaos/80);
    if(r()<.012*(1-v.honradez)*factor){
      v.lugar='barrio';C.hoy.delitos++;C.suciedad=cl(C.suciedad+1.5);
      if(r()<.12+.45*cobertura(C,'policia')){v.carcel=48;v.dinero=Math.floor(v.dinero/2);v.honradez=cl(v.honradez+.06,0,1);C.hoy.pillados++;
        if(r()<.3)noticia(C,`La policía pilla a ${v.nombre} ${['con un tubo de Glitchina','hackeando un cajero','en una carrera ilegal','con piezas de robot robadas'][Math.floor(r()*4)]}. 48 horas a la sombra.`)}
      else{v.dinero+=30;v.honradez=cl(v.honradez-.03,0,1)}
      continue}
    // tiempo libre: atender la necesidad más urgente
    if(curro&&v.oficio!=='parado'&&v.oficio!=='secuaz'){v.lugar='plaza';v.diversion=cl(v.diversion+2);continue} // escaqueado
    v.lugar=v.secuaz?'barrio':r()<.5?'plaza':'playa';
    if(v.hambre>55){v.lugar='casa';if(v.dinero>12&&r()<.6){v.lugar='rest';v.dinero-=12;C.hoy.ingresos+=12;C.hoy.trabajo.rest=(C.hoy.trabajo.rest||0)+1}v.hambre=cl(v.hambre-45)}
    else if(v.diversion<45){const opc=v.social>.5?'bar':r()<.5?'gym':'tienda';
      if(opc==='bar'&&v.dinero>6){v.lugar='bar';v.dinero-=6;v.diversion+=28;v.amigos=cl(v.amigos+12);C.suciedad=cl(C.suciedad+.15);C.hoy.ingresos+=6}
      else if(opc==='gym'&&v.dinero>4){v.lugar='gym';v.dinero-=4;v.diversion+=20;v.salud=cl(v.salud+3);C.hoy.ingresos+=4}
      else if(v.dinero>15){v.lugar='tienda';v.dinero-=15;v.diversion+=22;C.hoy.ingresos+=15}
      else{v.diversion+=10;v.amigos=cl(v.amigos+6)}
      v.diversion=cl(v.diversion)}
    else if(v.amigos<45){v.lugar='plaza';v.amigos=cl(v.amigos+15)}
    if(r()<.0015*(1+C.contam/45)){v.enfermo=24;C.hoy.enfermos++}
  }
  // ciudad
  const mant=cobertura(C,'mant');C.suciedad=cl(C.suciedad-.55*mant+.18);
  C.contam=cl(C.contam+.05*(C.barrioCaos/80)-.035*mant-(C.edif.some(e=>e.id==='depu')?.05:0));
  if(C.fuego&&--C.fuego.t<=0)C.fuego=null;
  if(r()<.0028*(1+C.m.caos/45)*(1.6-mant)){C.hoy.incendios++;C.fuego={sitio:['bar','tienda','oficinas','rest','garito','casa'][Math.floor(r()*6)],casa:Math.floor(r()*34),t:4};
    if(r()<.25+.7*cobertura(C,'bomberos')){C.hoy.apagados++;if(r()<.4)noticia(C,'Los bomberos apagan un fuego en el barrio antes de que fuera a más. ¡Aplausos!')}
    else{C.caja-=350;noticia(C,'Incendio sin control: arde un local y la caja del ayuntamiento pierde 350 monedas.')}}
  C.hora++;if(C.hora===24){C.hora=0;finDia(C)}
}
function finDia(C){
  const H=C.hoy,cfg=C.cfg,pob=C.V.length,libres=C.V.filter(v=>!v.carcel);
  // impuestos y gastos
  const imp=Math.round(H.ingresos*cfg.impuestos/100);C.caja+=imp;
  let gasto=0;for(const s in SERV)gasto+=C.V.filter(v=>v.oficio===s).length*22*cfg['p_'+s]/100;C.caja-=Math.round(gasto);
  for(const v of C.V)v.dinero-=v.dinero*cfg.impuestos/100*.15; // tasas del día
  // marcadores
  const pol=H.cob.policia||0,deli=H.delitos/pob*100;
  const sat=libres.reduce((s,v)=>s+(100-v.hambre)*.2+v.energia*.15+v.diversion*.3+v.amigos*.2+Math.min(v.dinero,100)*.15,0)/Math.max(1,libres.length);
  const raw={orden:cl(40+28*Math.min(pol,1.2)-deli*1.5-(C.suciedad-30)*.4),
    caos:cl(18+deli*2.2+(H.incendios-H.apagados)*12+C.barrioCaos*.1+(H.pillados<H.delitos/2?6:0)),
    prosp:cl(50+(C.caja-6000)/120),feli:cl(sat-(C.suciedad-30)*.25-(C.contam-45)*.2-cfg.impuestos*.3+4),contam:C.contam};
  for(const k in C.m){C.m[k]=C.m[k]*.7+raw[k]*.3;C.m[k]+= (50-C.m[k])*.03}
  C.m.contam=C.contam;
  C.barrioCaos=cl(C.barrioCaos+(C.m.caos-50)*.05-(pol-.8)*1.2,30,100);
  // obras del ayuntamiento
  const obras=[['comis','Comisaría ampliada','policia',C.m.orden<45,1500],['parque','Parque nuevo',null,C.m.feli<48,1200],
    ['depu','Depuradora del lago',null,C.contam>58,2000],['parque2','Plaza con fuente',null,C.m.feli<52&&C.caja>7000,1000],
    ['negocio','Negocio nuevo (+empleo)',null,C.m.prosp>60,1800],['bomb','Parque de bomberos ampliado','bomberos',H.incendios-H.apagados>0,1400],
    ['salud','Centro de salud ampliado','sanidad',H.enfermos>2,1400],['limpia','Camiones de limpieza','mant',C.suciedad>50,1100]];
  for(const [id,nom,serv,cond,coste] of obras){
    if(cond&&C.caja>coste+1500&&!C.edif.some(e=>e.id===id&&e.dia>C.dia-10)){C.caja-=coste;C.edif.push({id,nom,serv,dia:C.dia});
      if(id==='parque'||id==='parque2')C.V.forEach(v=>v.diversion=cl(v.diversion+8));
      if(id==='negocio'){const p=C.V.find(v=>v.oficio==='parado');if(p){p.oficio='tienda';noticia(C,`Abre un negocio nuevo y ${p.nombre} deja el paro.`)}}
      noticia(C,`El ayuntamiento inaugura: ${nom} (−${coste} monedas).`);break}}
  if(C.caja<0)noticia(C,'La caja del ayuntamiento está en números rojos. El alcalde tendrá que subir impuestos o recortar.');
  // el barrio de Glitch crece o cae
  C.racha.caos=C.m.caos>62?C.racha.caos+1:0;C.racha.orden=C.m.orden>66?C.racha.orden+1:0;
  if(C.racha.caos>=3){const p=C.V.find(v=>v.oficio==='parado'&&v.orden!=='glitch');if(p){p.orden='glitch';p.honradez*=.6;noticia(C,`Glitch capta a ${p.nombre}: el barrio chungo gana un vecino.`)}C.racha.caos=0}
  if(C.racha.orden>=3){let n=0;for(const v of C.V)if(v.secuaz&&!v.carcel&&n<2){v.carcel=72;v.dinero=Math.floor(v.dinero/2);n++}C.barrioCaos=cl(C.barrioCaos-8,30,100);if(n)noticia(C,`Redada en el barrio de Glitch: ${n} secuaces al calabozo.`);C.racha.orden=0}
  if(H.delitos>8&&C.diario[0]?.dia!==C.dia)noticia(C,`Día movidito: ${H.delitos} chanchullos y solo ${H.pillados} detenidos.`);
  C.hist.push({dia:C.dia,...Object.fromEntries(Object.entries(C.m).map(([k,v])=>[k,Math.round(v)])),caja:Math.round(C.caja),delitos:H.delitos});
  C.dia++;C.hoy=nuevoDia();
}
function simularDias(C,d){for(let i=0;i<d*24;i++)turno(C)}
if(typeof module!=='undefined')module.exports={nuevaCiudad,simularDias};
