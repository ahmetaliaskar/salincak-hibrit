'use strict';
// "Rapor yaz" bölümü. Kayıtlar yalnızca bu tarayıcıda durur, hiçbir yere gönderilmez.
const LongReport=({$,all,html,show,esc,link,open,confirmAction,toast,saveFile})=>{
 const M=Templates,prefix='salincak.hibrit.rapor.';
 let rec=null,step=0,timer,saveOk=true;
 const list=()=>{
  const out=[];
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith(prefix))continue;
   try{const r=M.clean(JSON.parse(localStorage.getItem(k)));if(r)out.push(r)}catch{}}}catch{}
  return out.sort((a,b)=>b.updated.localeCompare(a.updated));
 };
 function save(){
  clearTimeout(timer);timer=0;if(!rec)return;
  rec.updated=new Date().toISOString();
  try{localStorage.setItem(prefix+rec.id,JSON.stringify(rec));saveOk=true}catch{saveOk=false}
  const s=$('#longStatus');if(s){s.textContent=saveOk?'Bu tarayıcıya kaydedildi.':'Kaydedilemedi. “Dosyaya kaydet” ile saklayın.';s.classList.toggle('warning',!saveOk)}
 }
 const later=()=>{clearTimeout(timer);timer=setTimeout(save,300)};
 window.addEventListener('pagehide',()=>{if(timer)save()});
 window.addEventListener('beforeunload',e=>{if(rec&&!saveOk){e.preventDefault();e.returnValue=''}});
 const T=()=>M.type(rec.type);
 const sources=arr=>arr.map(([n,u])=>link(u,n)).join(' · ');

 const cards=()=>list().filter(r=>r.type==='kart'),reports=()=>list().filter(r=>r.type!=='kart');
 const when=r=>new Date(r.updated).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'});
 const row=(r,sub)=>'<div class="longItem"><button type="button" class="pick" data-long="'+r.id+'"><span><b>'+esc(r.type==='kart'?r.code||'Kodsuz kart':M.type(r.type).name)+'</b><small>'+esc(sub)+'</small></span></button><button type="button" class="link" data-long-delete="'+r.id+'" aria-label="'+esc((r.code||'Kodsuz')+' '+M.type(r.type).name+' kaydını sil')+'">Sil</button></div>';
 const typeGrid=c=>M.groups.map(([name,ids])=>'<h3 class="typeGroup">'+name+'</h3><div class="grid">'+ids.map(id=>{const t=M.type(id),n=c&&id!=='seans'?M.ready(M.make(id,c)):null;return '<button type="button" class="topic" data-type="'+id+'"><b>'+esc(t.name)+(n?'<small>'+n[0]+'/'+n[1]+'</small>':'')+'</b><span>'+esc(t.short)+'</span></button>'}).join('')+'</div>').join('');
 function bindList(after){
  const saved=list();
  for(const b of all('[data-long]'))b.onclick=()=>edit(saved.find(r=>r.id===b.dataset.long));
  for(const b of all('[data-long-delete]'))b.onclick=()=>{
   const r=saved.find(r=>r.id===b.dataset.longDelete),n=r.type==='kart'?reports().filter(x=>x.person===r.id).length:0;
   confirmAction(r.type==='kart'?'Kişi kartı silinsin mi?':'Rapor silinsin mi?',(r.code||'Kodsuz')+' · '+M.type(r.type).name+'. '+(n?'Bu karttan hazırlanan '+n+' rapor silinmez. ':'')+'Bu işlem geri alınamaz.','Sil',()=>{localStorage.removeItem(prefix+r.id);after()});
  };
 }
 function home(){
  if(timer)save();rec=null;
  const people=cards(),docs=reports(),loose=docs.filter(r=>!people.some(c=>c.id===r.person));
  html('#uzun','<div class="pagehead"><div><h1>Kişiler</h1><p>Her çocuk için bir kart açın. İlk izlenimi, ölçekleri ve seansları karta yazın, raporu site karttan hazırlasın.</p></div><div class="actions"><button type="button" id="longImport">Dosyadan aç</button><input type="file" id="longFile" accept=".json,application/json" hidden><button type="button" class="primary" id="newCard">Yeni kişi kartı</button></div></div>'+
  (people.length?'<div class="longList" id="people">'+people.map(c=>row(c,[M.kept(M.fields(M.card).find(f=>f.id==='seans'),c.values).length+' seans',docs.filter(r=>r.person===c.id).length+' rapor',when(c)].join(' · '))).join('')+'</div>':'<p class="blank">Henüz kart yok. “Yeni kişi kartı” ile başlayın.</p>')+
  '<p class="notice">Çocuğun adını, doğum tarihini, okulunu ve adresini yazmayın. Onun yerine kod kullanın. Bu bölüm yazdıklarınızı internete göndermez. Kayıtlar şifrelenmeden bu tarayıcıda durur, bilgisayarı kullanan başkaları da açabilir.</p>'+
  (loose.length?'<h2>Karta bağlı olmayan raporlar</h2><div class="longList">'+loose.map(r=>row(r,(r.code||'Kodsuz')+' · '+when(r))).join('')+'</div>':'')+
  '<details id="cardless"><summary>Kart açmadan rapor yaz <small>'+M.types.length+' tür</small></summary>'+typeGrid()+'</details>'+
  '<details><summary>Şablonlar neye dayanıyor?</summary><p class="fine">Duyu bütünleme: '+sources(M.src.ayres)+'. Kitabın yalnızca içindekiler sayfası incelendi.<br>Tarama, ilk ve yeniden değerlendirme, plan, seans, ilerleme, geçiş, sonlandırma: '+sources(M.src.aota)+'. ABD kılavuzudur.<br>Okul: '+sources(M.src.okul)+'. ABD rehberidir.<br>Olgu sunumu: '+sources(M.src.olgu)+'.<br>Staj: '+sources(M.src.staj)+'.<br>Alanların altındaki sorular bu site için yazıldı, uzman onayından geçmedi. Bölümünüzün kendi şablonu varsa ona uyun.</p></details>');
  $('#newCard').onclick=()=>{
   const nums=people.map(c=>+(/^Ç-(\d+)$/.exec(c.code)?.[1]||0)),r=M.clean({type:'kart',values:{},code:'Ç-'+String(Math.max(0,...nums)+1).padStart(2,'0')});
   edit(r);save();
  };
  for(const b of all('[data-type]'))b.onclick=()=>edit(M.clean({type:b.dataset.type,values:{}}));
  bindList(home);
  $('#longImport').onclick=()=>$('#longFile').click();
  $('#longFile').onchange=async e=>{
   const f=e.target.files[0];e.target.value='';if(!f)return;
   try{
    if(f.size>5e6)throw Error();
    const x=JSON.parse(await f.text());if(x?.app!=='salincak-rapor')throw Error();
    const r=M.clean(x);if(!r)throw Error();
    // Aynı kayıt zaten varsa üstüne yazmaz, kopya açar.
    if(list().some(s=>s.id===r.id))r.id=M.uid();
    edit(r);save();toast(r.type==='kart'?'Kart açıldı.':'Rapor açıldı.');
   }catch{toast('Bu dosya açılamadı. “Dosyaya kaydet” ile indirilen dosyayı seçin.')}
  };
 }
 // Karttan rapor: dolu bölümler gelir, sonuç doğrudan okunur halde açılır.
 function fromCard(type){
  const c=rec;save();
  const finish=seans=>{
   const r=M.make(type,c,seans);edit(r);save();go(last());
   const [n,all]=M.ready(r);toast(all+' bölümün '+n+' tanesi karttan yazıldı.'+(n<all?' Kalanlar “Boş alanlar” listesinde.':''));
  };
  if(type!=='seans'){finish('');return}
  const ss=M.kept(M.fields(M.card).find(f=>f.id==='seans'),c.values);
  if(!ss.length){toast('Önce karta bir seans ekleyin.');return}
  if(ss.length===1){finish(ss[0].id);return}
  open('Hangi seans?',ss.map((s,i)=>'<button type="button" class="pick" data-seans="'+s.id+'"><span><b>'+esc(s.ad||(i+1)+'. seans')+'</b><small>'+esc((s.secim||'').slice(0,90))+'</small></span></button>').reverse().join(''));
  for(const b of all('[data-seans]'))b.onclick=()=>{$('#dialog').close();finish(b.dataset.seans)};
 }
 // Bekleyen kayıt, başka kayda geçmeden önce yazılır.
 function edit(r){if(timer)save();rec=r;step=0;saveOk=true;draw()}
 const last=()=>T().steps.length;
 function draw(scroll=true){
  const t=T(),isCard=rec.type==='kart',owner=rec.person&&cards().find(c=>c.id===rec.person);
  html('#uzun','<div class="pagehead"><div><button type="button" class="link" id="longHome">← '+(owner?esc(owner.code||'Kişi')+' kartı':'Kişiler')+'</button><h1>'+(isCard?'<span id="cardName">'+esc(rec.code||'Kişi kartı')+'</span>':esc(t.name))+'</h1><p id="longStatus" role="status"></p></div><div class="actions"><button type="button" id="longBackup">Dosyaya kaydet</button>'+(owner?'<button type="button" id="longPull">Karttan güncelle</button>':'')+(isCard?'<button type="button" class="primary" id="toReports">Rapor hazırla</button>':'<button type="button" class="primary" id="longWord">Word indir</button>')+'</div></div>'+
  '<div class="longWork"><nav class="longSteps" aria-label="Rapor bölümleri">'+t.steps.map((s,i)=>'<button type="button" data-go="'+i+'"><i>'+(i+1)+'</i><span>'+esc(s.title)+'</span><small></small></button>').join('')+'<button type="button" data-go="'+last()+'"><i>✓</i><span>'+(isCard?'Raporlar':'Son kontrol')+'</span><small></small></button></nav><div class="panel longBody" id="longBody"></div></div>');
  $('#longHome').onclick=()=>{if(owner){if(timer)save();edit(cards().find(c=>c.id===owner.id));go(last())}else home()};
  if(isCard)$('#toReports').onclick=()=>go(last());else $('#longWord').onclick=word;
  if(owner)$('#longPull').onclick=()=>{const n=M.fill(rec,cards().find(c=>c.id===owner.id));save();draw(false);toast(n?n+' bölüme karttaki yeni bilgi eklendi. Yazdıklarınız değişmedi.':'Kartta eklenecek yeni bilgi yok.')};
  $('#longBackup').onclick=()=>{save();saveFile(name()+'.json',new Blob([JSON.stringify(rec,null,2)],{type:'application/json'}));toast('Dosya indirildi.')};
  for(const b of all('[data-go]'))b.onclick=()=>go(+b.dataset.go);
  body();if(scroll)window.scrollTo(0,0);
 }
 const name=()=>((rec.type==='kart'?'Kart-':'Rapor-')+(rec.code||T().name)).replace(/[^\p{L}\d_-]/gu,'_').slice(0,80);
 function word(){
  const r=M.build(rec);
  if(!r.blocks.length){toast('Önce en az bir alanı doldurun.');return}
  save();
  const get=()=>saveFile(name()+'.docx',createWord.long(r)),risk=M.review(rec).filter(x=>x.tag==='kimlik');
  if(risk.length)confirmAction('Kimlik bilgisi olabilir',risk.map(x=>x.text).join('  ·  '),'Yine de indir',get);else get();
 }
 function go(n,id){
  step=n;progress();body();
  const el=id&&$('#f-'+id);
  if(el){el.scrollIntoView({block:'start'});el.querySelector('textarea,select,input,button')?.focus({preventScroll:true})}
  else window.scrollTo(0,0);
 }
 function progress(){
  for(const b of all('[data-go]')){
   const i=+b.dataset.go,s=T().steps[i];b.classList.toggle('active',i===step);
   if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   if(s){const need=s.fields.filter(f=>!M.optional.has(f.id)),n=need.filter(f=>M.filled(f,rec.values)).length;b.querySelector('small').textContent=n+'/'+need.length;b.classList.toggle('done',n===need.length)}
  }
 }
 const pager=()=>'<div class="longPager">'+(step?'<button type="button" id="longPrev">← Önceki</button>':'<span></span>')+(step<last()?'<button type="button" class="primary" id="longNext">'+(step===last()-1?(rec.type==='kart'?'Raporlar →':'Son kontrole geç'):'Sonraki →')+'</button>':'')+'</div>';
 function body(){
  progress();
  if(step===last()){if(rec.type==='kart')outputs();else check();return}
  const s=T().steps[step];
  html('#longBody',(step===0?'<div class="row three idRow"><label>'+(rec.type==='kart'?'Kod <small>gerçek ad yazmayın</small>':'Vaka kodu')+'<input data-meta="code" maxlength="60" placeholder="P-01" value="'+esc(rec.code)+'"></label><label>Yaş<input data-meta="age" maxlength="40" placeholder="6 yaş 2 ay" value="'+esc(rec.age)+'"></label><label>Hazırlayan <small>isteğe bağlı</small><input data-meta="author" maxlength="80" value="'+esc(rec.author)+'"></label></div>':'')+
  '<h2>'+esc(s.title)+'</h2>'+(s.intro?'<p>'+esc(s.intro)+'</p>':'')+s.fields.map(field).join('')+pager());
  for(const i of all('[data-meta]'))i.oninput=()=>{rec[i.dataset.meta]=i.value;later();if(i.dataset.meta==='code'&&$('#cardName'))$('#cardName').textContent=i.value||'Kişi kartı'};
  for(const f of s.fields)bind(f);
  wire();
 }
 function wire(){
  if($('#longPrev'))$('#longPrev').onclick=()=>go(step-1);
  if($('#longNext'))$('#longNext').onclick=()=>go(step+1);
 }
 const field=f=>'<section class="longField" id="f-'+f.id+'">'+inner(f)+'</section>';
 function inner(f){
  const v=rec.values,ask=f.ask?'<p class="fine" id="ask-'+f.id+'">'+esc(f.ask)+'</p>':'',described=f.ask?' aria-describedby="ask-'+f.id+'"':'';
  if(f.kind==='text')return '<label for="i-'+f.id+'">'+esc(f.label)+'</label>'+ask+'<textarea id="i-'+f.id+'" rows="4"'+described+'>'+esc(v[f.id]||'')+'</textarea>';
  if(f.kind==='select')return '<label for="i-'+f.id+'">'+esc(f.label)+'</label>'+ask+'<select id="i-'+f.id+'"'+described+'><option value="">Kullanılmadı</option>'+f.options.map(o=>'<option'+(v[f.id]===o?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>'+(M.dunn[v.surum]?'<p class="notice">'+esc(M.dunn[v.surum].note)+'</p>':'');
  if(f.id==='dunn'&&!v.surum&&!M.kept(f,v).length)return '';
  const rows=v[f.id]||[],kept=M.kept(f,v),classes=M.dunn[v.surum]?.classes||[];
  return '<h3>'+esc(f.label)+'</h3>'+ask+(f.help==='dunn'?'<details><summary>Dört çeyrek ne anlama geliyor?</summary><p class="fine">'+M.quadrants.map(([n,e,c])=>'<b>'+n+':</b> '+e+' nörolojik eşik, '+c+' davranışsal cevap.').join('<br>')+'<br>Çocuk birden çok çeyrekte fark gösterebilir. Kaynaklar: '+sources(M.src.dunn)+'</p></details><datalist id="dunnClasses">'+classes.map(c=>'<option value="'+esc(c)+'">').join('')+'</datalist>':'')+
   '<div class="longRows">'+rows.map((r,i)=>{
    const n=kept.indexOf(r),fixed=r.hazir,cols=f.cols.filter(c=>!(fixed&&c.id==='ad'));
    return '<div class="longRow" data-row="'+i+'"><div class="longRowHead"><b>'+(fixed?esc(r.ad):f.code?(n<0?'Yeni satır':f.code+(n+1)):(i+1)+'.')+'</b><button type="button" class="link" data-del="'+i+'" aria-label="'+esc(f.label+', '+(fixed?r.ad:i+1+'. satır')+': sil')+'">Sil</button></div><div class="longCells">'+cols.map(c=>control(f,c,r,i)).join('')+'</div></div>'}).join('')+'</div>'+
   (f.gas?'<p class="notice" id="gasScore"'+(M.gasText(v)?'':' hidden')+'>'+esc(M.gasText(v))+'</p>':'')+
   '<div class="actions"><button type="button" data-add>Satır ekle</button></div>';
 }
 function control(f,c,r,i){
  const id='c-'+f.id+'-'+i+'-'+c.id,val=r[c.id]||'',attr=' id="'+id+'" data-col="'+c.id+'"';
  let box;
  if(c.type.startsWith('link:')){
   const target=M.fields(T()).find(x=>x.id===c.type.slice(5)),rows=target?M.kept(target,rec.values):[];
   box='<select'+attr+'><option value="">'+(rows.length?'Seçin…':'Önce “'+esc(target?.label||'')+'” tablosunu doldurun')+'</option>'+rows.map((x,n)=>'<option value="'+x.id+'"'+(x.id===val?' selected':'')+'>'+target.code+(n+1)+' · '+esc((x.ad||'').slice(0,80))+'</option>').join('')+'</select>';
  }else if(c.type.startsWith('pick:'))box='<select'+attr+'><option value="">Seçin…</option>'+c.type.slice(5).split(';').map(o=>'<option'+(o===val?' selected':'')+'>'+o+'</option>').join('')+'</select>';
  else if(c.type==='dunn')box='<input'+attr+' list="dunnClasses" value="'+esc(val)+'">';
  else box='<textarea'+attr+' rows="1">'+esc(val)+'</textarea>';
  return '<label for="'+id+'"'+(c.id==='ad'||c.id==='sure'&&f.card?' class="wide"':/^g\d$/.test(c.id)?' class="level"':'')+'>'+esc(c.label)+box+'</label>';
 }
 // Hazır satırlar ilk açılışta eklenir. Kullanıcının sildiği satır geri gelmez.
 // Duyu Profili sürümü değişince (force) boş hazır satırlar yenilenir, yazılanlar kalır.
 function seed(f,force){
  const v=rec.values;
  if(f.kind!=='table'||v[f.id]&&!force)return;
  const names=M.presets(f,v),keep=M.kept(f,v);
  if(f.preset&&!names.length&&!keep.length){delete v[f.id];return}
  v[f.id]=names.length||keep.length?[...keep,...names.filter(n=>!keep.some(r=>r.ad===n)).map(ad=>({id:M.uid(),ad,hazir:true}))]:[{id:M.uid()}];
 }
 function redraw(f,force){seed(f,force);$('#f-'+f.id).innerHTML=inner(f);bind(f,true)}
 function bind(f,ready){
  if(f.kind==='table'&&!ready){
   if(!rec.values[f.id]&&(!f.preset||rec.values.surum)){redraw(f);return}
  }
  const box=$('#f-'+f.id),v=rec.values;
  if(f.kind==='text'){box.querySelector('textarea').oninput=e=>{v[f.id]=e.target.value;later();progress()};return}
  if(f.kind==='select'){box.querySelector('select').onchange=e=>{
   v[f.id]=e.target.value;
   const d=T().steps[step].fields.find(x=>x.id==='dunn');
   later();redraw(f);if(d)redraw(d,true);progress();$('#i-'+f.id).focus();
  };return}
  for(const row of box.querySelectorAll('[data-row]')){
   const r=v[f.id][+row.dataset.row];
   for(const c of row.querySelectorAll('[data-col]'))c.oninput=()=>{
    r[c.dataset.col]=c.value;later();progress();
    if(f.code&&!r.hazir){const k=M.kept(f,v);for(const h of box.querySelectorAll('[data-row]')){const n=k.indexOf(v[f.id][+h.dataset.row]);h.querySelector('.longRowHead b').textContent=n<0?'Yeni satır':f.code+(n+1)}}
    if(f.gas){const t=M.gasText(v);$('#gasScore').textContent=t;show('#gasScore',!!t)}
    refreshLinks(f);
   };
   row.querySelector('[data-del]').onclick=()=>{
    const drop=()=>{v[f.id].splice(v[f.id].indexOf(r),1);save();redraw(f);progress();for(const x of T().steps[step].fields)if(x!==f&&x.kind==='table'&&x.cols.some(c=>c.type==='link:'+f.id))redraw(x)};
    if(M.kept(f,v).includes(r))confirmAction('Satır silinsin mi?',r.ad||f.label,'Satırı sil',drop);else drop();
   };
  }
  const add=box.querySelector('[data-add]');
  if(add)add.onclick=()=>{(v[f.id]??=[]).push({id:M.uid()});later();redraw(f);const rows=$('#f-'+f.id).querySelectorAll('[data-row]');rows[rows.length-1].querySelector('[data-col]').focus()};
 }
 // Aynı ekrandaki bağlantı listelerini, odağı bozmadan günceller.
 function refreshLinks(f){
  if(!f.code)return;
  const rows=M.kept(f,rec.values);
  for(const x of T().steps[step].fields)if(x!==f&&x.kind==='table')for(const c of x.cols)if(c.type==='link:'+f.id)
   for(const s of all('#f-'+x.id+' [data-col="'+c.id+'"]')){const val=s.value;s.innerHTML='<option value="">Seçin…</option>'+rows.map((r,n)=>'<option value="'+r.id+'">'+f.code+(n+1)+' · '+esc((r.ad||'').slice(0,80))+'</option>').join('');s.value=rows.some(r=>r.id===val)?val:''}
 }
 function outputs(){
  const mine=reports().filter(r=>r.person===rec.id),bad=M.review(rec).filter(x=>x.tag==='kimlik');
  html('#longBody','<h2>Rapor hazırla</h2><p>Türü seçin. Site karttaki bilgileri raporun bölümlerine yerleştirir, eksikleri size gösterir. Sayı, kartta hazır olan bölümleri gösterir.</p>'+
  (bad.length?'<p class="warning">Kartta kimlik bilgisi olabilir: '+bad.map(x=>esc(x.text)).join('; ')+'</p>':'')+
  typeGrid(rec)+(mine.length?'<h2>Bu kişinin raporları</h2><div class="longList">'+mine.map(r=>row(r,when(r))).join('')+'</div>':'')+pager());
  for(const b of all('#longBody [data-type]'))b.onclick=()=>fromCard(b.dataset.type);
  bindList(outputs);wire();
 }
 function check(){
  const groups=[['Kimlik bilgisi olabilir',M.review(rec).filter(x=>x.tag==='kimlik'),'Ad, okul ve semt adını site tanıyamaz. Bunları kendiniz kontrol edin.'],['Kopuk bağlar',M.chain(rec),'Zorluk, hipotez, hedef ve sonuç birbirine bağlanmalı.'],['Boş alanlar',M.missing(rec),'Raporunuzda gerekmeyenleri boş bırakabilirsiniz.'],['Yazım önerileri',M.review(rec).filter(x=>x.tag==='yazim'),'Öneridir. Cümle doğruysa ve bilgi veriyorsa kalabilir.']];
  const r=M.build(rec);
  html('#longBody','<h2>Son kontrol</h2>'+groups.map(([title,items,note],i)=>'<details class="longCheck"'+(items.length&&i<2?' open':'')+'><summary>'+title+' <small>'+(items.length||'yok')+'</small></summary><p class="fine">'+note+'</p>'+items.map(x=>'<div class="line"><span>'+esc(x.text)+'</span><button type="button" class="link" data-step-to="'+x.step+'" data-field="'+x.id+'">Git</button></div>').join('')+'</details>').join('')+
  '<h2>Raporun okunuşu</h2><article class="longPaper">'+(r.blocks.length?'<h3 class="t">'+esc(r.title)+'</h3>'+r.meta.map(m=>'<p>'+esc(m)+'</p>').join('')+r.blocks.map(b=>b.h?'<h'+(b.h+2)+'>'+esc(b.text)+'</h'+(b.h+2)+'>':b.table?'<div class="scroll"><table>'+(b.table.head?'<thead><tr>'+b.table.head.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+b.table.rows.map(x=>'<tr>'+x.map((c,i)=>!b.table.head&&!i?'<th>'+esc(c)+'</th>':'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p>'+esc(b.p)+'</p>').join(''):'<p>Henüz bir şey yazmadınız.</p>')+'</article>'+
pager());
  for(const b of all('[data-step-to]'))b.onclick=()=>go(+b.dataset.stepTo,b.dataset.field);
  wire();
 }
 return {home,visible:()=>{if(!rec)home()}};
};
