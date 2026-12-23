'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../engine'),C=require('../compose'),lib=require('../library.json'),cases=require('../examples.json');
const fs=require('node:fs');
const seen=new Set();
const records=cases.map(({record:r,name,keep,reject,expected},i)=>{
 const out=P.report(r);
 const hits=P.find(r.obs,lib.cards).map(x=>x.card.name);
 const top=hits.slice(0,3);
 const place=hits.indexOf(expected)+1;
 test(r.code+' · '+name,()=>{
  assert.equal(out.ready,true);
  assert.equal(out.heading,r.kind+' raporu');
  for(const k of ['code','age','history','obs','priority','prior','reason','follow'])if(r[k])assert(out.plain.includes(r[k]),k);
  assert(out.plain.includes(keep));assert(!out.plain.includes(reject));
  assert(!out.plain.includes('undefined'));
  assert(!out.plain.includes('[[C'));
  assert(!out.plain.includes('Değerlendirenin yorumu'));
  assert(!out.plain.includes('Hedefler ve plan'));
  assert.equal(out.sections.flatMap(s=>s.lines).filter(l=>l.id==='obs').length,1);
  assert.equal(seen.has(r.code),false);seen.add(r.code);
  if(r.measure){
   const delta=[null,-1,null,1.5,1,0,null,null,2,1][i-10];
   assert.equal(out.comparison.delta??null,delta);
   assert.equal(out.comparison.ok,delta!==null);
   assert(!/hedefe ulaşıldı|başarılı|iyileşme gözlendi/.test(out.plain));
   assert(out.plain.includes(r.left.value+' '+r.left.unit));assert(out.plain.includes(r.right.value+' '+r.right.unit));
  }
  if(i===29)assert(out.alerts.some(a=>a.id==='reason'));
  if(i===0)assert(!out.plain.includes('Kayıt tarihi'));
 });
 return {id:r.code,name,kind:r.kind,expected,place,top,delta:out.comparison?.delta,reason:out.comparison?.why,keep,report:out.plain};
});
test('Kart ve kaynak bütünlüğü',()=>{
 assert.equal(lib.cards.length,287);assert.equal(lib.refs.length,72);
 assert.equal(new Set(lib.cards.flatMap(c=>c.phrases)).size,525);
 assert.equal(new Set(lib.cards.map(c=>c.id)).size,287);
 for(const c of lib.cards){
  if(c.quotes){
   assert(c.terms.length&&c.phrases.length>0&&c.phrases.length===c.quotes.length);
   for(const q of c.quotes)assert(q.text.length>9&&c.refs.includes(q.ref));
   assert(P.find(c.phrases.join(' '),[c]).length,c.name+' kendi cümlesiyle bulunmuyor');
  }else assert(c.ask&&c.limit&&c.terms.length&&c.fields.length&&c.phrases.length===2);
  for(const id of c.refs)assert(lib.refs.some(r=>r.id===id&&r.url.startsWith('https://')));
 }
 for(const kind of P.kinds)assert.equal(cases.filter(c=>c.record.kind===kind).length,10);
});
test('Cümle kurucu · bütün görevler ve kaynak türleri',()=>{
 for(let t=0;t<C.tasks.length;t++){
  for(let a=0;a<C.actions.length;a++){
   const d={task:String(t),action:String(a),unit:'dakika',amount:'3,5'};
   const v=C.render(d);assert(v.text.endsWith('.'));assert.equal(v.key,'obs');
   if(a===0)assert(v.text.includes('3,5 dakika katıldı.'));
   if(a===1)assert(!v.text.includes('aldı'));
   if(a===6)assert(v.text.endsWith('denenmedi.'));
  }
 }
 for(const source of C.sources){
  const line=C.render({mode:'speech',source,quote:'Bilmiyorum'});
  assert.equal(line.text,source+', “Bilmiyorum” dedi.');
  assert.equal(line.key,source==='Çocuk'?'obs':'history');
 }
 for(const amount of ['0','-3','0.0','abc','1e5',''])assert.equal(C.render({task:'1',action:'0',unit:'dakika',amount}),null);
});
test('Sayısal koruma · uyumsuz veya eksik boyutlar',()=>{
 const l=cases[11].record.left;
 for(const field of Object.keys(P.dims)){
  for(const other of ['','başka','?','bilinmiyor','Belirtilmedi','-'])assert.equal(P.compare(l,{...l,[field]:other}).ok,false);
 }
 for(const num of ['','10 dk','0,','1/2','-1','0.0001','NaN'])assert.equal(P.compare(l,{...l,value:num}).ok,false);
 assert.equal(P.compare({...l,value:'1,2'},{...l,value:'1,3'}).delta,0.1);
 assert.equal(P.compare(l,{...l,value:'0'}).delta,-3);
});
test('Geçersiz dosya ve boş ölçüm dışa aktarılamaz',()=>{
 assert(!P.report({}).ready);
 assert(!P.report({code:'ÖRNEK',obs:'Gözlem',measure:true}).ready);
 assert(!P.report({...cases[12].record,target:'sayı yok'}).ready);
});
test('Yorumun dayanağı zorunlu, diğer rapor türüne ait alanlar gizli',()=>{
 const f={...cases[0].record,hypothesis:'ÖZEL YORUM',reason:'ESKİ NEDEN',prior:'ESKİ DURUM'};
 assert.doesNotMatch(P.report(f).plain,/ÖZEL YORUM|ESKİ/);
 const ready=P.report({...f,basis:'Dayanak 1'});
 assert.match(ready.plain,/ÖZEL YORUM/);assert(ready.plain.includes('Dayanak 1'));
});
test('Olası sözcük eşleşmeleri ve sorular çıktıya girmez',()=>{
 for(const obs of ['Elmayı geri verdi.','Denge adlı kitabı getirdi.','Tek ayağını gösterdi.','Kedi “Zil” kayboldu.','Çocuğun okulda ne yaptığı bilinmiyor.']){
  const r=P.report({code:'K',obs});
  assert.equal(r.sections.length,1);assert.equal(r.sections[0].lines[0].text,obs);assert.equal(r.sections[0].lines.length,1);
 }
});
const probes=fs.readFileSync('data/probes.txt','utf8').trim().split('\n').map(row=>{
 const [expected,text]=row.split('|');
 const top=P.find(text,lib.cards).slice(0,3).map(x=>x.card.id);
 return {expected,text,top,pass:expected==='-'?!top.length:top.includes(expected)};
});
const summary={top1:records.filter(r=>r.place===1).length,top3:records.filter(r=>r.place>0&&r.place<=3).length,known:probes.slice(0,20).filter(p=>p.pass).length,knownRejects:probes.slice(20).filter(p=>p.pass).length};
console.log(summary);
const fresh=fs.readFileSync('data/fresh.txt','utf8').trim().split('\n').map(row=>{
 const [expected,text]=row.split('|');assert(expected==='-'||lib.cards.some(c=>c.name===expected));
 const top=P.find(text,lib.cards).slice(0,3).map(x=>x.card.name);
 return {expected,text,top,pass:expected==='-'?!top.length:top.includes(expected)};
});
console.log('Yeni ifadeler (geliştirme)',fresh.slice(0,20).filter(x=>x.pass).length,'/20. Yanıltıcı örneklerde çekimser',fresh.slice(20).filter(x=>x.pass).length,'/5.');
const holdout=fs.readFileSync('data/blind.txt','utf8').trim().split('\n').map(row=>{
 const [expected,text]=row.split('|');assert(expected==='-'||lib.cards.some(c=>c.name===expected));
 const top=P.find(text,lib.cards).slice(0,3).map(x=>x.card.name);
 return {expected,text,top,pass:expected==='-'?!top.length:top.includes(expected)};
});
console.log('Ayrı ifade sınaması',holdout.slice(0,25).filter(x=>x.pass).length,'/25. Çekimser',holdout.slice(25).filter(x=>x.pass).length,'/5.');
if(process.env.SAVE_RESULTS)fs.writeFileSync('results.json',JSON.stringify({summary,records,probes,fresh,holdout},null,2));
test('Hedefin her alanı sağlanır, boşluğa ölçüt eklenmez',()=>{
 const d={owner:'Çocuk',routine:'Bisiklet',place:'Park',criterion:'Bir tur',help:'El desteği',when:'Gelecek hafta'};
 const complete=C.goal(d);
 for(const k in d){assert(complete.includes(d[k]));assert.equal(C.goal({...d,[k]:''}),'')}
});
test('Fark hesabı tamamlanmadan sonuç yazılmaz ve yön yorumlanmaz',()=>{
 const f=cases[11].record;
 assert(!P.report({...f,measure:false}).plain.includes('Hesaplanan fark'));
 assert(!P.report({...f,left:{...f.left,unit:'saniye'}}).plain.includes('Hesaplanan fark'));
 assert(P.report(f).plain.includes('1 sözcük daha düşük'));
});
