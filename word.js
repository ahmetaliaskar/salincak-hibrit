// Minimal Office Open XML document. Stored UTF-8 ZIP entries, no external library.
const createWord=(()=>{
 const encoder=new TextEncoder();
 function zip(files){
  let entries=[],index=[],offset=0;
  const n=(len,...values)=>Uint8Array.from(values.flatMap(v=>Array.from({length:len},(_,j)=>(v>>>(8*j))&255)));
  const u=(...xs)=>n(2,...xs),v=(...xs)=>n(4,...xs);
  for(const [key,xml] of Object.entries(files)){
   const name=encoder.encode(key), body=encoder.encode(xml);
   let crc=0xffffffff;
   for(const b of body){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
   const common=[u(20,0,0,0,33),v(~crc,body.length,body.length),u(name.length,0)];
   const local=[v(0x04034b50),...common,name,body];
   entries.push(...local);index.push(v(0x02014b50),u(20),...common,u(0,0,0),v(0,offset),name);
   offset+=local.reduce((sum,a)=>sum+a.length,0);
  }
  const count=Object.keys(files).length;
  return new Blob([...entries,...index,v(0x06054b50),u(0,0,count,count),v(index.reduce((s,a)=>s+a.length,0),offset),u(0)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 }
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 function p(str,size=23,bold=false,color='243F3B'){
  const text=str.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replaceAll('\n','</w:t><w:br/><w:t xml:space="preserve">');
  return '<w:p><w:pPr>'+(bold?'<w:keepNext/>':'')+'<w:spacing w:before="'+(bold?230:50)+'" w:after="110" w:line="310" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>'+(bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/><w:lang w:val="tr-TR"/></w:rPr><w:t xml:space="preserve">'+text+'</w:t></w:r></w:p>';
 }
 return r=>{
  if(!r.ready)throw Error('Eksik kayıt');
  let text=p('SALINCAK   /   '+r.note,19,false,'766032')+p(r.heading,39,true)+p(r.meta,22);
  for(const block of r.sections){
   text+=p(block.title,28,true,'006255');
   for(const line of block.lines)text+=p((line.label?line.label+' — ':'')+line.text);
  }
  return zip({
    '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    '_rels/.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    'word/document.xml':xml+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+text+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:bottom="1134" w:left="1247" w:right="1247"/></w:sectPr></w:body></w:document>'
  });
 };
})();
if(typeof module!=='undefined')module.exports=createWord;
