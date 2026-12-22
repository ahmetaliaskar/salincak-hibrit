const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const S=require('../synthesis'),P=require('../engine'),G=require('../guard'),T=require('../language'),C=require('../clinical'),examples=require('../data/reportCases'),cards=require('../library').cards;
const hazards=['Oyuncağın küçük parçasını yuttu','Lokma boğazına kaçtı','Yemekten sonra kustu','Salıncaktan düştü ve başını yere çarptı','Burnu kanadı','Makasla parmağını kesti'];
for(const s of hazards)test('Öncelikli uyarı · '+s,()=>{
 assert(G.detect(s));assert.equal(C.model(T.analyze(s,cards)[0]).choices.length,0);
 let f={code:'R',obs:'Zil çalınca kulaklarını kapattı.',history:s};
 const yes={approved:true,snapshot:f.obs,method:'ASI',basis:f.obs,text:'ETKİSİZ',other:'Alternatif'};
 const r=P.report({...f,reviews:JSON.stringify([yes])});
 assert(r.risk);assert(r.plain.includes(s));assert(!r.plain.includes(yes.text));
 assert(S.build(f,'school',['G1']).error);
});
for(const s of ['Hamura dokunmak istemedi','Etiketli tişört giymiyor','Çorap dikişinden rahatsız oluyor'])test('Dokunma ve tercih · '+s,()=>{
 const m=C.model(T.analyze(s,cards)[0]).choices.find(c=>c.id==='asi');
 assert(m);assert.deepEqual(S.features(s).keys,['t','m']);
 assert(!S.features(s).keys.includes('d'));
});
test('Dil ve PEO',()=>{
 assert.equal(T.prose('agladi'),'Ağladı.');assert.equal(T.prose('cizgi çizdi'),'Çizgi çizdi.');
 assert.equal(T.prose('tek ayak sag 5 sn sol 3 sn'),'Tek ayak duruş süresi sağ tarafta 5 saniye, sol tarafta 3 saniye olarak kaydedildi.');
 assert(C.refs.peo[1].endsWith('000841749606300103'));assert.notEqual(C.refs.peo[1],C.refs.task[1]);
});
function example(ex){
 const {record:f,focus,goal:g}=ex;
 const ids=S.inspect(f).rows.filter(r=>!r.why).map(r=>r.id);
 const draft=S.build(f,focus,ids,g);
 return {...f,synthesis:S.approve(f,draft,{},g)};
}
for(const ex of examples)test('Bütüncül rapor · '+ex.name,()=>{
 const f=example(ex),r=P.report(f);
 assert(r.summary?.clinical);assert(r.ready);assert(!r.plain.includes('\\n'));
 assert(!P.report(ex.record).summary);
 for(const row of S.inspect(f).rows)assert(r.plain.includes(row.raw));
 for(const k of ['age','code','kind','history','priority','context','obs','tool','strength','plan']){
  const expired=P.report({...f,[k]:k==='kind'?'İlerleme':'Farklı değer'});
  if(f[k]!==expired.heading&&k==='kind'&&f.kind==='İlerleme')continue;
  assert(!expired.summary,k);assert(!expired.plain.includes('Ölçülebilir katılım hedefi'));
 }
 if(ex.goal){assert(r.plain.includes(ex.goal.activity));assert(r.plain.includes(ex.goal.by))}
 if(f.code==='A-01'){assert(r.plain.includes('geçiş süresindeki'));assert(!r.summary.ids.includes('G4'))}
 if(f.code==='A-02')assert(r.plain.includes('Vestibüler [G1] · Proprioseptif [G2] · Taktil [G3]'));
 if(f.code==='A-03')assert(r.plain.includes('Diskriminasyon')&&r.plain.includes('Modülasyon')&&r.plain.includes('13 saniye daha düşük'));
 if(f.code==='A-04')assert(r.plain.includes('Fikir oluşturma')&&r.plain.includes('motor planlama')&&r.plain.includes('uygulama açısından'));
});
test('Tek aşamadan tüm praksiye çıkarım yapılmaz',()=>{
 const f={obs:'Gösterilen hareketi taklit etti.'};const d=S.build(f,'play',['G1']);
 assert(d.blocks.find(x=>x.key==='praxis').text.includes('ayrı bir dayanak belirlenemedi'));
 assert(!S.features('Arkadaşının yanına gitti.').keys.includes('p'));
});
test('Hatalı hedef ve seçilmeyen dayanak engellenir',()=>{
 const {record:f,goal:g}=examples[0];
 for(const changes of [{base:''},{goal:'',aim:'0'},{weeks:'0'},{aim:'9'},{total:'0'},{base:'-1'},{aim:'1.5'},{help:''},{setting:''}])assert(S.measure({...g,...changes}).error);
 assert(S.build(f,'school',['Ö1']).error);
 assert(S.build(f,'school',['G1','G4']).error);
 assert(!S.build(f,'school',['G1']).goal);
 assert(!P.report({...f,synthesis:'{"approved":true}'}).summary);
});
test('Yirmi beş ek kalıp',()=>{
 const cases=JSON.parse(fs.readFileSync('challenge.json'));assert.equal(cases.length,25);assert(cases.every(x=>x.match));
});
if(process.env.SAVE_RESULTS)fs.writeFileSync('reports.json',JSON.stringify(examples.map(x=>({name:x.name,record:example(x),report:P.report(example(x)).plain})),null,2));
