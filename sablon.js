'use strict';
// Uzun rapor şablonları. Yalnızca başlık, soru ve boş tablo içerir; rapora bilgi eklemez.
const Templates=(()=>{
 const aota='https://www.oregon.gov/otlb/Documents/Guidelines%20for%20Documentation%20of%20Occupational%20Therapy.pdf';
 const src={
  ayres:[['Schaaf ve Mailloux, içindekiler','https://library.aota.org/Clinicians_Guide_for_Implementing_Ayres_SI/'],['Faller ve ark. 2016, olgu','https://research.jefferson.edu/content/dam/academic/research/researcher-labs/schaaf-lab/schaaf/Application-of-Data-Driven-Decision-Making-using-Ayres-Sensory-Integration-with-a-child-with-autism.pdf'],['2023 derlemesi','https://cadernosdeto.ufscar.br/index.php/cadernos/article/download/3541/3910/23305']],
  aota:[['AOTA belgeleme kılavuzu 2018',aota]],
  okul:[['Washington DC okul rehberi 2021','https://dcps.dc.gov/sites/default/files/dc/sites/dcps/service_content/attachments/SY21-22%20Occupational%20Therapy%20%26%20Physical%20Therapy%20Guidebook.pdf']],
  olgu:[['CARE kontrol listesi','https://www.care-statement.org/checklist']],
  staj:[['Biruni Üniversitesi klinik uygulama yönergesi','https://www.biruni.edu.tr/content/files/uploads/40/Ergoterapi%20B%C3%B6l%C3%BCm%C3%BC%20%20Klinik%20Uygulama%20y%C3%B6nergesi.pdf']],
  dunn:[['Kars ve ark. 2020 (1999 sürümü)','https://dergipark.org.tr/en/download/article-file/831593'],['Duyu Profili 2 puanlaması','https://pmc.ncbi.nlm.nih.gov/articles/PMC9262090']]
 };
 // Metin alanı, tablo ve seçim. Tablo sütunu: [kimlik, başlık, tür]. Tür: link:tablo, pick:a;b, list:a;b
 const T=(id,label,ask='')=>({kind:'text',id,label,ask});
 const G=(id,label,ask,cols,more={})=>({kind:'table',id,label,ask,cols:cols.map(([id,label,type=''])=>({id,label,type})),...more});
 const S=(id,label,ask,options)=>({kind:'select',id,label,ask,options});
 const levels='pick:-2;-1;0;+1;+2';
 const F={
  neden:T('neden','Başvuru nedeni','Kim yönlendirdi? Hangi günlük etkinlikteki güçlük için geldi?'),
  kisi:T('kisi','Tanı, önlem ve sakıncalar','Tanı, ilaç, alerji, nöbet öyküsü ve çalışırken dikkat edilecekler.'),
  beklenti:T('beklenti','Ailenin beklentisi','Aile kendi sözleriyle ne istedi? En çok neyin değişmesini bekliyor?'),
  oyku:T('oyku','Tıbbi ve gelişimsel öykü','Doğum, gelişim basamakları, sağlık durumu, daha önce aldığı hizmetler.'),
  guclu:T('guclu','Güçlü yönler ve ilgiler','Neyi kendi başına yapıyor? Hangi oyunu, nesneyi veya konuyu seçiyor?'),
  rutin:T('rutin','Günlük rutin ve ortamlar','Bir günü nasıl geçiyor? Evde ve okulda ne işini kolaylaştırıyor, ne zorlaştırıyor?'),
  alan:G('alan','Günlük yaşam alanları','Yalnızca bilgi aldığınız satırları doldurun. Boş satır rapora girmez.',[['ad','Alan'],['yapar','Yapabildiği'],['zor','Zorlandığı'],['destek','Aldığı destek']],{rows:['Giyinme','Yemek','Banyo ve tuvalet','Uyku','Oyun','Okul','Arkadaşlarıyla birlikte olma']}),
  ilk:T('ilk','İlk seans gözlemi','İçeri nasıl girdi? İlk neyi seçti? Neyi reddetti? Hangi sözü söyledi?'),
  zorluk:G('zorluk','Katılım zorlukları','Sonraki basamaklar bu satırlara bağlanır. En önemli birkaçını yazın.',[['ad','Katılım zorluğu'],['duzey','Bugünkü düzey ve örnek'],['kim','Kim söyledi veya gördü']],{code:'Z'}),
  arac:G('arac','Kullanılan araçlar','Test, ölçek, görüşme ve kayıt incelemesi.',[['ad','Araç ve sürümü'],['neden','Neden seçildi'],['kim','Ne zaman, kim uyguladı'],['not','Uygulanamayan bölüm']]),
  surum:S('surum','Dunn Duyu Profili sürümü','Kullanılmadıysa boş bırakın. İki sürümde puanın yönü terstir, bu yüzden rapora sürüm yazılır.',['1999 sürümü','Duyu Profili 2']),
  dunn:G('dunn','Dunn Duyu Profili sonuçları','Sınıfı test kılavuzunuzdan yazın. Site puan yorumlamaz.',[['ad','Bölüm'],['puan','Ham puan'],['sinif','Sınıf','dunn'],['ornek','Günlük yaşamdan örnek']],{preset:true,help:'dunn'}),
  olcek:G('olcek','Diğer ölçek sonuçları','Her puanın yanına günlük yaşamdaki karşılığını yazın. Ham puan tek başına yorum değildir.',[['ad','Ölçek ve bölüm'],['puan','Puan'],['sinif','Sınıf veya aralık'],['ornek','Günlük yaşamdan örnek']]),
  klinik:G('klinik','Klinik gözlemler','“Normal” yazmak yerine ne yaptırdığınızı ve ne gördüğünüzü yazın.',[['ad','Alan'],['nasil','Nasıl bakıldı'],['gozlem','Ne görüldü']],{rows:['Kas tonusu','Gövde kontrolü ve denge','Motor planlama','İki elin birlikte kullanımı','İnce motor','Göz hareketleri','Duyusal yanıtlar']}),
  bulgu:T('bulgu','Bulguların özeti','Hangi sonuç gözleminizle uyuştu, hangisi uyuşmadı?'),
  etmen:T('etmen','Katılımı kolaylaştıran ve zorlaştıran etmenler','Beceri, ortam, etkinliğin gerektirdikleri ve rutin açısından ne gördünüz?'),
  ozet:T('ozet','Özet ve yorum','Bulgular günlük yaşam için ne anlama geliyor? Hangi alanlarla çalışılacak?'),
  oneri:T('oneri','Öneriler','Ergoterapi gerekli mi? Başka uzmana yönlendirme var mı? Her öneri yukarıdaki bir güçlüğe dayansın.'),
  hipotez:G('hipotez','Davranışın altındaki olası duyusal nedenler','Nedeni siz yazın. Bu bir olasılıktır, kesin sonuç değildir.',[['zorluk','Bağlı olduğu zorluk','link:zorluk'],['ad','Olası duyusal neden'],['davranis','Davranış'],['zaman','Ne zaman, nerede'],['dayanak','Dayandığı puan veya gözlem'],['baska','Başka ne açıklayabilir'],['uymayan','Uymayan bulgu']],{code:'H',card:true}),
  hipotezMetin:T('hipotezMetin','Hipotezin açıklaması','Bulguları birbirine nasıl bağladınız? Kendi cümlelerinizle anlatın.'),
  uzun:G('uzun','Uzun dönem hedefler','Günlük yaşamda ulaşılacak sonuç.',[['zorluk','Bağlı olduğu zorluk','link:zorluk'],['ad','Hedef'],['sure','Süre']],{code:'U'}),
  uzunSade:G('uzun','Uzun dönem hedefler','Günlük yaşamda ulaşılacak sonuç.',[['ad','Hedef'],['sure','Süre']],{code:'U'}),
  kisa:G('kisa','Kısa dönem hedefler ve GAS düzeyleri','Hedefte davranış, ortam, destek ve ölçü olsun. 0 beklenen sonuçtur. Düzeyler arasında tek şey değişsin.',[['uzun','Bağlı olduğu uzun dönem hedef','link:uzun'],['hipotez','Dayandığı hipotez','link:hipotez'],['ad','Hedef'],['sure','Süre'],['g1','-2'],['g2','-1'],['g3','0 (beklenen)'],['g4','+1'],['g5','+2']],{code:'K',card:true}),
  kisaSade:G('kisa','Kısa dönem hedefler','Hedefte davranış, ortam, destek ve ölçü olsun.',[['uzun','Bağlı olduğu uzun dönem hedef','link:uzun'],['ad','Hedef'],['sure','Süre'],['baslangic','Bugünkü düzey']],{code:'K'}),
  olcut:G('olcut','Sonuç ölçütleri','Yakın ölçüt hipotezdeki etkeni, uzak ölçüt günlük yaşama katılımı izler.',[['hedef','Hedef','link:kisa'],['yakin','Yakın ölçüt'],['uzak','Uzak ölçüt'],['zaman','Ne zaman, kim ölçecek']]),
  ortam:T('ortam','Ortam ve donanım','Hangi oda, hangi malzemeler?'),
  siklik:T('siklik','Yer, sıklık ve süre','Kim, nerede, haftada kaç kez, kaç dakika, toplam ne kadar?'),
  guvenlik:T('guvenlik','Güvenlik koşulları','Bu çocuk için hangi önlemler alınacak?'),
  iletisim:T('iletisim','Aile ve okulla iletişim','Kimle, ne sıklıkta, hangi yolla?'),
  etkinlik:G('etkinlik','Planlanan etkinlikler','Her etkinlik bir hipoteze dayansın.',[['hipotez','Hipotez','link:hipotez'],['ad','Etkinlik'],['neden','Neden bu etkinlik'],['ayar','Nasıl kolaylaşır, nasıl zorlaşır']]),
  yaklasim:T('yaklasim','Yaklaşım ve yöntemler','Beceriyi geliştirmek mi, ortamı uyarlamak mı, aileye danışmanlık mı? Neden?'),
  bitis:T('bitis','Sonlandırma ölçütü ve izlem','Terapi ne zaman bitecek? Sonra kim, neyi izleyecek?'),
  evprog:T('evprog','Ev programı','Aile evde neyi, ne zaman, nasıl yapacak?'),
  olcum:T('olcum','Sonuç nasıl ölçülecek','Hangi araçla, ne zaman?'),
  seans:G('seans','Seans kayıtları','Çocuğun sözünü ve somut anı koruyun.',[['ad','Seans, tarih ve süre'],['secim','Neyi seçti, ne yaptı, nasıl yanıt verdi'],['ayar','Zorluğu ve desteği nasıl ayarladınız'],['yanit','Çocuğun ve ailenin sözleri'],['yorum','Sizin yorumunuz'],['degisim','Sonraki seans için plan']],{card:true,prose:true}),
  seansOzet:T('seansOzet','Seanslar boyunca değişenler','İlk ve son seanslar arasında ne farklıydı? Plan neden değişti?'),
  gas:G('gas','Hedeflerdeki ilerleyiş','Her hedefin başlangıç ve son GAS düzeyi.',[['hedef','Hedef','link:kisa'],['yapilan','Yapılanlar ve ilerleyiş'],['ilk','İlk düzey',levels],['son','Son düzey',levels],['kim','Puanı kim verdi']],{gas:true}),
  ilerleyis:G('ilerleyis','Hedeflerdeki ilerleyiş','Değişmeyen hedefi de yazın.',[['ad','Hedef'],['ilk','Başlangıç durumu'],['son','Şimdiki durum'],['kanit','Neye dayanarak']]),
  oncesonra:G('oncesonra','Önce ve sonra ölçümleri','Koşullar farklıysa puanlar doğrudan karşılaştırılamaz.',[['ad','Ölçüm'],['once','Önce'],['sonra','Sonra'],['kosul','Koşullar aynı mıydı?']]),
  soz:T('soz','Ailenin ve öğretmenin sözleri','Değişimi kendi sözleriyle nasıl anlattılar?'),
  etken:T('etken','Değişmeyenler ve diğer etkenler','Ne aynı kaldı? Okul, ilaç veya büyüme gibi başka ne etkilemiş olabilir?'),
  karar:T('karar','Hipotez desteklendi mi?','Hangi hipotez desteklendi, hangisi desteklenmedi?'),
  sonraki:T('sonraki','Sonraki adım','Devam, plan değişikliği veya sonlandırma. Gerekçesi ne?'),
  hizmet:T('hizmet','Verilen hizmetin özeti','Kaç seans, ne sıklıkta? Hangi çalışmalar ve uyarlamalar yapıldı? Aileye ne öğretildi?'),
  sbilgi:T('sbilgi','Seans bilgisi','Tarih, süre, kimler katıldı? Gelmediyse nedeni.'),
  s:T('s','Çocuğun ve ailenin söyledikleri (S)','Bu seansta kim ne söyledi?'),
  o:T('o','Görülenler ve ölçülenler (O)','Ne yaptı, ne kadar destek aldı? Beklenmeyen tepki oldu mu? Yorum katmayın.'),
  a:T('a','Yorum (A)','Bu gözlem hedef açısından ne anlama geliyor?'),
  p:T('p','Plan (P)','Sonraki seansta ne aynı kalacak, ne değişecek?'),
  yeniNeden:T('yeniNeden','Yeniden değerlendirme nedeni','Yeni bir bulgu mu, durum değişikliği mi, beklenen yanıtın gelmemesi mi?'),
  guncel:T('guncel','Günlük yaşamdaki son durum','Son rapordan bu yana ne değişti? Ailenin önceliği aynı mı?'),
  planDeg:T('planDeg','Planda değişecekler','Hedef, sıklık, yöntem veya yönlendirme.'),
  gorus:T('gorus','Çocuğun ve ailenin değerlendirmesi','Terapi işe yaradı mı? Kendi sözleriyle.'),
  taramaSonuc:T('taramaSonuc','Tam değerlendirme gerekli mi?','Kararınız ne, hangi bulguya dayanıyor?'),
  gecis:T('gecis','Geçiş bilgisi','Hangi hizmetten hangisine, neden, ne zaman geçiyor?'),
  gecisAdim:G('gecisAdim','Geçişte yapılacaklar','',[['ad','Yapılacak'],['kim','Kim yapacak'],['zaman','Ne zaman']]),
  gorusme:T('gorusme','Öğretmen ve aile görüşmesi','Öğretmen ne anlattı? Aile ne ekledi?'),
  sinif:T('sinif','Sınıf veya ev gözlemi','Kendi ortamında ne yaptı? Hangi derste, hangi saatte gördünüz?'),
  testDavranis:T('testDavranis','Değerlendirme sırasındaki davranış','Dikkati, molaları, verilen hatırlatmalar sonucu etkiledi mi?'),
  gecerlik:T('gecerlik','Sonuçlar geçerli mi?','Araç amaca uygun muydu? Bu çocuk için geçerli miydi? Uyarlama yaptınız mı?'),
  donanim:T('donanim','Donanım ve destekler','Sınıfta kullandığı veya denediğiniz araçlar.'),
  okulEtki:T('okulEtki','Öğrenmeye ve katılıma etkisi','En az bir somut örnek verin.'),
  anahtar:T('anahtar','Anahtar sözcükler','“Olgu sunumu” dahil 2-5 sözcük.'),
  ozetOlgu:T('ozetOlgu','Özet','Temel sorun, yapılanlar, sonuç ve çıkarılan ders.'),
  giris:T('giris','Giriş','Bu olgu neden anlatılmaya değer? Kaynaklarıyla yazın.'),
  zaman:G('zaman','Zaman çizelgesi','Öyküden son izleme kadar önemli olaylar.',[['ad','Zaman'],['olay','Ne oldu']]),
  degisiklik:T('degisiklik','Müdahaledeki değişiklikler','Plan ne zaman, neden değişti? Beklenmeyen veya olumsuz bir olay oldu mu?'),
  tartisma:T('tartisma','Tartışma','Yaklaşımın güçlü yanı ve sınırı ne? Yayınlar ne diyor?'),
  ders:T('ders','Bu olgudan çıkan ders','Bir paragraf.'),
  onam:T('onam','Aydınlatılmış onam','Kimden, nasıl alındı? Belgeyi rapora eklemeyin.'),
  model:T('model','Kullanılan model','PEO, MOHO, Kanada modeli veya başka bir model. Neden bunu seçtiniz?'),
  cevre:G('cevre','Çevresel faktörler','',[['ad','Alan'],['durum','Kolaylaştıran ve zorlaştıran yönler']],{rows:['Fiziksel','Sosyal','Kurumsal','Kültürel','Sosyoekonomik']}),
  kapo:G('kapo','Kanada Aktivite Performans Ölçümü (KAPÖ)','Uygulandıysa puanları yazın.',[['ad','Etkinlik'],['p1','Performans, ilk'],['t1','Tatmin, ilk'],['p2','Performans, son'],['t2','Tatmin, son']]),
  cocukIstek:T('cocukIstek','Çocuğun beklentisi','Kendisi neyi yapmak istiyor?'),
  terapistIstek:T('terapistIstek','Ergoterapistin beklentisi','Sizce öncelik ne, neden?'),
  izlem:T('izlem','Sonraki gereksinimler ve izlem','İzlem görüşmesi, yönlendirme, evde sürdürülecekler.')
 };
 const P=(title,intro,...f)=>({title,intro,fields:f.map(k=>F[k])});
 const olcum=['arac','surum','dunn','olcek','klinik'];
 const types=[
  {id:'ayres',name:'Duyu bütünleme raporu',short:'Ayres’in 8 basamağı. Uzun vaka raporu.',src:src.ayres,steps:[
   P('Güçlü yönler ve katılım zorlukları','Çocuğu tanıtın ve sonunda en önemli katılım zorluklarını belirleyin.','neden','beklenti','oyku','guclu','rutin','alan','ilk','zorluk'),
   P('Kapsamlı değerlendirme','Sonuçları yazın. Nedenleri 3. basamağa bırakın.',...olcum,'bulgu'),
   P('Hipotez oluşturma','Bulguları katılım zorluklarına bağlayın.','hipotez','hipotezMetin'),
   P('Hedefleri geliştirme ve ölçekleme','Ailenin beklentisinden yola çıkın.','uzun','kisa'),
   P('Sonuç ölçütlerini belirleme','Değişimi nasıl anlayacağınızı şimdiden yazın.','olcut'),
   P('Müdahaleye hazırlık','Nasıl ilerleyeceğinizi yazın.','ortam','siklik','guvenlik','iletisim','etkinlik'),
   P('Müdahalenin uygulanması','Neler yaptığınızı yazın.','seans','seansOzet'),
   P('Sonuçları ölçme ve izleme','Nasıl sonuç aldığınızı yazın.','gas','oncesonra','soz','etken','karar','sonraki')]},
  {id:'ilk',name:'İlk değerlendirme',short:'Müdahaleden önce. Öykü, ölçekler, yorum ve öneri.',src:src.aota,steps:[
   P('Başvuru ve kişi bilgisi','','neden','kisi','oyku'),P('Uğraşı profili','Çocuğun günlük yaşamı ve öncelikleri.','beklenti','guclu','rutin','alan'),P('Araçlar ve sonuçlar','',...olcum),P('Performans analizi','','etmen'),P('Özet ve öneri','','ozet','oneri')]},
  {id:'plan',name:'Müdahale planı',short:'Hedefler, yöntem, sıklık ve bitiş ölçütü.',src:src.aota,steps:[
   P('Önlemler','','kisi'),P('Hedefler','','beklenti','uzunSade','kisaSade'),P('Yöntem ve düzen','','yaklasim','siklik','evprog'),P('Ölçme ve sonlandırma','','olcum','bitis')]},
  {id:'seans',name:'Seans notu',short:'Tek seans. SOAP düzeni.',src:src.aota,steps:[P('Seans','','sbilgi','kisi'),P('SOAP','','s','o','a','p')]},
  {id:'ilerleme',name:'İlerleme raporu',short:'Hedeflere göre gidişat.',src:src.aota,steps:[
   P('Kişi ve hizmet','','kisi','hizmet'),P('İlerleme','','ilerleyis','oncesonra','etken'),P('Plan','','gorus','planDeg')]},
  {id:'yeniden',name:'Yeniden değerlendirme',short:'Değişimi ölçmek ve planı güncellemek.',src:src.aota,steps:[
   P('Neden ve son durum','','yeniNeden','kisi','guncel','alan'),P('Araçlar ve sonuçlar','',...olcum,'oncesonra'),P('Analiz','','etmen','ozet'),P('Öneriler','','planDeg','oneri')]},
  {id:'son',name:'Sonlandırma raporu',short:'Süreç özeti, son durum ve izlem.',src:src.aota,steps:[
   P('Kişi ve süreç','','kisi','hizmet'),P('Sonuçlar','','ilerleyis','oncesonra','gorus'),P('Öneriler','','izlem')]},
  {id:'tarama',name:'Tarama raporu',short:'Tam değerlendirme gerekiyor mu?',src:src.aota,steps:[
   P('Başvuru','','neden','kisi'),P('Kısa profil','','beklenti','guclu','alan'),P('Sonuç','','arac','bulgu','taramaSonuc')]},
  {id:'gecis',name:'Geçiş planı',short:'Başka kurum veya hizmete geçerken.',src:src.aota,steps:[
   P('Son durum','','kisi','guncel','alan'),P('Geçiş','','gecis','gecisAdim','oneri')]},
  {id:'okul',name:'Okul değerlendirmesi',short:'Derse ve okul yaşamına katılım.',src:src.okul,steps:[
   P('Başvuru ve öykü','','neden','oyku'),P('Görüşme ve gözlem','','gorusme','sinif','testDavranis','gecerlik'),P('Araçlar ve sonuçlar','',...olcum,'donanim'),P('Özet ve öneri','','guclu','ozet','okulEtki','oneri')]},
  {id:'staj',name:'Staj vaka raporu',short:'Biruni’nin hasta değerlendirme formundaki sırayla.',src:src.staj,steps:[
   P('Kişi ve öykü','','kisi','oyku','model'),P('Kişisel faktörler','',...olcum),P('Çevre ve günlük yaşam','','cevre','alan','kapo'),P('Sonuçlar ve hedefler','','bulgu','cocukIstek','beklenti','terapistIstek','uzunSade','kisaSade'),P('Program','','yaklasim','evprog')]},
  {id:'olgu',name:'Olgu sunumu',short:'Ders, kongre veya dergi için. CARE sırası.',src:src.olgu,steps:[
   P('Başlangıç','','anahtar','ozetOlgu','giris'),P('Kişi ve bulgular','','neden','kisi','oyku','zaman'),P('Değerlendirme','',...olcum),P('Müdahale ve sonuç','','seans','degisiklik','ilerleyis','oncesonra'),P('Tartışma','','tartisma','ders','gorus','onam')]}
 ];
 const groups=[['Uzun raporlar',['ayres','staj','olgu']],['Değerlendirme',['tarama','ilk','okul','yeniden']],['Terapi sürerken ve sonunda',['plan','seans','ilerleme','gecis','son']]];
 // Kişi kartı: raporların beslendiği tek yer. Alan kimlikleri raporlarla ortaktır.
 const card={id:'kart',name:'Kişi kartı',short:'',src:[],steps:[
  P('Tanışma','Bildiklerinizi yazın, gerisini sonra eklersiniz.','neden','beklenti','cocukIstek','kisi','oyku','guclu','rutin','alan'),
  P('İlk izlenim','Aklınızdayken yazın.','ilk','gorusme','sinif'),
  P('Ölçekler','',...olcum,'bulgu'),
  P('Seanslar','Her seanstan sonra bir satır ekleyin.','seans'),
  P('Hedefler','','zorluk','hipotez','uzun','kisa','evprog'),
  P('Sonuçlar','','gas','oncesonra','soz','gorus')]};
 // 1999 sürümünün bölüm adları (Kars ve ark. 2020) ve Duyu Profili 2'nin dört örüntüsü.
 const dunn={
  '1999 sürümü':{note:'1 “her zaman”, 5 “asla” demektir. Yüksek puan davranışın daha seyrek görüldüğünü gösterir.',classes:['Tipik performans','Muhtemel fark (daha fazla)','Muhtemel fark (daha az)','Kesin fark (daha fazla)','Kesin fark (daha az)'],rows:['Çeyrek: Kayıt','Çeyrek: Arayış','Çeyrek: Hassasiyet','Çeyrek: Kaçınma','Duyma işlemi','Görme işlemi','Vestibüler işlem','Dokunma işlemi','Çoklu duyusal işlem','Oral duyusal işlem','Endurans ve tonusla ilgili duyusal işlem','Hareket ve vücut pozisyonu ile ilgili düzenlemeler','Aktivite seviyesini etkileyen hareket düzenlemeleri','Duygusal cevapları etkileyen duyusal girdilerin düzenlenmesi','Duygusal cevapları ve aktivite düzeyini etkileyen görsel uyaranın düzenlenmesi','Duygusal-sosyal cevaplar','Duyusal işlemin davranışsal sonuçları','Tepki verme eşiğini tanımlayan maddeler','Faktör: Duyusal girdi arama','Faktör: Duygusal tepki','Faktör: Düşük endurans/tonus','Faktör: Oral duyusal hassasiyet','Faktör: Dikkatsizlik/dikkat dağınıklığı','Faktör: Zayıf kayıt','Faktör: Duyu hassasiyeti','Faktör: Hareketsiz','Faktör: Algısal ince motor']},
  'Duyu Profili 2':{note:'5 “hemen her zaman”, 1 “hemen hiçbir zaman”, 0 “uygulanamaz” demektir. Yüksek puan davranışın daha sık görüldüğünü gösterir. Diğer bölüm ve sınıf adlarını kendi formunuzdan ekleyin.',classes:[],rows:['Çeyrek: Kayıt','Çeyrek: Arayış','Çeyrek: Hassasiyet','Çeyrek: Kaçınma']}
 };
 const quadrants=[['Kayıt','yüksek','pasif'],['Arayış','yüksek','aktif'],['Hassasiyet','düşük','pasif'],['Kaçınma','düşük','aktif']];
 const fields=t=>t.steps.flatMap(s=>s.fields);
 const type=id=>id==='kart'?card:types.find(t=>t.id===id);
 const str=v=>typeof v==='string'?v.trim():'';
 const presets=(f,v)=>f.preset?dunn[v.surum]?.rows||[]:f.rows||[];
 // Hazır satır adı tek başına bilgi sayılmaz.
 const kept=(f,v)=>(Array.isArray(v[f.id])?v[f.id]:[]).filter(r=>r&&typeof r==='object'&&f.cols.some(c=>str(r[c.id])&&!(c.id==='ad'&&r.hazir)));
 const filled=(f,v)=>f.kind==='table'?kept(f,v).length>0:!!str(v[f.id]);
 const optional=new Set(['surum','dunn','olcek','evprog','gorusme','sinif','cocukIstek','kapo','donanim']);
 function code(t,v,table,id){
  const f=fields(t).find(x=>x.id===table);if(!f||!id)return '';
  const i=kept(f,v).findIndex(r=>r.id===id);return i<0?'':f.code+(i+1);
 }
 const cell=(t,v,c,r)=>c.type.startsWith('link:')?code(t,v,c.type.slice(5),r[c.id]):str(r[c.id]);
 // Kiresuk ve Sherman, eşit ağırlık, rho 0,3.
 function tscore(list){
  if(!list.length||list.some(n=>!Number.isInteger(n)||n<-2||n>2))return null;
  const n=list.length;return 50+10*list.reduce((a,b)=>a+b,0)/Math.sqrt(.7*n+.3*n*n);
 }
 const num=x=>/^[+-]?[012]$/.test(str(x))?Number(x):null;
 function gasText(v){
  const rows=(Array.isArray(v.gas)?v.gas:[]).filter(r=>num(r.ilk)!==null&&num(r.son)!==null);
  if(!rows.length)return '';
  const [a,b]=['ilk','son'].map(k=>tscore(rows.map(r=>num(r[k]))).toFixed(1).replace('.',','));
  return 'GAS T puanı ('+rows.length+' hedef, eşit ağırlık): başlangıç '+a+', son '+b+'. Beklenen düzey 50’dir.';
 }
 const stop=s=>/[.!?…”"]$/.test(s)?s:s+'.';
 // Rapor çıktısı: yalnızca kullanıcının yazdıkları.
 function build(rec){
  const t=type(rec.type),v=rec.values,blocks=[];
  t.steps.forEach((s,i)=>{
   const body=[];
   for(const f of s.fields){
    if(!filled(f,v))continue;
    if(f.kind==='select')continue;
    body.push({h:2,text:f.label});
    if(f.kind==='text'){for(const p of str(v[f.id]).split(/\n+/))body.push({p:p.trim()});continue}
    if(f.id==='dunn'&&str(v.surum))body.push({p:'Kullanılan sürüm: '+(v.surum==='1999 sürümü'?'Duyu Profili (1999)':v.surum)+'.'});
    const rows=kept(f,v);
    // Seanslar tablo yerine, yazarın kendi cümleleriyle paragraf olur.
    if(f.prose)rows.forEach((r,n)=>{body.push({h:3,text:str(r.ad)||(n+1)+'. seans'});const s=f.cols.slice(1).map(c=>str(r[c.id])).filter(Boolean).map(stop).join(' ');if(s)body.push({p:s})});
    else if(f.card)rows.forEach((r,n)=>body.push({table:{head:null,rows:[...(f.code?[['No',f.code+(n+1)]]:[]),...f.cols.map(c=>[c.label,cell(t,v,c,r)])].filter(x=>x[1])}}));
    else{
     const cols=f.cols.filter(c=>rows.some(r=>cell(t,v,c,r)));
     body.push({table:{head:[...(f.code?['No']:[]),...cols.map(c=>c.label)],rows:rows.map((r,n)=>[...(f.code?[f.code+(n+1)]:[]),...cols.map(c=>cell(t,v,c,r))])}});
    }
    if(f.gas&&gasText(v))body.push({p:gasText(v)});
   }
   if(body.length)blocks.push({h:1,text:(i+1)+'. '+s.title},...body);
  });
  return {title:t.name,meta:[rec.code&&'Vaka kodu: '+rec.code,rec.age&&'Yaş: '+rec.age,rec.author&&'Hazırlayan: '+rec.author].filter(Boolean),blocks};
 }
 // Kartta yazanları raporun alanlarına çevirir. Yeni bilgi veya yorum üretmez.
 function derive(c,seans){
  const v=c.values,all=Object.fromEntries(fields(card).map(f=>[f.id,f])),d={...v},ss=kept(all.seans,v),goals=kept(all.kisa,v);
  const level=(g,x)=>{const n=num(x);return n===null?'':str(g?.['g'+(n+3)])||'GAS '+x};
  d.ilerleyis=kept(all.gas,v).filter(r=>r.hedef||r.yapilan).map(r=>{const g=goals.find(x=>x.id===r.hedef);return {id:r.id,ad:str(g?.ad),ilk:level(g,r.ilk),son:level(g,r.son),kanit:str(r.yapilan)}});
  d.zaman=ss.map((r,i)=>({id:r.id,ad:str(r.ad)||(i+1)+'. seans',olay:str(r.secim)}));
  if(ss.length)d.hizmet=ss.length+' seans kaydedildi.'+(str(ss[0].ad)?' İlk kayıt: '+stop(str(ss[0].ad)):'')+(ss.length>1&&str(ss.at(-1).ad)?' Son kayıt: '+stop(str(ss.at(-1).ad)):'');
  const s=ss.find(r=>r.id===seans);
  if(s){d.sbilgi=str(s.ad);d.s=str(s.yanit);d.o=[s.secim,s.ayar].map(str).filter(Boolean).join('\n');d.a=str(s.yorum);d.p=str(s.degisim)}
  return d;
 }
 // Yalnızca boş alanları doldurur ve raporda olmayan satırları ekler. Yazılanı değiştirmez. Değişen alan sayısını döndürür.
 function fill(rec,c){
  const d=derive(c,rec.seans),v=rec.values;let n=0;
  for(const k of ['code','age','author'])if(!rec[k])rec[k]=c[k];
  for(const f of fields(type(rec.type))){
   if(f.kind!=='table'){if(!str(v[f.id])&&str(d[f.id])){v[f.id]=d[f.id];n++}continue}
   const mine=kept(f,v),has=x=>mine.some(r=>r.id===x.id||x.hazir&&r.ad===x.ad),add=kept(f,d).filter(x=>!has(x));
   if(!add.length)continue;
   const blank=(v[f.id]||[]).filter(r=>r.hazir&&!mine.includes(r)&&!add.some(x=>x.ad===r.ad));
   v[f.id]=[...mine,...structuredClone(add),...blank];n++;
  }
  return n;
 }
 const make=(typeId,c,seans='')=>{const r=clean({type:typeId,values:{},person:c.id,seans});fill(r,c);return r};
 const ready=rec=>{const fs=fields(type(rec.type)).filter(f=>!optional.has(f.id));return [fs.filter(f=>filled(f,rec.values)).length,fs.length]};
 function missing(rec){
  const t=type(rec.type);
  return t.steps.flatMap((s,i)=>s.fields.filter(f=>!optional.has(f.id)&&!filled(f,rec.values)).map(f=>({step:i,id:f.id,text:f.label})));
 }
 // Zincirde kopan bağlar. Yalnızca başlanmış basamaklar denetlenir.
 function chain(rec){
  const t=type(rec.type),v=rec.values,out=[],fs=fields(t),get=id=>fs.find(f=>f.id===id),rows=id=>get(id)?kept(get(id),v):[];
  const at=id=>t.steps.findIndex(s=>s.fields.some(f=>f.id===id));
  const need=(from,to,col,msg)=>{if(!get(from)||!get(to)?.cols.some(c=>c.id===col)||!rows(to).length)return;
   rows(from).forEach((r,i)=>{if(!rows(to).some(x=>x[col]===r.id))out.push({step:at(to),id:to,text:get(from).code+(i+1)+' '+msg})})};
  const back=(from,col,to,msg)=>{const f=get(from);if(!f?.cols.some(c=>c.id===col))return;
   rows(from).forEach((r,i)=>{if(!code(t,v,to,r[col]))out.push({step:at(from),id:from,text:(f.code?f.code+(i+1):(i+1)+'. satır')+' '+msg})})};
  need('zorluk','hipotez','zorluk','için hipotez yok.');need('zorluk','uzun','zorluk','için uzun dönem hedef yok.');
  back('hipotez','zorluk','zorluk','bir katılım zorluğuna bağlı değil.');
  back('kisa','uzun','uzun','bir uzun dönem hedefe bağlı değil.');back('kisa','hipotez','hipotez','bir hipoteze bağlı değil.');
  need('uzun','kisa','uzun','için kısa dönem hedef yok.');need('kisa','olcut','hedef','için sonuç ölçütü yok.');
  need('hipotez','etkinlik','hipotez','için planlanmış etkinlik yok.');need('kisa','gas','hedef','için sonuç yazılmadı.');
  rows('hipotez').forEach((r,i)=>{if(!str(r.dayanak))out.push({step:at('hipotez'),id:'hipotez',text:'H'+(i+1)+' için dayanak yazılmadı.'})});
  if(rows('dunn').length&&!str(v.surum))out.push({step:at('surum'),id:'surum',text:'Duyu Profili sürümü seçilmedi.'});
  return out;
 }
 // Yazım ve kimlik denetimi. Uyarılar ipucudur; metnin kim tarafından yazıldığını göstermez.
 const personal=[['Tam tarih. Doğum tarihiyse silin',/(?<!\d)\d{1,2}[./]\d{1,2}[./](?:19|20)\d{2}(?!\d)/],['11 haneli numara',/(?<!\d)\d{11}(?!\d)/],['Telefon numarası',/(?:\+90|(?<!\d)0)[ (]*5\d{2}[ )]*\d{3} ?\d{2} ?\d{2}(?!\d)/],['E-posta adresi',/[\w.+-]+@[\w-]+\.\w+/]];
 const hollow=[['Neden önemli olduğunu yazın veya cümleyi silin',/önem (?:taşı|arz)\p{L}*|büyük önem|kritik (?:öneme|rol)|önemini vurgula\p{L}*/u],['Kimin, neye dayanarak düşündüğünü yazın',/(?:düşünülmektedir|bilinmektedir|kabul edilmektedir|araştırmalar (?:göster|ortaya)\p{L}*)/u],['Daha düz söyleyin',/(?:öne çık|ortaya koy|gözler önüne ser|sergile|teşkil et)\p{L}*/u],['Neyi kastettiğinizi somut yazın',/(?<!\p{L})(?:bütüncül|holistik|optimal|önemli ölçüde)/u],['Kalıp kapanış. Son bilgide bitirebilirsiniz',/(?<!\p{L})(?:sonuç olarak|özetle|genel olarak değerlendirildiğinde)/u]];
 function review(rec){
  const t=type(rec.type),out=[],seen=new Map();
  const scan=(step,f,text)=>{
   const low=text.toLocaleLowerCase('tr'),add=(tag,msg,hit)=>out.push({step,id:f.id,tag,text:f.label+': '+msg+' · “'+hit+'”'});
   for(const [msg,re] of personal){const m=text.match(re);if(m)add('kimlik',msg,m[0])}
   for(const [msg,re] of hollow){const m=low.match(re);if(m)add('yazim',msg,m[0])}
   for(const s of text.split(/(?<=[.!?])\s+|\n+/)){
    const n=s.trim().split(/\s+/).length;
    if(n>40)add('yazim',n+' sözcüklük cümle. Bölün',s.trim().slice(0,60)+'…');
    const key=s.trim().toLocaleLowerCase('tr');
    if(n>4){if(seen.has(key))add('yazim','Aynı cümle “'+seen.get(key)+'” alanında da var',s.trim().slice(0,60));else seen.set(key,f.label)}
   }
  };
  t.steps.forEach((s,i)=>{for(const f of s.fields){
   if(f.kind==='text')scan(i,f,str(rec.values[f.id]));
   if(f.kind==='table')for(const r of kept(f,rec.values))for(const c of f.cols)if(!c.type.startsWith('link:')&&!(c.id==='ad'&&r.hazir))scan(i,f,str(r[c.id]));
  }});
  for(const [k,n] of [['code','Vaka kodu'],['age','Yaş']])scan(0,{id:'',label:n},str(rec[k]));
  return out;
 }
 // Dosyadan veya tarayıcıdan gelen kaydı bilinen alanlarla sınırlar.
 function clean(x){
  if(!x||!type(x.type)||typeof x.values!=='object'||!x.values)return null;
  const known=Object.values(F),values={};
  for(const f of known){
   const v=x.values[f.id];
   if(f.kind!=='table'){if(typeof v==='string')values[f.id]=f.kind==='select'&&!f.options.includes(v)?'':v;continue}
   if(!Array.isArray(v))continue;
   const cols=new Set(known.filter(k=>k.id===f.id).flatMap(k=>k.cols.map(c=>c.id)));
   values[f.id]=v.filter(r=>r&&typeof r==='object').slice(0,300).map(r=>{const o={id:okId(r.id)?r.id:uid()};if(r.hazir===true)o.hazir=true;for(const c of cols)if(typeof r[c]==='string')o[c]=r[c];return o});
  }
  return {app:'salincak-rapor',version:1,id:okId(x.id)?x.id:uid(),type:x.type,code:str(x.code),age:str(x.age),author:str(x.author),person:okId(x.person)?x.person:'',seans:okId(x.seans)?x.seans:'',updated:typeof x.updated==='string'?x.updated:new Date().toISOString(),values};
 }
 const okId=x=>typeof x==='string'&&/^[a-z0-9]{1,24}$/.test(x);
 const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 return {types,groups,card,make,fill,ready,type,fields,src,dunn,quadrants,presets,kept,filled,optional,code,cell,tscore,gasText,build,missing,chain,review,clean,uid};
})();
if(typeof module!=='undefined')module.exports=Templates;
