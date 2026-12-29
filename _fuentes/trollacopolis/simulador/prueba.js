const {nuevaCiudad,simularDias}=require('./sim.js');
const base={semilla:1,limpio:40,glitch:15,impuestos:15,p_policia:100,p_mant:100,p_bomberos:100,p_sanidad:100};
for(const [nom,c] of [['base',{}],['caos',{limpio:10,glitch:50,p_policia:50}],['orden',{limpio:80,glitch:3,p_policia:140}],['s2',{semilla:7}],['s3',{semilla:42}]]){
 const C=nuevaCiudad({...base,...c});simularDias(C,30);
 const f=d=>{const x=C.hist[d-1];return `o${x.orden} c${x.caos} p${x.prosp} f${x.feli} l${x.contam} $${x.caja} d${x.delitos}`};
 console.log(nom.padEnd(6),'d1',f(1),'| d10',f(10),'| d30',f(30),'| edif',C.edif.length,'cárcel',C.V.filter(v=>v.carcel).length)}
