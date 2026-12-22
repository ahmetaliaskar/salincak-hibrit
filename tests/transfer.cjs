const fs=require('node:fs'),T=require('../language'),C=require('../clinical'),cards=require('../library').cards;
const results=fs.readFileSync('data/transfer.txt','utf8').trim().split('\n').map(line=>{
 const [expected,text]=line.split('|');
 const m=C.model(T.analyze(text,cards)[0]);
 const actual=m.choices.find(o=>o.id==='asi')?.method.slice(6)||'-';
 return {text,expected,actual,match:actual===expected};
});
console.log(results.filter(x=>!x.match));
if(process.env.SAVE_RESULTS)fs.writeFileSync('transfer.json',JSON.stringify(results,null,2));
