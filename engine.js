'use strict';
// The classifier only suggests questions. It never supplies facts to a report.
const Pilot=(()=>{
 const kinds=['İlk değerlendirme','İlerleme','Sonlandırma'];
 const keys={airisk:'Gemini güvenlik uyarısı',synthesis:'Bütüncül rapor',original:'İlk not',reviews:'İncelenen yorumlar',code:'Vaka kodu',age:'Yaş',date:'Kayıt tarihi',history:'Öykü ve aktarılan bilgiler',priority:'Çocuk ve aile öncelikleri',prior:'Önceki durum',obs:'Gözlem notları',context:'Gözlem ortamı',strength:'İlgi ve güçlü yönler',tool:'Kullanılan araçlar',hypothesis:'Kullanıcı yorumu',basis:'Yorumun dayanağı',alternative:'Diğer açıklamalar',goal:'Belirlenen hedefler',plan:'Kararlaştırılan plan',reason:'Sonlandırma gerekçesi',follow:'İzlem bilgisi',target:'Referans değer'};
 const dims={task:'Görev',unit:'Birim',support:'Destek',side:'Taraf',surface:'Ortam / yüzey',method:'Ölçüm biçimi'};
 const clean=x=>typeof x==='string'?x.trim():'';
 const fold=x=>clean(x).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
 const numbers=/^\d{1,7}(?:[,.]\d{1,3})?$/;
 const value=x=>numbers.test(clean(x))?Math.round(Number(x.replace(',','.'))*1000):null;
 const display=n=>String(n/1000).replace('.',',');
 const unknown=new Set(['','belirsiz','bilinmiyor','kayit yok','yok bilgi','belirtilmedi','bilgi yok','bilinmeyen','belirtilmemis','diger','kaydedilmedi']);
 function blank(x={}){
  const f={kind:kinds.includes(x?.kind)?x.kind:kinds[0],measure:x?.measure===true};
  for(const k of Object.keys(keys))f[k]=clean(x?.[k]);
  for(const tag of ['left','right']){
   f[tag]={};
   for(const k of [...Object.keys(dims),'value'])f[tag][k]=clean(x?.[tag]?.[k]);
  }
  return f;
 }
 function compare(l,r,t){
  const a=value(l.value),b=value(r.value),g=value(t);
  const missing=[],diff=[];
  for(const [k,n] of Object.entries(dims)){
   const v=[l[k],r[k]].map(x=>clean(x).toLocaleLowerCase('tr').normalize('NFC').replace(/\s+/g,' '));
   if(v.some(x=>unknown.has(fold(x))||x.includes('?')))missing.push(n);
   else if(v[0]!==v[1])diff.push(n);
  }
  if(a===null||b===null)missing.push('Ölçüm değeri');
  if(missing.length||diff.length)return {ok:false,why:[missing.length?'Eksik veya belirsiz alanlar · '+missing.join(', '):'',diff.length?'Koşullar farklı · '+diff.join(', '):''].filter(Boolean).join(' / ')};
  let diffText=b===a?'İki ölçümde aynı değer kaydedildi.':'İkinci ölçüm ilkinden '+display(Math.abs(b-a))+' '+l.unit+' daha '+(b>a?'yüksek.':'düşük.');
  return {ok:true,delta:(b-a)/1000,text:diffText+(g===null?'':' Girilen referans değer '+display(g)+' '+l.unit+'.')};
 }
 // Tags are non-exclusive. Keep diacritics for ambiguous stems and collapse only search variants.
 const memo=new WeakMap();
 function tokens(text){
  return text.toLocaleLowerCase('tr').normalize('NFC')
    .replace(/(?:^|[^\p{L}])(?:denge|zil|test|ses|oyun|kule|uyku|kalem|top|hayat)\s+(?:adlı|isimli)(?!\p{L})/gu,' ')
    .replace(/\b(?:test|deneme)\s+kit(?:ap|ab)\p{L}*/gu,' ')
    .replace(/\p{L}+\s+(?:kelimesi|sözcüğü)\p{L}*/gu,' ')
    .replace(/\b(?:sırasına otur|sessiz|seslend|sesli)\p{L}*/gu,' ')
    .replace(/[^\p{L}0-9]+/gu,' ').trim().split(/\s+/);
 }
 // Soften final consonants only for a vowel-led suffix. Do not expand one-letter verbs.
 function starts(word,key){
  if(!word)return false;
  if(key==='dur')return word==='dur';
  if(key==='muz')return /^muz(?:u|un|a|la|da|dan|lar|lu|suz|du|$)/.test(word);
  if(key==='masa')return false;
  if(key==='maşa')return word.startsWith('maşa');
  if(key==='topu'&&/^topu[kğ]/.test(word))return false;
  if(word.startsWith(key))return true;
  if(key.length<4)return false;
  const soft={p:'b',k:'g',t:'d'}[key.at(-1)];
  return !!soft&&word.startsWith(key.slice(0,-1)+soft)&&/[aeiou]/.test(word[key.length]||'');
 }
 function find(txt,cards){
  const search=txt.toLocaleLowerCase('tr')
    .replace(/(?:dosya|kitap|defter|dergi)(?:nın|nin|ın|in|un|ün)? kapa[ğk]\p{L}*/gu,' ')
    .replace(/(?:zil|top|salıncak|makas|fermuar)(?:in|ın|un|ün)? (?:resmi|fotoğrafı|çizimi)\p{L}*/gu,' ')
    .replace(/ders(?:i|ler)? [^.!?\n]{0,35}(?:ertelendi|iptal edildi)/gu,' ');
  const words=tokens(search);
  const normalized=words.map(fold);
  const out=[];
  for(const c of cards){
   if(!memo.has(c))memo.set(c,c.terms.map(raw=>({raw,parts:fold(raw).split(' ')})));
   const found=memo.get(c).filter(({raw,parts})=>words.some((w,i)=>{
    if(raw==='maşa')return starts(w,'maşa');
    if(raw==='muz'&&w.startsWith('mü'))return false;
    return parts.every((term,j)=>j===parts.length-1?starts(normalized[i+j],term):term===normalized[i+j]);
   })).map(x=>x.raw).sort((a,b)=>b.length-a.length);
   if(found.length)out.push({card:c,hit:found[0],score:(c.group==='Belgeleme'?-6:0)+found[0].length+Math.min(found.length-1,3)*3});
  }
  const phrase=normalized.join(' ');
  // Only boost labels when a specific form or a combination of words is present.
  for(const [name,re] of [
   ['Tek ayak ve denge',/\b(?:sag|sol) ayag\w* (?:ustun|uzerin)/],
   ['Tahtadan aktarma',/\btahtadan .{0,48}(?:yaz|aktar|gecir|kopyala)/],
   ['Davet ve yanıt',/\boyun\w* davet/],
   ['Engel geçme',/\bengel\w* (?:yanindan|uzerinden|altindan|arasindan)/],
   ['Silgi',/\bsilgi\w* .{0,30}(?:sil|kullan|verdi)/],['Yazı ve kopyalama',/\b(?:yazdi|yazama|yaziyo|yazmak|yazmay)/],
   ['İki elin görevi',/\b(?:(?:sag eli|sag el |sagiyla).{0,72}sol el|sol el.{0,72}sag el|iki eli|her iki el)/],
   ['Sembolik oyun',/\w+m[ui]s gibi (?:yap|oyna|davran)/],
   ['Ayak teması',/\b(?:taban|ayag|ayak)\w* .{0,18}(?:zemin|yerden|yere|basma|degme)/],
   ['Ses',/\b(?:sac kurutma makine|elektrik(?:li)? supurge|fon makine|el kurutma cihaz)/],
   ['Bağcık',/\bayakkabi\w* bag(?:i|l)/],['Fermuar',/\bfermar/],
   ['Uzanma',/\buzan(?:di|ir|ama|iyor)/],['Saç bakımı',/\b(?:sac|bas)\w* .{0,38}tara/],
   ['İki elin görevi',/\b(?:kag[ıi]di|sayfayi) .{0,38}eliy?le tuttu/],
   ['Görsel program',/\b(?:resim|gorsel)\w* (?:liste|cizelge|program)/],
   ['Ritim ve müzik',/\b(?:ritm|ritim|tempo tut|muzig)/],
   ['Yardım talebi',/\byardim\w* (?:iste|olur|eder|et |edebilir)/],
   ['Tuvalet ihtiyacını iletme',/\blazimlig/]
  ]){
   const hit=phrase.match(re);if(!hit)continue;
   const card=cards.find(c=>c.name===name);if(!card)continue;
   const prev=out.find(x=>x.card===card);
   if(prev)prev.score=Math.max(prev.score,16);
   else out.push({card,hit:hit[0],score:13});
  }
  return out.sort((a,b)=>b.score-a.score||a.card.id.localeCompare(b.card.id));
 }
 function reviews(raw){
  try{
   const rows=JSON.parse(raw);
   return Array.isArray(rows)?rows.filter(x=>x?.approved===true&&['snapshot','basis','method','text','other'].every(k=>clean(x[k]))&&x.snapshot.includes(x.basis)):[];
  }catch{return []}
 }
 function report(input){
  const f=blank(input), sections=[],alerts=[];
  const add=(title,fields)=>{const lines=fields.filter(p=>p.text); if(lines.length)sections.push({title,lines})};
  const line=(id,text=f[id],label='')=>({id,text,label});
  const check=(id,text)=>alerts.push({id,text});
  const required=[];
  for(const k of ['code','obs'])if(!f[k])required.push(keys[k]);
  if(!f.priority)check('priority','Öncelik kim tarafından ve nasıl ifade edildi?');
  if(f.kind==='İlerleme'&&!f.prior&&!f.measure)check('prior','Önceki düzey veya karşılaştırılabilir bir ölçüm kaydı var mı?');
  if(f.kind==='Sonlandırma'&&!f.reason)check('reason','Sonlandırma gerekçesi belirtilmedi. Nedeni doğrulayın.');
  if(f.kind==='Sonlandırma'&&!f.follow)check('follow','Bir izlem kararı var mı?');
  if(f.hypothesis&&!f.basis)check('basis','Dayanak eklenene kadar yorum rapora alınmadı.');
  if(f.hypothesis&&f.basis&&!f.alternative)check('alternative','Yorumu açıklayabilecek başka etkenler de var mı?');
  if(!f.context)check('context','Gözlemin ortamı kaydedildi mi?');
  if(/(?:söylemedi|bildirmedi|gözlenmedi|bilinmiyor|görülmedi|yapılmadı|denenmedi)/iu.test(f.obs))check('obs','Olumsuz ifade korundu. Bildirilmeyen ve gerçekleşmeyen olayları ayrı değerlendirin.');
  if(/[?？]/.test(f.obs))check('obs','Notta bir soru var. Metin gözlem mi yoksa kontrol sorusu mu?');
  const assistant=typeof module!=='undefined'?require('./synthesis.js'):Synthesis;
  const guard=typeof module==='undefined'?Guard:require('./guard.js');
  const found=assistant.aiRisk(f);
  const risk=guard.scan(f)||(found?{hit:'Gemini uyarısı · '+found.items.map(x=>x.id+' '+x.reason).join(' / '),key:found.items[0].id[0]==='G'?'obs':'history',ai:true}:null);
  const review=assistant.read(f),summary=!risk&&review&&!review.stale?review:null;
  if(risk)check(risk.key,guard.alert);
  if(review?.stale)check('synthesis','Kayıt değişti. Önceki bütüncül yorum ve ilişkili hedef yeniden incelenene kadar raporda görünmez.');
  const evidence=k=>summary?summary.rows.filter(x=>x.key===k).map(x=>line(k,x.raw,x.id)):[line(k)];
  add('Öykü ve öncelikler',[...evidence('history'),line('priority',f.priority,'Öncelik'),line('strength',f.strength,'Güçlü yönler ve ilgi')]);
  if(f.kind!=='İlk değerlendirme')add('Önceki durum',[line('prior')]);
  add('Gözlem ve katılım',[line('context',f.context,'Ortam'),line('tool',f.tool,'Değerlendirme araçları'),...evidence('obs')]);
  let comparison=null;
  if(f.measure){
   comparison=compare(f.left,f.right,f.target);
   const items=[];
   for(const tag of ['left','right']){
    const m=f[tag],label=tag==='left'?'İlk kayıt':'İkinci kayıt';
    if(value(m.value)===null||!m.unit||!m.task){required.push(label+' için görev, birim ve geçerli sayı');continue}
    const cond=[m.support,m.side,m.surface,m.method].map((v,i)=>v?['Destek','Taraf','Ortam','Yöntem'][i]+' · '+v:'').filter(Boolean).join(' / ');
    items.push(line(tag,m.task+' — '+m.value+' '+m.unit+(cond?'\n'+cond:''),label));
   }
   if(f.target&&value(f.target)===null)required.push('Geçerli referans değer');
   if(comparison.ok)items.push(line('calculated',comparison.text,'Hesaplanan fark'));
   else {check('measure','Fark hesaplanmadı. '+comparison.why);if(items.length===2)items.push(line('calculated','Koşullar doğrulanamadığı için iki kayıt ayrı gösterildi.'))}
   add('Ölçüm kayıtları',items);
  }
  if(summary){
   const block=b=>line('synthesis',b.text,b.label);
   if(summary.ai){
    add('Günlük yaşama katılım',[line('synthesis',summary.lead)]);
    add('ASI çerçevesinde klinik hipotezler',summary.pairs.flatMap(p=>[line('synthesis',p.text,p.label),line('synthesis',p.other,'Diğer olası açıklamalar')]));
   }else add('Günlük yaşama katılım',[block(summary.blocks[0])]);
   if(!summary.ai)add(summary.clinical?'ASI çerçevesinde klinik hipotezler':'İşlevsel yorum',summary.blocks.slice(1).map(block));
   const g=summary.goal;
   if(g)add('Ölçülebilir katılım hedefi',[line('synthesis',g.criterion,'Başarı ölçütü'),line('synthesis',g.goal,'Hedef'),line('synthesis',g.tracking,'İzlem')]);
   for(const text of summary.incomplete)check('synthesis',text);
  }
  if(f.hypothesis&&f.basis)add('Değerlendirenin yorumu',[line('hypothesis'),line('basis',f.basis,'Dayanak'),line('alternative',f.alternative,'Diğer açıklamalar')]);
  for(const x of risk?[]:reviews(f.reviews)){
   if(x.snapshot!==f.obs){check('hypothesis','Gözlem değişti. Önceki yorum yeniden incelenene kadar çıktıya eklenmez.');continue}
   add('İncelenen hipotez',[line('review',x.text,x.method),line('review',x.basis,'Dayanak'),line('review',x.other,'Diğer olasılıklar')]);
  }
  add('Hedefler ve plan',[line('goal',f.goal,'Hedef'),line('plan',f.plan,'Plan')]);
  if(f.kind==='Sonlandırma')add('Sonlandırma ve izlem',[line('reason',f.reason,'Gerekçe'),line('follow',f.follow,'İzlem')]);
  const heading=summary?('Ergoterapi · '+f.kind.toLocaleLowerCase('tr')+' raporu'):f.kind+' raporu',meta=[f.code,f.age,f.date&&f.date.split('-').reverse().join('.')].filter(Boolean).join('   /   ');
  const note='Kurgusal eğitim taslağı · Uzman incelemesi gerekir.'+(summary?.ai?' Yorumlar yapay zekâ desteğiyle taslaklandı ve kullanıcı tarafından seçildi.':'')+(risk?' Sağlık ve güvenlik kaydı ayrıca incelenmelidir.':'');
  const plain=[heading,meta,note,...sections.map(s=>[s.title,...s.lines.map(l=>(l.label?l.label+' — ':'')+l.text)].join('\n'))].filter(Boolean).join('\n\n');
  return {heading,meta,note,risk,summary,stale:!!review?.stale,sections,alerts,comparison,required,plain,ready:!required.length};
 }
 return {reviews,blank,find,report,compare,fold,kinds,keys,dims};
})();
if(typeof module!=='undefined')module.exports=Pilot;
