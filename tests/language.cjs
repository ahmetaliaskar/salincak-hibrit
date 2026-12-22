'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const T=require('../language'),C=require('../clinical'),P=require('../engine'),cards=require('../library').cards;
const rows=s=>T.analyze(s,cards),suggest=s=>T.paragraph(rows(s)),model=s=>C.model(rows(s)[0]);
const methods=s=>model(s).choices.map(c=>c.id);
const scenarios=[
 ['Zil çalınca kulaklarını kapattı.','İşitsel yanıt'],
 ['Salıncakta hızlanınca inmek istedi.','Hareket ve postür'],
 ['Islak süngere dokundu.','Dokunsal yanıt'],
 ['Merdivenden inerken korkuluğa tutundu.','Denge ve postüral kontrol'],
 ['Fermuarı tek başına çekemedi.','İki taraflı koordinasyon'],
 ['Gösterilen ilk hareketi taklit etti.','Praksi ve hareket sırası'],
 ['Kalemi kâğıda bastırdı.','Kuvvet ayarı']
];
for(const [s,name] of scenarios)test('ASI · '+name,()=>{
 const a=model(s).choices.find(x=>x.id==='asi');assert.equal(a.method,'ASI · '+name);
 assert(a.text&&a.other&&a.question&&a.url.startsWith('https://'));
 assert(!P.report({obs:s}).plain.includes(a.text));
});
const stops=['Korktuğunu söylemedi.','Fermuarı kapatma denenmedi.','Makasla kesme gözlenmedi.','Zil çalınca kulaklarını kapattı mı?','Fermuarı çekmiş olabilir.','Su içerken öksürdü.','Yutma hakkında bilgi verilmedi.','Salıncakta ağrı bildirdi.','Salıncak resmi gösterildi.','Zil çaldı.','Salıncakta hareket başlamadan inmek istedi.','Tek ayakta duruş değerlendirilmedi.','Öğretmeni fermuarı çektiğini bildirmedi.','Yardım isteyip istemediği bilinmiyor.'];
for(const s of stops)test('Yorum üretilmez · '+s,()=>assert.deepEqual(methods(s),[]));
test('İstemedi ve yapamadı ayrılır',()=>{
 for(const s of ['Yardım istemedi.','Zil çalınca ağlamadı.','Salıncakta beklemedi.','Kalemini bırakmadı.']){
  assert(!T.tags(s).includes('Yapamama'));assert(!T.tags(s).includes('Yardım talebi'));assert(!methods(s).includes('asi'));
 }
 assert(T.tags('Ayakkabısını giyemedi.').includes('Yapamama'));
 assert(T.tags('Yardım istedi.').includes('Yardım talebi'));
 assert(!T.tags('Yardım istedi.').includes('Destek ifadesi'));
 assert(!T.tags('El desteği almadı.').includes('Destek ifadesi'));
 assert(!T.tags('Tek başına çekemedi.').includes('Bağımsızlık ifadesi'));
});
test('Ondalık, sıra sayısı, kısaltma ve alıntı',()=>{
 const s='1. denemede 3,5 sn. bekledi. “Yok. Dur!” dedi. Yorgunluk bildirmedi.';
 assert.equal(rows(s).length,3);assert.equal(suggest(s),'1. denemede 3,5 saniye bekledi.\n“Yok. Dur!” dedi.\nYorgunluk bildirmedi.');
 assert.equal(suggest('“3 dk sonra” dedi.'),'“3 dk sonra” dedi.');
 assert.equal(T.sentences('Ödev 5 dk. Kalemini bıraktı.').length,2);
});
test('Aktaran kişi ve yönelme',()=>{
 for(const [s,n] of [['Annesi evde zorlandığını söyledi.','Anne'],['öğretmeni: evde denemiş','Öğretmen'],['Anneye göre zil çalınca irkilmiş.','Anne'],['Babası üzgün olduğunu aktardı.','Baba'],['Öğretmenine kitabı verdi.',''],['Anneye söylemedi.','']])assert.equal(T.speaker(s),n);
 assert.equal(T.speaker(suggest('anne: evde fermuarı çekti')),'Anne');
});
test('Kısa nottan Türkçe öneri',()=>{
 assert.equal(suggest('sag tek ayak 3,5 sn desteksiz'),'Sağ tek ayak üzerinde 3,5 saniye desteksiz durdu.');
 assert.equal(suggest('fermuar: tek basina cekemedi'),'Fermuarı tek başına çekemedi.');
 assert.equal(suggest('makasla kesme: sözel ipucuyla tamamladı'),'Makasla kesme görevini sözel ipucuyla tamamladı.');
 assert.equal(suggest('yapboz 3 dk katıldı'),'Yapboz etkinliğine 3 dakika boyunca katıldı.');
 assert.equal(suggest('Kâğıdı sol eliyle tuttu. Sağ eliyle kesti.'),'Kâğıdı sol eliyle tuttu ve sağ eliyle kesti.');
 assert.equal(suggest('Kâğıdı sol eliyle tuttu. Sağ eliyle kesmedi.'),'Kâğıdı sol eliyle tuttu. Sağ eliyle kesmedi.');
});
test('Teknikler bağlama göre sunulur',()=>{
 const s='Annesi evde fermuarı çekemediğini söyledi.';
 assert.deepEqual(methods(s),['asi','task','peo','coop','family']);
 assert(model(s).choices.every(x=>x.text.includes('aktarılan bilgiye')));
 assert(methods('Görsel programda pijama kartını seçti.').includes('visual'));
 assert(!methods('Zil çalınca kulaklarını kapattı.').includes('coop'));
 assert(!methods('Fermuarı çekmek için yardım istedi.').includes('asi'));
});
test('Onay, dayanak, özgün not ve eski yorum denetimi',()=>{
 const obs=scenarios[0][0],choice=model(obs).choices[0];
 const rec={...choice,basis:obs,snapshot:obs,approved:true};
 const render=(x,s=obs)=>P.report({obs:s,reviews:JSON.stringify([x]),original:'gizli ilk not'}).plain;
 assert(render(rec).includes(choice.text));assert(!render(rec).includes(choice.question));
 assert(!render(rec).includes('gizli ilk not'));
 for(const x of [{...rec,basis:'yanlış'},{...rec,approved:false},{...rec,other:''},null])assert(!render(x).includes(choice.text));
 assert(!render(rec,'Not değişti.').includes(choice.text));
 assert.deepEqual(P.reviews('invalid'),[]);
});
test('Sayısal içerik ve alıntılar tüm örneklerde korunur',()=>{
 for(const {record:{obs}} of require('../examples')){
  for(const re of [/\d+(?:[.,]\d+)?/g,/“[^”]*”/g])assert.deepEqual(suggest(obs).match(re),obs.match(re));
 }
});
if(process.env.SAVE_RESULTS)fs.writeFileSync('interpretations.json',JSON.stringify([...scenarios.map(x=>x[0]),'Annesi evde fermuarı çekemediğini söyledi.','Görsel programda pijama kartını seçti.',...stops].map(s=>({s,...model(s)})),null,2));
