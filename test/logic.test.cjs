const L=require('../public/logic.js'),A=require('assert');
const c=(t,d='2026-12-18',h='21:00')=>L.classify({title:t,date:d,time:h});
for(const [t,o,d] of [['Cena de Navidad empresa','navEmpresa'],['Cena Navidad con los suegros','navFamilia'],['Cena navideña chicas uni','navAmigos'],['Cena de Navidad','nochebuena','2026-12-24'],['Cena en casa de mamá','nochebuena','2026-12-24'],['Comida con los abuelos','navFamilia','2026-12-25'],['Bautizo de Leo','ceremonia'],['Graduación de Eva','graduacion'],['Prueba vestido boda',null],['Aniversario de boda','cenaElegante'],['Despedida de soltera Ana','despedida'],['Concierto de Rosalía','concierto'],['Ópera Carmen','opera'],['Vuelo a Roma','viaje'],['Barbacoa en casa de Leo','aireLibre'],['Entrenamiento','deporte'],['Excursión','aireLibre'],['San Valentín','cita'],['Sopar de Nadal amb amics','navAmigos'],['Boda de Marta','bodaNoche'],['Dentista',null],['Cita con el dentista',null],['Pádel','deporte'],['Reunión comité','trabajo'],['Cena con Luis','cenaAmigos'],['Nochevieja','nochevieja'],['Tutoría primaria',null]]) A.equal(c(t,d).occ,o,t);
A.equal(c('Cena de Navidad').sure,false);A.equal(c('Cena de Navidad').alt.length,3);
A.equal(c('Boda de Marta','2027-05-08','12:00').occ,'bodaDia');A.deepEqual(c('Boda de Marta','2027-05-08','').alt,['bodaDia','bodaNoche']);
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
A(L.multi({rojo:.3,azul:.25,blanco:.3,verde:.15}));A(!L.multi({rojo:.6,azul:.2,verde:.2}));A(!L.multi({negro:.4,gris:.3,blanco:.3}));A(!L.multi({rojo:.4,burdeos:.3,rosa:.3}));
A.equal(L.cleanSize(' 32/34 '),'32/34');A.equal(L.cleanSize('xl'),'XL');A.equal(L.cleanSize('única'),'Única');A.equal(L.cleanSize(undefined),'');
A.deepEqual(['42','L','XS','38','Única'].sort(L.bySize).slice(0,4),['XS','L','38','42']);for(const k in L.SUBS)A(L.sizes(L.SUBS[k][0],k).length>3);
const inf=L.infer({subs:{camisa:.7,blusa:.3},mats:{poliester:.6,algodon:.3,cuero:.1},pats:{liso:.4,rayas:.6}});
A.equal(inf.sub,'camisa');A.equal(inf.mat,'algodon');A.equal(inf.pat,'liso');A.equal(inf.sea,'pvoi');A.equal(L.defaults('camisa','lino').sea,'pv');
for(const k in L.SUBS){A(L.CATS[L.SUBS[k][0]]);for(const m of L.SUBS[k][6].split(' '))A(L.MATS[m],m);for(const s of L.SUBS[k][5])A(L.SEAS[s])}
const H=require('../public/ia/modelo.json').groups;for(const g in H)for(const k of H[g][0])A((g=='MAT'?L.MATS:g=='PAT'?L.PATS:g=='STY'?L.STYLES:g=='NECK'?L.NECKS:L.SUBS)[k],g+k);
// Tendencias: el archivo publicado debe entenderse entero, sin claves desconocidas
const raw=require('../public/tendencias.json'),TR=L.trends(raw);A.deepEqual(JSON.parse(JSON.stringify(TR)),raw,'tendencias.json tiene algo que la app no entiende');A(TR.combos.length>=5&&TR.fuentes.length>=3&&TR.resumen.length>=2);
A(raw.fecha<=new Date(Date.now()+864e5).toISOString().slice(0,10));A.equal(L.trends({}),null);A.deepEqual(L.trends({fecha:'2026-01-01',subs:{raro:1,constructor:1}}).subs,{});
const M=[it('jersey','rojo'),it('jersey','celeste'),it('vestir','marron'),it('vestir','negro'),it('zapatos','negro'),it('abrigo','negro')],mm=l=>l.ids.map(i=>M.find(y=>y.id==i));
{const b=mm(L.looks(M,'cenaAmigos','frio',{},12,TR)[0]);A.equal(b[0].color+b[1].color,'rojomarron');A(L.chic(b,TR,'cenaAmigos')[0].startsWith('rojo con marrón'));A.deepEqual(L.chic(b,TR,'funeral'),[]);}
const V=[it('vestido','blanco',{formal:4.7}),it('vestido','azul',{formal:4}),it('tacones','negro')];for(const o of ['boda','bodaDia','bodaNoche'])A(L.looks(V,o,'calor',{},12,TR)[0].ids.includes(V[1].id),o);
for(const o of Object.keys(L.OCC)){const r=L.looks(W,o,'frio',{},12,TR);console.log(o.padEnd(14),nm(r[0]),'|',L.chic(r[0].ids.map(i=>W.find(y=>y.id==i)),TR,o).join(' y '));A(r.length)}
for(const o in L.OCC)for(const q of [...L.OCC[o].si||[],...L.OCC[o].no||[]])for(const k in q)if(k!='v')for(const x of q[k])A({cat:L.CATS,sub:L.SUBS,color:L.COLORS,mat:L.MATS,pat:L.PATS}[k][x],o+k+x);
for(const o of ['gala','boda','bodaNoche','nochevieja'])A(!nm(L.looks(W,o,'frio',{},12,TR)[0]).includes('jersey'),o);
// Tiempo, gustos, compañía y maleta
A.equal(L.band({amax:12,amin:4}),'frio');A.equal(L.band({amax:30,amin:20}),'calor');A.equal(L.band({amax:22,amin:12}),'templado');A.equal(L.band({amax:18,amin:8},21),'frio');
A(L.rainy({prob:80,mm:4,snow:0}));A(!L.rainy({prob:20,mm:0,snow:0}));
const RW=[...W,it('botas','negro'),it('paraguas','negro'),it('gabardina','beige')],rn=L.looks(RW,'trabajo','templado',{},12,TR,{rain:true})[0].ids.map(i=>RW.find(y=>y.id==i).sub);A(rn.includes('paraguas')&&rn.includes('gabardina'),rn.join());
A(!L.looks(RW,'trabajo','templado',{},12,TR)[0].ids.some(i=>RW.find(y=>y.id==i).sub=='paraguas'));
const G=(o,X)=>L.looks(W,o,'frio',{},12,TR,X),st=l=>l.ids.map(i=>W.find(y=>y.id==i)),g0=st(G('trabajo')[0]);
{const k=L.baseKey(g0);A.notEqual(L.baseKey(st(G('trabajo',{taste:L.taste(null,g0,'trabajo','no')})[0])),k);A.notEqual(L.baseKey(st(G('trabajo',{seen:new Set([k])})[0])),k);
let t=null;for(let j=0;j<3;j++)t=L.taste(t,g0,'trabajo','prenda',g0[0].id);A(!st(G('trabajo',{taste:t})[0]).includes(g0[0]));A.equal(t.n,3);
const alt=st(G('trabajo')[2]);t=null;for(let j=0;j<4;j++)t=L.taste(t,alt,'trabajo','si');A.equal(L.baseKey(st(G('trabajo',{taste:t})[0])),L.baseKey(alt));
A.equal(L.taste(null,g0,'trabajo','mucho').f.trabajo,-.3);}
A.deepEqual(L.people('Cena con Luis y Ana','cenaAmigos'),['Luis','Ana']);A.deepEqual(L.people('Cena de Navidad empresa','navEmpresa'),['trabajo']);A.deepEqual(L.people('Comida con los suegros','comidaFamilia'),['familia']);
{const ds=['viaje','casual','cenaElegante','casual','viaje'].map((occ,j)=>({date:'2027-01-0'+(j+1),occ,temp:'frio',rain:j==1})),m=L.pack(W,ds,TR);console.log('maleta',m.list.map(i=>W.find(y=>y.id==i)).map(x=>x.sub+'-'+x.color).join(', '),'|',m.basics.join(', '));A.equal(m.days.length,5);A(m.days.every(d=>d.ids.length>=3));A(m.list.length<=11);A(m.basics.includes('Paraguas'));A(m.list.filter(i=>W.find(y=>y.id==i).sub.startsWith('zapat')).length<=2);A.deepEqual(L.pack([],ds,TR).list,[]);}
// Varios colores, tonos y «Combínamelo»
for(const c in L.COLORS)if(c!='multi')A(L.TONES[c].length>=3,c);
A.deepEqual(L.cleanColors({color:'gris',cols:['rosa','negro','rosa','multi','raro'],tones:{rosa:'chicle',negro:'chicle',azul:'cobalto'}}),{color:'rosa',cols:['rosa','negro'],tones:{rosa:'chicle'}});
A.deepEqual(L.cleanColors({color:'multi'}),{color:'multi'});A.deepEqual(L.cleanColors({color:'multi',cols:['rojo']}),{color:'rojo'});
{const P=[it('falda','rosa',{cols:['rosa','verde']}),it('jersey','naranja'),it('jersey','verde'),it('botas','negro')];A(L.looks(P,'casual','frio')[0].ids.includes(P[2].id));
const N=[it('vestido','azul',{formal:4,cols:['azul','blanco']}),it('vestido','blanco',{formal:4,cols:['blanco','azul']}),it('tacones','negro')];A(L.looks(N,'boda','calor')[0].ids.includes(N[0].id));}
{const all=[...RW,it('sandalias','marron'),it('pulsera','dorado'),it('bolso','negro'),it('corbata','azul'),it('bufanda','gris',{wash:true})];
for(const m of all)for(const o of ['casual','gala','deporte'])for(const t of ['frio','calor']){const r=L.looks(all,o,t,{},12,TR,{must:m});A(r.length&&r.every(l=>l.ids.includes(m.id)&&new Set(l.ids).size==l.ids.length),m.sub+o+t);for(const l of r){const n={};for(const i of l.ids){const c=L.cat(all.find(y=>y.id==i));A(!n[c],'repite '+c);n[c]=1}}}
A.deepEqual(L.looks([all[0]],'casual','frio',{},12,TR,{must:all[0]}),[]);}
{const G=[{id:'1',n:'Ana'},{id:'2',n:'Luis (padel)'}];A.deepEqual(L.people('Cena con Ana y Marta','cenaAmigos',G),['p:1','Marta']);A.deepEqual(L.people('Mañana fiesta','fiesta',G),[]);A.deepEqual(L.people('Comida familia Ana','comidaFamilia',G),['p:1','familia']);L.people('x','casual',[{id:'3',n:'[('}]);}
// Fiestas, estampados y brillos
{const h=y=>Object.fromEntries(L.holidays(y).map(x=>[x.title,x.date]));A.equal(h(2027)['Viernes Santo'],'2027-03-26');A.equal(h(2026)['Viernes Santo'],'2026-04-03');A.equal(h(2028)['Viernes Santo'],'2028-04-14');A.equal(h(2027)['Día de la Madre'],'2027-05-02');A.equal(L.holidays(2027).filter(x=>x.nat).length,10);for(const x of L.holidays(2027))A(!x.occ||L.OCC[x.occ],x.title);
const P={subs:{camiseta:1},mats:{algodon:1}},pi=p=>L.infer({...P,pats:p});A.equal(pi({liso:.01,flores:.02,animal:.95}).pat,'animal');A(pi({liso:.01,animal:.95}).conf.pat<.5);A.equal(pi({liso:.05,estampado:.2,camuflaje:.6}).pat,'estampado');A.equal(pi({rayas:.9,liso:.02}).pat,'rayas');
const N=[it('jersey','rojo',{pat:'navideno'}),it('jersey','gris'),it('vaquero','denim'),it('botas','negro')],pk=(o,X)=>L.looks(N,o,'frio',{},12,TR,X)[0].ids;A(pk('navAmigos',{xmas:true}).includes(N[0].id));A(pk('casual',{}).includes(N[1].id));
const B=[it('vestido','negro',{formal:4,shine:'lentejuelas'}),it('vestido','negro',{formal:4}),it('tacones','negro')],bk=o=>L.looks(B,o,'calor')[0].ids;A(bk('nochevieja').includes(B[0].id));for(const o of ['trabajo','funeral','ceremonia'])A(bk(o).includes(B[1].id),o);for(const o in L.OCC)A(Number.isFinite(L.OCC[o].bri),o);}
console.time('moda');for(let i=0;i<14;i++)L.looks(big,'casual','frio',{},12,TR);console.timeEnd('moda');
// Conjuntos: primero entero y después cada pieza con otras prendas
{const J=[it('americana','marino',{set:'s1',pat:'cuadros'}),it('vestir','marino',{set:'s1',pat:'cuadros'}),it('camisa','blanco'),it('jersey','gris'),it('vaquero','denim'),it('chino','beige'),it('americana','negro'),it('zapatos','negro'),it('zapatillas','blanco')],see=l=>l.ids.map(i=>J.find(y=>y.id==i)),both=l=>see(l).filter(i=>i.set).length;
for(const t of ['frio','templado','calor'])for(const o of ['trabajo','cenaElegante','boda','casual'])for(const m of [J[0],J[1]]){const r=L.looks(J,o,t,{},12,TR,{must:m});A.equal(both(r[0]),2,o+t+m.sub);A(r.some(l=>both(l)==1),'también suelta '+o+t+m.sub)}
for(const o in L.OCC)for(const t of ['frio','templado','calor']){const r=L.looks(J,o,t,{},12,TR),a=r.findIndex(l=>both(l)==1),b=r.findIndex(l=>both(l)==2);if(a>=0&&!L.OCC[o].sport)A(b>=0&&b<a,o+t+a+b);for(const l of r)A.equal(new Set(see(l).map(L.cat)).size,l.ids.length)}
const w=J.map(i=>i.sub=='vestir'?{...i,wash:true}:i);A(L.looks(w,'trabajo','templado',{},12,TR).every(l=>!l.ids.includes(J[1].id)));A.equal(L.kits(w).size,0);A.equal(L.mates(J[0],J)[0].id,J[1].id);
const C=[it('sudadera','rosa',{set:'s2'}),it('malla','rosa',{set:'s2'}),it('camiseta','blanco'),it('vaquero','denim'),it('zapatillas','blanco')];A(L.looks(C,'casual','frio',{},12,TR,{must:C[0]})[0].ids.includes(C[1].id));
const T3=[it('americana','rojo',{set:'s3'}),it('vestir','rojo',{set:'s3'}),it('falda','rojo',{set:'s3'}),it('camisa','blanco'),it('zapatos','negro')];A.equal(L.looks(T3,'trabajo','templado',{},12,TR)[0].full.length,1);
{const D=[...J,it('vestido','negro')],k=L.kits(D);A.deepEqual(L.kitsIn([D[9],D[0]],k),{full:[],split:['s1']});A.deepEqual(L.kitsIn([D[0],D[1],D[2]],k),{full:['s1'],split:[]});}
A.equal(L.cleanColors({color:'rojo',set:'<x>'}).set,undefined);A.equal(L.cleanColors({color:'rojo',set:'s1a'}).set,'s1a');}
// Formalidad «Deportiva»: solo para el deporte o si se marca a mano
for(const k in L.SUBS)A.equal(L.level(it(k,'negro'))===1.1,!!L.SUBS[k][4],k);A.equal(L.level(it('camiseta','negro',{formal:1})),2);A.equal(L.level(it('camiseta','negro',{formal:1.1})),1.1);A(!L.sport(it('leggings','negro',{formal:2})));
{const V=[it('camiseta','negro',{formal:1.1}),it('malla','negro'),it('zapatillas','blanco',{formal:1.1}),it('camisa','blanco'),it('vaquero','denim'),it('zapatos','negro')],w=o=>L.looks(V,o,'templado')[0].ids;A.deepEqual(w('deporte').slice(0,3),V.slice(0,3).map(i=>i.id));A(w('casual').includes(V[4].id)&&w('casual').includes(V[2].id));}
// Formalidad «Fiesta», distinta de «De gala»
{const V=[it('vestido','rojo',{formal:5}),it('vestido','rojo',{formal:L.PARTY}),it('tacones','negro')],w=o=>L.looks(V,o,'calor')[0].ids;for(const o of ['gala','bodaNoche'])A(w(o).includes(V[0].id),o);for(const o of ['fiesta','discoteca','nochevieja','despedida'])A(w(o).includes(V[1].id),o);
A.equal(L.defaults('fiesta','seda').formal,L.PARTY);for(const k in L.SUBS)if(!['fiesta','clutch'].includes(k))for(const m in L.MATS)A.notEqual(L.defaults(k,m).formal,L.PARTY,k);}
// Estilo, corte y escote
{for(const k in L.SUBS){const g=L.guess({sub:k,mat:L.SUBS[k][6].split(' ')[0],pat:'liso',color:'azul'});A(g.length>=1&&g.length<=2&&g.every(x=>L.STYLES[x]),k)}
A.deepEqual(L.styles(it('cuero','negro')),['rockero']);A.deepEqual(L.styles(it('camiseta','rojo',{styles:['boho']})),['boho']);A(L.guess({sub:'camiseta',mat:'algodon',pat:'estampado',color:'negro'},{rockero:.9}).includes('rockero'));
A.deepEqual(L.cleanColors({sub:'falda',color:'rojo',styles:['boho','raro','boho'],fit:'vuelo',len:'medio',neck:'pico'}),{sub:'falda',color:'rojo',styles:['boho'],fit:'vuelo'});A.deepEqual(L.cleanColors({sub:'top',color:'rojo',styles:[],neck:'halter',len:'corto'}),{sub:'top',color:'rojo',neck:'halter',len:'corto'});
const S=[it('camiseta','negro',{styles:['rockero']}),it('camiseta','negro',{styles:['minimalista']}),it('vaquero','negro',{styles:['rockero']}),it('vaquero','denim',{styles:['minimalista']}),it('botas','negro',{styles:['rockero']}),it('zapatillas','blanco',{styles:['minimalista']})],one=(o,X)=>L.looks(S,o,'templado',{},12,null,X)[0].ids.map(i=>S.find(y=>y.id==i));
for(const k of ['rockero','minimalista'])A.deepEqual(L.styled(one('casual',{style:k}),k),{n:3,of:3},k);
for(const st in L.STYLES)for(const o in L.OCC){const r=L.looks(W,o,'frio',{},12,TR,{style:st});A(r.length);A(r.every(l=>Number.isFinite(l.s)))}
A(!nm(L.looks(W,'gala','frio',{},12,TR,{style:'deportivo'})[0]).match(/tecnica|malla|running|sudadera/));
const F=[it('jersey','gris',{fit:'ancho'}),it('jersey','gris',{fit:'ajustado'}),it('vaquero','negro',{fit:'ancho'}),it('botas','negro')];A(L.looks(F,'casual','frio')[0].ids.includes(F[1].id));
const E=[it('blusa','blanco',{neck:'pronunciado'}),it('blusa','blanco',{neck:'camisero'}),it('vestir','negro'),it('zapatos','negro')];A(L.looks(E,'entrevista','templado')[0].ids.includes(E[1].id));
let t=null;for(let j=0;j<3;j++)t=L.taste(t,[S[0],S[2]],'casual','si');A(t.s.rockero>.2);}
const Q=require('../public/portada.js');A.equal(Q.length,50);A.equal(new Set(Q.map(q=>q[0])).size,50);for(const q of Q){A.equal(q.length,3);A(q.every(x=>x.trim()&&x.length<=100),q[0]);}
console.log('ok');
