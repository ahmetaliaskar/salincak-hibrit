'use strict';
// Özet okuma: sahte PubMed yanıtıyla, izin verilen adres dışında istek çıkmadığını da denetler.
const pw=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',out=process.env.TEST_OUT||'test-output';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await pw[engine].launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const ctx=await b.newContext({viewport:{width:820,height:1180},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errors=[],urls=[];
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));let fail=false;
 await ctx.route(/^https?:/,r=>{urls.push(r.request().url());return fail?r.abort():r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'text/xml',body:'<A><Abstract><AbstractText Label="METHODS">Kids &lt;img src=x onerror=alert(1)&gt; played.</AbstractText><AbstractText>End.</AbstractText></Abstract></A>'})});
 const tap=s=>p.locator(s).tap(),shot=n=>p.screenshot({path:out+'/'+n+'.png'});
 await p.goto(pathToFileURL(path.resolve('Salincak-Hibrit.html')).href+'#not');await shot('rapor');
 await tap('#examplesMenu summary');await shot('menu');await tap('#case h1');assert(!await p.isVisible('#samples'));
 await tap('nav [data-page=cards]');await shot('konular');await p.locator('[data-group]').nth(1).tap();await shot('kartlar');
 await p.locator('#cardResults [data-id]').first().tap();await shot('kart');await tap('[data-phrase="0"]');await tap('#confirmPhrase');await tap('#addPhrase');assert(await p.isVisible('#paper'));
 await tap('nav [data-page=cards]');await tap('#library [data-page=papers]');assert.equal(urls.length,0);
 // Her bağlantı dolu ve dış adrese gitmeli.
 const hrefs=await p.locator('#pubResults a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
 assert(hrefs.filter(h=>/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/.test(h)).length===20&&hrefs.every(h=>/^https:\/\/(pubmed|pmc)\.ncbi\.nlm\.nih\.gov\/./.test(h)),'makale bağlantıları');
 const first=p.locator('#pubResults .item').first();await first.locator('[data-abstract]').tap();await first.getByText('METHODS').waitFor();
 assert.equal(await first.locator('.abstract img').count(),0);assert(urls.length===1&&urls[0].startsWith('https://eutils.ncbi.nlm.nih.gov/'));await shot('makaleler');
 await first.locator('[data-abstract]').tap();await first.locator('[data-abstract]').tap();assert.equal(urls.length,1,'özet bir kez alınır');
 fail=true;const second=p.locator('#pubResults .item').nth(1);await second.locator('[data-abstract]').tap();await second.getByText('Özet alınamadı').waitFor();
 await first.locator('[data-paper]').tap();await tap('#favorites');assert.equal(await p.locator('#pubResults .item').count(),1);assert(await p.isVisible('#exportPubs'));
 await tap('nav [data-page=case]');await tap('#writeReport');await shot('taslak');await tap('#dismiss');
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));await shot('telefon-rapor');await tap('nav [data-page=cards]');await shot('telefon-kitaplik');await tap('#library [data-page=papers]');await shot('telefon-makale');
 await p.setViewportSize({width:1280,height:900});await tap('nav [data-page=case]');await shot('genis-rapor');
 assert.deepEqual(errors,[]);console.log(engine,'Kitaplık ve özet okuma geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
