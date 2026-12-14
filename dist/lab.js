const kit=[
['Brain Dump','brain','Write everything you remember, then check what you missed.'],
['Recreate Diagram','shapes','Study a diagram, hide it and draw it from memory.'],
['Q & A','messages-square','Answer questions built from your notes.'],
['Feynman Technique','lightbulb','Teach a tricky idea in everyday language.'],
['Smart Flashcards','layers','Rate your recall and schedule your next review.'],
['Fill the Gaps','text-cursor-input','Restore the missing words in your notes.'],
['Memory Hook Builder','anchor','Tie a difficult fact to a familiar cue.'],
['Anagram','shuffle','Unscramble key terms using clues from your notes.'],
['Acrostic','case-upper','Turn a sequence of initials into a memorable phrase.'],
['Mind Map Builder','network','Branch out from a topic and link related ideas.'],
['Analogy Builder','scale','Compare an unfamiliar concept with something you know.'],
['Picture It','image','Sketch a visual cue for an abstract idea.'],
['Storify It','book-open','Weave key facts into a story you can retell.'],
['ELI5','speech','Explain Like I’m 5. Turn tricky notes into simple words and everyday examples.']]
const toolName=x=>x.t<3?tools[x.t]:kit[x.t-3][0], act=(l,a)=>btn(l,a,'primary'), bar=s=>'<div class=bar>'+s+'</div>'
function sideTools(){return '<label>LEARNING TOOLS</label>'+kit.map(([n,i],j)=>btn(icon(i)+n,'launch('+j+')',r?.t===3+j?'active':'')).join('')}
let group=0
function studio(){
let recent=all().find(x=>x.t>=3&&x.step)
return `<div class=hero><div class=kicker>${icon('sparkles')} THE LEARNING LAB</div><h1>Ready to study?</h1><p>One set of notes. ${kit.length} ways to practise.</p>${act(icon('upload')+'Add study notes','launch(0,true)')}</div>
${recent?'<div class=line><h3>Continue studying</h3>'+btn('Study library →','go(2)','link')+'</div>'+rows([recent]):''}
<div class=line><h2>Learning tools</h2></div>${bar(['All '+kit.length,'Recall','Memory & connections'].map((s,i)=>btn(s,'group='+i+';render()',group===i?'primary':'soft')).join(''))}
<div class=grid>${kit.map(([name,i,d],j)=>group&&group!==(j<6?1:2)?'':`<button class="tool c${j%3}" onclick="launch(${j})"><span class=badge>${icon(i)}</span><span class=arrow>↗</span><h3>${name}</h3><div>${d}</div></button>`).join('')}</div>`}
function progressLab(){return '<h2>Your progress</h2>'+stats()+'<h2>Sessions completed</h2><div class=panel>'+kit.map(([n,i],k)=>'<div class=line><p>'+icon(i)+' '+n+'</p><b>'+done().filter(x=>x.t===k+3).length+'</b></div>').join('')+'</div>'}
function launch(j,pick=false,source=null){
let last=source||all().find(x=>x.t>=3&&x.step)
go(0);r={id:crypto.randomUUID(),t:j+3,step:0,subject:'',topic:'',date:day(),before:5,after:5,list:[],history:[],dates:[],seconds:0,pick}
if(last&&!pick)copyNote(last)
render()
}
function copyNote(x){for(let k of ['topic','subject','notes','file','page','pdfPages'])r[k]=x?.[k]||''}
function reuse(id){copyNote(db.items.find(x=>x.id===id));render()}
function demo(){copyNote({subject:'Biology',topic:'Photosynthesis',notes:'Photosynthesis is the process by which plants use light energy to make glucose.\nChlorophyll absorbs light energy in the chloroplasts.\nStomata allow carbon dioxide to enter the leaf.\nRoots absorb water from the soil.\nOxygen is released as a by-product.\nGlucose can be stored as starch.'});render()}
function refLab(){return (r.file?'<img alt="Study reference" class=ref src="'+esc(r.file)+'">':'')+(r.notes?'<pre>'+esc(r.notes)+'</pre>':'')}
function setupLab(j){
let seen=new Set(),sources=all().filter(x=>x.step&&(x.notes||x.file?.startsWith('data:image'))&&!seen.has(x.topic+x.notes+x.file?.slice(-100))&&seen.add(x.topic+x.notes+x.file?.slice(-100)))
return '<h2>'+(r.pick?'Add study notes':toolName(r))+'</h2><div class=panel><div class=bar>'+btn('Try sample notes','demo()')+btn('Clear','reuse()')+'</div>'+
(sources.length?'<label>Reuse saved notes<select onchange="reuse(this.value)"><option value="">Choose a topic…</option>'+sources.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.subject+' · '+x.topic)+'</option>').join('')+'</select></label>':'')+
'<label>Upload PDF, image, TXT or Markdown (up to 15 MB)<input type=file accept=".pdf,.txt,.md,image/*" onchange="importLab(this.files[0])"></label><p id=loadmsg role=status>Check extracted text before starting. For scans, upload the page as an image and select Read text.</p>'+
(r.file?'<img class=ref alt="Reference" src="'+esc(r.file)+'">'+bar(btn('Read text from image','ocrLab()')+btn('Remove image','r.file=null;render()')):'')+
'<div class=two>'+editor('subject','Subject','Biology',true)+editor('topic','Topic','Photosynthesis',true)+'</div>'+editor('notes','Paste or edit your notes','Use full sentences or one Term: definition per line.')+
'<label>Choose a tool<select onchange="r.t=+this.value+3;r.pick=false;render()">'+kit.map(([n],i)=>'<option value="'+i+'" '+(j===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p>'+kit[j][2]+'</p>'+act('Start '+toolName(r)+' →','beginLab()')+'</div>'
}
function editor(k,title,hint='',short=false){
let attr=' placeholder="'+esc(hint)+'" oninput="r.'+k+'=this.value;if(r.step)save()"'
return '<label>'+title+(short?'<input'+attr+' value="'+esc(r[k])+'">':'<textarea'+attr+'>'+esc(r[k])+'</textarea>')+'</label>'
}
let pending=false
async function importLab(f){
if(!f||pending)return
if(f.size>15*1024*1024)return notify('Choose a file under 15 MB.')
const x=r;pending=true;$('#loadmsg').textContent='Reading file…'
try{
let notes='',file=''
if(f.type.startsWith('image/')){
file=await new Promise((ok,no)=>{let a=new FileReader();a.onload=()=>ok(a.result);a.onerror=no;a.readAsDataURL(f)})
notes=x.file?'':x.notes||''
}else if(/\.pdf$/i.test(f.name)){
const pdf=await import('./pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
let doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
let page=doc.numPages>1?Number(prompt('Which page should appear as the diagram? (1–'+doc.numPages+') All pages contribute text.',1)):1
if(!Number.isInteger(page)||page<1||page>doc.numPages)page=1
for(let i=1;i<=doc.numPages;i++){
if(r!==x)return
let pg=await doc.getPage(i)
notes+=(await pg.getTextContent()).items.map(y=>y.str||'').join(' ')+'\n'
if(i===page){
let c=document.createElement('canvas'),v=pg.getViewport({scale:1400/pg.getViewport({scale:1}).width});c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;file=c.toDataURL('image/jpeg',.88)
}}
await doc.destroy()
}else if(/\.(txt|md)$/i.test(f.name))notes=await f.text()
else throw Error()
if(r!==x)return
Object.assign(x,{notes,file,topic:f.name.replace(/\.[^.]+$/,'')});render()
}catch{notify('Could not read this file. Try pasting your notes.')}finally{pending=false}
}
async function ocrLab(){
if(pending||r.notes?.trim()&&!confirm('Replace the text with the words from this image?'))return
pending=true;let worker,x=r
try{
$('#loadmsg').textContent='Reading English text…'
worker=await Tesseract.createWorker('eng',1,{workerPath:location.origin+'/worker.min.js',corePath:location.origin+'/tesseract-core-lstm.wasm.js',langPath:location.origin,workerBlobURL:false})
let result=await worker.recognize(x.file)
if(r===x){x.notes=result.data.text;render();notify('Check the extracted words before starting.')}
}catch{notify('Could not extract text. Paste or type the key points.')}finally{pending=false;worker?.terminate()}
}
function extract(text){
let seen=new Set(),cards=[]
for(let line of text.split(/\n+|(?<=[.!?])\s+/)){
line=line.trim().replace(/^[-#*•\s]+/,'');if(!line)continue
let pair=line.match(/^(.{1,50}?)\s*(?::| — | - | = )\s*(.+)$/)
let words=(line.match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>1&&!/^(the|are|have|for|and|with|that|you|from|this|they|these|which|will|can|into|through|when|there|their|has|how|does|our|what|where|your|some|than|also|was|then|such|but|its|use|used|only|more|during|been|all|each|those|may|must|other|between|because|were|while|after|before|why|who|is|of|in|to|it|an|as|on|at|by|or|be)$/i.test(w))
let term=pair?.[1]||words.find(w=>!seen.has(w.toLowerCase()))||words[0]
if(!term)continue
seen.add(term.toLowerCase())
let gap=line.replace(new RegExp(term.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'),'gi'),'______')
let question=pair?'What does “'+term+'” mean?':/^[^ ]+ (is|are) /i.test(line)&&line.startsWith(term+' ')?'What '+line.split(' ')[1]+' '+term+'?':'Which term completes this statement?'
if(!pair && question.startsWith('Which') && line.startsWith(term+' ') && words.length>=3){
let verb=line.split(' ')[1].toLowerCase()
if(/^(allow|allows|absorb|absorbs|produce|produces|transport|transports|carry|carries|release|releases|control|controls|provide|provides|contain|contains|store|stores|remove|removes)$/.test(verb)){
let base=verb==='carries'?'carry':verb.replace(/s$/,'')
question='What '+(verb.endsWith('s')?'does ':'do ')+term+' '+base+'?'
}else question='What do your notes say about '+term+'?'
}
cards.push({term,line,gap,question,answer:pair?pair[2]:question.startsWith('Which')?term:line})
if(cards.length===80){notify('Practice uses the first 80 statements. Split long chapters for more.');break}
}
return cards
}
function beginLab(){
if(pending)return notify('Wait for the file to finish loading.')
let j=r.t-3
r.cards=extract(r.notes||'')
if(!r.cards.length&&!(r.file&&[0,1,3,11].includes(j)))return notify('Add text notes or use Read text from image first.')
if(j===7)r.cards=r.cards.filter(c=>new Set(c.term.toLowerCase().replace(/\s/g,'')).size>1)
if(j===7&&!r.cards.length)return notify('Add a longer term to unscramble.')
r.topic=r.topic?.trim()||r.cards[0]?.term||'My diagram';r.subject=r.subject?.trim()||'General'
r.step=1;r.index=0;r.results=[];r.keys=[...new Set(r.cards.map(c=>c.term))].slice(0,7).join(', ')
r.nodes=[{name:r.topic,parent:-1},...r.keys.split(', ').filter(k=>k&&k!==r.topic).slice(0,4).map(name=>({name,parent:0}))]
db.items.push(r);update()
}
function update(){save();render()}
function practice(){
let j=r.t-3
if(!r.step)return setupLab(j)
let top='<div class=line><small>'+esc(r.subject)+' / '+esc(r.topic)+'</small>'+btn('Switch tool','switcher()')+'</div><h2>'+toolName(r)+'</h2>'
let body=r.done&&!mode?reportLab(j):[2,4,5,7].includes(j)?quizLab(j):workspace(j)
return top+'<div class="panel work">'+body+'</div>'+bar(btn('Study library','go(2)')+btn('Delete session','removeItem()','link'))
}
function switcher(){pop('<h2>Use these notes with…</h2>'+kit.map(([n,i],k)=>btn(icon(i)+n,'launch('+k+',false,r)','link')).join(''))}
function finishLab(){
r.done=true;r.completed=day();mode=''
if(r.t===7)r.dates=[...new Set(r.cards.filter(c=>c.due).map(c=>day(0,new Date(c.due))))].sort()
update()
}
const clean=s=>String(s||'').trim().toLowerCase().replace(/[.,!?]+$/,'').replace(/\s+/g,' ')
function scramble(t){
let a=[...t.toUpperCase()]
for(let i=a.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[a[k],a[i]]=[a[i],a[k]]}
if(a.join('')===t.toUpperCase())a.push(a.shift())
return a.join('')
}
function quizLab(j){
let flash=j===4
if(flash&&mode==='review'){
mode=''
if(r.done){let next=r.cards.findIndex(c=>c.due<=Date.now())
if(next<0){notify('No cards due yet.');return reportLab(j)}
r.done=false;r.results=[];r.index=next;r.dates=[];save()}
}
let c=r.cards[r.index],reveal=r.show
let title=j===7?esc(c.mix||=scramble(c.term)):flash?esc(c.term):j===5?esc(c.gap):esc(c.question)+(c.question.startsWith('Which')?'<p>'+esc(c.gap)+'</p>':'')
let content='<small>'+(flash?'Card ':'Question ')+(r.index+1)+' of '+r.cards.length+'</small><progress value="'+r.results.length+'" max="'+r.cards.length+'"></progress><div class="prompt '+(j===7?'scramble':'')+'">'+title+'</div>'
if(j===7)content+='<details><summary>Show clue</summary><p>'+esc(c.gap)+'</p></details>'
if(!reveal)return content+(flash?'<p>Recall the explanation before turning the card over.</p>':editor('response','Your answer','Type from memory…',j!==2))+act(flash?'Flip card':'Check answer','revealLab()')
let answer=j===2?c.answer:c.term,match=clean(answer)===clean(r.response)
content+=(flash?'':'<p>Your answer · '+esc(r.response)+'</p>')+'<div class=feedback><b>'+(flash?'From your notes':match?'Exact match':'Compare with your notes')+'</b><p>'+esc(c.line)+'</p></div>'
if(flash)return content+'<h3>How well did you remember?</h3>'+bar(['Forgot · 5 min','Hard · 1 day','Good · 3 days','Easy · 7 days'].map((s,i)=>btn((i+1)+' '+s,'markLab('+(i+1)+')','level l'+i)).join(''))
return content+(j===2?'<p>Did your explanation capture the key idea?</p>'+bar(btn('Needs practice','markLab(0)')+act('Got it','markLab(1)')):act('Continue','markLab('+(match?1:0)+')'))
}
function revealLab(){if(r.t!==7&&!r.response?.trim())return notify('Try an answer first.');r.show=true;update()}
function markLab(value){
let c=r.cards[r.index];r.results.push({i:r.index,value});r.show=false;r.response=''
if(r.t===7){
c.rating=value;c.due=Date.now()+[0,5,1440,4320,10080][value]*60000
r.index=r.cards.findIndex((a,i)=>(!a.due||a.due<=Date.now())&&!r.results.some(z=>z.i===i))
}else r.index++
if(r.index<0||r.index>=r.cards.length)return finishLab()
update()
}
function reportLab(j){
let out='<h3>Session complete</h3>'
if(j===4){
let n=Math.min(...r.cards.map(c=>c.due)),ready=n<=Date.now()
out+='<p>Next review · '+new Date(n).toLocaleString()+'</p>'+act(ready?'Review due cards':'Check for due cards','mode=\'review\';render()')+r.cards.map(c=>'<p>'+esc(c.term)+' · Box '+c.rating+' · '+new Date(c.due).toLocaleString()+'</p>').join('')
}else if([2,5,7].includes(j)){
let missed=r.results.filter(v=>!v.value)
out+='<h2>'+(r.results.length-missed.length)+' / '+r.results.length+' '+(j===2?'self-rated correct':'matched')+'</h2>'+missed.map(x=>'<p>'+esc(r.cards[x.i].line)+'</p>').join('')
if(missed.length)out+=btn('Retry missed questions','retryLab()')
}else out+=outputLab(j)+btn('Edit my work','r.done=false;r.check=false;update()')
return out+bar(act('Choose another tool','switcher()')+btn('Start again','launch('+j+',false,r)'))+'<details><summary>Original notes</summary>'+refLab()+'</details>'
}
function retryLab(){r.cards=r.results.filter(x=>!x.value).map(x=>r.cards[x.i]);r.results=[];r.index=0;r.done=false;update()}
function outputLab(j){
if(j===13)return eliSummary()
return (j===9?mapView(false):'')+(r.sketchImg?'<img class=ref src="'+esc(r.sketchImg)+'">':'')+['keys','cue','link','limit','answerText','fix'].filter(k=>r[k]&&(k!=='keys'||j>=6)).map(k=>'<pre>'+esc(r[k])+'</pre>').join('')
}
function mapView(edit=true){
function branch(i){
let n=r.nodes[i]
return '<li><div>'+esc(n.name)+(edit?btn('Edit','editBranch('+i+')','link')+btn('+ Branch','addBranch('+i+')','link')+(i?btn('×','dropBranch('+i+')','link'):''):'')+'</div><ul>'+r.nodes.map((a,k)=>a.parent===i&&k>i?branch(k):'').join('')+'</ul></li>'
}
return '<ul class=tree>'+branch(0)+'</ul>'
}
function editBranch(i){let a=prompt('Rename this idea',r.nodes[i].name);if(a?.trim()){r.nodes[i].name=a;update()}}
function addBranch(i){let a=prompt('Add an idea connected to '+r.nodes[i].name);if(a?.trim()){r.nodes.push({parent:i,name:a});update()}}
function dropBranch(i){
let ids=new Map(),next=[]
r.nodes.forEach((n,k)=>{if(k!==i&&(!k||ids.has(n.parent))){ids.set(k,next.length);next.push({...n,parent:k?ids.get(n.parent):-1})}})
r.nodes=next;update()
}
function keyList(){return r.keys.split(',').map(w=>w.trim()).filter(Boolean)}
function initials(){return keyList().map(s=>s[0].toUpperCase())}
function acrostic(){
let words=(r.answerText||'').trim().split(/\s+/)
return initials().map((v,i)=>'<span class="level '+(words[i]?.[0]?.toUpperCase()===v?'l3':'l1')+'">'+esc(v)+' · '+esc(keyList()[i])+'</span>').join('')
}
function workspace(j){
if(j===13)return eliWorkspace()
if(!r.hidden&&j<4)return '<h3>Study your reference</h3><p>When you’re ready, hide the notes and start from memory.</p>'+refLab()+act('Hide notes & begin','r.hidden=true;update()')
if(r.check){
let missing=keyList().filter(w=>!clean(r.answerText).includes(clean(w)))
return '<h3>Compare and improve</h3><div class=two><div><b>Your work</b>'+outputLab(j)+'</div><div><b>Source</b>'+refLab()+'</div></div>'+
([0,3,12].includes(j)?'<p>Terms missing from your wording · '+esc(missing.join(', ')||'None')+'. Check meaning yourself, especially if you paraphrased.</p>':'')+
'<p>'+({1:'Check labels, positions and arrow directions.',3:'Could a younger student follow every step? Replace jargon with a concrete example.',9:'Are the connections accurate? Add a supporting example to each main idea.',11:'Can you recover the original fact just by looking at the sketch?'}[j]||'What would help you remember the main idea tomorrow?')+'</p>'+editor('fix','Corrections or reminders')+bar(btn('Revise','r.check=false;update()')+act('Finish session','finishLab()'))
}
let out='<p>'+kit[j][2]+'</p>'+(j>=6?'<details><summary>View source notes</summary>'+refLab()+'</details>':'')
if(j>=6&&j!==9)out+=editor('keys','Key terms · separate with commas','',true).replace('r.keys=this.value;','r.keys=this.value;if(r.t===11)document.getElementById(\'acro\').innerHTML=acrostic();')
if(j===0)out+=editor('answerText','What can you remember?','Recall facts, key words, examples and connections…')
if([1,11].includes(j))out+=canvas('sketch')+editor('answerText',j===11?'How does this image represent the idea?':'Labels or explanation (optional)')
if(j===3)out+=editor('answerText','Explain it to a 10-year-old','Imagine you are teaching someone who has never heard of this…')+editor('link','Give an everyday example')+editor('limit','What might your student ask next?')
if(j===6)out+=editor('cue','Choose a familiar cue','A place, object, sound or funny image',true)+editor('link','Make the connection vivid','Imagine the object doing something impossible…')+editor('answerText','What should this cue help you recall?')
if(j===8)out+='<p>Write one word for each initial in order. Matching initials turn green.</p><div class=bar id=acro>'+acrostic()+'</div>'+editor('answerText','Your sentence','For M, V, E try “Monkeys Visit Earth”.').replace('r.answerText=this.value;',"r.answerText=this.value;document.getElementById('acro').innerHTML=acrostic();")
if(j===9)out+='<p>Rename the suggested branches or add supporting ideas below them.</p>'+mapView()
if(j===10)out+=editor('cue','This idea is like…','A cell is like a city.',true)+editor('answerText','How do the parts match?','The nucleus is like city hall because…')+editor('limit','Where does the comparison break down?')
if(j===12)out+=editor('cue','Beginning · Who turns up and where?','Introduce your first term as a character.')+editor('link','Middle · What goes wrong?','Link each new term to the next event.')+editor('answerText','Ending · How is the problem solved?','Use the final term to bring the story home.')
return out+bar(act('Compare with notes','checkLab()'))
}
function checkLab(){
let j=r.t-3
if([1,11].includes(j)&&!board?.getObjects().length)return notify('Draw something first.')
if(![1,9].includes(j)&&!r.answerText?.trim())return notify('Add your response first.')
if(j===8&&(!initials().length||r.answerText.trim().split(/\s+/).map(x=>x[0].toUpperCase()).join('')!==initials().join('')))return notify('Match one word to each initial in order.')
r.check=true;update()
}
idbKeyval.get('lab').then(data=>{if(data)db=data;render()}).catch(e=>{console.error(e);render();notify('Browser storage unavailable')})
const eliExamples=[
 [/\bphotosynthesis\b/i,'Plants use light to make sugar from water and a gas in the air called carbon dioxide.','Think of a leaf as a tiny kitchen. Sunlight powers the kitchen, and sugar is what it makes.'],
 [/\bchlorophyll\b/i,'Chlorophyll is the green stuff in plants that catches light energy.','It works a bit like a solar panel on a calculator. Both capture energy from light.'],
 [/\bstomata\b/i,'Leaves have tiny openings that let gases move in and out.','Imagine tiny windows in a leaf that can open and close.'],
 [/\bionic bond(?:ing|s)?\b/i,'When an atom gives away electrons and another takes them, they get opposite charges. Those charges pull them together.','Think of how opposite poles of two magnets pull together. Here the pull comes from electric charges.'],
 [/\bcovalent bond(?:ing|s)?\b/i,'Two atoms stay together by sharing one or more pairs of tiny particles called electrons.','Imagine two friends holding the same skipping rope between them.'],
 [/\bdiffusion\b/i,'Tiny particles move in all directions. Overall, they spread from crowded places to less crowded ones.','Think of a drop of food colouring slowly spreading through still water.'],
 [/\bevaporat(?:ion|es?)\b/i,'Some tiny particles escape from the surface of a liquid into the air as gas.','A wet shirt dries because the water escapes into the air.'],
 [/\bcondensation\b/i,'Water vapour can cool down and turn into tiny drops of liquid water.','The drops on the outside of a cold drink come from the air around it.'],
 [/\bfriction\b/i,'When two surfaces touch, they can push against each other to stop them sliding past one another.','Try sliding in socks on a smooth floor and then on a rug. Which feels harder?'],
 [/\bdenominator\b/i,'The bottom number in a fraction tells you how many equal pieces make one whole.','In ¾, the 4 means you cut a pizza into four equal slices.'],
 [/\binflation\b/i,'Prices in general go up over time, so the same money buys less.','Imagine your usual basket of groceries cost $20 last year. Now it costs $22.']
]
function eliDraft(line){
 const sample=eliExamples.find(([pattern])=>pattern.test(line))
 const swaps={'utilise':'use','utilize':'use','utilises':'uses','utilizes':'uses','approximately':'about','due to the fact that':'because','in order to':'to','is the process by which':'is when','requires':'needs','obtain':'get','prior to':'before','subsequently':'later','sufficient':'enough','glucose':'a sugar called glucose','by-product':'something extra made along the way','absorb':'take in','absorbs':'takes in','consists of':'is made of','is released':'comes out','is stored':'is kept','can be stored':'can be kept'}
 let simple=line.replace(new RegExp('\\b('+Object.keys(swaps).join('|')+')\\b','gi'),(word,i)=>{
 let value=swaps[word.toLowerCase()]
 return i?value:value[0].toUpperCase()+value.slice(1)
 })
 return {simple:sample?.[1]||simple,example:sample?.[2]||'',kind:sample?'Example for this topic':simple===line?'Your sentence · try swapping a tricky word':'Suggested wording'}
}
function eliSummary(){
 return r.cards.filter(c=>c.eli?.simple.trim()).map(c=>'<div class="feedback eli"><b>In simple words</b><p>'+esc(c.eli.simple)+'</p>'+(c.eli.example.trim()?'<b>Imagine this</b><p>'+esc(c.eli.example)+'</p>':'')+'<small>From your notes</small><p>'+esc(c.line)+'</p></div>').join('')
}
function eliMove(i){r.index=i;update()}
function eliFinish(){
 if(!r.cards.some(c=>c.eli?.simple.trim()))return notify('Write a simple explanation first.')
 r.check=true;update()
}
function eliWorkspace(){
 if(r.check)return '<h3>Could a five-year-old follow this?</h3><p>Read each explanation aloud. Check that it keeps the original meaning and that the example fits.</p>'+eliSummary()+bar(btn('Revise','r.check=false;update()')+act('Finish session','finishLab()'))
 const i=r.index,c=r.cards[i],n=r.cards.length
 if(!c.eli){c.eli=eliDraft(c.line);save()}
 const draft=c.eli
 const field=(k,label,hint)=>'<label>'+label+'<textarea placeholder="'+esc(hint)+'" oninput="r.cards[r.index].eli.'+k+'=this.value;save()">'+esc(draft[k])+'</textarea></label>'
 return '<h3>Explain Like I’m 5</h3><p>Pick one idea at a time. Use short sentences and an example a child can picture.</p>'+
 '<label>Idea '+(i+1)+' of '+n+'<select onchange="eliMove(+this.value)">'+r.cards.map((a,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+(k+1)+' · '+esc(a.line.slice(0,70))+'</option>').join('')+'</select></label>'+
 '<div class="feedback eli"><small>From your notes</small><p>'+esc(c.line)+'</p></div>'+
 field('simple','In simple words · '+draft.kind,'What happens? Why? Use words you would say out loud.')+
 field('example','Imagine this…','Think of something at home, at school or on the playground.')+
 '<p>Suggestions use built-in examples and word swaps. Edit them to match your notes. Your review includes the ideas you open.</p>'+
 bar((i?btn('← Previous','eliMove('+(i-1)+')'):'')+(i+1<n?btn('Next idea →','eliMove('+(i+1)+')'):'')+act('Review my explanations','eliFinish()'))
}
