'use strict';
// Assistive narrative for fictional cases. Rule matches are prompts, never test scores.
const Synthesis=(()=>{
 const P=typeof module==='undefined'?Pilot:require('./engine.js');
 const T=typeof module==='undefined'?Turkish:require('./language.js');
 const clean=v=>typeof v==='string'?v.trim():'';
 const routines={
  school:['Derse geçiş',/zil|teneffus|derse|sinifa|gurultu|kulag|kulak|sesten/,'zil sonrasında derse dönüş','Sınıfa dönüş süresiyle birlikte, çocuğun geçişi kendi başına mı yoksa bir hatırlatmayla mı başlattığı izlenebilir.','Zil aynı zamanda bir geçiş işaretidir. Önceki etkinliği bırakma, kalabalık ve geçişin öngörülebilirliği de süreyi etkileyebilir.','Zilden sonra sınıfa dönüp derse katılması'],
  dress:['Giyinme',/giy|kumas|mont|corap|ayakkabi|d[uü]gme|fermuar|bagcik|ilikle|hirka|giysi|tisort|pantolon|botunu/,'giyinme sırasında bağımsızlık','Giysiyi hazırlama, doğru konuma getirme ve kapatma sırasında gereken desteğin değişip değişmediği izlenebilir.','Giysinin bedene uyumu, bağlantı parçalarının direnci ve önceki deneyim performansı etkileyebilir.','Montunun fermuarını kapatması'],
  writing:['Masa başı ve yazı',/yaz[iamd]|kalem|kopya|defter|kagid|kagit|silgi|cetvel|tahta|makas|cizgi|satir|odev/,'sınıf çalışmasına katılım','Tamamlanan iş miktarı, kullanılan yardım ve işe verilen aralar aynı görev koşullarında birlikte izlenebilir.','Aracın özellikleri, çalışma yüzeyinin yüksekliği, modelin görünürlüğü ve yorgunluk da sonucu değiştirebilir.','Tahtadan verilen satırı defterine aktarması'],
  care:['Kişisel bakım',/dis firca|\bsac|banyo|yika|sabun|havlu|tuvalet|\btara[kg]|\btaradi/,'kişisel bakım rutinine katılım','Çocuğun hangi basamakları kendi başına tamamladığı ve ne zaman yardım istediği kaydedilebilir.','Bakım aracının özellikleri, uygulamanın sırası ve çocuğun seçim yapabilmesi de katılımı etkileyebilir.','El yıkama sırasını tamamlaması'],
  mobility:['Hareket ve ulaşım',/merdiven|basamak|korkuluk|korkulug|denge|ayak(?!kabi)|yuru|\bengel|rampa|adim|kaldirim|bisiklet|pedal/,'günlük yer değiştirme','Güzergâh, destek ve zemin aynı olduğunda çocuğun hangi bölümleri tamamladığı karşılaştırılabilir.','Basamak yüksekliği, görsel referanslar, ayakkabı ve güzergâha alışıklık da performansı etkileyebilir.','Okul girişindeki basamaklardan inmesi'],
  play:['Oyun ve akran katılımı',/oyun|oyna|arkadas|zar[i]|ritmi|akran|parkur|topu|salinca|hamak|sallan|oyuncak|taklit|hareket|hamur|blok|yapboz|kumda|boncuk|ritm|ritim/,'oyuna katılım','Oyunu başlatma, bir turu tamamlama ve ara verdikten sonra oyuna dönme ayrı ayrı izlenebilir.','Oyunun tanıdıklığı, akranların temposu, kurallar ve çocuğun tercihi de katılımı değiştirebilir.','Akranıyla oyunda bir turu tamamlaması'],
  meals:['Sofra rutini',/sofra|ogun|yemek|beslenme|kasik|catal|tabak|bardak/,'sofra rutinine katılım','Araç hazırlama ve masadaki etkinliği sürdürme sırasında kullanılan destekler kaydedilebilir.','Ortamın düzeni, zamanlama ve araçlara erişim de katılımı etkileyebilir.','Kendi sofra araçlarını hazırlaması'],
  other:['Diğer günlük etkinlik',/$^/,'günlük etkinliğe katılım','Başlama ve tamamlama sırasında verilen destek ayrı kaydedilebilir.','Görevin tanıdıklığı, ortam ve yönergenin anlaşılması da gözden geçirilmelidir.','Günlük görevini tamamlaması']
 };
 const labels={v:'Vestibüler',p:'Proprioseptif',t:'Taktil',a:'İşitsel',m:'Modülasyon',d:'Diskriminasyon',i:'Fikir oluşturma',l:'Motor planlama',e:'Uygulama'};
 const guard=typeof module==='undefined'?Guard:require('./guard.js');
 const excluded=/\b(?:bilinm|denenme|degerlendirileme|gozleneme|gozlemleneme|kaydedileme|soyleyeme|emin degil|belirtmedi|bildirmedi|anlasilmadi|ifade etmedi|yapilmadi|degerlendirme yok|kayıt yok|veri yok|bilgi yok|teyit edilmedi|hedeflen|planlan|baslamadan inmek|deneyecek|yapacak|kelimesi|resmi|adli|isimli|fotograf|ertelendi|sorun yok|olmadigini|yoktur|sorulmadi|bildirilmedi|ihtimal|sanirim|bilmiyorum|belli degil|bilineme)/;
 function features(raw){
  const s=P.fold(raw),flags=T.tags(raw),keys=[];
  const risk=guard.detect(raw),preference=guard.tactile(raw);
  let why=risk?'Sağlık veya güvenlik ifadesi · uzman incelemesi':flags.some(v=>['Beyan yok','Eksik gözlem / deneme','Belirsizlik / soru'].includes(v))||excluded.test(s)||/[?？]/.test(raw)?'Soru, belirsizlik veya eksik bilgi':'';
  const has=re=>re.test(s);
  const negative=flags.includes('Olumsuz ifade')||has(/\b(?:yok|degil|hayir|hicbir|olmadi|istemiyor)\b/);
  const ability=flags.includes('Yapamama')||has(/ayirt edemedi|esleyemedi|sezemedi|bulamadi|taniyamadi|gosteremedi|planlayamadi|uretemedi|uygulayamadi/);
  if(!why&&negative&&!ability&&!preference)why='Olumsuz ifade · anlamını ayrıca inceleyin';
  const routine=Object.keys(routines).filter(k=>routines[k][1].test(s));
  const movement=has(/salinca|hamak|sallan|donen platform|hareketli zemin|basini (?:eg|cevir|kaldir)|denge|tek aya[kğg]|merdiven|basamak|rampa|govde|agirlik aktar/);
  const body=has(/kuvvet|basinc|bastir|\bitme\b|\bitti\b|cekerken|vucut konum|eklem konum|kolunun konum|ayaginin konum|gozleri kapali .{0,18}(?:kol|el|ayak)|agirlik (?:aktar|ayar)|ne kadar sik|sikinca|sikarak|sikti|yuku tasir/);
  const touch=!!preference||has(/dokun|dokusu|dokuyu|dokular|dokulu|temas|p[üu]r[üu]z|yuzeyin|islak|yapiskan|cild|etiket|kumas|parmak boya|eliyle hiss|dokunsal|sunger|el yordamiyla|bakmadan .{0,18}(?:nesne|parca)/);
  const audio=has(/\b(?:zil|sesin|sesten|sesle|ani ses|ses gel|gurultu|yuksek ses|supurge|fon makine|kurutma makine)/);
  const response=!!preference||has(/kul[a]?[kg]\w* .{0,24}(?:kapat|ort)|irkil|geri cek|elini cek|uzaklas|mola iste|ara ver|inmek iste|durmasini iste|tekrar sallan|agla|birakti|elini sil|kacindi|odadan cik|yavasla\w* iste|dur dedi|bekleyelim|tepkisi|ara iste/);
  const distinguish=has(/ayirt (?:et|ed)|farkini (?:bul|soyle|goster)|dokunulan yeri|esledi|eslestir|esleyemedi|taniyamadi|tanidi|gormeden .{0,28}(?:bul|sec|soyl)|bakmadan .{0,28}(?:bul|sec|soyl)|hangi .{0,25}(?:goster|bildir)/);
  const idea=has(/(?:fikir|oyun|kullanim|yol|hareket|cozum|parkur)\w* .{0,20}(?:urett|uret[e]?me|onerdi|tasarla|buldu|dusun|icat|uydurdu|kurmayi oner)|ne yapacagina karar|kullanim oner|kendi oyununu kur|oyun oner|fikir sundu/);
  const plan=has(/(?:adim|hareket|basamak|parca|sirayi|sirasini|parkur|yapacaklar)\w* .{0,28}(?:siral|planla|duzenle|belirle|anlatt|soyledi)|oyun\w* .{0,20}(?:planladi|siraya koydu)|adimlarini .{0,30}sirala|siraya koy|hangi sirayla|once .{0,50}sonra .{0,40}(?:soyledi|anlatti|planladi)|planini anlatti/);
  const execution=has(/taklit etti|hareket\w* .{0,26}(?:yapti|tamamla|uygula|tekrarla)|model\w* .{0,30}(?:yapti|uyguladi)|(?:diziy|siray|parkur|gorev|adim|basamak|plani|oyunu)\w* .{0,34}(?:yapti|uygula|tamamla|gecti|atladi|gerceklestir)|(?:fermuar|dugme|bagcik)\w* .{0,26}(?:cek|ilikle|bagla|kapat)|boncuk\w* .{0,18}gecir|makasla .{0,16}kes/);
  const action=has(/(?:durdu|dugum|girdi|tutun|oturdu|indi|bindi|dustu|sallandi|egildi|uzandi|basti|gec[tie]|cikti|dogruldu|adim atti|devam etti|dengesini|azaltti|artirdi|ayarladi|dondu|korudu|kaybetti|olctu|tasidi|kirdi|bastirdi|itti|sikti|birakti|cekti|dokundu|aldi|tuttu|ovdu|yirtti|sildi|degdi|yakala|soyledi|denedi|secti|degistirdi|kullandi|koydu|yazdi|cizdi|cevir|kaldirdi|sirala|saydi|tamamladi|yapti|onerdi|davet etti|adim atti|egdi|giydi|salindi|dokundu|sallandi|giyiyor|gosteriyor|giyer|dedi|oluyor|kapatiyor|sabitledi|ayarladi|acti|taradi|buldu|att[i]|kesti|katil|tekrarladi|verdi|caprazladi|hatirlatti|bitirdi|kaldirdi|bozdu|kurdu|duzenledi|uzadi|uzadigini|bildirdi|aktardi|anlatti|kazandi|istedi|katildi|donus|oynadi|bekledi|yapabildi|dizdi|gosterdi|yavasladi|zorlandi|birakiyor|kapat[iy]|kapat[t]|yapiyor|tutuyor|istiyor|kald[i]|dengeledi)/);
  if(!why&&/^(?:okul )?zil\w* caldi$|^(?:salincak|oyuncak|fermuar|makas|kalem) (?:vardi|yoktu|kirildi|dustu)$/.test(s))why='Çocuğun eylemi belirtilmemiş';
  if(!why&&!action&&!response&&!distinguish&&!idea&&!plan&&!execution&&!ability)why='Eylem yeterince açık değil';
  if(!why){
   if(movement)keys.push('v');
   if(body)keys.push('p');
   if(touch)keys.push('t');
   if(audio&& (response||distinguish))keys.push('a');
   if(response&&keys.length)keys.push('m');
   if(distinguish&&keys.length)keys.push('d');
   if(idea)keys.push('i');
   if(plan)keys.push('l');
   if(execution)keys.push('e');
  }
  return {keys,routine,why,risk,source:T.speaker(raw)};
 }
 function inspect(input){
  const f=P.blank(input),rows=[];
  for(const [key,prefix] of [['history','Ö'],['obs','G']]){
   T.sentences(f[key]).forEach((raw,i)=>rows.push({id:prefix+(i+1),key,raw,...features(raw)}));
  }
  const ranked=Object.keys(routines).filter(k=>k!=='other').map(k=>[k,(routines[k][1].test(P.fold(f.priority))?1000:0)+rows.filter(r=>!r.why&&r.routine.includes(k)).length]).sort((a,b)=>b[1]-a[1]);
  const focus=ranked[0][1]?ranked[0][0]:'other';
  return {rows,focus,risk:guard.scan(f)};
 }
 function selected(model,focus){
  const candidates=model.rows.filter(r=>!r.why&&r.routine.includes(focus));
  const linked=candidates.some(r=>r.key==='obs');
  if(linked)return candidates.map(r=>r.id);
  return [];
 }
 function measure(g={}){
  const keys=['activity','setting','help','base','total','aim','weeks','by'];
  if(!keys.every(k=>clean(g[k])))return {error:'Hedef için etkinlik, ortam, destek, başlangıç, fırsat sayısı, hedef, süre ve kayıt yöntemini doldurun.'};
  if(!['base','total','aim','weeks'].every(k=>/^(0|[1-9]\d{0,3})$/.test(g[k])))return {error:'Sayıları tam sayı olarak girin.'};
  const {activity,setting,help,base,total,aim,weeks,by}=g;
  if(!+total||!+weeks||+base>+total||+aim>+total||+aim<+base)return {error:'Süre ve fırsat sayısı pozitif olmalı. Başarı hedefi başlangıç ile toplam fırsat sayısı arasında olmalı.'};
  return {goal:'Başlangıç düzeyi '+base+'/'+total+' başarılı denemedir. Hedef, '+weeks+' hafta içinde aynı koşullarda '+total+' fırsatın en az '+aim+' tanesinde ölçütün karşılanmasıdır.',
   criterion:activity.replace(/[.]+$/,'')+'. Ortam · '+setting+'\nDestek koşulu · '+help,
   tracking:by.replace(/[.]+$/,'')+'. İzlemde aynı destek düzeyinde tamamlanan fırsat sayısı toplam fırsat sayısıyla birlikte kaydedilir.'};
 }
 const join=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' ve '+xs.at(-1);
 const domains={
  vp:'Dengeyi korurken vücut konumundan ve yük aktarımından gelen bilginin nasıl kullanıldığı, hareket sırasında gereken desteği açıklamaya yardımcı olabilir.',
  vt:'Hareket sırasında yüzeyle temasın değişmesi, çocuğun duruşunu ve etkinliği sürdürme biçimini etkileyebilir.',
  pt:'Nesnenin dokusundan gelen bilgiyle uygulanan kuvvetin birlikte ayarlanması, nesneyi tutma ve kullanma biçimini etkileyebilir.',
  vpt:'Hareket sırasında duruşu sürdürme, kuvveti ayarlama ve temas edilen yüzeyi algılama gereksinimleri birlikte değişebilir. Çocuğun hangi koşulda desteğe ihtiyaç duyduğu, bu üç gereksinimin katılımla ilişkisini açıklamaya yardımcı olabilir.'
 };
 const lines={
  v:'Hareket ve duruş gereksinimleri değiştiğinde kullanılan desteğin de değişip değişmediği incelenebilir. Denge davranışında görsel ve bedensel ipuçlarının da payı olabilir.',
  p:'Vücut konumuna ve kullanılan kuvvete ilişkin geri bildirimin görev sırasında nasıl kullanıldığı incelenebilir. Nesnenin direnci de dikkate alınmalıdır.',
  t:'Temasın niteliğinin etkinliğe yaklaşma veya etkinliği sürdürme biçimini etkileyip etkilemediği incelenebilir.',
  a:'Sesin zamanlaması, şiddeti ve öngörülebilirliği çocuğun o sırada sürdürdüğü etkinliğe katılımıyla ilişkili olabilir.'
 };
 const stages={i:'bir hareket ya da oyun fikri geliştirme',l:'hareket basamaklarını önceden düzenleme',e:'hareketi gerçekleştirme'};
 function build(input,focus,ids,g=null){
  const f=P.blank(input),model=inspect(f);
  if(model.risk)return {error:'Notlarda sağlık veya güvenlik açısından incelenmesi gereken bir ifade var. Otomatik ASI yorumu oluşturulmadı. Özgün notlar korunur.'};
  if(typeof focus!=='string'||!Object.hasOwn(routines,focus)||!Array.isArray(ids))return {error:'Günlük etkinliği ve dayanakları seçin.'};
  const picked=model.rows.filter(r=>ids.includes(r.id)&&!r.why);
  if(!picked.some(r=>r.key==='obs')||picked.length!==new Set(ids).size)return {error:'En az bir uygun gözlem seçin. Yalnızca öyküden yorum oluşturulmaz.'};
  const use=key=>picked.filter(r=>r.keys.includes(key));
  const ref=rs=>' ['+rs.map(r=>r.id).join(', ')+']';
  const all=ref(picked);
  const distinct=new Set(picked.map(r=>P.fold(r.raw))).size;
  const [,regex,topic,monitor,alternative]=routines[focus];
  const blocks=[];
  const add=(key,label,text)=>blocks.push({key,label,text});
  const systems=['v','p','t'].filter(k=>use(k).length),comb=systems.join('');
  const together=systems.length>1&&distinct>1&&new Set(picked.filter(r=>r.keys.some(k=>systems.includes(k))).map(r=>P.fold(r.raw))).size>1;
  const mixed=picked.some(r=>r.key==='history');
  const reported=picked.some(r=>r.source);
  const shared=regex.test(P.fold(f.priority));
  const event=re=>picked.find(r=>r.key==='obs'&&re.test(P.fold(r.raw)));
  const support=event(/(?:sozel|fiziksel|el destegi|ipucuyla|hatirlatmayla|desteksiz|kendi basina)/);
  const intro=distinct===1?'Tek kayıt, bu davranışın başka ortamlarda da görüldüğünü göstermiyor.':reported&&!mixed?'Aktarılan bilgiler doğrudan gözlemden ayrı değerlendirilmelidir.':'';
  let bridge=monitor;
  if(focus==='school'&&use('a').length&&mixed&&picked.some(r=>r.key==='history'&&/donus|sinifa|ders/.test(P.fold(r.raw)))){
   bridge='Zil sırasındaki yanıt ile sınıfa dönüşe ilişkin aktarım birlikte düşünüldüğünde, sesin geçiş süresindeki olası rolü araştırılabilir. Bu kayıtlar, süreyi tek başına sesin belirlediğini göstermiyor.';
  }
  if(focus==='dress'&&picked.some(r=>/fermuar/.test(P.fold(r.raw))))bridge='Giyinmede fermuar uçlarını birleştirme ve sürgüyü çekme ayrı izlenirse desteğin hangi basamakta gerektiği daha iyi anlaşılabilir.';
  if(focus==='writing'&&use('p').length&&picked.some(r=>/kalem/.test(P.fold(r.raw))))bridge='Kaleme uygulanan kuvvetin değiştiği anlar, yazı sırasında verilen aralar ve tamamlanan iş miktarıyla birlikte incelenebilir.';
  if(focus==='dress'&&use('m').length&&use('d').length)bridge='Giysiyi seçmek ile giysinin cilde temasını sürdürmek farklı talepler içerir. Kumaşı tanıma ile giysiyi giyme sırasında verilen yanıtları ayrı izlemek, sabah rutininde desteğin hangi adımda gerektiğini gösterebilir.';
  if(focus==='play'&&together&&picked.some(r=>/parkur/.test(P.fold(r.raw))))bridge='Parkurun bölümlerinde değişen yüzey, hareket ve kuvvet gereksinimleri, çocuğun oyunu hangi destekle sürdürdüğünü anlamak açısından birlikte incelenebilir.';
  if(focus==='play'&&use('l').length&&use('e').length)bridge='Oyunu planlama ile planı hareketle gerçekleştirme sırasında gereken desteğin karşılaştırılması, çocuğun oyunu hangi koşullarda sürdürebildiğini açıklamaya yardımcı olabilir.';
  if(focus==='play'&&use('i').length&&use('l').length&&use('e').length&&support&&use('e').includes(support))
   bridge='Oyun fikrinin ortaya konması ve adımların sıralanmasıyla ilgili kayıtlar, uygulama sırasında kaydedilen destekle birlikte ele alındı. Sonraki gözlemde aynı oyunun hangi adımında desteğe başvurulduğunun belirlenmesi, çocuğun akranıyla oyunu sürdürme biçimini açıklayabilir.';
  if(focus==='mobility'&&event(/korkulu[gk]/))bridge='Korkuluğu kullanma, basamaklar arasında ağırlık aktarırken ek dayanak sağlama stratejisi olabilir. İniş sırasında durulan basamak ve kullanılan destek, günlük güzergâhtaki bağımsızlığı izlemek açısından birlikte kaydedilebilir.';
  if(focus==='care'&&event(/sac|tara[dyr]/))bridge='Saç bakımında elin başın farklı bölgelerine ulaşması ve tarakla temas ayrı ayrı incelenebilir. Çocuğun hangi aşamada yardım istediği, bakıma katılımını anlamaya yardımcı olabilir.';
  if(focus==='dress'&&event(/corap|dikis|etiket/)&&!use('d').length)bridge='Giyinme sırasında giysiyi seçme, giymeye başlama ve üzerinde tutma ayrı kaydedilirse giysi tercihinin günlük rutindeki yeri daha iyi anlaşılabilir.';
  // Summarise recorded support only where an unambiguous completed action is stated.
  const completed=picked.find(r=>r.key==='obs'&&!r.source&&
   /(?:sözel (?:ipucuyla|hatırlatmayla)|el desteğiyle|desteksiz|kendi başına) (?:tamamladı|giydi|girdi|kapattı|çekti|indi|yazdı|bitirdi|sınıfa girdi)\.?$/iu.test(r.raw));
  if(completed&&distinct>1){
   const fragment=completed.raw.match(/(?:bir |iki |üç |\d+ )?(?:sözel (?:ipucuyla|hatırlatmayla)|el desteğiyle|desteksiz|kendi başına) (?:tamamladı|giydi|girdi|kapattı|çekti|indi|yazdı|bitirdi|sınıfa girdi)\.?$/iu)[0].toLocaleLowerCase('tr').replace(/\.$/,'');
   const prefix=fragment.replace(/ tamamladı$/u,'');
   const s=P.fold(completed.raw);
   if(focus==='school'&&s===P.fold(fragment)&&fragment.endsWith('sınıfa girdi'))bridge='Çocuk '+fragment+'. '+bridge;
   if(focus==='play'&&/^(?:duz zemindeki )?parkuru (?:bir |iki |uc |\d+ )?(?:sozel ipucuyla|sozel hatirlatmayla|desteksiz|el destegiyle|kendi basina) tamamladi$/.test(s)){
    const route=s.startsWith('duz zemindeki parkur')?'Düz zemindeki parkuru':'Parkuru';
    bridge=route+' '+prefix+' tamamladı. '+(together&&event(/hareketli zemin/)?'Hareketli yüzeyde gereken destek ayrıca kaydedilebilir. Yüzey ve görev türü ayrı kaydedilirse oyuna katılımı etkileyen koşullar karşılaştırılabilir.':bridge);
   }
   if(focus==='dress'&&s==='sectigi tisortu '+P.fold(fragment)&&fragment.endsWith('giydi'))bridge='Seçtiği tişörtü '+fragment+'. '+bridge;
  }
  add('participation',topic[0].toLocaleUpperCase('tr')+topic.slice(1),[intro,bridge].filter(Boolean).join(' ')+all);

  if(together){
   add('systems',join(systems.map(k=>labels[k].toLocaleLowerCase('tr'))).replace(/^./u,c=>c.toLocaleUpperCase('tr'))+' ipuçları',
    domains[comb]+' '+systems.map(k=>labels[k]+ref(use(k))).join(' · '));
  }else for(const k of systems)add(k,labels[k]+' ipuçları',lines[k]+ref(use(k)));
  if(use('a').length&&!bridge.startsWith('Zil sırasındaki'))add('a','İşitsel ipuçları',lines.a+ref(use('a')));
  if(use('m').length){
   const txt=use('m').map(r=>guard.tactile(r.raw)).filter(Boolean).join(" ")|| (use('m').some(r=>/kul[ak]\w* .{0,22}(?:kapat|ort)/.test(P.fold(r.raw)))?
    'Kulakları kapatma davranışı ses karşısında verilen yanıtın nasıl düzenlendiğini incelemek için bir ipucu olabilir. Bu davranıştan çocuğun ne hissettiği çıkarılamaz.':
    event(/etiket|dikis/)?'Giysinin cilde temasına verilen yanıtın başka giysilerde ve farklı sürelerde değişip değişmediği incelenebilir.':
    event(/elini geri cek/)?'Elin geri çekildiği anda temasın nasıl başladığı ve çocuğun daha sonra malzemeye kendiliğinden dönüp dönmediği, yanıtın günlük etkinliğe etkisini açıklayabilir.':
    'Uyaranla karşılaşma sırasında verilen yanıtın şiddeti, süresi ve etkinliğe dönüş biçimi birlikte incelenebilir.');
   add('m','Modülasyon',txt+ref(use('m')));
  }
  if(use('d').length)add('d','Diskriminasyon',event(/(?:bakmadan|gormeden).{0,30}(?:ayirt etti|eslestirdi)/)?
   'Görsel ipucu olmadan yapılan bu görevdeki ayırt etme performansı, başka doku ve nesneler için ayrıca değerlendirilmelidir.'+ref(use('d')):'Uyaranın yerini veya niteliğini ayırt etme performansı, aynı görevde kullanılan görsel ipuçları ve yönergenin anlaşılmasıyla birlikte ele alınmalıdır.'+ref(use('d')));
  if(use('m').length&&!use('d').length)blocks.at(-1).text+=' Bu yanıt uyaranları ayırt etme becerisi hakkında yeterli bilgi sağlamaz.';
  if(use('d').length&&!use('m').length)blocks.at(-1).text+=' Bu görevden uyaran karşısındaki yanıtın yoğunluğu hakkında çıkarım yapılamaz.';
  const phases=Object.keys(stages).filter(k=>use(k).length);
  if(phases.length){
   const missing=Object.keys(stages).filter(k=>!use(k).length);
   const detail={
    i:'Fikir oluşturma açısından önerinin kimden geldiği',
    l:'motor planlama açısından hareketlerin hangi sırayla düzenlendiği',
    e:'uygulama açısından hareketin hangi destekle tamamlandığı'};
   const text=join(phases.map(k=>detail[k]+ref(use(k)))).replace(/^./u,c=>c.toLocaleUpperCase('tr'))+' incelenebilir. '+
    (missing.length?join(missing.map(k=>stages[k])).replace(/^./u,c=>c.toLocaleUpperCase('tr'))+(missing.length===1?' aşaması':' aşamaları')+' için ayrı bir dayanak belirlenemedi.':'Bir basamaktaki performansın diğer basamakları da temsil ettiği varsayılmamalıdır.');
   add('praxis','Praksi',text);
  }
  add('other','Alternatif açıklamalar',alternative);
  const incomplete=[];
  if(!f.priority)incomplete.push('Katılım önceliği girilmedi.');
  else if(!shared)incomplete.push('Öncelik ve etkinlik arasında açık bir sözcük eşleşmesi yok. Bağlantıyı kontrol edin.');
  if(picked.some(r=>r.routine.length&&!r.routine.includes(focus)))incomplete.push('Farklı etkinlikler seçilmiş olabilir. Aynı katılım sorusuna ait kayıtları kullanın.');
  if(!f.context)incomplete.push('Gözlem ortamı belirtilmedi.');
  if(!f.tool)incomplete.push('Değerlendirme aracı belirtilmedi. Ölçek sonucu çıkarılmadı.');
  if(!systems.length&&!use('a').length&&!phases.length)incomplete.push('Seçilen notlarda belirgin bir ASI ipucu bulunamadı. Yalnızca işlevsel değerlendirme gösteriliyor.');
  if(g&& !f.priority)return {error:'Hedeften önce çocuk veya aile önceliğini kaydedin.'};
  const goal=g?measure(g):null;
  if(goal?.error)return goal;
  if(!goal&&!f.goal)incomplete.push('Henüz ölçülebilir hedef girilmedi.');
  const clinical=!!(systems.length||use('a').length||phases.length);
  return {blocks,goal,incomplete,clinical,ids:picked.map(r=>r.id),rows:model.rows,focus,distinct};
 }
 function snapshot(input){
  const {synthesis,original,airisk,...data}=P.blank(input);
  return JSON.stringify(data);
 }
 function approve(input,result,edits={},g=null){
  if(!result?.blocks)return '';
  const values=Object.fromEntries(result.blocks.map(b=>[b.key,clean(edits[b.key]??b.text)]));
  if(Object.values(values).some(x=>!x))return '';
  return JSON.stringify({approved:true,snapshot:snapshot(input),focus:result.focus,ids:result.ids,g,values});
 }
 function read(f){
  if(!f.synthesis)return null;
  try{
   const x=JSON.parse(f.synthesis);
   if(x?.approved!==true||x.snapshot!==snapshot(f))return {stale:true};
   if(x.ai)return readAI(f,x);
   const draft=build(f,x.focus,x.ids,x.g);
   if(draft.error||!draft.blocks.every(b=>clean(x.values[b.key])))return {stale:true};
   return {...draft,g:x.g,blocks:draft.blocks.map(b=>({...b,text:x.values[b.key]}))};
  }catch{return {stale:true}}
 }
 // Gemini text that the user approved. Evidence ids are rechecked on every render.
 function approveAI(input,items,participation,g=null){
  if(!items.length)return '';
  return JSON.stringify({approved:true,ai:true,snapshot:snapshot(input),g,items,participation});
 }
 function readAI(f,x){
  const rows=inspect(f).rows,known=new Set(rows.map(r=>r.id));
  const valid=h=>clean(h?.text)&&Array.isArray(h.ids)&&h.ids.length&&h.ids.every(i=>known.has(i));
  if(!Array.isArray(x.items)||!x.items.length||!x.items.every(h=>valid(h)&&clean(h.other)&&clean(h.area)&&h.ids.some(i=>i[0]==='G'))||(x.participation&&!valid(x.participation)))return {stale:true};
  const goal=x.g?measure(x.g):null;if(goal?.error)return {stale:true};
  const ref=h=>h.text+' ['+h.ids.join(', ')+']';
  return {ai:true,clinical:true,rows,goal,g:x.g,items:x.items,participation:x.participation||null,ids:[...new Set(x.items.flatMap(h=>h.ids))],incomplete:goal||f.goal?[]:['Henüz ölçülebilir hedef girilmedi.'],
   blocks:[],lead:x.participation?ref(x.participation):'',pairs:x.items.map(h=>({label:h.area,text:ref(h),other:h.other}))};
 }
 // A risk reported by Gemini stays active until the note changes or the user clears it.
 function aiRisk(f){
  try{
   const x=JSON.parse(f.airisk),now=new Set(inspect(f).rows.map(r=>r.raw));
   const items=x.cleared?[]:x.items.filter(i=>now.has(i.raw));
   return items.length?{items}:null;
  }catch{return null}
 }
 function flagRisk(input,items,cleared=false){
  const rows=new Map(inspect(input).rows.map(r=>[r.id,r.raw]));
  return JSON.stringify({items:items.map(i=>({...i,raw:rows.get(i.id)})),cleared});
 }
 return {approveAI,aiRisk,flagRisk,snapshot,features,inspect,selected,build,measure,approve,read,routines,labels};
})();
if(typeof module!=='undefined')module.exports=Synthesis;
