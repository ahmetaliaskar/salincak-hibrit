// Entries are curated Turkish inflections, not inferred from the user's prose.
const Compose=(()=>{
 const tasks=[
 ['Eşleştirme oyunu','Eşleştirme oyununa','Eşleştirme oyununu'],
 ['Yapboz etkinliği','Yapboz etkinliğine','Yapboz etkinliğini'],
 ['Grup oyunu','Grup oyununa','Grup oyununu'],
 ['Top oyunu','Top oyununa','Top oyununu'],
 ['Salıncak etkinliği','Salıncak etkinliğine','Salıncak etkinliğini'],
 ['Fermuarı kapatma','Fermuarı kapatmaya','Fermuarı kapatmayı'],
 ['Ayakkabı giyme','Ayakkabı giymeye','Ayakkabı giymeyi'],
 ['Düğme açma','Düğme açmaya','Düğme açmayı'],
 ['Sofra hazırlığı','Sofra hazırlığına','Sofra hazırlığını'],
 ['El yıkama','El yıkamaya','El yıkamayı'],
 ['Kopyalama çalışması','Kopyalama çalışmasına','Kopyalama çalışmasını'],
 ['Boncuk dizme','Boncuk dizmeye','Boncuk dizmeyi'],
 ['Kâğıt kesme','Kâğıt kesmeye','Kâğıt kesmeyi'],
 ['Kalem çalışması','Kalem çalışmasına','Kalem çalışmasını'],
 ['Denge etkinliği','Denge etkinliğine','Denge etkinliğini'],
 ['Boyama etkinliği','Boyama etkinliğine','Boyama etkinliğini'],
 ['Ödev hazırlığı','Ödev hazırlığına','Ödev hazırlığını'],
 ['Müzik etkinliği','Müzik etkinliğine','Müzik etkinliğini']
 ];
 const actions=['Süreli katılım','Yardım istedi','Sözel ipucu aldı','Fiziksel destek aldı','Bağımsız tamamladı','Teklifi kabul etmedi','Denenmedi','Ara istedi'];
 const sources=['Çocuk','Anne','Baba','Öğretmen','Bakım veren'];
 function render(d){
  if(d.mode==='speech'){
   if(!sources.includes(d.source)||!d.quote?.trim())return null;
   return {key:d.source==='Çocuk'?'obs':'history',text:d.source+', “'+d.quote.trim()+'” dedi.'};
  }
  if(d.task===''||d.action==='')return null;
  const t=tasks[d.task];if(!Array.isArray(t))return null;
  const [base,to,obj]=t;
  if(+d.action===0){
   if(!/^\d{1,5}([,.]\d{1,2})?$/.test(d.amount)||!(+d.amount.replace(',','.')>0)||!['dakika','saniye'].includes(d.unit))return null;
   return {key:'obs',text:to+' '+d.amount+' '+d.unit+' katıldı.'};
  }
  const text=[null,base+' sırasında yardım istedi.',base+' sırasında sözel ipucu aldı.',base+' sırasında fiziksel destek aldı.',obj+' bağımsız olarak tamamladı.',obj+' kabul etmedi.',base+' denenmedi.',base+' sırasında ara istedi.'][d.action];
  return typeof text==='string'?{key:'obs',text}:null;
 }
 function goal(d){
  const values=['owner','routine','place','criterion','help','when'].map(k=>String(d[k]||'').trim().replace(/[.]+$/g,''));
  if(!values.every(Boolean))return '';
  const [owner,routine,place,criterion,help,when]=values;
  return owner+' ile belirlenen hedef — '+routine+'. Ortam · '+place+'. Beklenen performans · '+criterion+'. Destek · '+help+'. İzlem · '+when+'.';
 }
 return {render,tasks,actions,sources,goal};
})();
if(typeof module!=='undefined')module.exports=Compose;
