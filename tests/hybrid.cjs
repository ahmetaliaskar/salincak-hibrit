'use strict';
const pw=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',out=process.env.TEST_OUT||'test-output';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await pw[engine].launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const ctx=await b.newContext({viewport:{width:820,height:1180},hasTouch:true,isMobile:true,acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],bodies=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));
 let answer={},status=200,delay=0;
 await ctx.route(/^https?:/,async r=>{
  assert(r.request().url().startsWith('https://generativelanguage.googleapis.com/'));
  const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
  if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
  bodies.push(r.request().postData());if(delay)await new Promise(x=>setTimeout(x,delay));
  await r.fulfill({status,headers:cors,contentType:'application/json',body:JSON.stringify(status===200?{candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(answer)}]}}]}:{error:{message:'x'}})}).catch(()=>{});
 });
 const tap=s=>p.locator(s).tap(),fill=(s,v)=>p.fill(s,v),text=s=>p.textContent(s);
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1));
 await p.goto(pathToFileURL(path.resolve('Salincak-Hibrit.html')).href+'#not');
 assert.equal(await text('#aiState'),'Gemini kapalı');
 await tap('#new');await fill('[name=code]','GIZLI-7');await fill('[name=age]','6 yaş');await fill('[name=history]','Annesi saç yıkarken ağladığını anlattı.');
 await fill('[name=priority]','Aile banyonun rahat geçmesini istiyor.');await fill('#obs','Tıraş köpüğüne parmak ucuyla değdi ve hemen havluya uzandı. Topu göğsünde tuttu.');
 // First use asks for key and consent, then continues with the draft.
 answer={ok:'tamam',risks:[],participation:{text:'Banyo önceliği ile köpüğe verilen yanıt ilişkili olabilir.',ids:['Ö1','G1']},questions:['Kuru dokuda ne yapıyor?'],
  hypotheses:[{area:'Dokunsal',ids:['Ö1','G1'],text:'Köpüğe kısa temas <img src=x onerror=alert(1)> saç yıkamadaki tepkiyle ilişkili olabilir.',other:'Köpüğün kokusu etkili olabilir.'},
   {area:'Praksi',ids:['G2'],text:'Topu tutma biçimi atışı etkileyebilir.',other:'Topun boyutu etkili olabilir.'},{area:'Görsel',ids:['G9'],text:'Uydurma olabilir.',other:'Yok.'}]};
 await tap('#writeReport');await tap('#aiDraft');assert(await p.isDisabled('#aiSave'));await fill('#aiKeyInput','DENEME');assert(await p.isDisabled('#aiSave'));assert.equal(bodies.length,0);
 await tap('#aiConsent');await tap('#aiSave');await p.waitForSelector('#aiApply');
 assert(!bodies.join().includes('GIZLI-7'));assert.equal(await text('#aiState'),'Gemini hazır');
 assert(await p.isDisabled('#aiApply'));assert((await text('#inside')).includes('1 öneri denetimden geçmediği'));assert.equal(await p.locator('#inside img').count(),0);
 await fits();await p.screenshot({path:out+'/gemini-taslak.png'});
 await tap('[data-take=p]');assert(await p.isDisabled('#aiApply'));await tap('[data-take="0"]');await fill('#ai-t0','Düzeltilmiş dokunsal yorum.');await tap('#aiApply');
 let paper=await text('#paper');assert(paper.includes('Düzeltilmiş dokunsal yorum. [Ö1, G1]')&&!paper.includes('Topu tutma biçimi')&&!paper.includes('Kuru dokuda'));
 await p.reload();assert((await text('#paper')).includes('Düzeltilmiş dokunsal yorum.'));assert.equal(await text('#aiState'),'Gemini hazır');
 const dl=p.waitForEvent('download');await tap('#backup');const file=out+'/hibrit.json';await (await dl).saveAs(file);assert(!fs.readFileSync(file,'utf8').includes('DENEME'));
 const word=p.waitForEvent('download');await tap('#word');await (await word).saveAs(out+'/hibrit.docx');
 await tap('#writeReport');await tap('#aiReopen');assert.equal(await p.inputValue('#ai-t0'),'Düzeltilmiş dokunsal yorum.');await tap('#aiApply');
 await fill('#obs','Tıraş köpüğüne değdi. Topu tuttu.');assert(await p.isVisible('#changedSummary'));assert(!(await text('#paper')).includes('Düzeltilmiş'));
 // Safety flag from Gemini stops commentary until it is cleared.
 answer={risks:[{id:'G1',reason:'Olası cilt tepkisi'}],participation:{text:'',ids:[]},questions:[],hypotheses:[{area:'Dokunsal',ids:['G1'],text:'Temas ilişkili olabilir.',other:'Koku etkili olabilir.'}]};
 await tap('#writeReport');await tap('#aiDraft');await p.waitForSelector('#aiNoRisk');await tap('#aiStop');assert(await p.isVisible('#safety'));await p.reload();assert(await p.isVisible('#safety'));
 // A flagged case must be recoverable from the same form.
 await tap('#writeReport');assert(await p.isVisible('#aiNoRisk'),'uyarı yeniden incelenebilmeli');
 await tap('#aiNoRisk');await tap('#aiGo');assert(!await p.isVisible('#safety'));await p.waitForSelector('#aiDraft');
 // Failure, cancel and local fallback.
 status=503;await tap('#aiDraft');await p.waitForSelector('#aiRetry');assert((await text('#inside')).includes('yanıt veremiyor'));await tap('#aiBack');assert(await p.isVisible('#makeDraft'));
 status=200;delay=1500;await tap('#aiDraft');await tap('#aiCancel');await p.waitForTimeout(1800);assert(!await p.isVisible('#dialog'));delay=0;
 // Language edit keeps a sentence whose meaning changed.
 await fill('#obs','sag ayak 5 sn durdu. fermuari cekemedi.');answer={records:[{id:'G1',text:'Sağ ayak üzerinde 5 saniye durdu.'},{id:'G2',text:'Fermuarı çekti.'}]};
 await tap('#rewrite');await tap('#aiEdit');await p.waitForFunction(()=>/özgün hali/.test(document.querySelector('#aiEditStatus').textContent));
 assert.equal(await p.inputValue('#revision'),'Sağ ayak üzerinde 5 saniye durdu. fermuari cekemedi.');assert(await p.isDisabled('#putEdit'));await tap('#dismiss');
 // Nothing leaves the device for local hazards or identifiers.
 const n=bodies.length;await fill('#obs','Makasla parmağını kesti.');await tap('#writeReport');assert(!await p.isVisible('#aiDraft'));await tap('#dismiss');
 await fill('#obs','Annesinin numarası 0532 123 45 67. Topu tuttu.');await tap('#writeReport');await tap('#aiDraft');assert((await text('#inside')).includes('telefon numarası'));await tap('#dismiss');assert.equal(bodies.length,n);
 await tap('#aiSettings');await tap('#aiForget');assert.equal(await text('#aiState'),'Gemini kapalı');await p.reload();assert.equal(await text('#aiState'),'Gemini kapalı');
 await p.setViewportSize({width:390,height:844});await tap('#aiSettings');await fits();await p.screenshot({path:out+'/gemini-ayar.png'});
 assert.deepEqual(errors,[]);console.log(engine,'Hibrit akış geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
