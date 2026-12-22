'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const AI=require('../ai'),S=require('../synthesis'),P=require('../engine'),G=require('../guard'),examples=require('../examples'),cases=require('../data/reportCases');
const f={code:'GİZLİ-KOD',date:'2026-12-22',kind:'İlk değerlendirme',age:'6 yaş',priority:'Aile banyonun rahat geçmesini istiyor.',context:'Klinik',
 history:'Annesi saç yıkarken ağladığını anlattı.',obs:'Tıraş köpüğüne parmak ucuyla değdi ve havluya uzandı. Topu 2 kez tuttu.'};
const good={area:'Dokunsal',ids:['Ö1','G1'],text:'Köpüğe kısa temas, saç yıkamadaki tepkiyle ilişkili olabilir.',other:'Köpüğün kokusu da etkili olabilir.'};
const run=(h,extra={})=>AI.check({risks:[],hypotheses:[{...good,...h}],participation:{text:'Banyo ile ilişkili olabilir.',ids:['G1']},questions:['Kuru dokuda ne yapıyor?'],...extra},f);
test('Dayanaklı yorum geçer',()=>{const r=run({});assert.equal(r.hypotheses.length,1);assert.deepEqual(r.hypotheses[0].flags,[]);assert(r.participation);assert.equal(r.questions.length,1)});
for(const [name,h] of Object.entries({
 'uydurma kayıt kimliği':{ids:['G1','G9']},'yalnızca öykü':{ids:['Ö1']},'boş dayanak':{ids:[]},'tanı':{text:'Bu durum otizm ile ilişkili olabilir.'},
 'kaynak':{other:'Smith (2019) bunu gösterebilir.'},'tedavi sıklığı':{text:'Haftada 2 seans yararlı olabilir.'},'uydurma alıntı':{text:'“Istemiyorum” demesi ilişkili olabilir.'},
 'bilinmeyen alan':{area:'Teşhis'},'boş alternatif':{other:''}}))
 test('Elenir · '+name,()=>{const r=run(h);assert.equal(r.hypotheses.length,0);assert.equal(r.dropped.length,1)});
test('İşaretlenir · sayı, duygu, kesin dil',()=>{
 assert(run({text:'Beş değil 7 kez kaçınması ilişkili olabilir.'}).hypotheses[0].flags[0].includes('sayı'));
 assert(run({text:'Köpükten korktuğu düşünülebilir.'}).hypotheses[0].flags.join().includes('duygu'));
 assert(run({text:'Dokunsal savunmacılığı vardır.'}).hypotheses[0].flags.join().includes('Kesin'));
});
test('Bozuk yanıt çökertmez',()=>{for(const x of [null,{},{hypotheses:'x',risks:3},{hypotheses:[null]}])assert.equal(AI.check(x,f).hypotheses.length,0)});
test('Kod ve tarih gönderilmez, kişisel bilgi durdurulur',()=>{
 const sent=JSON.stringify(AI.payload(f));assert(!sent.includes('GİZLİ')&&!sent.includes('2026-12-22'));assert(sent.includes('Tıraş köpüğüne'));
 for(const s of ['TC 12345678901','0532 123 45 67','ali@ornek.com'])assert(AI.personal({obs:s}),s);
 assert.equal(AI.personal(f),'');for(const {record} of examples)assert.equal(AI.personal(record),'');
});
test('Onaylı yorum rapora girer, not değişince düşer',()=>{
 const x={...f,synthesis:S.approveAI(f,[good],{text:'Katılım metni.',ids:['G1']},null)};const r=P.report(x);
 assert(r.plain.includes(good.text+' [Ö1, G1]')&&r.plain.includes(good.other)&&r.plain.includes('Katılım metni.')&&r.plain.includes('yapay zekâ desteğiyle'));
 const y=P.report({...x,obs:f.obs+' Ek not.'});assert(y.stale&&!y.plain.includes(good.text)&&!y.plain.includes('yapay zekâ'));
 assert(!P.report({...f,synthesis:S.approveAI(f,[{...good,ids:['G9']}],null)}).plain.includes(good.text));
 assert.equal(S.approveAI(f,[],null),'');
});
test('Hedef Gemini yorumuyla birlikte korunur',()=>{
 const g=cases[0].goal,r=P.report({...f,synthesis:S.approveAI(f,[good],null,g)});assert(r.plain.includes(g.activity)&&r.plain.includes(good.text));
});
test('Gemini güvenlik uyarısı',()=>{
 const syn=S.approveAI(f,[good],null),risk=S.flagRisk(f,[{id:'G1',reason:'Neden'}]);
 let r=P.report({...f,synthesis:syn,airisk:risk});assert(r.risk&&!r.plain.includes(good.text));
 r=P.report({...f,age:'7 yaş',airisk:risk});assert(r.risk,'başka alan değişince uyarı sürer');
 assert(!P.report({...f,obs:'Topu tuttu.',airisk:risk}).risk);
 assert(P.report({...f,synthesis:syn,airisk:S.flagRisk(f,[{id:'G1',reason:'Neden'}],true)}).plain.includes(good.text));
});
test('Dil düzeltmesinde anlam değişirse özgün cümle kalır',()=>{
 for(const [a,b,ok] of [['sag ayak 5 sn durdu','Sağ ayak üzerinde 5 saniye durdu.',true],['sag ayak 5 sn durdu','Sol ayak üzerinde 5 saniye durdu.',false],['5 sn durdu','6 saniye durdu.',false],
  ['fermuari cekemedi','Fermuarı çekti.',false],['fermuari cekemedi','Fermuarı çekmedi.',false],['fermuari cekemedi','Fermuarı çekemedi.',true],['“Dur” dedi','“Bekle” dedi.',false]])
  assert.equal(AI.same(a,b),ok,a+' → '+b);
 const out=AI.corrected([{id:'G1',raw:'agladi'},{id:'G2',raw:'5 kez denedi'}],{records:[{id:'G1',text:'Ağladı.'}]});
 assert.deepEqual(out.map(x=>[x.text,x.kept]),[['Ağladı.',false],['5 kez denedi',true]]);
});
test('Genişletilmiş güvenlik listesi',()=>{
 for(const s of ['Kendini ısırdı.','Bileğini burktu.','Yüzü kızardı, soluk alamadı.','Birkaç saniye gözleri daldı, seslenince yanıt vermedi.','Kolunda morluk vardı.','Öğretmeni evde dövüldüğünü söylediğini aktardı.','Bana vuruyorlar dedi.','Süt içince yüzü kabardı.','Kaşı patladı.','Kafasını duvara vurdu.'])assert(G.detect(s),s);
 for(const s of ['Kulesi düştü, tekrar yaptı.','Topa vurdu.','Davula iki kez vurdu.','Yeni gözlem kaydı hazırlandı.','Bebeği düştü, yerden aldı.'])assert.equal(G.detect(s),'',s);
});
test('İstek · model değiştirme, hata, iptal',async()=>{
 const real=global.fetch,seen=[];const reply=(status,j)=>({ok:status===200,status,json:async()=>j});
 const ok=o=>reply(200,{candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'düşünce'},{text:JSON.stringify(o)}]}}]});
 try{
  let queue=[reply(429,{}),reply(200,{candidates:[{finishReason:'MAX_TOKENS'}]}),ok({hypotheses:[good]})];
  global.fetch=async(u,o)=>{seen.push([u,o]);return queue.shift()};
  const r=await AI.draft('ANAHTAR',f);assert.equal(r.hypotheses.length,1);assert.equal(seen.length,3);assert.equal(new Set(seen.map(x=>x[0])).size,3);
  assert(!seen[0][0].includes('ANAHTAR'));assert.equal(seen[0][1].headers['x-goog-api-key'],'ANAHTAR');assert(!seen[0][1].body.includes('GİZLİ'));
  seen.length=0;queue=[reply(400,{error:{message:'API key not valid'}})];await assert.rejects(AI.draft('X',f),/anahtarı geçersiz/);assert.equal(seen.length,1);
  global.fetch=async()=>{throw new TypeError('x')};await assert.rejects(AI.draft('X',f),/bağlanılamadı/);
  const c=new AbortController();global.fetch=(u,o)=>new Promise((_,no)=>o.signal.addEventListener('abort',()=>no(new Error('a'))));
  const wait=AI.draft('X',f,{signal:c.signal});c.abort();await assert.rejects(wait,/İptal/);
  await assert.rejects(AI.draft('',f),/anahtarını girin/);
 }finally{global.fetch=real}
});
