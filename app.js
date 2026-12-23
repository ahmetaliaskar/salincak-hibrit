(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icons={
 page:'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6m-6 4h5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 book:'M12 6q-5-3-10-1v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14',
 folder:'M2 6V4h7l3 3h10v13H2zM2 10h20',
 edit:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
 ruler:'M3 16 16 3l5 5L8 21z M7 12l2 2M10 9l3 3M13 6l2 2',
 bulb:'M9 18h6M10 21h4M9 15C9 12 5 12 5 8a7 7 0 0 1 14 0c0 4-4 4-4 7Z',
 plus:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5',arrow:'M4 12h15m-6-6 6 6-6 6',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 copy:'M8 8h12v13H8z M16 5V3H4v13h1',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 print:'M6 9V3h12v6M5 17H2V9h20v8h-3M6 14h12v7H6zM18 11h1'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
for(const b of all('[data-icon]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));
const tree=`<svg viewBox="0 0 130 106" aria-hidden="true"><circle cx="71" cy="56" r="45" fill="#f4f4e9"/><circle cx="96" cy="37" r="13" fill="#efbc62"/><g stroke="#315f4e" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M9 88Q25 81 26 50T56 16Q92 15 106 8M41 20Q28 25 16 15M26 57L13 44M55 17V72M84 15V72"/><path d="M51 72q19 5 37 0v6q-19 6-37 0z" fill="#d6a456"/></g><path fill="#4b8770" d="M42 20Q10 26 8 5Q30 1 42 20M26 61Q3 60 4 37Q25 36 26 61M38 37q0-22 20-20-1 15-20 20m27-22Q75-4 93 2 86 18 65 15M93 14q17-16 32-9-11 14-32 9"/><path fill="#93b899" d="M24 76q-1-24 19-27 3 15-19 27M41 18Q30-1 51 1q10 10-10 17M84 15q17-3 27 10-22 6-27-10"/><path d="M4 95q42-14 76-4t44-2" fill="none" stroke="#92b6a2" stroke-width="2"/><ellipse cx="69" cy="93" rx="18" ry="2.8" fill="#c3d9c7"/></svg>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const html=(s,x)=>$(s).innerHTML=x;
const show=(s,b=true)=>$(s).hidden=!b;
const options=arr=>arr.map(t=>'<option>'+esc(t)+'</option>').join('');
const link=(url,label)=>'<a target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
const groups=Array.from(new Set(DATA.cards.map(c=>c.group)));
const dialog=$('#dialog'),form=$('#entry'),field=k=>form.elements.namedItem(k);
const storeKey='salincak.hibrit.archive',listKey='salincak.hibrit.reading';
let example=null,changed=false,current,showFav=false,limit=20,active='case',timer;
function toast(msg){
 clearTimeout(timer);$('#toast').textContent=msg;show('#toast');
 timer=setTimeout(()=>show('#toast',false),3800);
}
function read(key){
 try{const values=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(values)?values:[]}
 catch{return []}
}
function write(key,values){
 try{localStorage.setItem(key,JSON.stringify(values));return true}
 catch{toast('Tarayıcıya kaydedilemedi. Dosyaya kaydet seçeneğini kullanın.');return false}
}
function saveFile(name,blob){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
}
const filename=()=>('Salincak-'+(field('code').value||'vaka')).replace(/[^\p{L}\d_-]/gu,'_').slice(0,80);
function open(title,body){
 $('#dialogTitle').textContent=title;html('#inside',body);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('#dismiss').onclick=()=>dialog.close();
function confirmAction(title,info,ok,action){
 open(title,'<p>'+esc(info)+'</p><div class="actions"><button id="cancel">Vazgeç</button><button class="primary" id="apply">'+esc(ok)+'</button></div>');
 $('#cancel').onclick=()=>dialog.close();
 $('#apply').onclick=()=>{dialog.close();action()};
}
function nav(page){
 active=page;
 for(const btn of all('[data-page]')){
  const same=btn.dataset.page===page;
  const lit=same||btn.dataset.page==='cards'&&page==='papers'&&!!btn.closest('nav');
  show('#'+btn.dataset.page,same);btn.classList.toggle('active',lit);
  if(lit)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 }
 show('#library',page==='cards'||page==='papers');
 if(page==='cards')drawCards();
 if(page==='papers')drawPapers();
 if(page==='archive')drawArchive();
 if(page==='uzun')longReport.visible();
 window.scrollTo(0,0);
}
for(const b of all('[data-page]'))b.onclick=()=>nav(b.dataset.page);
$('#home').onclick=()=>nav('uzun');
const longReport=LongReport({$,all,html,show,esc,link,open,confirmAction,toast,saveFile});
function step(name){
 for(const b of all('[data-step]')){
  const chosen=b.dataset.step===name;
  b.classList.toggle('active',chosen);b.setAttribute('aria-pressed',chosen);show('#'+b.dataset.step,chosen);
 }
}
for(const b of all('[data-step]'))b.onclick=()=>step(b.dataset.step);
function go(key){
 if(key==='synthesis'){wizard();return}
 if(!key||key==='calculated')return;
 if(key==='review'){step('interpret');$('#reviewList').scrollIntoView({block:'center'});return}
 if(['measure','left','right'].includes(key))step('metric');
 else if(['basis','hypothesis','alternative','plan','goal','reason','follow'].includes(key))step('interpret');
 else step('notes');
 const f=field(key==='left'||key==='right'?key+'.value':key);
 if(f){const fold=f.closest('details');if(fold)fold.open=true;f.focus({preventScroll:true});f.scrollIntoView({block:'center'})}
}
const dim={...Pilot.dims,value:'Değer'};
const placeholders={task:'Tek ayak duruşu',unit:'saniye',support:'Desteksiz',side:'Sağ',surface:'Düz zemin',method:'İlk deneme',value:'5'};
html('#pairFields',Object.entries(dim).map(([key,name])=>'<div class="row">'+['left','right'].map((t,i)=>'<label>'+name+'<input aria-label="'+(i?'İkinci':'İlk')+' '+name+'" name="'+t+'.'+key+'" placeholder="'+placeholders[key]+'" '+(key==='value'?'inputmode="decimal"':'')+'></label>').join('')+'</div>').join(''));
function readForm(){
 const x={kind:field('kind').value,measure:field('measure').checked};
 for(const k of Object.keys(Pilot.keys))x[k]=field(k).value;
 for(const t of ['left','right'])x[t]=Object.fromEntries(Object.keys(dim).map(k=>[k,field(t+'.'+k).value]));
 return Pilot.blank(x);
}
function load(record,name=null,id=''){
 documentId=id;sessionExample=null;
 const x=Pilot.blank(record);
 for(const k of ['kind',...Object.keys(Pilot.keys)])field(k).value=x[k];
 field('measure').checked=x.measure;
 for(const t of ['left','right'])for(const k of Object.keys(dim))field(t+'.'+k).value=x[t][k];
 example=name;changed=false;$('#extra').open=false;$('#ownIdea').open=!!x.hypothesis;
 step('notes');nav('case');render();
}
function switchTo(record,name,id){
 const use=()=>{dialog.close();load(record,name,id)};
 if(changed)confirmAction('Açık notlar değiştirilsin mi?','Yeni kayıt son taslağın yerini alacak. Arşivdeki kayıtlar korunur.','Devam et',use);
 else use();
}
$('#new').onclick=()=>switchTo({});
function chooseExample(){
 open('Kurgusal vakalar','<p>30 örnekten birini açın. Gerçek kişi bilgisi içermez.</p><div class="row"><input id="findCase" type="search" aria-label="Örnek ara" placeholder="Örnek ara"><select id="which" aria-label="Rapor türüne göre filtrele"><option value="">Tüm rapor türleri</option>'+options(Pilot.kinds)+'</select></div><div id="sampleList"></div>');
 const draw=()=>{
  const group=$('#which').value,q=Pilot.fold($('#findCase').value);
  html('#sampleList',DATA.examples.map(({record:r,name},i)=>(!group||group===r.kind)&&Pilot.fold([r.code,r.age,name,r.obs].join(' ')).includes(q)?
   '<button class="pick" data-sample="'+i+'"><span><b>'+esc(name)+'</b><small>'+r.code+' · '+r.age+'</small></span><span class="pill">'+r.kind+'</span>'+icon('arrow')+'</button>':'').join('')||'Eşleşme yok.');
  for(const b of all('[data-sample]'))b.onclick=()=>{const e=DATA.examples[+b.dataset.sample];switchTo(e.record,e.name)};
 };
 $('#which').onchange=$('#findCase').oninput=draw;draw();
}
$('#samples').onclick=chooseExample;
function submitEdit(key){
 changed=true;dialog.close();render();go(key);
}
function describe(row){
 const marks=[row.source&&('Aktarım · '+row.source),...row.flags,...row.topics].filter(Boolean);
 return '<div class="evidence"><div>'+esc(row.raw)+'</div><div class="marks">'+marks.map(m=>'<small>'+esc(m)+'</small>').join('')+'</div></div>';
}
function checkApproval(box,apply,fields){
 const ok=$(box),btn=$(apply);
 const update=()=>btn.disabled=!ok.checked||fields.some(s=>!$(s).value.trim());
 ok.onchange=update;
 for(const s of fields)$(s).oninput=()=>{ok.checked=false;update()};
 update();
}
$('#rewrite').onclick=()=>{
 const f=readForm(),rows=Turkish.analyze(f.obs,DATA.cards);
 if(!rows.length){go('obs');toast('Önce bir gözlem yazın.');return}
 open('Türkçeyi düzelt','<p class="fine">Cümleleri ve olası anlamları kontrol edin. Etiketler yalnızca inceleme içindir. Özgün not saklanır.</p>'+
 '<div class="analysisList">'+rows.map(describe).join('')+'</div>'+
 '<div class="aiLine"><button type="button" id="aiEdit">Gemini ile düzelt</button><span id="aiEditStatus" class="fine" role="status"></span></div><label>Düzenlenebilir öneri<textarea id="revision" rows="6">'+esc(Turkish.paragraph(rows))+'</textarea></label>'+
 '<p class="fine">Ölçüleri, aktaran kişiyi ve olumsuz ifadeleri ilk notla karşılaştırın. Not değişirse bağlantılı yorumlar yeniden incelenir.</p>'+
 '<label class="tick"><input type="checkbox" id="acceptEdit"> Anlamı ve ayrıntıları kontrol ettim.</label><div class="actions"><button id="putEdit" class="primary">Notu güncelle</button><button id="noEdit">Vazgeç</button></div>');
 checkApproval('#acceptEdit','#putEdit',['#revision']);
 $('#noEdit').onclick=()=>dialog.close();
 $('#aiEdit').onclick=()=>aiEdit(f);
 $('#putEdit').onclick=()=>{
  if(!f.original)field('original').value=f.obs;
  field('obs').value=$('#revision').value.trim();submitEdit('obs');
 };
};
$('#restoreNote').onclick=()=>confirmAction('İlk nota dönülsün mü?',field('original').value,'İlk notu geri getir',()=>{
 field('obs').value=field('original').value;field('original').value='';submitEdit('obs');
});
function renderReviews(f){
 const items=Pilot.reviews(f.reviews);
 show('#restoreNote',!!f.original);
 const stale=items.some(x=>x.snapshot!==f.obs);
 show('#stale',stale);
 html('#reviewList',items.map((x,i)=>'<article class="evidence"><b>'+esc(x.method)+'</b>'+
 (x.snapshot!==f.obs?'<div class="warning">Gözlem değişti · Çıktı dışında</div>':'')+
 '<p>'+esc(x.text)+'</p><small>'+esc(x.basis)+'</small><div class="actions"><button type="button" data-revise="'+i+'">İncele ve düzenle</button><button type="button" class="link" data-drop="'+i+'">Kaldır</button></div></article>').join(''));
 for(const b of all('[data-revise]'))b.onclick=()=>clinicalDialog(+b.dataset.revise);
 for(const b of all('[data-drop]'))b.onclick=()=>confirmAction('Yorum kaldırılsın mı?',items[b.dataset.drop].method,'Yorumu kaldır',()=>{
  items.splice(+b.dataset.drop,1);field('reviews').value=JSON.stringify(items);submitEdit('review');
 });
}
function clinicalDialog(index=-1){
 if(Guard.scan(readForm())){open('Klinik inceleme gerekli','<p class="warning">'+esc(Guard.alert)+'</p>');return}
 const f=readForm(),items=Pilot.reviews(f.reviews),old=items[index];
 const rows=Turkish.analyze(f.obs,DATA.cards);
 if(!rows.length){go('obs');toast('Önce bir gözlem yazın.');return}
 const models=rows.map(row=>Clinical.model(row)),drafts=new Map();
 let chosen=old?rows.findIndex(r=>r.raw===old.basis):models.findIndex(m=>m.choices.length);
 if(chosen<0)chosen=0;
 const selectors=rows.map((r,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(r.raw.slice(0,100))+'</option>').join('');
 open(old?'Yorumu yeniden incele':'Klinik yorum taslağı',
 '<p class="fine">Bir gözlem ve bir yaklaşım seçin. Her yorum bir olasılıktır. Gözlemde bulunmayan bir bulguyu veya uygulanmış bir tekniği rapora eklemeyin.</p>'+
 (old&&old.snapshot!==f.obs?'<div class="warning">Önceki dayanak değişmiş olabilir. Uygun cümleyi yeniden seçin.<br>'+esc(old.basis)+'</div>':'')+
 '<label>Dayanak cümlesi<select id="sentence">'+selectors+'</select></label><div id="sentenceInfo"></div><div id="technique"></div><div id="editor"></div>');
 const sel=$('#sentence');sel.value=String(chosen);
 const draw=()=>{
  const i=Number(sel.value),row=rows[i],model=models[i];
  html('#sentenceInfo',describe(row)+(model.why?'<p class="fine">'+esc(model.why)+'</p>':'')+(model.url?link(model.url,'Uzman değerlendirmesi hakkında'):''));
  html('#editor','');html('#technique','');
  if(!model.choices.length)return;
  html('#technique','<label>Yaklaşım<select id="method">'+model.choices.map(c=>'<option value="'+c.id+'">'+esc(c.method)+'</option>').join('')+'</select></label>');
  const method=$('#method');
  const same=old&&old.basis===row.raw&&model.choices.find(c=>c.method===old.method);
  if(same)method.value=same.id;
  const choose=()=>{
   const option=model.choices.find(c=>c.id===method.value);
   const existing=items.findIndex(x=>x.method===option.method&&x.basis===row.raw);
   const key=i+'|'+option.id;
   const initial=drafts.get(key)||(existing<0?option:items[existing]);
   if(index>=0&&existing>=0&&existing!==index){html('#editor','<p>Bu yorum zaten kayıtlı. Listeden ilgili yorumu düzenleyin.</p>');return}
   const target=index>=0?index:existing;
   html('#editor','<div class="notice"><b>Kontrol sorusu</b><br>'+esc(option.question)+'</div>'+
    '<label>İşlevsel hipotez<textarea id="idea" rows="4">'+esc(initial.text)+'</textarea></label>'+
    '<label>Diğer olası açıklamalar<textarea id="other" rows="3">'+esc(initial.other)+'</textarea></label>'+
    '<p class="fine">'+(option.id==='asi'?'Duyusal bir müdahale kararı için belgelenmiş değerlendirme gerekir. '+link(Clinical.caution,'AOTA')+' · ':'')+link(option.url,'Yaklaşımın dayanağı')+' · Bağlantılar internette açılır.</p>'+
    '<label class="tick"><input id="acceptIdea" type="checkbox"> Dayanağı ve yorumu kontrol ettim.</label>'+
    '<div class="actions"><button id="putIdea" class="primary">'+(target<0?'Rapora ekle':'Kaydı güncelle')+'</button><button id="noIdea">Vazgeç</button></div>');
   checkApproval('#acceptIdea','#putIdea',['#idea','#other']);
   for(const id of ['#idea','#other'])$(id).addEventListener('input',()=>drafts.set(key,{text:$('#idea').value,other:$('#other').value}));
   $('#noIdea').onclick=()=>dialog.close();
   $('#putIdea').onclick=()=>{
    const entry={approved:true,snapshot:f.obs,basis:row.raw,method:option.method,text:$('#idea').value.trim(),other:$('#other').value.trim()};
    items[target<0?items.length:target]=entry;
    field('reviews').value=JSON.stringify(items);submitEdit('review');
   };
  };
  method.onchange=choose;choose();
 };
 sel.onchange=draw;draw();
}
$('#assist').onclick=()=>clinicalDialog();
$('#stale').onclick=()=>go('review');

const draftKey='salincak.hibrit.draft';
let documentId='',recovering=false,hasStorage=true,sessionExample=null;
function remember(){
 if(recovering)return;
 try{
  localStorage.setItem(draftKey,JSON.stringify({record:readForm(),name:example,id:documentId,changed}));
  hasStorage=true;
  $('#draftStatus').textContent='Taslak bu tarayıcıda saklandı.';
 }catch{
  hasStorage=false;
  $('#draftStatus').textContent='Otomatik kayıt kullanılamıyor. Ayrılmadan önce Dosyaya kaydet düğmesini kullanın.';
 }
 $('#draftStatus').classList.toggle('warning',!hasStorage);
}
function recover(){
 let data;
 try{data=JSON.parse(localStorage.getItem(draftKey))}catch{}
 recovering=true;
 if(data?.record&&typeof data.record.obs==='string'){
  load(data.record,typeof data.name==='string'?data.name:null);
  changed=data.changed===true;documentId=typeof data.id==='string'?data.id:'';
  render();
 }else load(DATA.examples[0].record,DATA.examples[0].name);
 recovering=false;remember();
 if(data?.record&&hasStorage)$('#draftStatus').textContent='Son taslak geri yüklendi.';
}
$('#labTest').onclick=()=>{
 const key='salincak.hibrit.lab';
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 open('Kurgusal cümlelerle dene','<p class="fine">Her satıra tek bir kurgusal gözlem yazın. Satırlar birbirinden bağımsız incelenir. Sonuçlar vaka raporuna eklenmez. Bu deneme otomatik öğrenme sağlamaz.</p>'+
 '<label>Deneme cümleleri<textarea id="labInput" rows="6" placeholder="Her satırda bir gözlem">'+esc(saved.raw)+'</textarea></label>'+
 '<div class="actions"><button id="labClear" class="link">Temizle</button><button id="labRun" class="primary">Cümleleri incele</button></div>'+
 '<p class="fine" id="labStatus"></p><div id="labRows"></div><button id="labExport" hidden>Değerlendirmeyi indir</button>');
 let data=[];
 const inp=$('#labInput'),notes=new Map(Array.isArray(saved.notes)?saved.notes.filter(x=>Array.isArray(x)&&x.length===2):[]);
 const persist=()=>{
  try{localStorage.setItem(key,JSON.stringify({raw:inp.value,notes:[...notes]}));$('#labStatus').textContent='Denemeler bu tarayıcıda saklanır.'}
  catch{$('#labStatus').textContent='Tarayıcı saklama alanına erişilemiyor. Sonucu indirin.'}
 };
 inp.oninput=()=>{html('#labRows','');show('#labExport',false);persist()};
 $('#labRun').onclick=()=>{
  const raw=inp.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!raw.length||raw.length>100){$('#labStatus').textContent='Bir seferde 1–100 cümle girin.';return}
  data=raw.map((text,i)=>{
   const feature=Synthesis.features(text);
   const rows=Turkish.analyze(text,DATA.cards);
   const m=rows.length===1?Clinical.model(rows[0]):null;
   const asi=m?.choices.find(x=>x.id==='asi');
   return {sıra:i+1,cümle:text,inceleme:feature.risk?'Güvenlik uyarısı · '+feature.risk:!m?'Cümleleri ayrı satırlara yazın.':feature.why||feature.keys.map(k=>Synthesis.labels[k]).join(', ')||'Belirgin ASI ipucu yok',
    tekilYorum:feature.risk?'Otomatik yorum durduruldu.':asi?asi.method+' — '+asi.text:'Tekil ASI önerisi yok.',düzeltme:notes.get(text)||''};
  });
  html('#labRows','<h3>'+data.length+' cümle · '+data.filter(x=>x.inceleme.startsWith('Güvenlik')).length+' güvenlik uyarısı</h3>'+data.map((x,i)=>'<div class="evidence"><b>'+x.sıra+' · '+esc(x.cümle)+'</b><p>'+esc(x.inceleme)+'</p><p class="fine">'+esc(x.tekilYorum)+'</p><label>Uzman notu veya düzeltme<textarea rows="2" data-comment="'+i+'">'+esc(x.düzeltme)+'</textarea></label></div>').join(''));
  for(const el of all('[data-comment]'))el.oninput=()=>{const r=data[el.dataset.comment];r.düzeltme=el.value;notes.set(r.cümle,el.value);persist()};
  show('#labExport');persist();
 };
 $('#labExport').onclick=()=>saveFile('Salincak-Deneme.json',new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 $('#labClear').onclick=()=>confirmAction('Deneme kayıtları silinsin mi?','Tüm deneme cümleleri ve uzman notları tarayıcıdan silinecek.','Temizle',()=>{try{localStorage.removeItem(key)}catch{} $('#labTest').click()});
};

function showcase(){
 open('Bütüncül rapor örnekleri','<p>Her örnekte gözlemleri ve rapor dilini değiştirebilirsiniz. Hedeflerdeki sayılar kurgusaldır.</p>'+
 DATA.reportCases.map((x,i)=>'<button class="pick" data-demo="'+i+'"><span><b>'+esc(x.name)+'</b><small>'+x.record.code+' · '+x.record.kind+'</small></span>'+icon('arrow')+'</button>').join(''));
 for(const b of all('[data-demo]'))b.onclick=()=>{
  const ex=DATA.reportCases[+b.dataset.demo];
  const start=()=>{dialog.close();load(ex.record,ex.name);sessionExample=ex;wizard()};
  if(changed)confirmAction('Örnek açılsın mı?','Açık taslağın yerine örnek gelecek. Arşive alınmış kayıtlarınız korunur.','Örneği aç',start);else start();
 };
}
// ---- Gemini ----
const aiKey='salincak.hibrit.gemini';
let aiConfig={key:'',ok:false};
try{const x=JSON.parse(localStorage.getItem(aiKey));if(typeof x?.key==='string')aiConfig={key:x.key,ok:x.ok===true}}catch{}
const aiReady=()=>!!(aiConfig.key&&aiConfig.ok);
function aiBadge(){$('#aiState').textContent=aiReady()?'Gemini hazır':'Gemini kapalı';$('#aiSettings').classList.toggle('off',!aiReady())}
let aiAbort=null;
dialog.addEventListener('close',()=>{aiAbort?.abort();aiAbort=null});
function aiSettings(then){
 open('Gemini ayarları','<p>Gemini yalnızca siz bir Gemini düğmesine bastığınızda çalışır. Anahtar olmadan diğer bütün bölümler kullanılabilir.</p>'+
 '<label>API anahtarı<input id="aiKeyInput" type="password" autocomplete="off" spellcheck="false" value="'+esc(aiConfig.key)+'"></label>'+
 '<p class="fine">Anahtar bu tarayıcıda şifrelenmeden saklanır, vaka dosyasına ve arşive yazılmaz. '+link('https://aistudio.google.com/apikey','Anahtar al')+'</p>'+
 '<div class="warning">Yaş, öncelik, ortam, araçlar, güçlü yönler, önceki durum, öykü ve gözlem metni Google’a gönderilir. Vaka kodu ve tarih gönderilmez. Ücretsiz kullanımda Google bu içeriği ürünlerini geliştirmek için kullanabilir. Gerçek danışan bilgisi yazmayın.</div>'+
 '<label class="tick"><input type="checkbox" id="aiConsent" '+(aiConfig.ok?'checked':'')+'> Yalnızca kurgusal vaka göndereceğim.</label>'+
 '<p id="aiMessage" class="fine" role="status"></p><div class="actions"><button id="aiForget" class="link">Anahtarı sil</button><button id="aiSave" class="primary">Dene ve kaydet</button></div>');
 const inp=$('#aiKeyInput'),ok=$('#aiConsent'),btn=$('#aiSave');
 const update=()=>btn.disabled=!inp.value.trim()||!ok.checked;inp.oninput=ok.onchange=update;update();
 $('#aiForget').onclick=()=>{aiConfig={key:'',ok:false};try{localStorage.removeItem(aiKey)}catch{}aiBadge();dialog.close();toast('Gemini anahtarı silindi.')};
 btn.onclick=async()=>{
  const key=inp.value.trim(),mine=aiAbort=new AbortController();btn.disabled=true;$('#aiMessage').textContent='Bağlantı deneniyor…';
  try{
   await AI.test(key,{signal:mine.signal});
   aiConfig={key,ok:true};let stored=true;
   try{localStorage.setItem(aiKey,JSON.stringify(aiConfig))}catch{stored=false}
   aiBadge();
   if(then)then();else{dialog.close();toast(stored?'Gemini hazır.':'Gemini hazır. Anahtar bu tarayıcıda saklanamadı.')}
  }catch(e){if(mine.signal.aborted)return;$('#aiMessage').textContent=e.message;update()}
 };
}
$('#aiSettings').onclick=()=>aiSettings();
// Returns true when the text may be sent.
function aiAllowed(f,retry){
 if(Guard.scan(f)){open('Klinik inceleme gerekli','<p class="warning">'+esc(Guard.alert)+'</p>');return false}
 const found=AI.personal(f);
 if(found){open('Metin gönderilmedi','<p class="warning">Notlarda '+esc(found)+' var. Kişisel bilgiyi kaldırıp yeniden deneyin.</p>');return false}
 if(!aiReady()){aiSettings(retry);return false}
 return true;
}
function aiDraft(f,goal){
 if(!aiAllowed(f,()=>aiDraft(f,goal)))return;
 open('Gemini taslağı hazırlanıyor','<p id="aiProgress" role="status">Notlar okunuyor…</p><p class="fine">Pencereyi kapatırsanız istek iptal edilir. Notlarınız değişmez.</p><div class="actions"><button id="aiCancel">Vazgeç</button></div>');
 $('#aiCancel').onclick=()=>dialog.close();
 const mine=aiAbort=new AbortController(),began=Date.now();
 const tick=setInterval(()=>{const el=$('#aiProgress');if(el&&!mine.signal.aborted)el.textContent='Notlar okunuyor… '+Math.round((Date.now()-began)/1000)+' sn'},1000);
 AI.draft(aiConfig.key,f,{signal:mine.signal}).then(d=>{
  if(mine.signal.aborted)return;
  if(d.risks.length)aiRiskDialog(f,d,goal);else aiReview(f,d,goal);
 }).catch(e=>{
  if(mine.signal.aborted)return;
  open('Gemini taslağı alınamadı','<p class="warning">'+esc(e.message)+'</p><p>Notlarınız duruyor. Gemini olmadan da devam edebilirsiniz.</p><div class="actions"><button id="aiBack">Gemini olmadan devam et</button><button id="aiRetry" class="primary">Yeniden dene</button></div>');
  $('#aiBack').onclick=()=>{dialog.close();wizard(true)};$('#aiRetry').onclick=()=>aiDraft(f,goal);
 }).finally(()=>clearInterval(tick));
}
function aiRiskDialog(f,d,goal,resume=false){
 const rows=new Map(Synthesis.inspect(f).rows.map(r=>[r.id,r.raw]));
 field('airisk').value=Synthesis.flagRisk(f,d.risks);changed=true;render();
 open('Klinik inceleme gerekli','<p class="warning">'+esc(Guard.alert)+'</p>'+d.risks.map(r=>'<div class="evidence"><b>'+r.id+'</b> '+esc(rows.get(r.id))+'<p class="fine">'+esc(r.reason)+'</p></div>').join('')+
 '<label class="tick"><input type="checkbox" id="aiNoRisk"> Bu kayıtları inceledim. Sağlık veya güvenlik olayı değil.</label><div class="actions"><button id="aiStop">Kapat</button><button id="aiGo" class="primary" disabled>'+(resume?'Rapor hazırlığına dön':'Yorum taslağını göster')+'</button></div>');
 $('#aiNoRisk').onchange=e=>$('#aiGo').disabled=!e.target.checked;
 $('#aiStop').onclick=()=>dialog.close();
 $('#aiGo').onclick=()=>{field('airisk').value=Synthesis.flagRisk(f,d.risks,true);render();if(resume)wizard();else aiReview(f,d,goal)};
}
function aiReview(f,d,goal,chosen=false){
 const rows=new Map(Synthesis.inspect(f).rows.map(r=>[r.id,r.raw]));
 const proof=ids=>'<div class="proof">'+ids.map(i=>'<p><b>'+i+'</b> '+esc(rows.get(i))+'</p>').join('')+'</div>';
 const flags=x=>x.flags.length?'<p class="warning">'+x.flags.map(esc).join('<br>')+'</p>':'';
 const area=(id,text)=>'<textarea id="'+id+'" rows="'+Math.max(3,Math.ceil(text.length/60)+1)+'">'+esc(text)+'</textarea>';
 const measured=goal&&Synthesis.measure(goal);
 open('Gemini yorum taslağı','<div id="workflow"><p class="fine">Rapora yalnızca işaretledikleriniz girer. Yorumu dayanak cümleleriyle karşılaştırın, gerekirse düzeltin. Dayanağın notta bulunması yorumun doğru olduğunu göstermez.</p>'+
 (d.dropped.length?'<p class="warning">'+d.dropped.length+' öneri denetimden geçmediği için gösterilmedi · '+esc([...new Set(d.dropped)].join(', '))+'</p>':'')+
 (d.participation?'<section class="aiCard"><label class="tick"><input type="checkbox" data-take="p" '+(chosen?'checked':'')+'> <b>Günlük yaşama katılım</b></label>'+proof(d.participation.ids)+flags(d.participation)+area('ai-p',d.participation.text)+'</section>':'')+
 (d.hypotheses.map((h,i)=>'<section class="aiCard"><label class="tick"><input type="checkbox" data-take="'+i+'" '+(chosen?'checked':'')+'> <b>'+esc(h.area)+'</b></label>'+proof(h.ids)+flags(h)+'<label>Hipotez'+area('ai-t'+i,h.text)+'</label><label>Diğer olası açıklamalar'+area('ai-o'+i,h.other)+'</label></section>').join('')||'<p class="blank">Gemini bu kayıtlardan dayanaklı bir yorum çıkarmadı. Daha ayrıntılı gözlem ekleyebilir veya kurallı taslağı kullanabilirsiniz.</p>')+
 (d.questions.length?'<div class="notice"><b>Sıradaki gözlem için sorular</b>'+d.questions.map(q=>'<p>'+esc(q)+'</p>').join('')+'<p class="fine">Rapora girmez.</p></div>':'')+
 (measured?.goal?'<div class="evidence"><b>Katılım hedefi</b>'+Object.values(measured).map(v=>'<p>'+esc(v)+'</p>').join('')+'</div>':'')+
 '<div class="actions"><button id="aiAgain">Rapor hazırlığına dön</button><button id="aiApply" class="primary">Seçilenleri rapora ekle</button></div></div>');
 const boxes=all('[data-take]'),btn=$('#aiApply');
 const update=()=>{const on=boxes.filter(b=>b.checked);
  btn.disabled=!on.some(b=>b.dataset.take!=='p')||on.some(b=>(b.dataset.take==='p'?['#ai-p']:['#ai-t'+b.dataset.take,'#ai-o'+b.dataset.take]).some(s=>!$(s).value.trim()))};
 for(const b of boxes)b.onchange=update;for(const t of all('.aiCard textarea'))t.oninput=update;update();
 $('#aiAgain').onclick=()=>{dialog.close();wizard()};
 btn.onclick=()=>{
  const on=k=>boxes.some(b=>b.dataset.take===String(k)&&b.checked);
  const items=d.hypotheses.map((h,i)=>on(i)?{area:h.area,ids:h.ids,text:$('#ai-t'+i).value.trim(),other:$('#ai-o'+i).value.trim()}:null).filter(Boolean);
  const participation=d.participation&&on('p')?{ids:d.participation.ids,text:$('#ai-p').value.trim()}:null;
  field('synthesis').value=Synthesis.approveAI(f,items,participation,goal);
  dialog.close();changed=true;render();$('#paper').scrollIntoView({block:'start'});toast(items.length+' yorum rapora eklendi.');
 };
}
async function aiEdit(f){
 if(!aiAllowed(f,()=>{$('#rewrite').click();$('#aiEdit').click()}))return;
 const mine=aiAbort=new AbortController(),btn=$('#aiEdit'),status=$('#aiEditStatus'),before=$('#revision').value;
 btn.disabled=true;status.textContent='Düzeltiliyor…';
 try{
  const out=await AI.edit(aiConfig.key,f,{signal:mine.signal});
  if(mine.signal.aborted)return;
  if($('#revision').value!==before){status.textContent='Siz düzenlerken metin değişti. Gemini önerisi uygulanmadı.';return}
  $('#revision').value=out.map(r=>r.text).join(' ');$('#revision').dispatchEvent(new Event('input'));
  const kept=out.filter(r=>r.kept).length;
  status.textContent=kept?kept+' cümlede sayı, kişi, taraf veya olumsuzluk değiştiği için özgün hali bırakıldı.':'Öneri hazır. Özgün notla karşılaştırın.';
 }catch(e){if(!mine.signal.aborted)status.textContent=e.message}
 finally{btn.disabled=false}
}
aiBadge();
function wizard(manual=false){
 const f=readForm(),m=Synthesis.inspect(f),old=Synthesis.read(f);
 const flagged=Synthesis.aiRisk(f);
 if(!m.risk&&flagged){aiRiskDialog(f,{risks:flagged.items},null,true);return}
 if(m.risk){open('Klinik inceleme gerekli','<p class="warning">'+esc(Guard.alert)+'</p>');return}
 if(!f.obs){go('obs');toast('Önce gözlem notu girin.');return}
 const prior=old&&!old.stale?old:null;
 const demo=sessionExample&&!changed?sessionExample:null;
 const rulePrior=prior?.ai?null:prior;
 const initial=rulePrior?.focus||demo?.focus||m.focus;
 const g=prior?prior.g:demo?.goal;
 const rows=m.rows.map(r=>'<label class="recordChoice'+(r.why?' blocked':'')+'"><input type="checkbox" data-source="'+r.id+'" '+(r.why?'disabled':'')+'><span><b>'+r.id+'</b> '+esc(r.raw)+'<small>'+esc(r.why||r.keys.map(k=>Synthesis.labels[k]).join(' · '))+'</small></span></label>').join('');
 const nums=[['base','Başlangıç'],['total','Fırsat sayısı'],['aim','Hedef'],['weeks','Süre (hafta)']];
 const inputs=([k,label])=>'<label>'+label+'<input id="goal-'+k+'" value="'+esc(g?.[k])+'" '+(nums.some(n=>n[0]===k)?'inputmode="numeric"':'')+'></label>';
 open('Yorum taslağı hazırla','<div id="workflow"><div id="pickSources">'+
 (old?.stale?'<p class="warning">Kayıt değişti. Önceki yorum ve hedef çıktıdan kaldırıldı. Yeni dayanakları inceleyin.</p>':'')+
 '<div class="notice"><b>Öncelik</b> · '+esc(f.priority||'Girilmedi')+'</div>'+
 '<label class="tick"><input type="checkbox" id="useGoal" '+(g?'checked':'')+'> Ölçülebilir katılım hedefi ekle</label>'+
 '<div id="builder"><p class="fine">'+(demo?'Kurgusal örnek değerleri. ':'')+'Aynı koşullarda başarılı olunan fırsatları girin. Eksik değerler tahmin edilmez.</p>'+
 inputs(['activity','Başarı olarak sayılacak eylem'])+'<div class="row">'+inputs(['setting','Ortam'])+inputs(['help','Destek koşulu'])+'</div><div class="row">'+nums.map(inputs).join('')+'</div>'+inputs(['by','İzlem aracı ve kaydı tutacak kişi'])+'</div>'+
 '<p id="invalidGoal" class="warning" role="status" hidden></p><div class="actions">'+(old?'<button id="removeSummary">Yorumu kaldır</button>':'')+(prior?.ai?'<button id="aiReopen">Onaylı yorumu düzenle</button>':'')+'<button id="aiDraft" class="primary">Gemini ile taslak hazırla</button></div><p class="fine">Gemini notlarınızı okur ve yorumlar önerir. Hangisinin rapora gireceğini siz seçersiniz.</p>'+
 '<details id="manual"'+(manual||!aiReady()||demo||rulePrior?' open':'')+'><summary>Gemini olmadan hazırla</summary><p class="fine">Bir günlük etkinlik seçin ve onunla ilgili cümleleri işaretleyin. Ö öyküyü, G gözlemi gösterir.</p>'+
 '<label>Günlük etkinlik<select id="routine">'+Object.entries(Synthesis.routines).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label>'+
 '<div class="choices">'+rows+'</div><div class="fine" id="selectionCount"></div><div class="actions"><button id="makeDraft">Seçtiklerimle taslak hazırla</button></div></details></div><div id="editSummary" hidden></div></div>');
 const routine=$('#routine'),checks=all('[data-source]'),useGoal=$('#useGoal');
 const selected=()=>checks.filter(c=>c.checked).map(c=>c.dataset.source);
 const refresh=()=>{
  const n=selected().length;
  $('#selectionCount').textContent=n+' kayıt seçili · '+(selected().some(k=>k.startsWith('G'))?'İlişkili kayıtları doğrulayın.':'En az bir gözlem seçin.');
  $('#goal-activity').placeholder=Synthesis.routines[routine.value][5];
  show('#builder',useGoal.checked);show('#invalidGoal',false);
 };
 const check=ids=>{for(const c of checks)c.checked=!c.disabled&&ids.includes(c.dataset.source);refresh()};
 routine.value=initial;check(rulePrior?.ids|| (demo?m.rows.filter(r=>!r.why).map(r=>r.id):Synthesis.selected(m,initial)));
 routine.onchange=()=>{useGoal.checked=false;check(Synthesis.selected(m,routine.value))};
 for(const c of checks)c.onchange=refresh;
 useGoal.onchange=refresh;
 if(old)$('#removeSummary').onclick=()=>confirmAction('Bütüncül yorum kaldırılsın mı?','Yorum ve bağlantılı hedef kaldırılır. İlk gözlemler saklanır.','Kaldır',()=>{field('synthesis').value='';submitEdit('obs')});
 const cache=new Map();
 if(rulePrior)cache.set(JSON.stringify([prior.focus,prior.ids]),Object.fromEntries(prior.blocks.map(b=>[b.key,b.text])));
 const goalForm=()=>useGoal.checked?Object.fromEntries(['activity','setting','help','base','total','aim','weeks','by'].map(k=>[k,$('#goal-'+k).value.trim()])):null;
 const goalError=g=>!g?'':!f.priority?'Hedeften önce çocuk veya aile önceliğini kaydedin.':Synthesis.measure(g).error||'';
 const viaAI=start=>{
  const goal=goalForm(),error=goalError(goal);
  if(error){$('#invalidGoal').textContent=error;show('#invalidGoal');$('#invalidGoal').scrollIntoView({block:'center'});return}
  start(goal);
 };
 $('#aiDraft').onclick=()=>viaAI(goal=>aiDraft(f,goal));
 if(prior?.ai)$('#aiReopen').onclick=()=>viaAI(goal=>aiReview(f,{hypotheses:prior.items.map(h=>({...h,flags:[]})),participation:prior.participation&&{...prior.participation,flags:[]},questions:[],dropped:[]},goal,true));
 $('#makeDraft').onclick=()=>{
  const goal=useGoal.checked?Object.fromEntries(['activity','setting','help','base','total','aim','weeks','by'].map(k=>[k,$('#goal-'+k).value.trim()])):null;
  const result=Synthesis.build(f,routine.value,selected(),goal);
  if(result.error){$('#invalidGoal').textContent=result.error;show('#invalidGoal');$('#invalidGoal').scrollIntoView({block:'center'});return}
  const key=JSON.stringify([result.focus,result.ids]),edits=cache.get(key)||{};
  const blocks=result.blocks;
  const goalText=result.goal?'<h3>Katılım hedefi ve izlem</h3><div class="evidence">'+Object.values(result.goal).map(v=>'<p>'+esc(v)+'</p>').join('')+'</div>':'';
  html('#editSummary','<button id="backToSources" class="link">← Dayanakları ve hedefi düzenle</button><div class="notice"><b>'+esc(f.priority||'Öncelik belirtilmedi')+'</b>'+
    result.rows.filter(r=>result.ids.includes(r.id)).map(r=>'<p><b>'+r.id+'</b> '+esc(r.raw)+'</p>').join('')+'</div>'+
    (result.incomplete.length?'<div class="warning">'+result.incomplete.map(esc).join('<br>')+'</div>':'')+
    '<h3>'+(result.clinical?'ASI ve günlük yaşama katılım':'Günlük yaşama katılım')+'</h3><p class="fine">Bu alanlar olası açıklamalardır. Kaydın desteklemediği yorumları düzeltin. Hatalı etiketler için geri dönüp dayanağı kaldırın. Bu penceredeki değişiklikler Rapora uygula ile saklanır.</p>'+
    blocks.map(b=>'<label>'+esc(b.label)+'<textarea rows="'+Math.max(3,Math.ceil((edits[b.key]||b.text).length/58))+'" id="summary-'+b.key+'">'+esc(edits[b.key]??b.text)+'</textarea></label>').join('')+goalText+
    '<details><summary>Yöntem ve sınırlar</summary><p>Kurallar kelime ve eylem eşleşmelerini kullanır. Tek bir davranıştan tanı, test puanı veya müdahale kararı çıkarılamaz. Kaynaklar yalnızca çevrimiçi açılır.</p>'+
    [['31261689','Duyusal sistemler'],['23947501','Praksi'],['26709422','Hedefler ve izlem']].map(([n,k])=>link('https://pubmed.ncbi.nlm.nih.gov/'+n+'/',k)).join(' · ')+'</details>'+
    '<label class="tick"><input type="checkbox" id="approveSummary"> Dayanakları, katılım bağlantısını ve varsa hedefi kontrol ettim.</label><div class="actions"><button class="primary" id="addSummary">Rapora uygula</button></div>');
  show('#pickSources',false);show('#editSummary');dialog.scrollTop=0;
  const values=()=>Object.fromEntries(blocks.map(b=>[b.key,$('#summary-'+b.key).value]));
  checkApproval('#approveSummary','#addSummary',blocks.map(b=>'#summary-'+b.key));
  $('#backToSources').onclick=()=>{cache.set(key,values());show('#editSummary',false);show('#pickSources');dialog.scrollTop=0};
  $('#addSummary').onclick=()=>{
   field('synthesis').value=Synthesis.approve(f,result,values(),goal);
   dialog.close();changed=true;render();$('#paper').scrollIntoView({block:'start'});toast('Rapor önizlemesi güncellendi. Paragraflara dokunarak düzenleyebilirsiniz.');
  };
 };
}
$('#writeReport').onclick=()=>wizard();
for(const b of all('#examplesMenu button'))b.addEventListener('click',()=>$('#examplesMenu').open=false);
document.addEventListener('click',e=>{if(!e.target.closest('#examplesMenu'))$('#examplesMenu').open=false});
$('#reports').onclick=showcase;

function render(){
 const f=readForm(),r=Pilot.report(f);current=r;renderReviews(f);remember();
 show('#safety',!!r.risk);show('#changedSummary',r.stale&&!r.risk);
 if(r.risk)$('#safety').textContent=r.risk.hit+' · '+Guard.alert;
 $('#writeReport').textContent=r.summary?'Yorum taslağını düzenle':'Yorum taslağı hazırla';
 $('#reviewList').hidden=!!r.risk;
 requestAnimationFrame(mobileLabel);

 html('#current',example?'<b>Kurgusal örnek</b>　·　'+esc(example)+(changed?' · Düzenlendi':''):changed?'Arşivlenmemiş değişiklikler var.':'Soldaki alanları doldurun, rapor kendiliğinden oluşur.');
 show('#priorBox',f.kind!=='İlk değerlendirme');show('#closeFields',f.kind==='Sonlandırma');show('#pairs',f.measure);
 if(f.measure){
  $('#diff').classList.toggle('warn',!r.comparison.ok);
  $('#diff').textContent=r.comparison.ok?r.comparison.text:'Fark hesaplanmadı. '+r.comparison.why;
 }
 const hits=Pilot.find(f.obs,DATA.cards).slice(0,3);
 html('#tags',hits.length?'<small>İlgili kartlar</small>'+hits.map(({card})=>'<button type="button" data-id="'+card.id+'">'+esc(card.name)+'</button>').join(''):'');
 html('#paper','<div class="stationery"><div><div class="paperlabel">SALINCAK</div><h2>'+esc(r.heading)+'</h2><div class="meta">'+esc(r.meta)+'</div></div>'+tree+'</div>'+
 (r.sections.map((s,i)=>'<section class="block"><h3><span>'+String(i+1).padStart(2,'0')+'</span>'+s.title+'</h3>'+s.lines.map(l=>'<p class="paragraph" '+(l.id==='calculated'?'':'data-path="'+l.id+'" title="İlgili alanı düzenle"')+'>'+(l.label?'<b>'+esc(l.label)+'　</b>':'')+esc(l.text)+'</p>').join('')+'</section>').join('')||'<p class="fine">Girdiğiniz bilgiler burada rapora dönüşecek. Boş bırakılan bölümler gösterilmez.</p>')+'<p class="note">'+r.note+'</p>');
 for(const id of ['word','pdf','copy'])$('#'+id).disabled=!r.ready;
 const opened=$('#checks details')?.open||false;
 const checks=[...r.alerts,...hits.filter(h=>h.card.ask).map(h=>({id:'obs',text:h.card.name+' · '+h.card.ask}))];
 html('#checks',(r.ready?'':'<p class="warning">Çıktı için gerekli alanlar · '+esc(r.required.join(', '))+'</p>')+
  (checks.length?'<details '+(opened?'open':'')+'><summary>Kontrol soruları ve notlar　'+checks.length+'</summary><p class="fine">Bunlar otomatik hatırlatmalardır. Rapor çıktısına girmez.</p>'+checks.map(c=>'<div class="line"><span>'+esc(c.text)+'</span><button class="link" data-path="'+c.id+'">İncele</button></div>').join('')+'</details>':''));
}
form.onsubmit=e=>e.preventDefault();
form.oninput=()=>{changed=true;render()};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-id],[data-path]');
 if(b?.dataset.id)cardDialog(b.dataset.id);
 else if(b?.dataset.path)go(b.dataset.path);
});
$('#mobile').onclick=()=>$($('.preview-side').getBoundingClientRect().top>120?'.preview-side':'.input-side').scrollIntoView({block:'start'});
const mobileLabel=()=>{if(innerWidth<=850)html('#mobile',icon('page')+($('.preview-side').getBoundingClientRect().top>120?'Önizlemeye git':'Forma dön'))};
window.addEventListener('scroll',mobileLabel,{passive:true});
$('#copy').onclick=async()=>{
 if(!current.ready)return;
 try{await navigator.clipboard.writeText(current.plain);toast('Rapor metni kopyalandı.')}
 catch{open('Metni kopyalayın','<textarea id="raw" rows="13" readonly>'+esc(current.plain)+'</textarea>');$('#raw').select()}
};
$('#pdf').onclick=()=>{if(current.ready)window.print()};
$('#word').onclick=()=>{if(current.ready)saveFile(filename()+'.docx',createWord(current))};
const dataFile=x=>new Blob([JSON.stringify(x,null,2)],{type:'application/json'});
const pack=()=>({app:'salincak-pilot',version:2,id:documentId,created:new Date().toISOString(),record:readForm()});
$('#backup').onclick=()=>{saveFile(filename()+'.json',dataFile(pack()));toast('Düzenlenebilir vaka dosyası hazırlandı.')};
const getArchive=()=>read(storeKey).filter(x=>x?.app==='salincak-pilot'&&typeof x.record?.code==='string'&&x.version===2);
let archive=getArchive();
window.addEventListener('storage',e=>{
 if(e.key===storeKey){archive=getArchive();if(active==='archive')drawArchive()}
 if(e.key===listKey){fav=new Set(read(listKey));if(active==='papers')drawPapers()}
});
$('#save').onclick=()=>{
 if(!field('code').value.trim()){go('code');toast('Arşiv için vaka kodu girin.');return}
 const allRecords=getArchive();
 if(!documentId)documentId=Date.now().toString(36)+Math.random().toString(36).slice(2);
 const updates=[pack(),...allRecords.filter(x=>(x.id||x.created)!==documentId)];
 if(write(storeKey,updates)){archive=updates;changed=false;render();toast('Vaka arşive kaydedildi.')}
};
function drawArchive(){
 html('#archives',archive.map((x,i)=>'<article class="item"><h3>'+esc(x.record.code)+' · '+esc(x.record.kind)+'</h3><p>'+esc(new Date(x.created).toLocaleString('tr-TR'))+'</p><div class="lab"><button data-open="'+i+'">Aç</button><button data-delete="'+i+'">Sil</button></div></article>').join('')||'<p class="blank">Henüz kayıt yok. Vaka raporunda “Arşivle” düğmesini kullanın.</p>');
 for(const b of all('[data-open]'))b.onclick=()=>switchTo(archive[b.dataset.open].record,null,archive[b.dataset.open].id||archive[b.dataset.open].created);
 for(const b of all('[data-delete]'))b.onclick=()=>{
  const i=Number(b.dataset.delete), chosen=archive[i];
  confirmAction('Bu kopya silinsin mi?',archive[i].record.code+' arşivden kaldırılacak.','Kopyayı sil',()=>{
   const next=getArchive().filter(x=>JSON.stringify(x)!==JSON.stringify(chosen));if(write(storeKey,next)){archive=next;drawArchive()}
  })
 };
}
$('#import').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>2000000)throw Error();
  const data=JSON.parse(await f.text());
  if(data?.app!=='salincak-pilot'||data.version!==2||typeof data.record?.obs!=='string'||!Pilot.kinds.includes(data.record.kind))throw Error();
  switchTo(data.record);
 }catch{toast('Geçerli bir pilot vaka JSON dosyası seçin (en çok 2 MB).')}
};
const groupOptions=(groups,title)=>'<option value="">'+title+'</option>'+options(groups);
const cardFilter=(group,query)=>DATA.cards.filter(c=>(!group||c.group===group)&&Pilot.fold([c.name,c.id,c.group,...c.terms,...c.phrases].join(' ')).includes(Pilot.fold(query)));
const refHtml=r=>'<div class="ref">'+link(r.url,r.id+' · '+r.name)+'<p class="fine">'+esc(r.note)+'</p></div>';
$('#compose').onclick=()=>{
 const empty='<option value="">Seçin…</option>';
 const indices=arr=>empty+arr.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
 open('Kayıttan cümle kur',`<p class="fine">Yalnızca kaydettiğiniz bilgiyi seçin. Hazırlanan cümleyi kontrol edip ilgili alana ekleyin.</p>
 <div id="composeFields">
 <label>Kayıt biçimi<select id="mode"><option value="task">Görev ve gözlem</option><option value="speech">Birebir alıntı</option></select></label>
 <div id="actionInputs">
 <label>Etkinlik<select id="task">${indices(Compose.tasks.map(a=>a[0]))}</select></label>
 <label>Kaydedilen olay<select id="action">${indices(Compose.actions)}</select></label>
 <div class="row" id="timeInputs" hidden><label>Süre<input id="amount" inputmode="decimal"></label><label>Birim<select id="unit">${empty+options(['saniye','dakika'])}</select></label></div></div>
 <div id="speechInputs" hidden><label>Kim söyledi?<select id="source">${empty+options(Compose.sources)}</select></label>
 <label>Özgün sözler<textarea rows="2" id="quote" placeholder="Yalnızca söylenen sözleri girin."></textarea></label></div>
 </div><p class="notice" id="draftPhrase"></p>
 <div class="actions"><button class="primary" id="insertDraft" disabled>Onayla ve ekle</button></div>`);
 function draft(){
  const d=Object.fromEntries(['mode','source','quote','task','action','amount','unit'].map(k=>[k,$('#'+k).value]));
  const line=Compose.render(d);
  show('#speechInputs',d.mode==='speech');show('#actionInputs',d.mode==='task');show('#timeInputs',d.action==='0');
  $('#draftPhrase').textContent=line?line.text:d.action==='0'&&d.mode==='task'?'Etkinliği, sıfırdan büyük süreyi ve birimi girin.':'Seçimleri tamamladığınızda cümle burada görünür.';
  $('#insertDraft').disabled=!line;
  $('#insertDraft').textContent=line?.key==='history'?'Onayla ve öyküye ekle':'Onayla ve gözleme ekle';
  return line;
 }
 $('#composeFields').oninput=draft;
 $('#insertDraft').onclick=()=>{
  const l=draft();if(!l)return;
  const f=field(l.key);
  f.value=[f.value.trim(),l.text].filter(Boolean).join(' ');
  changed=true;dialog.close();render();go(l.key);
 };
 draft();
};

$('#goalBuilder').onclick=()=>{
 const prompts={owner:['Hedefi kiminle belirlediniz?','Çocuk ve ailesi'],routine:['Öncelikli etkinlik','Önlük düğmelerini açma'],place:['Ortam','Sınıf'],criterion:['Ölçülebilir performans','İki düğmeyi açması'],help:['Destek düzeyi','Sözel ipucu'],when:['İzlem zamanı','Sonraki görüşme']};
 open('Kararlaştırılmış hedefi yazın','<p>Yalnızca belirlenmiş ölçütleri kullanın. Örnekler kendiliğinden eklenmez.</p><div id="goalInputs">'+Object.entries(prompts).map(([k,[title,hint]])=>'<label>'+title+'<input id="g-'+k+'" placeholder="Örn. '+hint+'"></label>').join('')+'</div><div class="notice" id="goalReview"></div><div class="actions"><button class="primary" id="addGoal" disabled>Hedefi onayla ve ekle</button></div>');
 const make=()=>{
  const sentence=Compose.goal(Object.fromEntries(Object.keys(prompts).map(k=>[k,$('#g-'+k).value])));
  $('#goalReview').textContent=sentence||'Hedef cümlesi için tüm alanları tamamlayın.';
  $('#addGoal').disabled=!sentence;return sentence;
 };
 $('#goalInputs').oninput=make;make();
 $('#addGoal').onclick=()=>{
  const goal=make();if(!goal)return;
  field('goal').value=[field('goal').value.trim(),goal].filter(Boolean).join('\n');
  changed=true;dialog.close();render();go('goal');
 };
};
const quoteHtml=q=>{const r=DATA.refs.find(r=>r.id===q.ref);return '<p class="fine quote">Rapordaki ifade: “'+esc(q.text)+'” '+link(r.url,r.name)+'</p>'};
function cardDialog(id){
 const c=DATA.cards.find(c=>c.id===id);
 if(!c)return;
 open(c.name,`<h3>Notunuza cümle ekleyin</h3>
 <p class="fine">Gördüğünüze uyan örneği seçin, gerekirse değiştirin.</p>
 ${c.phrases.map((t,i)=>'<button class="sentence" data-phrase="'+i+'">'+esc(t)+'</button>'+(c.quotes?quoteHtml(c.quotes[i]):'')).join('')}
 <textarea id="phraseText" placeholder="Seçtiğiniz cümleyi düzenleyin veya kendi gözleminizi yazın." rows="3" aria-label="Eklenecek gözlem"></textarea>
 <label class="tick"><input id="confirmPhrase" type="checkbox"> Bu cümle vaka notuma uyuyor.</label>
 <div class="notice">${c.quotes?'<b>Dikkat:</b> Bu cümleler yayımlanmış bir rapordaki başka bir çocuğu anlatır. Yalnızca kendi gözleminize uyuyorsa kullanın.':'<b>Not alırken sorun:</b> '+esc(c.ask)+'<br><b>Kaydedin:</b> '+esc(c.fields.join(', '))+'<br><b>Dikkat:</b> '+esc(c.limit)}</div>
 <div class="actions"><button id="backCards">Diğer kartlar</button><button class="primary" id="addPhrase" disabled>Gözleme ekle</button></div>
 <button id="cardPapers" class="link">Bu konudaki makaleler: ${esc(topicOf(c))} →</button>
 <details><summary>Kaynak notları</summary><p class="fine">${c.quotes?'Cümleler bu yayınlardan Türkçeye kısaltılarak aktarıldı. Çeviriyi uzman denetlemedi.':'Örnek cümleler bu siteye aittir. Kaynaklar konuyla ilgili okuma bağlantılarıdır.'}</p>${c.refs.map(k=>refHtml(DATA.refs.find(r=>r.id===k))).join('')}</details>`);
 const msg=$('#phraseText'),check=$('#confirmPhrase'),add=$('#addPhrase');
 for(const b of all('.sentence'))b.onclick=()=>{
  all('.sentence').forEach(t=>t.classList.toggle('active',b===t));msg.value=c.phrases[+b.dataset.phrase];check.checked=false;add.disabled=true;
 };
 check.onchange=()=>add.disabled=!(check.checked&&msg.value.trim());
 msg.oninput=()=>{check.checked=false;add.disabled=true};
 $('#backCards').onclick=()=>active==='case'?pickCard():dialog.close();
 $('#cardPapers').onclick=()=>openTopic(topicOf(c));
 add.onclick=()=>{
  if(!check.checked||!msg.value.trim())return;
  if(field('obs').value.includes(msg.value.trim())){check.checked=false;add.disabled=true;msg.setCustomValidity('Aynı ifade gözlemde zaten var.');msg.reportValidity();msg.setCustomValidity('');return}
  field('obs').value=[field('obs').value.trim(),msg.value.trim()].filter(Boolean).join('\n');
  changed=true;dialog.close();nav('case');render();go('obs');toast('Gözlem eklendi.');
 };
}
function pickCard(){
 open('Gözlem kartı seç','<div class="row"><input type="search" id="pickQuery" placeholder="Görev ara" aria-label="Görev ara"><select aria-label="Alan" id="pickGroup">'+groupOptions(groups,'Tüm alanlar')+'</select></div><div id="picks"></div>');
 const draw=()=>html('#picks',cardFilter($('#pickGroup').value,$('#pickQuery').value).map(c=>'<button class="pick" data-id="'+c.id+'"><span><b>'+esc(c.name)+'</b><small>'+c.group+'</small></span>'+icon('arrow')+'</button>').join('')||'Sonuç bulunamadı.');
 $('#pickGroup').onchange=$('#pickQuery').oninput=draw;draw();$('#pickQuery').focus();
}
$('#choose').onclick=pickCard;
$('#refs').onclick=()=>open('Kaynak notları','<p>Bu notlar klinik puanlama kuralları içermez. Bağlantılar çevrimiçi açılır.</p>'+DATA.refs.map(refHtml).join(''));
$('#nCards').textContent=DATA.cards.length;$('#nPapers').textContent=DATA.papers.length.toLocaleString('tr-TR');
let cardGroup='';
const cardButton=c=>'<button class="card" data-id="'+c.id+'"><b>'+esc(c.name)+(c.quotes?'<small>Rapordan</small>':'')+'</b><span>'+esc(c.phrases[0])+'</span></button>';
function drawCards(){
 const q=$('#cardQuery').value.trim(),browsing=!q&&!cardGroup;
 const found=cardFilter(q?'':cardGroup,q);
 $('#cardTitle').textContent=q?found.length+' kart bulundu':cardGroup||'Bir konu seçin';
 show('#allCards',!browsing);
 html('#cardResults',browsing?'<div class="grid">'+groups.map((g,i)=>{const list=cardFilter(g,'');return '<button class="topic" data-group="'+i+'"><b>'+esc(g)+'<small>'+list.length+'</small></b><span>'+esc(list.slice(0,4).map(c=>c.name).join(', '))+'…</span></button>'}).join('')+'</div>':
  found.length?'<div class="grid">'+found.map(cardButton).join('')+'</div>':'<p class="blank">Bu aramada kart bulunamadı. Daha kısa bir sözcük deneyin.</p>');
 for(const b of all('[data-group]'))b.onclick=()=>{cardGroup=groups[+b.dataset.group];drawCards();window.scrollTo(0,0)};
}
$('#cardQuery').oninput=drawCards;
$('#allCards').onclick=()=>{cardGroup='';$('#cardQuery').value='';drawCards()};
// Kart alanından ilgili makale konusuna geçiş.
const paperTopic={'Günlük yaşam':'Giyinme','Öz bakım':'Giyinme','Beslenme':'Beslenme','Okul':'Okul','Oyun':'Oyun','Hareket':'Denge','Duyusal bağlam':'Duyusal özellikler','Rutin':'Çevre ve katılım','Belgeleme':'Raporlama','El becerileri':'El kullanımı','Dikkat ve düzenleme':'Yürütücü işlevler','İletişim ve etkileşim':'Çevre ve katılım','Görsel algı ve düzen':'Yazı','Ev ve toplum yaşamı':'Çevre ve katılım'};
const topicOf=c=>/uyku|gece|akşam/i.test(c.name)?'Uyku':/tuvalet/i.test(c.name)?'Tuvalet':/yazı|kalem|harf|dikte/i.test(c.name)?'Yazı':/taklit/i.test(c.name)?'Praksis':paperTopic[c.group];
let fav=new Set(read(listKey));
const tally=f=>{const n={};for(const p of DATA.papers)for(const k of f(p))if(k)n[k]=(n[k]||0)+1;return n};
const counted=(n,keys,title)=>'<option value="">'+title+'</option>'+keys.map(k=>'<option value="'+esc(k)+'">'+esc(k)+' ('+n[k]+')</option>').join('');
{const t=tally(p=>p.topics),k=tally(p=>[p.kind]);
 html('#pubGroup',counted(t,Object.keys(t).sort((a,b)=>a.localeCompare(b,'tr')),'Tüm konular'));
 html('#pubKind',counted(k,['Sistematik derleme','Meta-analiz','Derleme','Randomize çalışma','Olgu sunumu','Kılavuz','Çalışma planı'].filter(x=>k[x]),'Tüm çalışma türleri'))}
for(const p of DATA.papers)p.url='https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/';
const pivots=DATA.papers.map(p=>Pilot.fold([p.pmid,p.title,p.author,p.doi,p.journal,p.year,p.kind,...p.topics].join(' ')));
// Başlıklar İngilizce. Türkçe arama sözcükleri karşılıklarıyla birlikte aranır.
const dictionary=Object.entries({otizm:'autis',otist:'autis',dehb:'adhd|attention deficit',dikkat:'attention',hiperaktiv:'hyperactiv',duyu:'sensory',butunle:'integration',islemle:'processing',modulasyon:'modulation',uyku:'sleep|bedtime',yemek:'mealtime|feeding|eating|food',beslen:'feeding|mealtime|food',secici:'selectiv|picky',tuvalet:'toilet',giyin:'dressing|self-care',ozbakim:'self-care',bakim:'care',oyun:'play',okul:'school',sinif:'classroom',ogretmen:'teacher',yazi:'handwriting|writing|dysgraphi',kalem:'pencil|handwriting',el:'hand',motor:'motor',ince:'fine',kaba:'gross',denge:'balance|postural',durus:'postur',vestibuler:'vestibular',proprio:'propriocept',dokun:'tactile|touch',taktil:'tactile',isitsel:'auditory',ses:'sound|auditory|noise',gorsel:'visual',algi:'percept',praksis:'praxi|dysprax|motor planning',dispraksi:'dysprax',taklit:'imitation',koordinasyon:'coordination',aile:'famil|parent|caregiver',anne:'mother|parent',baba:'father|parent',ebeveyn:'parent',hedef:'goal',degerlendir:'assessment|evaluation',olcek:'scale|measure',olcum:'measure',profil:'profile',guvenirlik:'reliab',gecerlik:'valid',katilim:'participation',cevre:'environment',serebral:'cerebral',palsi:'palsy',down:'down',prematur:'preterm|premature',bebek:'infant|bab',ergen:'adolescen',okuloncesi:'preschool',erken:'early',mudahale:'intervention',tedavi:'therapy|treatment',terapi:'therap',ergoterapi:'occupational therap',egzersiz:'exercise',kaygi:'anxi',davranis:'behavio',duygu:'emotion',sosyal:'social',iletisim:'communicat',teknoloji:'technology',sanal:'virtual',robot:'robot',uzaktan:'tele',salincak:'swing|vestibular',yelek:'vest',battaniye:'blanket',agirlik:'weighted',turk:'turk',cocuk:'child',yurutucu:'executive',islev:'function',egitim:'training|education',makas:'scissor|cutting',ogrenci:'student',kardes:'sibling',saglik:'health',beceri:'skill'}).map(([k,v])=>[k,v.split('|')]);
const variants=w=>[w,...dictionary.filter(([k])=>k.length<4?w===k||w.startsWith(k+'i')&&w.length<6:w.startsWith(k)).flatMap(x=>x[1])];
const abstracts=new Map();
async function readAbstract(pmid){
 if(abstracts.has(pmid))return abstracts.get(pmid);
 const stop=new AbortController(),limitTimer=setTimeout(()=>stop.abort(),20000);
 try{
  const r=await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id='+encodeURIComponent(pmid),{signal:stop.signal,credentials:'omit'});
  if(!r.ok)throw Error();
  const doc=new DOMParser().parseFromString(await r.text(),'text/xml');
  const parts=[...doc.querySelectorAll('Abstract > AbstractText')].map(x=>[x.getAttribute('Label')||'',x.textContent.trim()]).filter(x=>x[1]);
  if(!parts.length)throw Error();
  abstracts.set(pmid,parts);return parts;
 }finally{clearTimeout(limitTimer)}
}
function drawPapers(){
 const search=$('#pubQuery').value.trim(),q=Pilot.fold(search).split(/\s+/).filter(Boolean).map(variants),g=$('#pubGroup').value,kind=$('#pubKind').value,pmc=$('#pmc').checked;
 const hits=DATA.papers.filter((p,i)=>(!pmc||p.pmc)&&(!g||p.topics.includes(g))&&(!kind||p.kind===kind)&&(!showFav||fav.has(p.pmid))&&q.every(w=>w.some(v=>pivots[i].includes(v))));
 const saved=DATA.papers.filter(p=>fav.has(p.pmid)).length;
 $('#pubCount').textContent=hits.length.toLocaleString('tr-TR')+' makale · '+(showFav?'okuma listeniz':'sistematik derlemeler önce');
 $('#favorites').textContent=showFav?'Tüm makaleler':'Okuma listem ('+saved+')';$('#favorites').classList.toggle('active',showFav);
 $('#favorites').setAttribute('aria-pressed',String(showFav));
 show('#exportPubs',showFav&&saved>0);
 show('#more',limit<hits.length);
 $('#online').href='https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(search);
 html('#pubResults',hits.slice(0,limit).map(p=>`<article class="item">${p.kind?'<small class="pill">'+esc(p.kind)+'</small>':''}<h3 lang="en">${esc(p.title)}</h3><p>${esc([p.author&&p.author+(p.more?' ve ark.':''),p.year,p.journal].filter(Boolean).join(' · '))}</p>
 <div class="actions"><button data-abstract="${p.pmid}" aria-expanded="false">Özeti oku</button><button data-paper="${p.pmid}">${fav.has(p.pmid)?'Listeden çıkar':'Listeme ekle'}</button>${p.pmc?link('https://pmc.ncbi.nlm.nih.gov/articles/'+p.pmc+'/','Tam metin'):''}${link(p.url,'PubMed')}</div><div class="abstract" lang="en" hidden></div></article>`).join('')||'<p class="blank">'+(showFav&&!saved?'Okuma listeniz boş. Makalelerdeki “Listeme ekle” düğmesini kullanın.':'Bu aramada makale bulunamadı. Filtreleri kaldırın veya daha az sözcük yazın.')+'</p>');
 for(const b of all('[data-paper]'))b.onclick=()=>{
  const next=new Set(fav),id=b.dataset.paper;
  if(next.has(id))next.delete(id);else next.add(id);
  fav=next;
  if(!write(listKey,[...fav]))toast('Liste yalnızca sekme açıkken korunacak.');
  if(showFav){drawPapers();return}
  b.textContent=fav.has(id)?'Listeden çıkar':'Listeme ekle';
  $('#favorites').textContent='Okuma listem ('+DATA.papers.filter(p=>fav.has(p.pmid)).length+')';
 };
 for(const b of all('[data-abstract]'))b.onclick=async()=>{
  const box=b.closest('.item').querySelector('.abstract'),opened=!box.hidden;
  box.hidden=opened;b.setAttribute('aria-expanded',String(!opened));b.textContent=opened?'Özeti oku':'Özeti kapat';
  if(opened)return;
  box.textContent='Özet PubMed’den alınıyor…';
  try{box.innerHTML=(await readAbstract(b.dataset.abstract)).map(([k,t])=>'<p>'+(k?'<b>'+esc(k)+'</b> ':'')+esc(t)+'</p>').join('')}
  catch{box.textContent='Özet alınamadı. İnternet bağlantısını kontrol edin veya PubMed bağlantısını açın.'}
 };
}
$('#favorites').onclick=()=>{limit=20;showFav=!showFav;drawPapers()};
$('#more').onclick=()=>{limit+=20;drawPapers()};
$('#pubGroup').onchange=$('#pubKind').onchange=$('#pubQuery').oninput=$('#pmc').onchange=()=>{limit=20;drawPapers()};
function openTopic(topic){
 dialog.close();$('#pubQuery').value='';$('#pubKind').value='';$('#pmc').checked=false;$('#pubGroup').value=topic;showFav=false;limit=20;nav('papers');
}
$('#exportPubs').onclick=()=>{
 const list=DATA.papers.filter(p=>fav.has(p.pmid)).map(p=>[p.title,p.author,p.journal,p.year,p.url,p.doi?'https://doi.org/'+p.doi:'',p.pmc?'https://pmc.ncbi.nlm.nih.gov/articles/'+p.pmc+'/':''].filter(Boolean).join('\n'));
 saveFile('Salincak-Okuma-Listesi.txt',new Blob([list.join('\n\n')],{type:'text/plain;charset=utf-8'}));
};
window.addEventListener('beforeunload',e=>{if(changed){e.preventDefault();e.returnValue=''}});
window.addEventListener('pagehide',()=>{if(changed&&!hasStorage)remember()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&changed&&!hasStorage)remember()});
 recover();nav(location.hash==='#not'?'case':'uzun');show('#previewHelp',false);
})();
