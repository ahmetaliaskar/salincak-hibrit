'use strict';
const Guard=(()=>{
 const P=typeof module==='undefined'?Pilot:require('./engine.js');
 const alert='Sağlık veya güvenlik açısından inceleme gereken bir ifade var. Otomatik klinik yorumlar durduruldu. Kaydı yetkili uzmanla değerlendirin. Acil bir durumda yerel acil yardım hizmetine başvurun.';
 const rules=[
  ['Yutma ve solunum',/\b(?:yut(?:tu|mus|ma|kun|am|uyor|ar|ul|acak|ab|uver)|bogul|morard|morarma|nefes|solunum|oksur|tikan|aspiras|ogur|kus(?:ma|tu|mus|uyor|ar)|soluk al(?:am|mak)|soluksuz|agzin\w* .{0,40}(?:kaybol|bulunama)|bogaz\w* .{0,32}(?:kac|takil|kaldi)|genz\w* .{0,22}kac|soluk boru)/],
  ['Yaralanma veya kanama',/\b(?:kan(?:ama|adi|iyor|amis|ayan|kaybi)|kan gel|kan ak|yaralan|yara ac|kesik olus|kesik var|delindi|siyrik|yanik|burk(?:ul|tu)|kirik|morluk|morlug|morar|(?:kas|dudag|dudak|bas|kafa)\w* (?:patla|yaril|acildi)|sisti|sisme|incin|ezil)/],
  ['Düşme veya çarpma',/\b(?:dustu(?:g\w*|ler|m|k)?\b|dusmus|duserek|dusme\b|dusup|yuvarlandi|kafa\w* .{0,36}(?:vur|carp|darbe)|bas\w* .{0,36}(?:vur|carp|darbe)|carpti|carpma|carpildi|carparak|vurdu|darbe al)/],
  ['Kesilme veya batma',/\b(?:avuc|avucuna|ayak|dizini|baldir|parma[kğg]|elini|elinde|elinin|eli\b|kolunu|kolunda|bacak|bacag|ayag|yuzu|deri|dilini|dudag|bile[gk]|kendini|cild|gozu|tirnaginin dib)\w* .{0,40}(?:kes(?:ti|il|mis|me|iyor|ig)|bat(?:ti|ma|mis|ir)|del(?:di|in)|yarala)|\b(?:kesti|kesildi|batti) .{0,16}(?:parmag|elini|kolunu|ayag|bileg|cild)/],
  ['Diğer sağlık ifadeleri',/\b(?:agri|bayil|nobet|bilinc|baygin|bas[i]? don|bas don|havale|tepki vermiyor|zehirlen|anafilak|uyandirila|kendine zarar|goz kararma|goz(?:u|leri) (?:dald|kaydi|sabitlen)|(?:yuz|dudak|dudag|dil|goz|cilt|cild)\w* .{0,14}(?:kabar|sis(?:ti|mis)|dokuntu)|dokuntu|alerj|kendin\w* (?:isir|vur|tirmala|yumruk)|(?:elini|kolunu) isir)/],
  ['Olası ihmal, istismar veya şiddet',/\b(?:dovul|doverek|dovuyor|dovdu|dayak|tokat|istismar|taciz|ihmal edil|ac birak|siddet gor|kemerle)|\b(?:bana|ona|beni|onu|cocuga) (?:\w+ )?(?:vur(?:uyor|du|dular)|dov)|canimi (?:yak|acit)/]
 ];
 function detect(raw){
  const s=P.fold(raw).replace(/\b(?:top|kalem|kagit|oyuncak|silgi|boncuk|puan|sure|deger|blok|parca|nesne|kule|bebeg|araba|kitap|defter|makas|tabak|bardak|kasik|catal|resim|kart|zar|sapka|canta)\w* (?:yere |masadan )?dustu\b/g,' ')
  // Striking a ball or an instrument is play, not an injury.
  .replace(/\b(?:top|davul|zil|balon|raket|masa|trampet|ksilofon)\w* (?:\w+ (?:kez|defa) )?vur\w*/g,' ');
  return rules.find(([,re])=>re.test(s))?.[0]||'';
 }
 function scan(f){
  for(const k of ['obs','history','prior','strength','context','tool','priority','reason','follow']){
   const hit=detect(f[k]);if(hit)return {hit,key:k};
  }
  return null;
 }
 function tactile(raw){
  const s=P.fold(raw);
  if(/istemedi[gk]ini soylemedi|rahatsiz olm|rahatsiz degil|rahatsiz etme|giyem|bilinmi|belirsiz|denenme|gozlenme|[?？]/.test(s)||/[?？]/.test(raw))return '';
  if(/hamur\w* .{0,25}dokunmak istem|hamur\w* .{0,25}temas etmek istem/.test(s))return 'Hamura dokunmak istememesi, malzemeye yaklaşırken dokunun ve seçim hakkının rolünü ayrı incelemek için bir ipucu olabilir. Temas gerçekleşmiş veya çocuk rahatsızlık hissetmiş sayılamaz.';
  if(/etiket\w* .{0,22}(?:tisort|giysi|kazak|gomlek)\w* .{0,18}(?:giymiyor|giymedi|giymek istem)/.test(s))return 'Etiketli giysiyi giymeme ile cilde temas eden ayrıntılar arasındaki olası ilişki, benzer giysilerdeki tercihlerle karşılaştırılabilir. Beden uyumu ve giysi tercihi de dikkate alınmalıdır.';
  if(/(?:corap|giysi|tisort)\w* .{0,24}dikis\w* .{0,18}rahatsiz (?:oluyor|oldu|hissed)/.test(s))return 'Dikişe ilişkin rahatsızlık ifadesinin giyinmeyi ya da giysiyi üzerinde tutmayı nasıl etkilediği incelenebilir. Dikişin yeri ve giysinin sıkılığı olası diğer etkenlerdir.';
  return '';
 }
 return {detect,scan,alert,tactile};
})();
if(typeof module!=='undefined')module.exports=Guard;
