'use strict';
// Prompts for supervision. No scores, diagnoses or treatment selection.
const Clinical=(()=>{
 const engine=typeof module==='undefined'?Pilot:require('./engine.js');
 const pub=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/';
 const guard=typeof module==='undefined'?Guard:require('./guard.js');
 const refs={
  asi:['Ayres Duyu Bütünleme® (ASI)',pub(31261689)],
  task:['Görev analizi',pub(10686629)],
  peo:['Kişi, çevre ve aktivite','https://doi.org/10.1177/000841749606300103'],
  coop:['CO-OP · bilişsel strateji',pub(42834626)],
  family:['Aile merkezli koçluk',pub(20854485)],
  visual:['Görsel destekler',pub(35035237)]
 };
 const caution='https://www.aota.org/practice/practice-essentials/evidencebased-practiceknowledge-translation/practice-smart';
 const feeding='https://www.asha.org/practice-portal/clinical-topics/pediatric-feeding-and-swallowing';
 // Topic, cue, functional hypothesis, competing explanations, verification.
 const patterns=[
  ['İşitsel yanıt',/\b(?:zil|gurultu|supurge|sac kurutma|fon makine|yuksek ses|ani ses|ses gel|ses duy|sesin|sesle)/,/(?:kulak|kulag|uzaklas|irkil|durdu|bekle|agla|mola|cikti|ayril|birak|kapatti|kacti|sustu|ara verdi)/,
   'Sesin başladığı anda verilen tepki, etkinliğe katılımın sesin şiddeti veya öngörülebilirliğiyle değişip değişmediğini incelemek için bir ipucu olabilir.',
   'Ses bir geçiş işareti olabilir. Çocuğun o sırada ne yapmayı beklediği ve ortamdaki diğer değişiklikler de dikkate alınmalı.',
   'Ses öncesinde yaptığı işe devam etti mi? Benzer tepki başka seslerde de kaydedildi mi?'],
  ['Hareket ve postür',/\b(?:salincak|salincag|hamak|sallan|donen platform)/,/(?:iner|inme|indi|binme|tutun|birak|dur|yavas|hiz|sallandi|denge|otur|ayak|sallani|tekrar)/,
   'Hareketin yönü ve hızını öngörebilme ile gövdeyi sabit tutma gereksinimi, hareketli oyuna katılımı birlikte etkileyebilir.',
   'Aracın tanıdık olması, hareketi kimin başlattığı ve çocuğun oyun tercihi de katılımı etkileyebilir.',
   'Hareket gerçekten başladı mı? Sabit ve hareketli durumlarda çocuğun seçimi ve desteği nasıldı?'],
  ['Dokunsal yanıt',/\b(?:islak|kuru sunger|kopu[kğg]|hamur|kum\b|yapiskan|parmak boya|etiket|kumas|dokulu|cim\b|pirinc|sacini|saclari)/,/dokun|temas|tuttu|cek|sildi|elini|yika|kacin|isteme|birak|tara|cikar/,
   'Malzemenin ciltle temas biçimi, etkinliği sürdürme veya malzemeye yaklaşma biçimiyle ilişkili olabilir.',
   'Malzemenin sıcaklığı, tanıdıklığı, kokusu ve çocuğun seçimi de aynı davranışı açıklayabilir.',
   'Hangi malzemede, hangi temas biçiminde ne oldu? Etkinliğe katılım değişti mi?'],
  ['Denge ve postüral kontrol',/\b(?:tek aya[kğg]|(?:sag|sol) ayag\w* (?:ustun|uzerin)|merdiven|basamak|engel|denge|govde|sandalyede|cift ayak|duz cizgi)/,/durdu|bas|tutun|destek|saniye|\bsn\b|denge|atla|cik|indi|iner|otur|egil|gec|uzan|adim/,
   'Destek yüzeyi ve ağırlık aktarımı değişirken gövdeyi dengede tutma gereksinimi, görevin nasıl tamamlandığını etkileyebilir.',
   'Yüzey, görsel referanslar, göreve alışıklık ve yorgunluk ayrı ayrı değerlendirilmelidir.',
   'Aynı görevde taraf, destek ve yüzey kaydedilmiş mi? Günlük yaşamda hangi etkinlik etkileniyor?'],
  ['İki taraflı koordinasyon',/\b(?:fermuar|fermar|dugme|ilikle|bagcik|makas|ipe gecir|boncuk|iki el|sol eli|sag eli|pedal|topu )/,/tut|cevir|sabitle|ac[tm]|cek|kapat|gecir|kes|ilikle|tak|coz|diz|yakala|bagla|birlestir|yerlestir|yapama|yardim|desteg|destek/,
   'İki elin hareketlerini eş zamanlı düzenleme veya bir elle sabitlerken diğer elle hareket etme gereksinimi bu basamaktaki performansla ilişkili olabilir.',
   'Nesnenin boyutu, mekanik direnci, görsel hizalama ve önceki deneyim de sonucu etkileyebilir.',
   'Hangi el hangi işi yaptı? Başlangıç ve tamamlama basamaklarında destek değişti mi?'],
  ['Praksi ve hareket sırası',/\b(?:taklit|hareket|parkur|sirayla|modeli|gosterilen)/,/taklit|tekrar|sirayla|sira[ds]|goster|yapti|yapama|basla|uygula|izle/,
   'Yeni bir hareketi tasarlama ve adımları sıraya koyma gereksinimi, modelden sonra gerçekleşen performansla ilişkili olabilir.',
   'Yönergenin anlaşılması, modeli görebilme ve hareketin tanıdıklığı da önemlidir.',
   'Tek hareket ile hareket dizisinde ne farklılaştı? Çocuk görevi daha önce denemiş miydi?'],
  ['Kuvvet ayarı',/\b(?:kalem|kagit|bardak|mandal|silgi|nesne|topu)/,/bastir|basi[nc]|kirildi|kirdi|sikti|sikma|ezdi|yirtil|yirtti|kuvvet/,
   'Nesneden alınan geri bildirime göre uygulanan kuvveti ayarlama, etkinliğin sonucuyla ilişkili olabilir.',
   'Aracın sertliği, malzemenin dayanıklılığı ve tutuş da sonucu değiştirebilir.',
   'Kuvveti hangi somut iz veya hareket üzerinden değerlendiriyoruz? Aynı araçla tekrarlanan kayıtlarda ne oldu?']
 ];
 function model(row){
  const s=engine.fold(row.raw), flags=row.flags;
  const stop=(why,url)=>({why,url,choices:[]});
  if(guard.detect(row.raw))return stop(guard.alert,/yut|oksur|tikan|ogur/.test(s)?feeding:'');
  const preference=guard.tactile(row.raw);
  if(flags.includes('Beyan yok'))return stop('Bir şeyi söylememiş olması ne hissettiğini göstermez. Varsa davranışı ayrı bir cümlede kaydedin.');
  if(flags.includes('Eksik gözlem / deneme')||flags.includes('Belirsizlik / soru'))return stop('Belirsizlik, soru veya eksik kayıt var. Yalnızca açıkça kaydedilmiş eylem üzerinden ilerleyin.');
  if(/(?:bilmiyor|anlasilmadi|soyleyemedi|bildiremedi|bilineme|emin ol|olmamis|degerlendirme yok|konusulmadi|bahsetmedi|belirtilmedi|kaydedilemedi|resmi|kelimesi|adli|isimli|kitapcig|fotograf|iptal|ertelen|gibi yapti|hedef|amaclan|planlan|baslamadan|olmadi|tepki vermedi|sorun yok|yoktu|yok$|degil|gozlenemedi|degerlendirilemedi)/.test(s))return stop('Bu ifade tek başına yorum için yeterli bir davranış kaydı sağlamıyor.');
  if(/^(?:okul )?zil\w* caldi$|^(?:salincak|oyuncak|fermuar|makas|kalem) (?:vardi|yoktu|kirildi|dustu)$/.test(s))return stop('Olay kaydedilmiş. Çocuğun eylemi belirtilmemiş.');
  const asi=preference?patterns[2]:patterns.find(([,a,b])=>a.test(s)&&b.test(s));
  const action=/\b\w+(?:[dt][iu](?:gini|gi|k|lar|ler)?|yor|mis|mus|di[kg]in[ia]|tigini)\b/.test(s.replace(/\b(?:dedi|soyledi|bildirdi|aktardi|belirtti|etti|anlatti|diyor|vardi|yoktu)\b/g,' '));
  if(!preference&&!action&&!/tek ayak\w* \d+.*(?:sn|san|dk|dakika) (?:desteksiz|yardimsiz|destekle|el destegiyle)$/.test(s)&&!/(?:taklit|yardim talep|devam|tercih|davet) etti/.test(s))return stop('Bir eylem veya ölçüm ayırt edilemedi. Görevi ve çocuğun ne yaptığını birlikte yazın.');
  const topic=asi?.[0]==='İşitsel yanıt'?'Ses':row.topics[0]||asi?.[0];
  if(!topic)return stop('Bu cümlede tanınan bir görev bulunamadı. Kendi yorumunuzu Yorum ve plan bölümüne yazabilirsiniz.');
  const choices=[];
  const add=(id,focus,text,other,question)=>{
   const source=row.source?'Bu olasılık aktarılan bilgiye dayanıyor. ':'';
   const label=id==='asi'?'ASI · '+focus:refs[id][0]+' · '+focus;
   choices.push({id,method:label,text:source+text,other,question,url:refs[id][1]});
  };
  const denied=flags.includes('Olumsuz ifade')&&!flags.includes('Yapamama');
  const request=flags.includes('Yardım talebi');
  const support=flags.includes('Destek ifadesi');
  const independent=flags.includes('Bağımsızlık ifadesi');
  if(asi&&(!denied||preference)&&!request&&!/pedal/.test(s)&&!(asi[0]==='İki taraflı koordinasyon'&&/topu/.test(s)&&!/iki el/.test(s))){
   const detail=asi[0]==='İşitsel yanıt'&&/kula[kg]\w* .{0,22}(?:kapat|ort)/.test(s)?
    'Kulakları kapatma davranışı, sesin beklenmedik oluşuyla ya da şiddetiyle ilişkili olabilir. Bu davranışın sürmekte olan etkinliği kesintiye uğratıp uğratmadığı ayrıca incelenmeli.':
    asi[0]==='Hareket ve postür'&&/inmek iste/.test(s)?
    'İnme isteğinin ne zaman ortaya çıktığı, hareketin öngörülebilirliği ile oyunda kalma arasındaki olası ilişkiyi değerlendirmeye yardımcı olabilir. Bu istek tek başına vestibüler hassasiyet göstermez.':
    asi[0]==='İki taraflı koordinasyon'&&/fermuar/.test(s)?
    'Fermuarın alt ucunu sabit tutarken sürgüyü yönlendirme gereksinimi, iki elin birlikte kullanımının giyinmeye nasıl yansıdığını incelemek için bir başlangıç noktası olabilir.':
    asi[0]==='İki taraflı koordinasyon'&&/topu/.test(s)?
    'Topun gelişine göre iki elin konumunu ve kapanma zamanını ayarlamak, karşılıklı top oyununa katılımı etkileyebilir.':
    asi[0]==='Denge ve postüral kontrol'&&/korkulug/.test(s)?
    'Korkuluğa tutunma, basamaklar arasında ağırlık aktarırken ek bir dayanak kullanma stratejisi olabilir. Tek başına denge güçlüğü göstermez.':asi[3];
   add('asi',asi[0],preference||detail,asi[4],asi[5]);
  }
  const task=request?'Yardım isteme, çocuğun görev sırasında desteğe ihtiyaç duyduğunu iletme yolu olabilir. Yardımın verilip verilmediği ve sonraki basamak ayrıca incelenmeli.':
   denied?'Bu kayıt, davranışın hangi koşullarda ortaya çıkmadığını incelemeye olanak veriyor. Beceri düzeyini tek başına açıklamıyor.':
   /zil|ses gel|gurultu/.test(s)?'Sesin duyulduğu sırada ne yaptığı ve sonrasında aynı etkinliğe dönüp dönmediği, tepkinin günlük katılım üzerindeki olası etkisini ayırt etmeye yardımcı olabilir.':
   /gorsel program|resimli liste/.test(s)?'Görseli tanıma, sıradaki adımı bulma ve adımı gerçekleştirme ayrı becerilerdir. Kayıt bu basamaklar arasındaki geçişin incelenmesine yardımcı olabilir.':
   /fermuar/.test(s)?'Fermuarın iki ucunu hizalamak ile sürgüyü çekmek farklı el hareketleri gerektirir. Bağımsızlığın hangi basamakta değiştiğini ayırmak, giyinme performansını daha iyi açıklayabilir.':
   /makas/.test(s)?'Kesme sırasında makası açıp kapatma ile kâğıdı yönlendirme ayrı incelendiğinde, görevin hangi bölümünde desteğin işe yaradığı anlaşılabilir.':
   /tahtadan|yazdi|yazarken|cizdi|kopyala/.test(s)?'Yazı görevinde örneği izleme, satırda yer bulma ve harfi oluşturma farklı gereksinimler taşır. Katılımın değiştiği basamak bunlardan biriyle ilişkili olabilir.':
   /merdiven|basamak/.test(s)?'Basamak geçişinde ayağı yerleştirme, yük aktarma ve dengeyi yeniden kurma ayrı incelenirse desteğin hangi anda kullanıldığı anlaşılabilir.':
   /davet|arkadas|akran|oyun/.test(s)?'Oyuna giriş, karşılıklı yanıt verme ve oyunu sürdürme farklı katılım basamaklarıdır. Birindeki performans diğerine doğrudan genellenemez.':
   'Göreve başlama, sürdürme ve bitirme sırasında çevrenin ve görevin talepleri değişebilir. Kayıttaki eylem bu basamaklardan hangisinde desteğin anlamlı olabileceğini incelemeye yardımcı olabilir.';
  add('task',topic,task+(support&&!denied?' Desteğin türü ve zamanı sonuçla birlikte ele alınmalı.':independent&&!denied?' Bağımsızlık yalnızca kaydedilen koşullar için ele alınmalı.':''),'Görevin tanıdıklığı, materyalin yerleşimi ve verilen ipuçları sonucu değiştirebilir.','Çocuğun yaptığı kısmı ve varsa yetişkinin üstlendiği kısmı ayırabiliyor muyuz?');
  const env=flags.includes('Okul')?'okul ortamındaki':flags.includes('Ev')?'evdeki':flags.includes('Seans')?'seans sırasındaki':'etkinlik sırasındaki';
  add('peo',topic,'Katılım, '+env+' çevresel koşullar ile görevin gerektirdiği beceriler arasındaki uyuma göre değişebilir. '+(/zil|ses|gurultu/.test(s)?'Sesin zamanlaması ve çevredeki geçişler birlikte incelenebilir.':/masa|sandalye|yaz|kes|kalem/.test(s)?'Çalışma yüzeyinin konumu ve araçlara erişim bu ilişkiyi açıklayabilir.':'Görevin nerede ve kiminle yapıldığı karşılaştırma için önem taşır.'),'Günün saati, etkinliğin çocuk için anlamı ve alışılmış rutin de katılımı etkileyebilir.','Aynı görev başka bir ortamda nasıl gerçekleşti? Hangi koşullar gerçekten aynıydı?');
  if(!denied&&/yaz|kopya|fermuar|bagcik|dugme|makas|topu|bisiklet|yapboz|odev|taklit|plan|kendi|tekrar|dene|basamak/.test(s))
   add('coop',topic,'Çocuğun kendi hedefini nasıl tanımladığı ve kullandığı yolu nasıl kontrol ettiği, görevi bağımsız sürdürmesini anlamaya yardımcı olabilir. Bu nottan stratejiyi bilinçli seçtiği sonucuna varılamaz.','Yetişkinin yönlendirmesi veya önceden öğrenilmiş bir sıra aynı performansa yol açabilir.','Hedef, plan, uygulama ve kontrol adımlarından hangilerini çocuk kendi sözleriyle ifade etti?');
  if(/Anne|Baba|Aile|Bakım veren/.test(row.source)||flags.includes('Ev'))
   add('family',topic,'Günlük rutindeki zaman baskısı ve yardımın paylaşılma biçimi, çocuğun göreve kendi başına katılma fırsatını etkileyebilir.','Ailenin öncelikleri ve çocuğun seçimi aynı olmayabilir. Tek aktarım farklı günleri temsil etmeyebilir.','Aile hangi basamağı önemsiyor? Çocuk hangi kısmı kendi yapmak istiyor?');
  if(/gorsel program|resimli|gorsel kart|cizelge|zamanlayici|programdaki|programda/.test(s))
   add('visual',topic,'Etkinlik sırasının görünür olması bir sonraki adımı bulmayı kolaylaştırabilir. Kayıt tek başına görsel desteğin etkisini ayırmaya yetmez.','Rutin önceden öğrenilmiş olabilir veya yetişkin aynı anda sözel ipucu vermiş olabilir.','Çocuk işarete kendiliğinden yöneldi mi? Sonraki basamakta hangi ipuçları vardı?');
  return {choices,why:choices.some(c=>c.id==='asi')?'':'ASI hipotezi için yeterince açık bir duyusal veya motor ipucu saptanmadı.'};
 }
 return {model,refs,caution};
})();
if(typeof module!=='undefined')module.exports=Clinical;
