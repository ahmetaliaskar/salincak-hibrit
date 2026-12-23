'use strict';
// "Rapor yaz": tür seçme, bağlı tablolar, kayıt, son kontrol, Word ve dosya. Ağ isteği çıkmamalı.
const pw=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',out=process.env.TEST_OUT||'test-output';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await pw[engine].launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true,offline:true}),p=await ctx.newPage(),errors=[],net=[];
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^http/.test(r.url()))net.push(r.url())});
 const click=s=>p.locator(s).click(),fill=(s,v)=>p.fill(s,v),text=s=>p.textContent(s),shot=n=>p.screenshot({path:out+'/'+n+'.png',fullPage:true}),go=n=>click('[data-go="'+n+'"]');
 await p.goto(pathToFileURL(path.resolve('Salincak-Hibrit.html')).href);
 assert(await p.isVisible('#uzun'));assert.equal(await p.locator('[data-type]').count(),12);await shot('uzun-giris');await click('#cardless summary');
 await click('[data-type=ayres]');await fill('[data-meta=code]','TEST-9');
 await fill('#i-neden','Giyinirken çok yardım istiyor.\nAnaokulu öğretmeni yönlendirdi. <img src=x onerror=alert(1)>');
 await fill('#i-beklenti','“Montunu kendi giysin yeter.”');
 await fill('#c-alan-0-zor','Montunu ters giyiyor.');await fill('#c-zorluk-0-ad','Montunu kendi giyemiyor');await shot('uzun-1');
 await click('#longNext');assert.equal(await p.locator('#f-dunn h3').count(),0);
 await p.selectOption('#i-surum','1999 sürümü');assert.equal(await p.locator('#f-dunn [data-row]').count(),27);
 await fill('#c-dunn-1-puan','82');await p.locator('#f-dunn [data-del="26"]').click();assert.equal(await p.locator('#f-dunn [data-row]').count(),26);
 await go(0);await go(1);assert.equal(await p.locator('#f-dunn [data-row]').count(),26);await shot('uzun-2');
 await p.selectOption('#i-surum','Duyu Profili 2');assert.equal(await p.locator('#f-dunn [data-row]').count(),4);assert((await text('#f-surum')).includes('daha sık'));assert.equal(await p.inputValue('#c-dunn-0-puan'),'82');
 await go(2);await p.selectOption('#c-hipotez-0-zorluk',{index:1});await fill('#c-hipotez-0-ad','Giysinin yönünü dokunarak ayırt etmekte zorlanıyor olabilir');await fill('#c-hipotez-0-dayanak','Gözü kapalı nesne eşlemede iki denemede de bakmak istedi.');await shot('uzun-3');
 await go(3);await fill('#c-uzun-0-ad','Okul çıkışında montunu kendi giyer');
 assert.equal(await p.locator('#c-kisa-0-uzun option').count(),2);await p.selectOption('#c-kisa-0-uzun',{index:1});await fill('#c-kisa-0-ad','Montunu bir hatırlatmayla giyer');
 await fill('#c-uzun-0-ad','Okulda montunu kendi giyer');assert(await p.inputValue('#c-kisa-0-uzun'));await shot('uzun-4');
 await go(7);await p.selectOption('#c-gas-0-hedef',{index:1});await p.selectOption('#c-gas-0-ilk','-2');await p.selectOption('#c-gas-0-son','+1');assert((await text('#gasScore')).includes('son 60,0'));
 await go(8);const body=await text('#longBody');
 assert(body.includes('U1 bir')||body.includes('Z1 için uzun dönem hedef yok.'));assert(body.includes('K1 bir hipoteze bağlı değil.'));
 assert.equal(await p.locator('.longPaper img').count(),0);assert((await text('.longPaper')).includes('Montunu ters giyiyor.'));assert(!(await text('.longPaper')).includes('Banyo'));await shot('uzun-son');
 await p.locator('[data-field=kisa]').first().click();assert(await p.isVisible('#f-kisa'));
 let dl=p.waitForEvent('download');await click('#longWord');await (await dl).saveAs(path.join(out,'uzun.docx'));
 dl=p.waitForEvent('download');await click('#longBackup');const file=path.join(out,'uzun.json');await (await dl).saveAs(file);
 await go(0);await fill('#i-oyku','Doğum 12.03.2020');await click('#longWord');assert((await text('#inside')).includes('12.03.2020'));await click('#cancel');
 await p.reload();await p.locator('[data-long]').first().click();assert.equal(await p.inputValue('#i-oyku'),'Doğum 12.03.2020');
 // Kişi kartı: bilgi bir kez yazılır, raporlar ondan hazırlanır.
 await click('#longHome');await click('#newCard');assert.equal(await p.inputValue('[data-meta=code]'),'Ç-01');
 await go(5+1);await click('[data-type=seans]');assert((await text('#toast')).includes('Önce karta bir seans'));
 await go(0);await fill('#i-beklenti','“Arkadaşlarıyla oynasın.”');await go(1);await fill('#i-ilk','Kapıda bekledi, sonra <b>arabaları</b> dizdi.');await shot('kart-izlenim');
 await go(3);await fill('#c-seans-0-ad','1. seans, 40 dk');await fill('#c-seans-0-secim','Salıncağı seçti');await click('#f-seans [data-add]');await fill('#c-seans-1-ad','2. seans');await fill('#c-seans-1-secim','Tünelden geçti');await fill('#c-seans-1-yanit','“Bir daha!” dedi.');await shot('kart-seans');
 await click('#toReports');await shot('kart-raporlar');assert.equal(await p.locator('#longBody [data-type]').count(),12);
 await click('[data-type=ayres]');let paper=await text('.longPaper');assert(paper.includes('Vaka kodu: Ç-01'));assert(paper.includes('Kapıda bekledi, sonra <b>arabaları</b> dizdi.'));assert(paper.includes('Tünelden geçti. “Bir daha!” dedi.'));await shot('kart-ayres');
 await click('#longHome');assert.equal(await p.locator('[data-long]').count(),1);
 await click('[data-type=seans]');await p.locator('[data-seans]').first().click();paper=await text('.longPaper');assert(paper.includes('Tünelden geçti'));assert(!paper.includes('Salıncağı seçti'));
 await click('#longHome');assert.equal(await p.locator('[data-long]').count(),2);
 await go(0);await fill('#i-guclu','Araba saymayı seviyor.');await click('#toReports');await p.locator('[data-long]',{hasText:'Duyu bütünleme'}).click();await click('#longPull');await go(8);assert((await text('.longPaper')).includes('Araba saymayı seviyor.'));
 await click('#longHome');await click('#longHome');assert.equal(await p.locator('#people [data-long]').count(),1);await shot('kart-liste');
 await click('#newCard');assert.equal(await p.inputValue('[data-meta=code]'),'Ç-02');await click('#longHome');await p.reload();assert.equal(await p.locator('#people [data-long]').count(),2);
 await p.locator('#people [data-long-delete]').last().click();assert((await text('#inside')).includes('2 rapor silinmez'));await click('#apply');assert.equal(await p.locator('#people [data-long]').count(),1);assert.equal(await p.locator('[data-long]').count(),4);
 await p.setInputFiles('#longFile',file);await p.waitForSelector('#longHome');await click('#longHome');assert.equal(await p.locator('[data-long]').count(),5);
 await p.locator('[data-long]',{hasText:'Duyu bütünleme'}).last().click();
 for(const width of [375,768,1024]){await p.setViewportSize({width,height:820});
  for(let i=0;i<=await p.locator('[data-go]').count()-1;i++){await go(i);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' adım '+i)}
  assert(await p.evaluate(()=>document.querySelector('.longSteps').getBoundingClientRect().top<=document.querySelector('#longBody').getBoundingClientRect().top),'adım çubuğu üstte');await go(3>await p.locator('[data-go]').count()-1?0:3);await p.screenshot({path:out+'/uzun-'+width+'.png'})}
 assert.deepEqual(errors,[]);assert.deepEqual(net,[]);console.log(engine,'Uzun rapor geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
