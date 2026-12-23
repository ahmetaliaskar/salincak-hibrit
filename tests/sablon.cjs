'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),M=require('../sablon.js'),S=require('../synthesis.js');
const rec=(type,values={})=>M.clean({type,values,code:'P-01'});
test('On iki tür, Ayres sekiz basamak',()=>{
 assert.equal(M.types.length,12);assert.deepEqual(M.groups.flatMap(g=>g[1]).sort(),M.types.map(t=>t.id).sort());assert.equal(M.type('ayres').steps.length,8);
 for(const t of [M.card,...M.types]){assert(M.fields(t).every(Boolean),t.id);const ids=M.fields(t).map(f=>f.id);assert.equal(new Set(ids).size,ids.length,t.id);
  for(const f of M.fields(t))for(const c of f.cols||[])if(c.type.startsWith('link:'))assert(ids.includes(c.type.slice(5)),t.id+' '+f.id+' '+c.type)}
});
test('Boş rapor ve hazır satırlar çıktıya bilgi eklemez',()=>{
 for(const t of M.types){assert.deepEqual(M.build(rec(t.id)).blocks,[]);assert.deepEqual(M.chain(rec(t.id)),[]);assert(M.missing(rec(t.id)).length)}
 const r=rec('ayres',{alan:[{id:'a',ad:'Uyku',hazir:true}],surum:'1999 sürümü',dunn:[{id:'b',ad:'Çeyrek: Kayıt',hazir:true}]});
 assert.deepEqual(M.build(r).blocks,[]);
});
const full={zorluk:[{id:'z1',ad:'Montunu giyemiyor'},{id:'bos'},{id:'z2',ad:'Oyunda sıra beklemiyor'}],hipotez:[{id:'h1',zorluk:'z1',ad:'Olası neden',dayanak:'Gözlem'}],
 uzun:[{id:'u1',zorluk:'z1',ad:'Montunu giyer'}],kisa:[{id:'k1',uzun:'u1',hipotez:'h1',ad:'Fermuarı çeker'},{id:'k2',uzun:'u1',ad:'Kolunu geçirir'}],gas:[{id:'g1',hedef:'k1',ilk:'-2',son:'+1'}]};
test('Zincir kopuk bağları bulur, numaralar dolu satırlardan verilir',()=>{
 const t=M.chain(rec('ayres',full)).map(x=>x.text);
 assert(t.includes('Z2 için hipotez yok.'));assert(t.includes('Z2 için uzun dönem hedef yok.'));assert(t.includes('K2 bir hipoteze bağlı değil.'));assert(t.includes('K2 için sonuç yazılmadı.'));
 assert(!t.some(x=>x.startsWith('Z1')||x.startsWith('Z3')||x.startsWith('K1')));assert(!t.some(x=>x.includes('ölçütü yok')));
 const tables=M.build(rec('ayres',full)).blocks.filter(b=>b.table);
 assert.deepEqual(tables[0].table.rows.map(r=>r[0]),['Z1','Z2']);assert(JSON.stringify(tables).includes('["Dayandığı hipotez","H1"]'));
});
test('GAS T puanı yayımlanan değerlerle aynı',()=>{
 assert.equal(M.tscore([2,2,0,0,2]).toFixed(2),'68.09');assert.equal(M.tscore([0,0]),50);assert.equal(M.tscore([]),null);assert.equal(M.tscore([3]),null);
 assert(M.gasText({gas:[{ilk:'-2',son:'+1'},{ilk:'-1',son:''}]}).includes('(1 hedef, eşit ağırlık): başlangıç 30,0, son 60,0'));
 assert.equal(M.gasText({}),'');
});
test('Kimlik ve yazım denetimi',()=>{
 const r=M.review(rec('seans',{s:'Annesi 12.03.2020 doğumlu dedi. Tel 0532 123 45 67.',a:'Bu durum BÜYÜK ÖNEM TAŞIMAKTADIR. Bütüncül bir yaklaşım gerekir.',o:'Deniz tahtaya iki elimi tutarak çıktı.',p:'Deniz tahtaya iki elimi tutarak çıktı.'}));
 assert.equal(r.filter(x=>x.tag==='kimlik').length,2);assert.equal(r.filter(x=>x.tag==='yazim').length,3);
 assert.equal(M.review(rec('seans',{o:'Denge tahtasında 12 saniye durdu. “Sen önce geç” dedi.'})).length,0);
});
test('Bozuk kayıt temizlenir',()=>{
 assert.equal(typeof rec('ayres').id,'string');assert.notEqual(rec('ayres').id,rec('ayres').id);
 assert.equal(M.clean({type:'yok',values:{}}),null);assert.equal(M.clean(null),null);
 const r=M.clean({id:'"><img>',type:'ayres',values:{neden:5,surum:'x',zorluk:[null,{id:'<b>',ad:'A',x:'y'}],yabanci:'z'}});
 assert.match(r.id,/^[a-z0-9]+$/);assert.equal(r.values.neden,undefined);assert.equal(r.values.surum,'');assert.equal(r.values.yabanci,undefined);assert.equal(r.values.zorluk.length,1);assert.equal(r.values.zorluk[0].x,undefined);
});
test('Sözcük içi yanlış eşleşme yok',()=>{
 const care=S.routines.care[1],move=S.routines.mobility[1];
 assert(!care.test('evde yaptiklarini anlatarak konustu'));assert(care.test('taragi eline aldi'));assert(care.test('sacini tarakla taradi'));
 assert(!move.test('cengele astı'));assert(move.test('engelin uzerinden gecti'));
});

const kart=()=>rec('kart',{neden:'Giyinirken yardım istiyor.',beklenti:'“Montunu giysin.”',alan:[{id:'a1',ad:'Uyku',hazir:true},{id:'a2',ad:'Giyinme',hazir:true,zor:'Mont'}],surum:'1999 sürümü',dunn:[{id:'d1',ad:'Çeyrek: Kayıt',hazir:true,puan:'48'}],
 seans:[{id:'s1',ad:'1. seans, 40 dk',secim:'Salıncağı seçti',yanit:'“Bir daha!” dedi.',yorum:'Hareketi seviyor olabilir',degisim:'Tünel eklenecek'},{id:'s2',ad:'2. seans',secim:'Tünelden geçti.'}],
 ...full,kisa:[{id:'k1',uzun:'u1',hipotez:'h1',ad:'Fermuarı çeker',g1:'Hiç çekmiyor',g4:'Kendi çekiyor'}]});
test('Karttan her tür rapor hazırlanır, kartta olmayan bir şey yazılmaz',()=>{
 const c=kart(),card=JSON.stringify(c);
 for(const t of M.types){const r=M.make(t.id,c,'s1');assert.equal(r.person,c.id);assert.equal(r.code,'P-01');assert(M.build(r).blocks.length,t.id);assert.equal(M.fill(r,c),0,t.id+' ikinci kez değişmez')}
 assert.equal(JSON.stringify(c),card,'kart değişmez');
 const a=JSON.stringify(M.build(M.make('ayres',c)).blocks);
 assert(a.includes('Salıncağı seçti. “Bir daha!” dedi. Hareketi seviyor olabilir. Tünel eklenecek.'));assert(a.includes('Kullanılan sürüm: Duyu Profili (1999).'));assert(!a.includes('Uyku'));
 assert(!M.chain(M.make('ayres',c)).some(x=>x.text.startsWith('K1 bir')),'bağlar korunur');
 const s=M.make('seans',c,'s1').values;assert.equal(s.s,'“Bir daha!” dedi.');assert.equal(s.o,'Salıncağı seçti');assert.equal(s.p,'Tünel eklenecek');
 const i=M.make('ilerleme',c).values;assert.equal(i.hizmet,'2 seans kaydedildi. İlk kayıt: 1. seans, 40 dk. Son kayıt: 2. seans.');
 assert.deepEqual(i.ilerleyis.map(r=>[r.ad,r.ilk,r.son]),[['Fermuarı çeker','Hiç çekmiyor','Kendi çekiyor']]);
});
test('Güncelleme yazılanı korur, yeni seansı ekler',()=>{
 const c=kart(),r=M.make('ayres',c);r.values.neden='Kendi cümlem.';r.values.seans[0].secim='Düzelttim';
 c.values.neden='Başka';c.values.seans.push({id:'s3',ad:'3. seans',secim:'Atladı'});c.values.guclu='Araba saymayı seviyor.';
 assert.equal(M.fill(r,c),2);assert.equal(r.values.neden,'Kendi cümlem.');assert.equal(r.values.seans[0].secim,'Düzelttim');assert.equal(r.values.seans.length,3);assert.equal(r.values.guclu,'Araba saymayı seviyor.');
});
test('Boş karttan boş rapor',()=>{for(const t of M.types)assert.deepEqual(M.build(M.make(t.id,rec('kart'))).blocks,[],t.id)});
