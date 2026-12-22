'use strict';
const Turkish=(()=>{
 const engine=typeof module==='undefined'?Pilot:require('./engine.js');
 const cap=s=>s.replace(/^\p{Ll}/u,c=>c.toLocaleUpperCase('tr'));
 // Keep quoted speech, decimal values, initials, ordinals and unit abbreviations intact.
 function sentences(text){
  const out=[];let start=0,quote='';
  const flush=end=>{const s=text.slice(start,end).trim();if(s)out.push(s);start=end};
  for(let i=0;i<text.length;i++){
   const ch=text[i];
   if(ch==='\n'){flush(i+1);quote='';continue}
   if(quote){if(ch===quote)quote='';continue}
   if(ch==='“'||ch==='"'||ch==='«'){quote=ch==='“'?'”':ch==='«'?'»':ch;continue}
   if(!'.?!…'.includes(ch)||!(/\s/.test(text[i+1])))continue;
   if(ch==='.'&&/\d\s*(?:dk|sn|cm|mm)\.$/.test(text.slice(Math.max(0,i-8),i+1))&&/^\s+[A-ZÇĞİÖŞÜ]/.test(text.slice(i+1,i+6))){flush(i+1);continue}
   if(ch==='.'&&/(?:^|\s)(?:\d+|sn|dk|cm|mm|dr|örn|vb|[A-ZÇĞİÖŞÜ])\.$/u.test(text.slice(Math.max(start,i-8),i+1)))continue;
   flush(i+1);
  }
  flush(text.length);return out;
 }
 const number=/\d+(?:[.,]\d+)?(?:\s*[-–/]\s*\d+(?:[.,]\d+)?)?\s*(?:sn\.?|dk\.?|sa\.|saniye|dakika|saat|kez|defa|tekrar|cm|mm|adım|deneme|tur|adet|parça|sözcük|ipucu)(?!\p{L})/giu;
 function tags(raw){
  const s=engine.fold(raw),flags=[];
  const set=(re,label)=>{if(re.test(s))flags.push(label)};
  set(/\b(?:soyleme|bildirme|belirtme|ifade etme|aktarma|demedi|dile getirme)\w*(?:di|mis|iyor)\w*\b|\bdemedi/,'Beyan yok');
  set(/\b(?:gozlenme|gozlemlenme|gormedi|gormemis|gorulme|kaydedilme|kayit yok|bilgi yok|bilinmi|bilinme|denenme|deneme yapilma|degerlendirilme|olculme|uygulanma|yapilmadi|incelenme|oneri[l]?me|sorulmadi|kayit tutulma|bilgi verilme|test edilme|denemedi)/,'Eksik gözlem / deneme');
  if(/[?？]/.test(raw)||/\b(?:galiba|sanirim|olabilir|belki|emin degil|muhtemel|acaba|suphe|sanki|gibiydi|olasi|mi |mu |planlandi|hedeflen|denenecek|yapilacak)/.test(s))flags.push('Belirsizlik / soru');
  // Negative ability needs a known verb. Turkish -ma/-me also follows vowel-final stems.
  if(!flags.includes('Beyan yok')&&!flags.includes('Eksik gözlem / deneme')&&
    /\b(?:yap|bitir|tamamlay|kapat|ac|il[i]?kle[y]|baglay|cek|tut|al|ver|koy|basla[y]|kur|ciz|yaz|kes|cik|in|dur|gec|yuru[y]|giy|cikar|tak|tasi[y]|otur|kalk|ye[y]|ic|katil|bekle[y]|soyle[y]|anla[y]|tara[y]|ogren|kullan|odaklan|diz|don|bine?|atla[y]|yakala[y]|bul|sirala[y]|devam ed|taklit ed|cevir|gecir|coz|yerlestir|sabitle[y]|uzan|dokun|dengeley|esle[y])(?:[ae]m(?:[ae](?:di|mis|z)|[iu]yor))\w*\b/.test(s))flags.push('Yapamama');
  set(/\b(?:yok|degil|hayir|\w+(?:ma|me)(?:di|mis|z)\w*|\w+m[iu]yor\w*)\b/,'Olumsuz ifade');
  if(!flags.includes('Olumsuz ifade'))set(/\b(?:bagimsiz|desteksiz|yardimsiz|tek basina|kendi basina|kendisi)\b/,'Bağımsızlık ifadesi');
  set(/\b(?:yardim|destek|desteg)\w* (?:isted|istiyor|istemis|talep etti)|yardim (?:et\b|eder misin)/,'Yardım talebi');
  if(!flags.includes('Olumsuz ifade'))set(/\b(?:sozel|sozlu|fiziksel|gorsel|el) (?:ipucu|yonlendirme|desteg|destek|hatirlatma|yardim)|\b(?:yardim|destek|destegi|ipucu|hatirlatma) (?:aldi|almis|aliyor|verildi|vermis|ile\b)|\b(?:yardimla|destekle|ipucuyla)\b/,'Destek ifadesi');
  set(/\b(?:evde|evinde)\b/,'Ev');set(/\b(?:okulda|sinifta|sinifinda|teneffuste)\b/,'Okul');
  set(/\b(?:seansta|klinikte|seans sirasinda)/,'Seans');
  set(/\b(?:once|sonra|ardindan|ilk|ikinci|daha once|takiben)\b/,'Sıralama');
  return [...flags,...(raw.match(number)||[])];
 }
 function speaker(raw){
  const s=engine.fold(raw);
  const match=s.match(/\b(anne(?:si)?|baba(?:si)?|ogretmen(?:i)?|aile(?:si)?|bakim veren(?:i)?|cocuk|danisan)(?:nin|in|un|ya|ye|na|ne)?\b/g)||[];
  const people={anne:'Anne',annesi:'Anne',baba:'Baba',babasi:'Baba',ogretmen:'Öğretmen',ogretmeni:'Öğretmen',aile:'Aile',ailesi:'Aile','bakim veren':'Bakım veren','bakim vereni':'Bakım veren',cocuk:'Çocuk',danisan:'Danışan'};
  const attributed=s.match(/^(anneye|annesine|babaya|babasina|ogretmene|ogretmenine|aileye|ailesine|cocuga) gore\b/);
  if(attributed)return {anneye:'Anne',annesine:'Anne',babaya:'Baba',babasina:'Baba',ogretmene:'Öğretmen',ogretmenine:'Öğretmen',aileye:'Aile',ailesine:'Aile',cocuga:'Çocuk'}[attributed[1]];
  if(/^(?:ann[eE](?:si)?|baba(?:sı)?|öğretmen[i]?|aile(?:si)?|çocuk|danışan|bakım veren[i]?)(?:\s*:| aktarımı —)/u.test(raw.toLocaleLowerCase('tr')))return people[match[0]]||'Aktarım';
  if(/\b(?:soyledi|soylemis|dedi|bildirdi|aktardi|anlatti|ifade etti|belirtti|diyor|soyluyor|aktariyor|gore|beyanina)\b/.test(s)){
   if(match.length===1&&people[match[0]]&&s.startsWith(match[0]+' '))return people[match[0]];
   return 'Aktarım · kaynağı kontrol et';
  }
  return '';
 }
 function prose(raw){
  if(/["“”«»?？]|https?:|\.\.\./u.test(raw))return raw;
  let s=raw.replace(/[ \t]+/g,' ').replace(/\s+([.,!])/g,'$1').replace(/([,])(?=\p{L})/gu,'$1 ');
  s=s.replace(/(\d)\s*(sn|dk)\.?(?![\p{L}.])/giu,(_,n,u)=>n+(u.toLowerCase()==='sn'?' saniye':' dakika'));
  // Expand only vocabulary from the reporting domain, never inside quotations.
  const terms={'agladi':'ağladı','cizgi':'çizgi','fermuari':'fermuarı','bagcik':'bağcık','bagcigi':'bağcığı','dugme':'düğme','dugmeyi':'düğmeyi','salincak':'salıncak','salincakta':'salıncakta','ogretmeni':'öğretmeni','sozel':'sözel','yardimsiz':'yardımsız','destegiyle':'desteğiyle','basina':'başına','cekti':'çekti','cekemedi':'çekemedi','cekmedi':'çekmedi','kaldi':'kaldı','katildi':'katıldı','yapti':'yaptı','yapamadi':'yapamadı','kapatti':'kapattı','kapatamadi':'kapatamadı','kapamadi':'kapamadı','tamamladi':'tamamladı','tamamlayamadi':'tamamlayamadı','soylemedi':'söylemedi','soyledi':'söyledi','gozlenmedi':'gözlenmedi','degerlendirilmedi':'değerlendirilmedi','sag':'sağ','kulaklarini':'kulaklarını','calinca':'çalınca'};
  s=s.replace(/\p{L}+/gu,w=>Object.hasOwn(terms,w)?terms[w]:w);
  s=s.replace(/^tek ayak (sağ|sol) (\d+(?:[.,]\d+)? saniye)[, ]+ *(sağ|sol) (\d+(?:[.,]\d+)? saniye)\.?$/iu,
   (whole,a,x,b,y)=>a.toLocaleLowerCase('tr')===b.toLocaleLowerCase('tr')?whole:'Tek ayak duruş süresi '+a.toLocaleLowerCase('tr')+' tarafta '+x+', '+b.toLocaleLowerCase('tr')+' tarafta '+y+' olarak kaydedildi.');
  s=s.replace(/^(anne(?:si)?|baba(?:sı)?|öğretmen[i]?|aile(?:si)?)\s*:\s*(?=.)/iu,(_,p)=>cap(p)+' aktarımı — ');
  s=s.replace(/^(sağ |sol )?tek ayak(?:ta)?\s+(\d+(?:[.,]\d+)? (?:saniye|dakika)) (desteksiz|yardımsız|destekle|el desteğiyle)\.?$/iu,
   (_,side,t,support)=>(side||'')+'tek ayak üzerinde '+t+' '+support+' durdu.');
  s=s.replace(/^(\d+(?:[.,]\d+)? (?:saniye|dakika)) (?:boyunca )?(yapboz|boyama|kesme|eşleme|çizim) (?:etkinliğine )?katıldı\.?$/iu,'$2 etkinliğine $1 boyunca katıldı.');
  s=s.replace(/^(yapboz|boyama|kesme|eşleme|çizim) (?:etkinliğine )?(\d+(?:[.,]\d+)? (?:saniye|dakika)) (?:boyunca )?katıldı\.?$/iu,'$1 etkinliğine $2 boyunca katıldı.');
  s=s.replace(/^(fermuar|düğme|bağcık|makas|kalem|yapboz|merdiven|salıncak|diş fırçalama)\s*[:–-]\s*(.+)$/iu,(_,task,detail)=>{
   const forms={fermuar:'Fermuarı',düğme:'Düğmeyi',bağcık:'Bağcığı',kalem:'Kalemi',makas:'Makası',yapboz:'Yapbozu'};
   const obj=forms[task.toLocaleLowerCase('tr')];
   if(obj&&/^(?:(?:tek başına|yardımla|bağımsız olarak|el desteğiyle|sözel ipucuyla) )?(?:açtı|açamadı|açmadı|kapattı|kapatamadı|kapatmadı|çekti|çekemedi|çekmedi|tuttu|tutamadı|tutmadı|bağladı|bağlayamadı|tamamladı|tamamlayamadı)\.?$/u.test(detail))return obj+' '+detail;
   return cap(task)+' — '+detail;
  });
  s=s.replace(/^(fermuarı|düğmeyi|bağcığı|ayakkabısını|montunu|çorabını|makası|kalemi|yapbozu) (?:kendi başına|tek başına|bağımsız) (açtı|kapattı|çekti|bağladı|giydi|çıkardı|tuttu|tamamladı)\.?$/iu,'$1 kendi başına $2.');
  s=s.replace(/^(?:sözel ipucu|sözel hatırlatma)\s*[:–-]\s*(\d+) kez\.?$/iu,(_,n)=>'Kayıttaki '+(_.toLocaleLowerCase('tr').includes('hatırlatma')?'sözel hatırlatma':'sözel ipucu')+' sayısı '+n+'.');
  s=s.replace(/^(sağ|sol) el ile /iu,'$1 eliyle ').replace(/\bsözel ipucu ile /gu,'sözel ipucuyla ');
  s=s.replace(/^(\d+) (?:defa|kez) deneme yaptı\.?$/iu,'$1 kez denedi.');
  s=s.replace(/^(fermuar açma|fermuar kapatma|düğme ilikleme|bağcık bağlama|diş fırçalama|giyinme|makasla kesme|yazı yazma|boyama|yapboz)\s*[:–-]?\s+(bağımsız|yardımsız|sözel ipucuyla|el desteğiyle|fiziksel yardımla) (tamamladı|tamamlayamadı|denedi)\.?$/iu,
    (_,task,how,verb)=>task+' görevini '+(how==='bağımsız'?'bağımsız olarak':how)+' '+verb+'.');
  s=s.replace(/^(fermuarı|makası|kalemi|montunu|ayakkabısını|yapbozu) (.+) (tek başına|kendi başına|yardımsız|sözel ipucuyla|el desteğiyle)\.?$/iu,
    (whole,obj,verb,how)=>/^(?:çekti|tuttu|giydi|çıkardı|açtı|kapattı|tamamladı|çekemedi|tutamadı|giyemedi|kapatamadı|tamamlayamadı)$/.test(verb)?obj+' '+how+' '+verb+'.':whole);
  return cap(s)+(/[.!?…]$/.test(s)?'':'.');
 }
 function analyze(text,cards=[]){
  return sentences(text).map(raw=>({raw,source:speaker(raw),flags:tags(raw),topics:engine.find(raw,cards).filter(h=>h.card.group!=='Belgeleme').slice(0,3).map(h=>h.card.name),prose:prose(raw)}));
 }
 function paragraph(rows){
  // Preserve the order of events. Merge only complementary hand or support clauses.
  const groups=[];
  for(let i=0;i<rows.length;i++){
   const a=rows[i],b=rows[i+1];
   const safe=b&&!a.source&&!b.source&&![a,b].some(x=>x.flags.some(f=>/Olumsuz|Belirsiz|Eksik|Beyan/.test(f))||/["“”]/.test(x.raw));
   if(safe&&/^(?:K[âa]ğıdı|Cetveli|Defteri|İpi) (?:sol|sağ) eliyle (?:tuttu|sabitledi)\.$/u.test(a.prose)&&
      /^(?:Sağ|Sol) eliyle (?:çizgi çizdi|kesti|yazdı|makası kullandı|boncuğu geçirdi)\.$/u.test(b.prose)&&
      a.prose.includes('sol eliyle')===b.prose.startsWith('Sağ')){
    groups.push({...a,prose:a.prose.slice(0,-1)+' ve '+b.prose[0].toLocaleLowerCase('tr')+b.prose.slice(1)});i++;
   }else groups.push(a);
  }
  return groups.map((x,i)=>{
   const prev=groups[i-1];
   if(!prev)return x.prose;
   const separate=prev.source||x.source||!/[.!?…”"]$/.test(prev.prose)||x.flags.some(f=>f.includes('Belirsiz'));
   return (separate?'\n': ' ')+x.prose;
  }).join('');
 }
 return {analyze,paragraph,sentences,prose,tags,speaker};
})();
if(typeof module!=='undefined')module.exports=Turkish;
