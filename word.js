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
 const create=r=>{
  if(!r.ready)throw Error('Eksik kayıt');
  let text=p('SALINCAK   /   '+r.note,19,false,'766032')+p(r.heading,39,true)+p(r.meta,22);
  for(const block of r.sections){
   text+=p(block.title,28,true,'006255');
   for(const line of block.lines)text+=p((line.label?line.label+' — ':'')+line.text);
  }
  return pack(text);
 };
 function pack(text){
  return zip({
    '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    '_rels/.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    'word/document.xml':xml+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+text+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:bottom="1134" w:left="1247" w:right="1247"/></w:sectPr></w:body></w:document>'
  });
 }
 // Uzun rapor: sade, siyah, başlık düzeyli, tablolu ve sayfa numaralı belge.
 const safe=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">');
 const run=(s,size,bold)=>'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'+(bold?'<w:b/>':'')+'<w:sz w:val="'+size+'"/><w:lang w:val="tr-TR"/></w:rPr><w:t xml:space="preserve">'+safe(s)+'</w:t></w:r>';
 const par=(s,{size=24,bold=false,before=0,after=120,line=360,level=-1}={})=>'<w:p><w:pPr>'+(level>=0?'<w:keepNext/>':'')+'<w:spacing w:before="'+before+'" w:after="'+after+'" w:line="'+line+'" w:lineRule="auto"/>'+(level>=0?'<w:outlineLvl w:val="'+level+'"/>':'')+'</w:pPr>'+(s?run(s,size,bold):'')+'</w:p>';
 const total=9354;
 function table({head,rows}){
  const n=rows[0].length,first=head?.[0]==='No'?620:!head?2700:0;
  const widths=Array.from({length:n},(_,i)=>i===0&&first?first:Math.floor((total-first)/(n-(first?1:0))));
  const line=(cells,top)=>'<w:tr><w:trPr><w:cantSplit/>'+(top?'<w:tblHeader/>':'')+'</w:trPr>'+cells.map((c,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[i]+'" w:type="dxa"/></w:tcPr>'+par(c,{size:21,bold:top||!head&&i===0,after:30,line:260})+'</w:tc>').join('')+'</w:tr>';
  const edges=['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="4" w:space="0" w:color="808080"/>').join('');
  return '<w:tbl><w:tblPr><w:tblW w:w="'+total+'" w:type="dxa"/><w:tblBorders>'+edges+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="90" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'+(head?line(head,true):'')+rows.map(r=>line(r,false)).join('')+'</w:tbl>'+par('',{after:60,line:240});
 }
 create.long=r=>{
  const W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',O='application/vnd.openxmlformats-officedocument.wordprocessingml.';
  const text=par(r.title,{size:32,bold:true,after:160})+r.meta.map(m=>par(m,{after:40,line:276})).join('')+r.blocks.map(b=>b.table?table(b.table):b.h===1?par(b.text,{size:28,bold:true,before:360,after:120,line:276,level:0}):b.h===3?par(b.text,{size:24,bold:true,before:120,after:40,line:276}):b.h?par(b.text,{size:24,bold:true,before:200,after:80,line:276,level:1}):par(b.p)).join('');
  return zip({
   '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+O+'document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="'+O+'footer+xml"/></Types>',
   '_rels/.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="word/document.xml"/></Relationships>',
   'word/_rels/document.xml.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'/footer" Target="footer1.xml"/></Relationships>',
   'word/footer1.xml':xml+'<w:ftr '+W+'><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE ">'+run('1',20,false)+'</w:fldSimple></w:p></w:ftr>',
   'word/document.xml':xml+'<w:document '+W+' xmlns:r="'+R+'"><w:body>'+text+'<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1276" w:right="1276" w:bottom="1276" w:left="1276" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
  });
 };
 return create;
})();
if(typeof module!=='undefined')module.exports=createWord;
