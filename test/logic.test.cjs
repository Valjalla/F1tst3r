const L=require('../public/logic.js'),A=require('assert');
const c=(t,d='2026-12-18',h='21:00')=>L.classify({title:t,date:d,time:h});
for(const [t,o,d] of [['Cena de Navidad empresa','navEmpresa'],['Cena Navidad con los suegros','navFamilia'],['Cena navideña chicas uni','navAmigos'],['Cena de Navidad','navFamilia','2026-12-24'],['Cena en casa de mamá','navFamilia','2026-12-24'],['Sopar de Nadal amb amics','navAmigos'],['Boda de Marta','boda'],['Dentista',null],['Cita con el dentista',null],['Pádel','deporte'],['Reunión comité','trabajo'],['Cena con Luis','cenaAmigos'],['Nochevieja','nochevieja'],['Tutoría primaria',null]]) A.equal(c(t,d).occ,o,t);
A.equal(c('Cena de Navidad').sure,false);A.equal(c('Cena de Navidad').alt.length,3);
const T='2026-12-24';
const P=s=>{const r=L.parseText(s,T).ok[0];return r&&[r.title,r.date,r.time,r.place].join('/')};
A.equal(P('Cena de Navidad | 2026-12-26T21:30:00+01:00 | Casa Lucio'),'Cena de Navidad/2026-12-26/21:30/Casa Lucio');
A.equal(P('Cena | 26 dic 2026, 21:30 |'),'Cena/2026-12-26/21:30/');
A.equal(P('Cena | 26/12/2026, 9:30 p. m.'),'Cena/2026-12-26/21:30/');
A.equal(P('Cena empresa el viernes a las 21:00'),'Cena empresa/2026-12-25/21:00/');
A.equal(P('Boda de Ana 3 de enero'),'Boda de Ana/2027-01-03//');
A.equal(P('Comida mañana 14:30'),'Comida/2026-12-25/14:30/');
A.equal(L.parseText('hola',T).bad.length,1);
const ics=`BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:1\r\nDTSTART;TZID=Europe/Madrid:20261230T210000\r\nSUMMARY:Cena\\, de\r\n  Navidad\r\nBEGIN:VALARM\r\nSUMMARY:x\r\nEND:VALARM\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:2\r\nDTSTART:20240902T100000\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE\r\nEXDATE:20261228T100000\r\nSUMMARY:Yoga\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20200106\r\nRRULE:FREQ=YEARLY\r\nSUMMARY:Reyes\r\nEND:VEVENT\r\nEND:VCALENDAR`;
A.deepEqual(L.parseICS(ics,T,'2027-01-10').map(e=>e.title+e.date),['Cena, de Navidad2026-12-30','Yoga2026-12-30','Yoga2027-01-04','Yoga2027-01-06','Reyes2027-01-06']);
let n=0;const it=(sub,color,x={})=>({id:'i'+n++,sub,color,formal:L.SUBS[sub][2],warm:L.SUBS[sub][3],sea:L.SUBS[sub][5],...x});
const W=[it('camiseta','blanco'),it('camisa','blanco'),it('camisa','celeste'),it('jersey','burdeos'),it('sudadera','gris'),it('tecnica','azul'),it('vaquero','denim'),it('vestir','negro'),it('chino','beige'),it('malla','negro'),it('vestido','verde'),it('abrigo','negro'),it('americana','marino'),it('cazadora','marron'),it('zapatillas','blanco'),it('zapatos','negro'),it('running','gris'),it('corbata','rojo')];
const nm=l=>l.ids.map(i=>{const x=W.find(y=>y.id==i);return x.sub+'-'+x.color}).join(' + ');
for(const o of Object.keys(L.OCC)){const r=L.looks(W,o,'frio');console.log(o.padEnd(14),r.slice(0,3).map(nm).join('  ||  '));A(r.length)}
A(!nm(L.looks(W,'navEmpresa','frio')[0]).match(/zapatillas|sudadera|tecnica/));
A(nm(L.looks(W,'deporte','templado')[0]).match(/tecnica.*malla.*running/));
A(L.gaps([W[0],W[6],W[14]],'navEmpresa').soft.length==2);A.deepEqual(L.looks([],'casual','frio'),[]);
console.time('200');const big=Array.from({length:12},()=>W).flat().map((x,i)=>({...x,id:'b'+i}));for(let i=0;i<14;i++)L.looks(big,'casual','frio');console.timeEnd('200');
const inf=L.infer({subs:{camisa:.7,blusa:.3},mats:{poliester:.6,algodon:.3,cuero:.1},pats:{liso:.4,rayas:.6}});
A.equal(inf.sub,'camisa');A.equal(inf.mat,'algodon');A.equal(inf.pat,'liso');A.equal(inf.sea,'pvoi');A.equal(L.defaults('camisa','lino').sea,'pv');
for(const k in L.SUBS){A(L.CATS[L.SUBS[k][0]]);for(const m of L.SUBS[k][6].split(' '))A(L.MATS[m],m);for(const s of L.SUBS[k][5])A(L.SEAS[s])}
const H=require('../public/ia/modelo.json').groups;for(const g in H)for(const k of H[g][0])A((g=='MAT'?L.MATS:g=='PAT'?L.PATS:L.SUBS)[k],g+k);
console.log('ok');
