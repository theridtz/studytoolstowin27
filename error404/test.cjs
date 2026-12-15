const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync('dist/app.js','utf8')
const run=new Function('assert','fs','document','indexedDB','icons',source+'\nreturn (async()=>{'+`
let date='2027-01-03', e={stage:0,dates:days.map(n=>plus(date,n))}
assert.deepEqual(e.dates,['2027-01-04','2027-01-06','2027-01-10'])
progress(e,1,'2027-01-04');assert.equal(due(e),'2027-01-05')
progress(e,2,'2027-01-09');assert.equal(due(e),'2027-01-10')
progress(e,2,'2027-01-10');assert.equal(due(e),'2027-01-11')
progress(e,2,'2027-01-11');assert.equal(state(e),'Mastered')
data.entries=[{subject:data.subjects[0].id,id:uid(),stage:0,history:[],files:[{role:roles[0],name:'Test.pdf',blob:new Blob(['%PDF-test'],{type:'application/pdf'})}]}]
subject=data.subjects[1].id;assert.equal(filtered().length,0)
subject='';assert.equal(filtered().length,1)
let loaded=await unpack(await pack(data))
assert.equal(await loaded.entries[0].files[0].blob.text(),'%PDF-test')
if(process.argv[2]){let d=await unpack(new Blob([fs.readFileSync(process.argv[2])]))
assert.equal(d.entries[0].files.length,2);assert.equal(d.entries[0].stage,1);assert.equal(d.entries[0].history[0].rating,'Green')}
console.log('Passed dates, retry, mastery, filters, attachment and ZIP restore tests')
})()`)
run(assert,fs,{querySelector:()=>({})},{open:()=>({})},{})
