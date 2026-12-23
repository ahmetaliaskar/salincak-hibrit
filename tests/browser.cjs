const pw=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const cases=require('../examples.json'), report=require('../engine.js').report;
const engine=process.env.ENGINE||'chromium';
const out=process.env.TEST_OUT||'test-output';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await pw[engine].launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const ctx=await b.newContext({viewport:{width:1366,height:900},acceptDownloads:true,offline:true});
  const p=await ctx.newPage(),errors=[],requests=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.goto(pathToFileURL(path.resolve('Salincak-Hibrit.html')).href+'#not');
  const click=selector=>p.locator(selector).click(),text=s=>p.locator(s).textContent(),fill=(s,v)=>p.locator(s).fill(v);
  for(const [i,{record:r}] of cases.entries()){
   await click('#examplesMenu summary');await click('#samples');await click('[data-sample="'+i+'"]');
   const body=await text('#paper');
   assert(body.includes(r.obs));assert(body.includes(r.code));assert(body.includes(r.history));assert(!body.includes('undefined'));
   assert.equal(await p.isEnabled('#word'),true);
   if(i===11){
    const dl=p.waitForEvent('download');await click('#word');
    await (await dl).saveAs(path.join(out,'case12.docx'));
    await p.emulateMedia({media:'print'});assert(!await p.isVisible('#entry'));assert(await p.isVisible('#paper'));
    if(engine==='chromium')await p.pdf({path:path.join(out,'case12.pdf'),preferCSSPageSize:true});
    await p.emulateMedia({media:'screen'});
   }
   if(r.measure)assert(body.includes(report(r).comparison.ok?'Hesaplanan fark':'ayrı gösterildi'));
  }
  console.log(engine,'30 vaka görüntülendi');
  await click('#new');assert(await p.isDisabled('#word'));
  await fill('[name=code]','TEST-KOD');await fill('#obs','Kalemini aldı. <img src=x onerror=alert(1)>');
  assert.equal(await p.locator('#paper img').count(),0);assert((await text('#paper')).includes('<img'));
  await click('#compose');await p.selectOption('#task','0');await p.selectOption('#action','0');
  await fill('#amount','3,5');await p.selectOption('#unit','dakika');await click('#insertDraft');
  assert((await text('#paper')).includes('Eşleştirme oyununa 3,5 dakika katıldı.'));
  await click('#compose');await p.selectOption('#mode','speech');await p.selectOption('#source','Baba');
  await fill('#quote','Bilmiyorum');await click('#insertDraft');assert((await text('#paper')).includes('Baba, “Bilmiyorum” dedi.'));
  await click('#choose');await fill('#pickQuery','fermuar');await click('#picks [data-id="K01"]');
  await click('[data-phrase="1"]');assert(await p.isDisabled('#addPhrase'));
  await p.check('#confirmPhrase');await fill('#phraseText','Kendi gözlemim.');assert(await p.isDisabled('#addPhrase'));
  await p.check('#confirmPhrase');await click('#addPhrase');assert((await text('#paper')).includes('Kendi gözlemim.'));
  await click('[data-step=interpret]');await click('#ownIdea summary');await fill('[name=hypothesis]','Dayanaksız yorum');assert(!(await text('#paper')).includes('Dayanaksız yorum'));
  await fill('[name=basis]','Örnek dayanak');assert((await text('#paper')).includes('Dayanaksız yorum'));
  await click('#goalBuilder');assert(await p.isDisabled('#addGoal'));
  for(const [k,v] of Object.entries({owner:'Aile',routine:'Ödev',place:'Ev',criterion:'İki satır yazma',help:'Sözel ipucu',when:'Üç hafta sonra'}))await fill('#g-'+k,v);
  assert(!(await text('#paper')).includes('İki satır yazma'));await click('#addGoal');
  assert((await text('#paper')).includes('İki satır yazma'));
  await click('[data-step=metric]');await p.check('[name=measure]');assert(await p.isDisabled('#word'));await p.uncheck('[name=measure]');
  await click('#new');await click('#cancel');assert((await text('#paper')).includes('Kendi gözlemim.'));
  const dl=p.waitForEvent('download');await click('#backup');const file=path.join(out,'backup.json');await (await dl).saveAs(file);
  await click('#save');
  await click('#new');await click('[data-page=archive]');await click('[data-open="0"]');assert((await text('#paper')).includes('Kendi gözlemim.'));
  await click('#new');await click('[data-page=archive]');await p.setInputFiles('#file',file);
  await p.waitForSelector('#paper:visible');assert((await text('#paper')).includes('Kendi gözlemim.'));
  await click('nav [data-page=cards]');assert.equal(await p.locator('[data-group]').count(),14);
  await p.locator('[data-group]').first().click();assert.equal(await p.locator('#cardResults [data-id]').count(),24);await click('#allCards');
  await fill('#cardQuery','labirent');await click('#cardResults [data-id]');await click('#cardPapers');assert(await p.isVisible('#papers'));assert.equal(await p.inputValue('#pubGroup'),'Yazı');
  await click('#library [data-page=cards]');
  await click('#refs');assert.equal(await p.locator('#inside .ref').count(),72);await click('#dismiss');
  await click('#library [data-page=papers]');await p.selectOption('#pubGroup','');
  await fill('#pubQuery','otizm uyku');const tr=await p.locator('#pubResults h3').allTextContents();assert(tr.length>5&&tr.some(t=>/sleep/i.test(t)));
  await p.selectOption('#pubKind','Sistematik derleme');assert((await p.locator('#pubResults .pill').allTextContents()).every(t=>t==='Sistematik derleme'));await p.selectOption('#pubKind','');
  await fill('#pubQuery','autism');await p.check('#pmc');assert(await p.locator('[data-paper]').count()>0);
  await p.locator('[data-paper]').first().click();await click('#favorites');assert.equal(await p.locator('[data-paper]').count(),1);
  const dl2=p.waitForEvent('download');await click('#exportPubs');const pubfile=path.join(out,'papers.txt');await (await dl2).saveAs(pubfile);
  assert(!fs.readFileSync(pubfile,'utf8').includes('TEST-KOD'));assert(/pubmed\.ncbi\.nlm\.nih\.gov\/\d+/.test(fs.readFileSync(pubfile,'utf8')));
  await p.reload();await click('[data-page=archive]');assert.equal(await p.locator('[data-open]').count(),1);
  await click('[data-delete]');await click('#apply');assert.equal(await p.locator('[data-open]').count(),0);
  for(const width of [375,768,1024]){
   await p.setViewportSize({width,height:820});
   for(const page of ['uzun','case','cards','papers','archive']){
    if(page==='papers')await click('#library [data-page=papers]');else await click('nav [data-page='+page+']');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page+' '+width);
   }
  }
  await click('nav [data-page=case]');await click('#new');await fill('[name=code]','TEST-03');
  const raw='zil çalınca kulaklarını kapattı. Rahatsız olduğunu söylemedi.\nsol tek ayak 3,5 sn desteksiz';
  await fill('#obs',raw);
  await p.setViewportSize({width:375,height:812});
  await click('#rewrite');assert(await p.isDisabled('#putEdit'));assert((await text('#inside')).includes('Beyan yok'));
  assert(await p.evaluate(()=>document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1));
  await click('#noEdit');assert.equal(await p.inputValue('#obs'),raw);
  await click('#rewrite');await p.check('#acceptEdit');await click('#putEdit');
  assert((await text('#paper')).includes('3,5 saniye desteksiz durdu.'));
  await click('[data-step=interpret]');await click('#assist');assert(await p.isDisabled('#putIdea'));
  assert.equal(await p.inputValue('#method'),'asi');assert(!(await text('#paper')).includes('İşitsel yanıt'));
  await p.selectOption('#sentence','1');assert.equal(await p.locator('#idea').count(),0);
  await p.selectOption('#sentence','0');await p.check('#acceptIdea');
  await fill('#idea','Kullanıcının incelediği örnek yorum.');assert(await p.isDisabled('#putIdea'));
  await p.selectOption('#method','peo');await p.selectOption('#method','asi');
  assert.equal(await p.inputValue('#idea'),'Kullanıcının incelediği örnek yorum.');
  await p.check('#acceptIdea');await click('#putIdea');
  assert((await text('#paper')).includes('Kullanıcının incelediği örnek yorum.'));
  await click('#assist');await p.selectOption('#method','peo');await p.check('#acceptIdea');await click('#putIdea');
  assert.equal(await p.locator('[data-revise]').count(),2);
  await p.locator('[data-revise]').first().click();assert.equal(await p.inputValue('#idea'),'Kullanıcının incelediği örnek yorum.');
  await fill('#idea','Düzenlenmiş örnek yorum.');await p.check('#acceptIdea');await click('#putIdea');
  await click('#save');await click('#new');await click('[data-page=archive]');await click('[data-open="0"]');
  assert((await text('#paper')).includes('Düzenlenmiş örnek yorum.'));
  const revised=p.waitForEvent('download');await click('#word');await (await revised).saveAs(path.join(out,'review.docx'));
  await click('#restoreNote');await click('#apply');assert.equal(await p.inputValue('#obs'),raw);
  assert(!(await text('#paper')).includes('Düzenlenmiş örnek yorum.'));assert(await p.isVisible('#stale'));
  await click('#stale');await p.locator('[data-drop]').first().click();await click('#apply');
  assert.equal(await p.locator('[data-revise]').count(),1);
  await click('[data-step=notes]');await fill('#obs','<img src=x onerror=alert(1)>');await click('#rewrite');assert.equal(await p.locator('#dialog img').count(),0);await click('#dismiss');
  console.log(engine,'Türkçe, ASI, ek yorum, düzenleme, arşiv, Word ve dayanak denetimi geçti.');
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log(engine,'Kayıt, onay, dışa aktarma, yeniden açma, kitaplık, literatür, mobil başarılı. Ağ isteği yok.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
