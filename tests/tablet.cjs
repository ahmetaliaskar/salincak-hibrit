'use strict';
const pw=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',out=process.env.TEST_OUT||'test-output';
(async()=>{
 const b=await pw[engine].launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const ctx=await b.newContext({viewport:{width:820,height:1180},hasTouch:true,isMobile:true,offline:true,acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],net=[];
 p.setDefaultTimeout(5500);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^http/.test(r.url()))net.push(r.url())});
 const tap=s=>p.locator(s).tap(),fill=(s,v)=>p.fill(s,v),text=s=>p.textContent(s);
 const home=pathToFileURL(path.resolve('Salincak-Hibrit.html')).href+'#not';
 await p.goto(home);await tap('#new');await fill('[name=code]','T-01');await fill('#obs','Hamura dokunmak istemedi.');
 await p.reload();assert.equal(await p.inputValue('#obs'),'Hamura dokunmak istemedi.');assert((await text('#draftStatus')).includes('geri yüklendi'));
 await tap('#save');await fill('#obs','Çorap dikişinden rahatsız oluyor.');await tap('#save');
 await tap('[data-page=archive]');assert.equal(await p.locator('[data-open]').count(),1);
 await tap('[data-open="0"]');assert.equal(await p.inputValue('#obs'),'Çorap dikişinden rahatsız oluyor.');
 await tap('[data-step=interpret]');await tap('#assist');assert.equal(await p.inputValue('#method'),'asi');await tap('#dismiss');await tap('[data-step=notes]');
 await fill('#obs','Makasla parmağını kesti. Zil çalınca kulaklarını kapattı.');
 assert(await p.isVisible('#safety'));for(const id of ['#assist','#writeReport']){if(id==='#assist')await tap('[data-step=interpret]');await tap(id);assert((await text('#inside')).includes('durduruldu'));assert(!await p.isVisible('#putIdea'));await tap('#dismiss')}
 await tap('#new');await tap('#apply');
 for(let i=0;i<4;i++){
  await p.setViewportSize(i%2?{width:1180,height:820}:{width:820,height:1180});
  await tap('#examplesMenu summary');await tap('#reports');await tap('[data-demo="'+i+'"]');
  if(i===0){await fill('#goal-aim','6');await tap('#makeDraft');assert(await p.isVisible('#invalidGoal'));await fill('#goal-aim','4')}
  await tap('#makeDraft');assert(await p.isVisible('#summary-participation'));assert(await p.isDisabled('#addSummary'));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1));
  if(i===1)await p.screenshot({path:out+'/tablet.png'});
  await tap('#approveSummary');await tap('#addSummary');assert((await text('#paper')).includes('ASI çerçevesinde'));
  const wait=p.waitForEvent('download');await tap('#word');await (await wait).saveAs(path.join(out,'A-0'+(i+1)+'.docx'));
  if(i===1&&engine==='chromium')await p.pdf({path:out+'/combined.pdf',format:'A4'});
  await tap('#save');await p.reload();assert((await text('#paper')).includes('ASI çerçevesinde'));
  await tap('#writeReport');await tap('#makeDraft');await tap('#approveSummary');
  await fill('#summary-other','Deneme düzenlemesi.');assert(await p.isDisabled('#addSummary'));await tap('#approveSummary');await tap('#addSummary');
  assert((await text('#paper')).includes('Deneme düzenlemesi.'));
  await fill('[name=history]','Öykü değişti.');assert(await p.isVisible('#changedSummary'));assert(!(await text('#paper')).includes('Deneme düzenlemesi.'));
  await tap('#new');await tap('#apply');
 }
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>window.scrollTo(0,0));
 await p.locator('#mobile').getByText('Önizlemeye git').waitFor({state:'visible',timeout:1500}).catch(()=>{});
 assert((await text('#mobile')).includes('Önizlemeye git'));
 await tap('#examplesMenu summary');await tap('#labTest');await fill('#labInput','Makasla parmağını kesti.\nHamura dokunmak istemedi.');await tap('#labRun');
 assert((await text('#labRows')).includes('2 cümle · 1 güvenlik uyarısı'));assert((await text('#labRows')).includes('Dokunsal yanıt'));await fill('[data-comment="1"]','Deneme');
 await tap('#dismiss');await p.reload();await tap('#examplesMenu summary');await tap('#labTest');await tap('#labRun');assert.equal(await p.inputValue('[data-comment="1"]'),'Deneme');
 await tap('#labClear');await tap('#apply');assert.equal(await p.inputValue('#labInput'),'');await tap('#dismiss');
 await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('storage disabled')}})});
 await p.reload();await fill('#obs','Kayıt yok');assert((await text('#draftStatus')).includes('kullanılamıyor'));
 assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
 console.log(engine,'Dokunma, taslak, arşiv, 4 rapor, uyarılar, eksik depolama, Word ve görünüm geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
