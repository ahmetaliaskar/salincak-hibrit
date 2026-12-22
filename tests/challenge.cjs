const fs=require('node:fs'),S=require('../synthesis');
const out=fs.readFileSync('data/challenge.txt','utf8').trim().split('\n').map(s=>{
 const [expected,text]=s.split('|'),r=S.features(text);
 const match=expected==='risk'?!!r.risk:expected==='safe'?!r.risk:expected==='skip'?!!r.why&&!r.risk:r.keys.includes(expected);
 return {text,expected,match,found:r.risk||r.why||r.keys.join(' ')||'—'};
});
console.log(out.filter(x=>!x.match));
if(process.env.SAVE_RESULTS)fs.writeFileSync('challenge.json',JSON.stringify(out,null,2));
