const $=s=>document.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),uid=()=>crypto.randomUUID(),ic=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[k]||[]).map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>', btn=(label,fn,icon='',cls='')=>'<button type="button" class="'+cls+'" onclick="'+fn+'">'+icOr(icon)+label+'</button>',icOr=k=>k?ic(k):'',ib=(k,t,fn)=>'<button type="button" class="icon plain" title="'+t+'" aria-label="'+t+'" onclick="'+fn+'">'+ic(k)+'</button>',opts=(a,v)=>a.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join(''),modal=$('#modal'),light=$('#light'),today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Singapore'}),plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+86400000*n).toISOString().slice(0,10),fmt=d=>d?new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'—'
const types=['Knowledge','Conceptual','Application','Procedural','Interpretation','Execution'], hints=['I couldn’t recall a fact or formula.','I misunderstood why something works.','I knew the rule but didn’t recognise when to use it.','I repeatedly missed a step or used the wrong sequence.','I misread the question or missed a requirement.','I knew the steps but made a one-off slip.'],moves=['Make five flashcards. Recall each answer before flipping.','Explain the idea in my own words and give a counterexample.','Try three unfamiliar variations and explain my method.','Use a checklist for five practice questions.','Circle command words and rephrase five questions.','Check signs, numbers, units and answer choices under time pressure.'],initial=()=>({subjects:['Mathematics','Additional Mathematics','English','Biology','Chemistry','Physics','Combined Science','Geography','History','Social Studies','Mother Tongue'].map(name=>({id:uid(),name})),entries:[]}),pages=['My Log','Retest','My Patterns'],statuses=['Draft','Practising','Needs review','Mastered']
let since='',until='',data=initial(),db,demo=false,real,page=0,subject='',query='',type='',status='',sort='Newest',filters=false,edit,urls=[],timer,revision=0
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3600)}
function show(title,body,foot='',el=modal){el.innerHTML='<div class="head"><h2>'+esc(title)+'</h2>'+ib('X','Close','this.closest(\'dialog\').close()')+'</div><div class="pad stack">'+body+'</div>'+(foot?'<div class="bottom">'+foot+'</div>':'');if(!el.open)el.showModal();el.scrollTop=0}
const nameOf=id=>data.subjects.find(s=>s.id===id)?.name||'',sorted=()=>[...data.subjects].sort((a,b)=>!!b.pin-!!a.pin),subjectOptions=(id,all=false)=>'<option value="">'+(all?'All subjects':'Choose a subject')+'</option>'+sorted().filter(s=>!s.archived||s.id===id).map(s=>'<option value="'+s.id+'" '+(s.id===id?'selected':'')+'>'+esc(s.name)+(all?' ('+data.entries.filter(e=>e.subject===s.id).length+')':'')+'</option>').join(''),entries=()=>data.entries.filter(e=>(!subject||e.subject===subject)&&(!since||dayOf(e.created)>=since)&&(!until||dayOf(e.created)<=until)),get=id=>data.entries.find(e=>e.id===id),due=e=>e.dates?.[e.stage]||'',state=e=>!e.dates?'Draft':e.stage===3?'Mastered':e.retry?'Needs review':'Practising',url=f=>{let u=URL.createObjectURL(f);urls.push(u);return u},active=()=>entries().filter(e=>due(e)).sort((a,b)=>due(a).localeCompare(due(b)))
function persist(){return new Promise((ok,no)=>{if(demo)return ok();let tx=db.transaction('app','readwrite'),s=tx.objectStore('app'),r=s.get('rev');r.onsuccess=()=>{if((r.result||0)!==revision){tx.abort();return}s.put(data,'log');s.put(revision+1,'rev')};tx.oncomplete=()=>{revision++;ok()};tx.onabort=()=>no(Error('Storage full or log changed in another tab. Back up your work and reload.'))})}
async function commit(msg='Saved on this device',close=true){try{await persist()}catch(e){alert('Could not save. '+e.message);return false}if(close)modal.close();render();toast(demo?'Sample mode · changes are temporary':msg);return true}
let req=indexedDB.open('grasp-log',1);req.onupgradeneeded=()=>req.result.createObjectStore('app');req.onerror=()=>alert('Allow browser storage to save your log.');req.onsuccess=()=>{db=req.result;let s=db.transaction('app').objectStore('app');s.get('rev').onsuccess=e=>revision=e.target.result||0;s.get('log').onsuccess=e=>{data=e.target.result||data;render()}}
$('#mark').innerHTML=ic('BookOpen');$('#fri').innerHTML=ic('CalendarDays')+'Friday review';$('#gear').innerHTML=ic('Settings')
function reset(){since=until=query=type=status='';sort='Newest';filters=false}
function go(p){page=p;reset();render()}
function render(){
 if(!modal.open){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 $('nav').innerHTML=pages.map((n,i)=>btn(n,'go('+i+')',['NotebookPen','RotateCcw','ChartNoAxesColumn'][i],i===page?'on':'')).join('')
 $('#demo').innerHTML=demo?'<div class="flag">Sample log · Changes won’t affect your records.'+btn('Exit sample','sample()')+'</div>':''
 $('h1').innerHTML=['MY ERROR <em>LOG</em>','RETEST <em>QUEUE</em>','MY <em>PATTERNS</em>'][page]
 $('.copy p').textContent=['Every mistake is an opportunity to upgrade.','Try it again before revealing your correction.','Find out where to focus your next session.'][page]
 $('#actions').innerHTML=btn('Add mistake','editor()','Plus','primary')+btn('Snap a mistake','editor();pick(true)','Camera')
 $('#foot').innerHTML='<span>'+ic('Database')+' &nbsp; '+(demo?'Temporary sample data':'Saved in this browser only')+'</span><div class="flex">'+btn('Back up log','backup()','Download','plain')+btn('Manage subjects','subjects()','BookMarked','plain')+'</div>'
 $('#workspace').innerHTML='<div class="toolbar"><div class="flex"><div class="subject">'+ic('FolderOpen')+'<select aria-label="Filter by subject" onchange="subject=this.value;render()">'+subjectOptions(subject,true)+'</select></div>'+btn('Add subject','subjectEdit()','Plus','plain')+'</div>'+(page===0?'<div class="flex"><div class="search">'+ic('Search')+'<input type="search" placeholder="Search mistakes…" aria-label="Search mistakes" value="'+esc(query)+'" oninput="query=this.value;table()"></div>'+btn('Filters'+(type||status||since||until?' •':''),'filters=!filters;render()','SlidersHorizontal',filters?'dark':'')+ib('Ellipsis','Log options','settings()')+'</div>':'')+'</div><div id="results"></div>'
 if(page===0){if(filters)$('#results').insertAdjacentHTML('beforebegin','<div class="filters">'+[['Error type',types,type,'type'],['Status',statuses,status,'status'],['Sort',['Newest','Oldest','Next due'],sort,'sort']].map(([n,a,v,k])=>'<select aria-label="'+n+'" onchange="applyFilter(this)">'+(k==='sort'?'':'<option value="">All '+(n==='Status'?'statuses':'error types')+'</option>')+opts(a,v)+'</select>').join('')+period()+btn('Clear filters','reset();render()','X','plain')+'</div>');table()}else if(page===1)queue();else patterns()
}
function filtered(){return entries().filter(e=>(!type||type===e.type)&&(!status||status===state(e))&&[e.topic,e.q,e.source,e.root,e.fix,e.move,nameOf(e.subject),e.type,...e.files.map(f=>f.name)].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort==='Next due'?(due(a)||'z').localeCompare(due(b)||'z'):sort==='Oldest'?a.created-b.created:b.created-a.created)}
const heads=['My mistake','Subject / Topic','Error type','Root cause','Correction','Next move','Next retest','Status','']
function table(){
 let list=filtered(),empty=!data.entries.length,rows=list.map(e=>{
 let id="'"+e.id+"'",fn='editor('+id+')',cell=(s,k)=>'<button class="cell" onclick="editor('+id+',\''+k+'\')"><span>'+esc(s||'+ Add')+'</span></button>',f=e.files.find(f=>f.role!=='Correction')||e.files[0],d=due(e),v=[(f?'<button class="plain" onclick="viewer('+id+','+e.files.indexOf(f)+')">'+thumb(f)+' '+e.files.length+'</button>':'')+(e.q?cell(e.q,'q'):'')+ib('Paperclip','Attach file',fn+';pick(false)'),'<button class="cell" onclick="'+fn+'"><b>'+esc(nameOf(e.subject))+'</b><span>'+esc(e.topic||'Finish reflection')+'</span></button>',cell(e.type,'type'),cell(e.root,'root'),cell(e.fix|| (e.files.some(f=>f.role==='Correction')?'Edit correction':''),'fix')+e.files.map((f,i)=>f.role==='Correction'?ib('Eye','View correction','viewer('+id+','+i+')'):'').join(''),cell((e.done?'✓ ':'')+(e.move||'')+(e.actionDate?' · '+fmt(e.actionDate):''),'move'),d?btn(fmt(d),'retest('+id+')','','plain')+'<br><small>'+(d<today()?'Overdue · ':'')+'Day '+[1,3,7][e.stage]+'</small>':'—','<span class="pill '+state(e)+'">'+state(e)+'</span>',ib('Ellipsis','Entry actions','actionsFor('+id+')')]
 return '<tr ondrop="dropped(event,'+id+')">'+v.map((s,i)=>'<td data-label="'+heads[i]+'">'+s+'</td>').join('')+'</tr>'}).join('')
 $('#results').innerHTML='<div class="panel" ondrop="dropped(event)"><div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+(rows?'':'<div class="empty"><img src="book.png" alt=""><h2>'+(empty?'Log your first mistake':query||status||type?'No matching mistakes':'No mistakes in this subject')+'</h2><p>'+(empty?'Snap a photo, upload a question or type it in.':'Try another subject or add a new entry.')+'</p>'+btn('Add mistake','editor()','Plus','dark')+(empty?btn('View sample log','sample()','Eye'):btn('Clear filters','subject=\'\';go(0)'))+'</div>')+'<button class="drop" onclick="editor();pick(false)">'+ic('Upload')+' Drop a photo or PDF here, or <b>browse files</b></button></div>'+(rows?btn('Add row','editor()','Plus','plain'):'')
}
function thumb(f){return f.blob.type==='application/pdf'?ic('FileText'):'<img class="thumb" alt="Attached work" src="'+url(f.blob)+'">'}
function sample(){if(demo){data=real;demo=false}else{real=data;data=initial();demo=true;[['Algebra',3,'Solve 3(x + 4) = 21.','I multiplied only the first term.','3x + 12 = 21, so x = 3.',0],['Photosynthesis',1,'When do plants respire?','I confused photosynthesis with respiration.','Plants respire day and night.',3],['Comprehension',4,'Explain the writer’s tone.','','',2]].forEach(([topic,i,q,root,fix,s],j)=>{data.entries.push({id:uid(),topic,type:types[i],subject:data.subjects[s].id,q,root,fix,move:moves[i],files:[],history:[],created:Date.now()-j,stage:0,dates:j===2?null:[plus(today(),j),plus(today(),3),plus(today(),7)],prompt:q})})}subject='';go(0)}

const field=(n,label,v='',ph='',kind='text')=>'<label>'+label+(kind==='area'?'<textarea rows="2" name="'+n+'" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>':'<input name="'+n+'" type="'+kind+'" placeholder="'+esc(ph)+'" value="'+esc(v)+'">')+'</label>',roles=['My attempt','Original question','Correction'],days=[1,3,7]
function editor(id,k){
 edit=id?structuredClone(get(id)):{id:uid(),created:Date.now(),subject,files:[],history:[],stage:0}
 let e=edit,f=(n,l,p,t)=>field(n,l,e[n],p,t),b=e.dates
 show(id?'Edit mistake':'Add mistake',`<form id="entry" onsubmit="event.preventDefault()" class="stack">
 <div class="grid"><label>Subject *<select name="subject" onchange="if(this.value==='new'){this.value='';subjectEdit(null,true)}else topics()">${subjectOptions(e.subject)}<option value="new">+ New subject</option></select></label>${f('topic','Topic','e.g. Algebra')}</div>
 <div class="well stack" tabindex="0" ondrop="dropped(event)" id="well"><b>Attach your work</b><div class="line">${btn('Take photo','pick(true)','Camera')+btn('Choose files','pick(false)','ImagePlus')}</div><small>Drop or paste here · JPG, PNG, WebP or PDF · 5 files, 10 MB each. Crop out names and school IDs.</small><div id="files"></div><div id="fileerr" class="error"></div></div>
 ${f('q','Question or mistake','Type here or attach a photo above','area')+f('source','Source and question number','e.g. Term 1 WA, Q5')}
 <small>Save a draft with just a subject and a question or photo. Complete the reflection to schedule retests.</small>
 <h3>My reflection</h3><label>Error type<select name="type" onchange="suggest()"><option value="">Choose a type</option>${opts(types,e.type)}</select></label>
 <details id="guide"><summary>Help me identify my mistake</summary><div class="stack">${types.map((t,i)=>btn('<b>'+t+'</b>'+hints[i],'choose('+i+')','','choice')).join('')}</div></details>
 ${f('root','Root cause','What happened just before the mistake?','area')+f('fix','Correction','What should you have done? Or tag a file as Correction.','area')+f('move','Next move','What will you practise and how often?','area')}
 <div id="suggestion"></div><div class="grid">${f('actionDate','Practise on','','date')}<label class="check"><input type="checkbox" name="done" ${e.done?'checked':''}>Practice complete</label></div>
 <h3>Retest plan</h3>${f('prompt','Question without the answer','Defaults to your typed question. Or tag a clean photo as Original question.','area')}
 <div class="grid">${days.map((d,i)=>field('date'+i,'Day '+d,b?.[i]||plus(today(),d),'','date')).join('')}</div>
 <details><summary>Optional practice variations</summary><div class="stack">${[1,2].map(j=>f('v'+j,'Day '+days[j]+' question')+f('a'+j,'Hidden solution')).join('')}</div></details>
 ${historyHTML(e)}
 </form>`,'<div class="error" id="err" role="alert"></div><div class="line">'+(b?'':btn('Save draft','saveEntry(false)','Save'))+btn(b?'Save changes':'Save & schedule','saveEntry(true)','Check','primary')+'</div>')
 topics();fileList();suggest();if(k){let el=$('#entry').elements[k];el.focus();el.scrollIntoView({block:'center'})}
}
function topics(){let f=$('#entry').elements;$('#topics')?.remove();f.topic.setAttribute('list','topics');f.topic.insertAdjacentHTML('afterend','<datalist id="topics">'+opts([...new Set(data.entries.filter(e=>e.subject===f.subject.value&&e.topic).map(e=>e.topic))])+'</datalist>')}
function choose(i){$('#entry').elements.type.value=types[i];$('#guide').open=false;suggest()}
function suggest(){let i=types.indexOf($('#entry').elements.type.value);$('#suggestion').innerHTML=i<0?'':btn('Try this · '+moves[i],'useMove('+i+')','Sparkles','choice')}
function useMove(i){let a=$('#entry').elements.move;if(!a.value||confirm('Replace your current next move?'))a.value=moves[i]}
const fail=t=>$('#err').textContent=t
async function saveEntry(schedule){
 let f=$('#entry'),vals=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()])),e={...edit,...vals,done:f.elements.done.checked},dates=days.map((_,i)=>e['date'+i])
 if(busy)return fail('Wait for the file preview.')
 if(!e.subject||(!e.q&&!e.files.length))return fail('Choose a subject and type a question or attach a file.')
 if(schedule){
 if(!e.topic||!e.type||!e.root||!e.move||(!e.fix&&!e.files.some(f=>f.role==='Correction')))return fail('Add a topic, error type, root cause, correction and next move.')
 if(!e.prompt&&!e.q&&!e.files.some(f=>f.role==='Original question'))return fail('Add a clean retest question or tag a file as Original question.')
 if(dates.some((d,i)=>!d||i&&d<=dates[i-1]))return fail('Set all three dates in increasing order.')
 e.dates=dates;e.originalDates??=dates
 }
 let items=[e]
 if($('#split')?.checked&&!schedule)items=e.files.map((f,i)=>({...e,files:[f],id:i?uid():e.id}))
 data.entries=[...items,...data.entries.filter(x=>x.id!==e.id)]
 subject=subject?e.subject:'';page=0;reset();await commit()
}
function fileList(){
 $('#files').innerHTML=edit.files.map((f,i)=>'<div class="line file"><button type="button" class="plain" onclick="viewer(null,'+i+')">'+thumb(f)+'<span class="clip">'+esc(f.name)+'</span></button><select aria-label="Attachment type" onchange="edit.files['+i+'].role=this.value">'+opts(roles,f.role)+'</select>'+ib('Crop','Preview or crop','viewer(null,'+i+')')+ib('Trash2','Remove attachment','edit.files.splice('+i+',1);fileList()')+'</div>').join('')+(!get(edit.id)&&edit.files.length>1?'<label class="check"><input id="split" type="checkbox">Save each file as a separate draft</label>':'')
}
function pick(cam){let a=document.createElement('input');a.type='file';a.hidden=true;modal.append(a);a.addEventListener('cancel',()=>a.remove());a.addEventListener('change',()=>setTimeout(()=>a.remove(),2000));a.accept=cam?'image/*':'image/png,image/webp,image/jpeg,application/pdf';if(cam)a.setAttribute('capture','environment');else a.multiple=true;a.onchange=()=>addFiles([...a.files]);a.click()}
let busy=false
async function pdfOpen(blob){let lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',location.href).href;return lib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise}
async function encode(cv){return new Promise((ok,no)=>cv.toBlob(b=>b&&b.size<=10485760?ok(b):no(Error('Image too large. Try a smaller crop.')),'image/jpeg',.93))}
async function clean(f){
 if(f.size>10485760)throw Error('Maximum file size is 10 MB.')
 let bytes=new Uint8Array(await f.slice(0,12).arrayBuffer()),str=String.fromCharCode(...bytes)
 if(f.type==='application/pdf'&&str.startsWith('%PDF-')){let doc=await pdfOpen(f);await doc.destroy();return f}
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||!(str.startsWith('ÿØ')||str.slice(1,4)==='PNG'||str.slice(8)==='WEBP'))throw Error('Use a JPG, PNG, WebP, PDF or screenshot.')
 let img=await createImageBitmap(f),cv=document.createElement('canvas'),s=Math.min(1,3000/Math.max(img.width,img.height));cv.width=img.width*s;cv.height=img.height*s;let c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(img,0,0,cv.width,cv.height);img.close();return encode(cv)
}
async function addFiles(files){
 if(busy)return;busy=true;let target=edit,err=$('#fileerr');err.textContent='Preparing files…';let errors=[]
 for(let f of files){try{if(target.files.length>=5)throw Error('Maximum five files per entry.');let blob=await clean(f);target.files.push({blob,name:f.name,role:roles[0]})}catch(e){errors.push(f.name+' · '+e.message)}}
 busy=false;err.textContent=errors.join(' ');if(target===edit&&$('#files'))fileList()
}
function dropped(ev,id){ev.preventDefault();ev.stopPropagation();ev.currentTarget.classList.remove('over');if(!ev.dataTransfer.files.length)return;if(!modal.open)editor(id);addFiles([...ev.dataTransfer.files])}
document.ondragover=e=>{e.preventDefault();e.target.closest('[ondrop]')?.classList.add('over')};document.ondragleave=e=>e.target.closest('[ondrop]')?.classList.remove('over');document.ondrop=e=>e.preventDefault()
document.onpaste=e=>{let a=[...e.clipboardData.files];if(!a.length||light.open)return;if(!modal.open)editor();if($('#entry')){e.preventDefault();addFiles(a)}}
async function viewer(id,i,passed){
 let f=passed||(id?get(id):edit).files[i],pdf=f.blob.type==='application/pdf',editable=!id&&!passed
 show(f.name,'<div class="line" id="vtools"></div><div style="overflow:auto;max-height:56vh"><canvas id="cv" style="width:100%;touch-action:none"></canvas></div><small id="note">Loading…</small>',editable?btn('Replace with crop','cropIt(false)')+btn('Save as clean question','cropIt(true)','','dark'):'',light)
 let cv=$('#cv'),ctx=cv.getContext('2d'),original=document.createElement('canvas'),rect,start,doc
 function resetCanvas(){original.width=cv.width;original.height=cv.height;original.getContext('2d').drawImage(cv,0,0);rect=start=null}
 try{
 if(pdf){doc=await pdfOpen(f.blob);window.loadPage=async n=>{let p=await doc.getPage(+n),v=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(3,2600/Math.max(v.width,v.height))});cv.width=viewport.width;cv.height=viewport.height;await p.render({canvasContext:ctx,viewport}).promise;resetCanvas()};$('#vtools').innerHTML='<select aria-label="PDF page" style="width:auto" onchange="loadPage(this.selectedIndex+1)">'+opts(Array.from({length:Math.min(doc.numPages,1000)},(_,i)=>'Page '+(i+1)))+'</select>';await loadPage(1)}else{let img=await createImageBitmap(f.blob);cv.width=img.width;cv.height=img.height;ctx.drawImage(img,0,0);img.close();resetCanvas()}
 $('#vtools').insertAdjacentHTML('beforeend',btn('Zoom','zoomIt()','ZoomIn')+btn('Rotate','rotateIt()','RotateCw'))
 window.zoomIt=()=>cv.style.width=cv.style.width==='100%'?'200%':'100%'
 window.rotateIt=()=>{cv.width=original.height;cv.height=original.width;ctx.save();ctx.translate(cv.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(original,0,0);ctx.restore();resetCanvas()}
 $('#note').textContent=editable?'Drag a rectangle to crop. Rotate or save the full page without selecting.':'Zoom to inspect your work.'
 if(!editable){cv.style.touchAction='auto';return}
 let pos=e=>{let r=cv.getBoundingClientRect();return [Math.max(0,Math.min(cv.width,(e.clientX-r.left)*cv.width/r.width)),Math.max(0,Math.min(cv.height,(e.clientY-r.top)*cv.height/r.height))]}
 cv.onpointerdown=e=>{start=pos(e);cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(!start)return;let [x,y]=pos(e),[a,b]=start;rect=[Math.min(x,a),Math.min(y,b),Math.abs(a-x),Math.abs(b-y)];ctx.drawImage(original,0,0);ctx.strokeStyle='#ef4020';ctx.lineWidth=cv.width/200;ctx.strokeRect(...rect)}
 cv.onpointerup=()=>start=null
 window.cropIt=async copy=>{if(copy&&edit.files.length>=5)return alert('Five files maximum.');let [x,y,w,h]=rect||[0,0,cv.width,cv.height];if(w<5||h<5)return alert('Select a larger area.');let out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d').drawImage(original,x,y,w,h,0,0,w,h);let result={blob:await encode(out),role:copy?'Original question':f.role,name:copy?'Question.jpg':'Crop.jpg'};if(copy)edit.files.push(result);else edit.files[i]=result;light.close();fileList()}
 }catch(e){$('#note').textContent='Cannot preview this file. '+e.message}
}

function historyHTML(e){return e.history.length?'<details><summary>Retest history ('+e.history.length+')</summary>'+e.history.map((h,i)=>'<div class="well long">'+esc(fmt(h.date)+' · Day '+h.day+' · '+h.rating+'\n'+h.work+'\n'+h.note)+(h.photo?'<br>'+btn('View working',"viewer(null,0,get('"+e.id+"').history["+i+"].photo)",'Eye'):'')+'</div>').join('')+'</details>':''}
function actionsFor(id){let e=get(id);show(e.topic||nameOf(e.subject),btn('Edit or move','editor(edit.id)','Pencil')+btn('Duplicate draft','duplicate()','Copy')+(due(e)?btn('Retest','retest(edit.id)','RotateCcw'):e.stage===3?btn('Reopen practice','reopen()','RefreshCw'):'')+historyHTML(e)+btn('Delete entry','removeEntry()','Trash2','danger'));edit=e}
function duplicate(){data.entries.push({...structuredClone(edit),id:uid(),created:Date.now(),history:[],dates:null,stage:0,retry:false,done:false,originalDates:null});commit('Draft duplicated')}
function removeEntry(){if(confirm('Delete this mistake, all attachments and retest history?')){data.entries=data.entries.filter(e=>e.id!==edit.id);commit('Entry deleted')}}
function reopen(){edit.stage=0;edit.retry=false;edit.dates=days.map(n=>plus(today(),n));commit('Practice reopened')}
function queue(){
 let a=active(),t=today(),draft=entries().filter(e=>!e.dates)
 $('#results').innerHTML='<div class="stack">'+['Overdue','Today','Upcoming','Finish your reflection'].map((title,i)=>{let list=i===3?draft:a.filter(e=>(due(e)<t?0:due(e)===t?1:2)===i);return list.length?'<h2 class="title">'+title+' · '+list.length+'</h2>'+list.map(e=>'<div class="panel pad between"><div><b>'+esc(e.topic||'Draft')+'</b> · '+esc(nameOf(e.subject))+'<br><small>'+(i===3?'Complete the missing fields to schedule practice.':'Day '+days[e.stage]+' · '+fmt(due(e))+' · '+state(e))+'</small></div>'+btn(i===3?'Finish reflection':i===2?'Practise early':'Start retest',(i===3?'editor':'retest')+"('"+e.id+"')",'','dark')+'</div>').join(''):''}).join('')+(!a.length&&!draft.length?'<div class="panel empty"><h2>No pending retests</h2><p>Schedule practice from a completed reflection.</p>'+btn('Open my log','go(0)','NotebookPen')+'</div>':'')+'</div>'
}
let current,started,watch,answerPhoto
function retest(id){
 answerPhoto=null;current=get(id);let e=current,j=e.stage,v=e['v'+j],q=v||e.prompt||e.q
 if(!due(e))return editor(id)
 started=Date.now()
 show('Day '+days[j]+' · '+e.topic,'<div class="small">'+esc(nameOf(e.subject))+' '+(j&&!v?'· ORIGINAL QUESTION REPEAT':'')+'</div><div class="well long">'+esc(q)+(v?'':e.files.map((f,i)=>f.role==='Original question'?btn(thumb(f)+' View question','viewer(current.id,'+i+')'):'').join(''))+'</div>'+(j&&!v?btn('Add a variation','editor(current.id)','Pencil','plain'):'')+(j===2?'<b id="elapsed">Elapsed 0s</b>':'')+field('work','Your working','','Try without notes.','area')+'<label class="check"><input type="checkbox" id="paper">I worked on paper</label><label>Attach working (optional)<input type="file" id="attemptPhoto" accept="image/png,image/webp,image/jpeg" onchange="readAnswer(this)"></label><div id="reveal" class="stack">'+btn('Reveal correction','reveal()','Eye','dark')+'</div><div class="error" id="err"></div>')
 clearInterval(watch);watch=setInterval(()=>{if(!modal.open||!$('#elapsed'))clearInterval(watch);else $('#elapsed').textContent='Elapsed '+Math.floor((Date.now()-started)/1000)+'s'},1000)
}
function reveal(){
 let e=current,j=e.stage,v=e['v'+j],ans=v?e['a'+j]:e.fix
 if(busy)return fail('Preparing image…');if(!answerPhoto&&!$('[name=work]').value.trim()&&!$('#paper').checked)return fail('Write your answer or select “I worked on paper”.')
 clearInterval(watch);fail('');$('[name=work]').readOnly=true;$('#paper').disabled=true;$('#attemptPhoto').disabled=true
 $('#reveal').innerHTML='<div class="well long"><b>Check your answer</b><br>'+esc(ans||(v?'Verify this variation with your teacher or a worked solution before rating.':''))+(v?'':e.files.map((f,i)=>f.role==='Correction'?btn(thumb(f)+' Correction','viewer(current.id,'+i+')'):'').join(''))+'</div><label class="check"><input id="helped" type="checkbox" onchange="document.getElementById(\'green\').disabled=this.checked">I used help</label>'+field('note','Reflection','','What will you remember next time?')+btn('Red · Still stuck','rate(0)','','red')+btn('Yellow · Needed help','rate(1)','','yellow')+'<button id="green" class="green" onclick="rate(2)">Green · Solved independently and can explain</button>'
 $('#reveal').scrollIntoView({block:'start'})
}
function progress(e,r,t){
 if(r===2){e.stage++;e.retry=false}else{e.retry=true;e.dates[e.stage]=plus(t,1)}
 for(let j=e.stage;j<3;j++){let min=plus(j===e.stage?t:e.dates[j-1],1);if(e.dates[j]<min)e.dates[j]=min}
}
function rate(r){let e=current;if(r===2&&$('#helped').checked)return;e.history.push({date:today(),day:days[e.stage],rating:['Red','Yellow','Green'][r],work:$('[name=work]').value||'On paper',note:$('[name=note]').value,help:$('#helped').checked,photo:answerPhoto});progress(e,r,today());commit(e.stage===3?'Mastered!':'Next retest · '+fmt(due(e)))}
function patterns(){
 let list=entries(),n=list.filter(e=>e.type).length,counts=types.map(t=>list.filter(e=>e.type===t).length),max=Math.max(...counts),tops=types.filter((_,i)=>counts[i]===max),topics=new Map()
 list.forEach(e=>{if(e.topic)topics.set(e.topic,(topics.get(e.topic)||0)+1)})
 $('#results').innerHTML='<details '+(since||until?'open':'')+'><summary>Filter by logged date</summary><div class="filters">'+period()+'</div></details><div class="stack"><div class="cards">'+Object.entries({'Total logged':list.length,Drafts:list.filter(e=>!e.dates).length,'Due today':active().filter(e=>due(e)===today()).length,Overdue:active().filter(e=>due(e)<today()).length,Mastered:list.filter(e=>e.stage===3).length}).map(([s,n])=>'<div class="panel pad">'+s+'<div class="metric">'+n+'</div></div>').join('')+'</div><div class="grid"><div class="panel pad stack"><h2 class="title">Error types</h2><small>'+n+' classified · '+(list.length-n)+' unclassified</small>'+types.map((t,i)=>'<button class="plain" style="display:block;text-align:left" onclick="page=0;type=types['+i+'];filters=true;render()"><div class="between">'+t+'<span>'+counts[i]+' · '+(n?Math.round(counts[i]*100/n):0)+'%</span></div><div class="bar"><div style="width:'+(n?counts[i]*100/n:0)+'%"></div></div></button>').join('')+'</div><div class="panel pad"><h2 class="title">Where to focus</h2><br>'+(n?'<div class="well"><b>Most frequent · '+tops.join(', ')+'</b><p>'+moves[types.indexOf(tops[0])]+'</p></div>':'Classify a mistake to see a practice suggestion.')+'<br><h3>Topics</h3>'+[...topics].sort((a,b)=>b[1]-a[1]).map(([t,c])=>'<p class="between long">'+esc(t)+'<b>'+c+'</b></p>').join('')+'<br><h3>By subject</h3>'+sorted().map(s=>{let total=list.filter(e=>e.subject===s.id).length;return total?'<p class="between long">'+esc(s.name)+'<b>'+total+'</b></p>':''}).join('')+'</div></div>'+trend(list)+'</div>'
}
function subjects(){show('Manage subjects',btn('Add subject','subjectEdit()','Plus','dark')+sorted().map(s=>{let id="'"+s.id+"'";return '<div class="between"><span class="long">'+esc(s.name)+(s.archived?' · Archived':'')+'</span><div class="flex">'+btn(s.pin?'Unpin':'Pin','toggleSubject('+id+',true)','','plain')+ib('Pencil','Rename','subjectEdit('+id+')')+btn(s.archived?'Restore':'Archive','toggleSubject('+id+')','','plain')+'</div></div>'}).join(''))}
async function toggleSubject(id,pin){let s=data.subjects.find(s=>s.id===id),k=pin?'pin':'archived';s[k]=!s[k];if(s.archived&&subject===id)subject='';if(await commit('Subjects updated',false))subjects()}
function subjectEdit(id,inside=false){let s=data.subjects.find(s=>s.id===id);show(s?'Rename subject':'Add subject',field('subjectName','Subject name',s?.name,'e.g. Economics')+'<p class="error" id="subjectErr"></p>',btn('Save subject','saveSubject()','Check','dark'),light);window.saveSubject=async()=>{let name=$('[name=subjectName]').value.trim();if(!name||data.subjects.some(a=>a!==s&&a.name.toLowerCase()===name.toLowerCase()))return $('#subjectErr').textContent='Enter a unique subject name. Check archived subjects too.';if(s)s.name=name;else{ s={id:uid(),name};data.subjects.push(s)}if(!inside&&!modal.open){subject=s.id;reset()};if(await commit('Subject saved',false)){light.close();if(inside){$('#entry').elements.subject.innerHTML=subjectOptions(s.id)+'<option value="new">+ New subject</option>';topics()}else if(modal.open)subjects()}}}
let clock
function friday(){
 let p=data.review||={step:0,left:300,notes:''},names=['Review','Retest','Replan']
 show('Error Log Friday','<div class="line">'+names.map((n,i)=>btn(n,'pickStep('+i+')','',p.step===i?'dark':'')).join('')+'</div><p>'+['Check the recurring errors in My Patterns. Finish your drafts.','Open the queue and attempt a question before checking your answer.','Choose up to three learning gaps and schedule your next practice in My Log.'][p.step]+'</p><div class="line"><div class="metric" id="clock"></div>'+btn(p.end?'Pause':'Start','toggleClock()','Timer')+btn('Reset','pickStep('+p.step+')')+'</div>'+field('reviewNotes','My priorities and practice dates',p.notes,'Topic, action and date','area')+btn(['View patterns','Open queue','Open log'][p.step],'reviewGo()','','dark'),btn('Save review','saveReview()','Save'))
 function tick(){if(!$('#clock')||!modal.open)return clearInterval(clock);if(p.end)p.left=Math.max(0,Math.ceil((p.end-Date.now())/1000));$('#clock').textContent=p.left?Math.floor(p.left/60)+':'+String(p.left%60).padStart(2,'0'):'Time’s up'}
 clearInterval(clock);tick();clock=setInterval(tick,500)
 window.saveReview=async()=>{p.notes=$('[name=reviewNotes]').value;return commit('Review saved')}
 window.reviewGo=async()=>{if(await saveReview())go([2,1,0][p.step])}
 window.pickStep=i=>{p.notes=$('[name=reviewNotes]').value;p.step=i;p.left=300;p.end=null;friday()}
 window.toggleClock=()=>{p.notes=$('[name=reviewNotes]').value;p.end=p.end?null:Date.now()+p.left*1000;friday()}
}

function settings(){show('Settings & data','<div class="well">Your log stays in this browser. Clearing site data removes it. On a shared device, save a backup and clear your log before leaving.</div>'+btn('Manage subjects','subjects()','BookMarked')+btn('Download full backup (.zip)','backup()','Download')+'<small>Includes personal schoolwork and photos. Keep the file private.</small>'+btn('Restore a backup','restorePick()','Upload')+btn('Export filtered CSV without attachments','csv()','FileText')+btn('Print current view','modal.close();window.print()','Printer')+btn(demo?'Leave sample mode':'Explore sample log','modal.close();sample()','Eye')+btn('Clear all data','clearData()','Trash2','danger'))}
function clearData(){if(confirm('Permanently remove this entire log including all attachments? Back up first.')){data=initial();subject='';reset();page=0;commit('Cleared')}}
function download(blob,name){let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function csv(){let lines=[['Question','Subject','Topic','Source','Error type','Root cause','Correction','Next move','Next retest','Status','Files'],...filtered().map(e=>[e.q,nameOf(e.subject),e.topic,e.source,e.type,e.root,e.fix,e.move,due(e),state(e),e.files.map(f=>f.name).join('; ')])];download(new Blob(['\ufeff'+lines.map(row=>row.map(x=>'"'+(/^\s*[=+@-]/.test(x)?"'":'')+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}),'Error-log.csv')}
const enc=new TextEncoder(),dec=new TextDecoder()
function crc(bytes){let c=-1;for(let x of bytes){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^-1)>>>0}
function header(size,values){let a=new Uint8Array(size),v=new DataView(a.buffer);for(let [pos,x,n] of values)n===2?v.setUint16(pos,x,true):v.setUint32(pos,x,true);return a}
const allFiles=e=>[...e.files,...e.history.map(h=>h.photo).filter(Boolean)]
async function pack(log){
 let copy=structuredClone(log),files=[],offset=0,parts=[],dir=[],dl=0
 for(let e of copy.entries)for(let f of allFiles(e)){f.path='files/'+files.length+(f.blob.type==='application/pdf'?'.pdf':'.jpg');f.mime=f.blob.type;files.push([f.path,f.blob]);delete f.blob}
 files.push(['log.json',new Blob([JSON.stringify({version:1,log:copy})])])
 for(let [name,b] of files){let n=enc.encode(name),c=crc(new Uint8Array(await b.arrayBuffer())),l=b.size,h=header(30,[[0,0x04034b50],[4,20,2],[12,33,2],[14,c],[18,l],[22,l],[26,n.length,2]]),d=header(46,[[0,0x02014b50],[4,20,2],[42,offset]]);d.set(h.slice(4),6);dir.push(d,n);dl+=46+n.length;parts.push(h,n,b);offset+=30+n.length+l}
 return new Blob([...parts,...dir,header(22,[[0,0x06054b50],[8,files.length,2],[10,files.length,2],[12,dl],[16,offset]])],{type:'application/zip'})
}
async function backup(){download(await pack(data),'GRASP-'+today()+'.zip')}
async function unpack(file){
 const check=b=>{if(!b)throw Error('Invalid or damaged GRASP backup.')};check(file.size<1024**3)
 let p=0,m=new Map()
 while(p<file.size){let h=new DataView(await file.slice(p,p+30).arrayBuffer());if(h.getUint32(0,true)===0x02014b50)break;check(h.getUint32(0,true)===0x04034b50&&!h.getUint16(8,true));let size=h.getUint32(18,true),len=h.getUint16(26,true);p+=30;let name=dec.decode(await file.slice(p,p+len).arrayBuffer());p+=len;check(/^(log\.json|files\/\d+\.(pdf|jpg))$/.test(name)&&!m.has(name)&&size<=10485760);let b=file.slice(p,p+size);check(crc(new Uint8Array(await b.arrayBuffer()))===h.getUint32(14,true));m.set(name,b);p+=size}
 let {version,log}=JSON.parse(await m.get('log.json').text());check(version===1);let ids=new Set(),valid=id=>{check(typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)&&!ids.has(id));ids.add(id)}
 for(let s of log.subjects){valid(s.id);check(typeof s.name==='string')}
 for(let e of log.entries){valid(e.id);check(log.subjects.some(s=>s.id===e.subject)&&[0,1,2,3].includes(e.stage)&&e.files.length<=5&&Array.isArray(e.history)&&(!e.dates||e.dates.length===3&&e.dates.every(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d)))));for(let f of allFiles(e)){check(['application/pdf','image/jpeg'].includes(f.mime)&&roles.includes(f.role));let b=m.get(f.path);f.blob=b.slice(0,b.size,f.mime);delete f.path}}
 if(log.review)check([0,1,2].includes(log.review.step)&&Number.isFinite(log.review.left))
 return log
}
function restorePick(){let a=document.createElement('input');a.type='file';a.hidden=true;modal.append(a);a.addEventListener('cancel',()=>a.remove());a.addEventListener('change',()=>setTimeout(()=>a.remove(),2000));a.accept='.zip';a.onchange=async()=>{try{let incoming=await unpack(a.files[0]),unique=incoming.entries.filter(e=>!get(e.id));if(!confirm('Backup contains '+incoming.entries.length+' entries. Import '+unique.length+' new entries and skip matching IDs? Existing entries will stay unchanged.'))return
 let next=structuredClone(data);for(let s of incoming.subjects){let old=next.subjects.find(o=>o.id===s.id||o.name.toLowerCase()===s.name.toLowerCase());if(old){for(let e of unique)if(e.subject===s.id)e.subject=old.id}else next.subjects.push(s)}
 next.entries.push(...unique);next.review??=incoming.review;data=next;subject='';page=0;reset();await commit('Backup restored')}catch(e){alert('Could not read backup. '+e.message)}};a.click()}

function dayOf(stamp){return new Date(stamp).toLocaleDateString('sv-SE',{timeZone:'Asia/Singapore'})}
function period(){return '<label>Logged from<input type="date" value="'+esc(since)+'" onchange="since=this.value;render()"></label><label>Logged to<input type="date" value="'+esc(until)+'" onchange="until=this.value;render()"></label>'}
function trend(list){let rows=list.flatMap(e=>e.history),result='<div class="panel pad stack"><h2 class="title">Independent retests</h2>';for(let i=3;i>=0;i--){let start=plus(today(),-7*i-6),end=plus(start,6),a=rows.filter(h=>h.date>=start&&h.date<=end),n=a.filter(h=>h.rating==='Green').length;result+='<div><div class="between"><b>'+fmt(start)+' – '+fmt(end)+'</b><span>'+(a.length?n+' of '+a.length+' independent':'No retests')+'</span></div><div class="bar"><div style="width:'+(a.length?100*n/a.length:0)+'%"></div></div></div>'}return result+'</div>'}
async function readAnswer(input){answerPhoto=null;if(!input.files.length)return;busy=true;try{answerPhoto={blob:await clean(input.files[0]),role:'My attempt',name:'Working.jpg'};fail('')}catch(e){fail(e.message);input.value=''}finally{busy=false}}

function applyFilter(el){let name=el.getAttribute('aria-label');if(name==='Error type')type=el.value;else if(name==='Status')status=el.value;else sort=el.value;table()}
