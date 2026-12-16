const DB_NAME='carnet-eps-v1', DB_VERSION=3;
let importRows=[], importHeaders=[], importFirstIndex=0, importLastIndex=1, importClassIndex=-1;
let db, state={classes:[],students:[],observations:[],cycles:[],semesters:[],settings:{schoolYear:'2026-2027',cycleCount:5,sessionsPerCycle:9}}, selectedClassId=null, pendingImport=[], activeSession=null;
const $=id=>document.getElementById(id); const uid=()=>crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(16).slice(2)}`;
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;['classes','students','observations','cycles','semesters','settings'].forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:'id'});});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function all(store){return new Promise((resolve,reject)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function put(store,obj){return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(obj);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
function del(store,id){return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
async function load(){
  [state.classes,state.students,state.observations,state.cycles,state.semesters]=await Promise.all(['classes','students','observations','cycles','semesters'].map(all));
  const s=await all('settings');if(s[0])state.settings={...state.settings,...s[0]};render();
}
async function saveSettings(){await put('settings',{id:'main',...state.settings});}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===name));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.view===name));if(name==='classes')renderClasses();if(name==='planning')renderPlanning();}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>showView(t.dataset.view)));document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.goto)));
function render(){renderDashboard();renderClasses();renderPlanning();$('schoolYear').value=state.settings.schoolYear||'';$('cycleCount').value=state.settings.cycleCount;$('sessionsPerCycle').value=state.settings.sessionsPerCycle;}
function renderDashboard(){ $('statClasses').textContent=state.classes.length;$('statStudents').textContent=state.students.length;$('statCycles').textContent=state.cycles.length||state.settings.cycleCount;$('statSessions').textContent=state.cycles.reduce((n,c)=>n+(c.sessions||[]).length,0)||state.settings.cycleCount*state.settings.sessionsPerCycle;const host=$('dashboardClasses');host.className='class-grid';host.innerHTML='';if(!state.classes.length){host.className='empty-state';host.textContent='Aucune classe pour le moment. Ajoute ta première classe pour commencer.';return;}state.classes.forEach(c=>{const b=document.createElement('button');b.className='class-card';b.innerHTML=`<strong>${esc(c.name)}</strong><span>${state.students.filter(s=>s.classId===c.id).length} élève(s) · ${esc(c.year||'Année non précisée')}</span>`;b.onclick=()=>{selectedClassId=c.id;showView('classes');renderClasses();};host.append(b);});}
function surnameInitial(value=''){
  const clean=String(value||'').trim().replace(/\\.$/,'');
  if(!clean)return '';
  return Array.from(clean)[0].toLocaleUpperCase('fr');
}
function studentDisplay(p, classmates=[]){
  const base=`${p.first} ${surnameInitial(p.last)}.`;
  const collisions=classmates.filter(x=>x.first.toLocaleLowerCase('fr')===p.first.toLocaleLowerCase('fr')&&surnameInitial(x.last)===surnameInitial(p.last));
  return collisions.length>1?`${base} · ${collisions.findIndex(x=>x.id===p.id)+1}`:base;
}
function renderClasses(){const list=$('classList');list.innerHTML='';if(!state.classes.length){list.className='class-list empty-state';list.textContent='Aucune classe créée.';}else{list.className='class-list';state.classes.forEach(c=>{const b=document.createElement('button');b.className='class-row'+(selectedClassId===c.id?' selected':'');b.innerHTML=`<span><strong>${esc(c.name)}</strong><small>${state.students.filter(s=>s.classId===c.id).length} élève(s)</small></span><span>›</span>`;b.onclick=()=>{selectedClassId=c.id;renderClasses();};list.append(b);});}const detail=$('classDetail'),c=state.classes.find(x=>x.id===selectedClassId);if(!c){detail.innerHTML='<div class="empty-placeholder"><div class="placeholder-icon">♧</div><h3>Sélectionne une classe</h3><p class="muted">Tu pourras y importer une liste d’élèves ou les ajouter manuellement.</p></div>';return;}const pupils=state.students.filter(s=>s.classId===c.id).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));detail.innerHTML=`<div class="detail-title"><div><p class="eyebrow">CLASSE SÉLECTIONNÉE</p><h3>${esc(c.name)}</h3><p class="muted">${esc(c.year||'Année non précisée')} · ${pupils.length} élève(s)</p></div><button class="mini-btn" id="renameClass">Modifier</button></div><div class="student-actions"><button class="primary" id="addStudent">+ Ajouter un élève</button><label class="secondary file-label">Importer CSV<input type="file" id="csvInput" accept=".csv,text/csv" hidden></label><button class="mini-btn" id="deleteClass">Supprimer la classe</button></div><div class="quick-entry panel-sub">
  <div class="panel-head"><div><h4>Observation rapide</h4><p class="muted">Note individuelle pendant ou après le cours.</p></div></div>
  <form id="quickObservationForm">
    <label>Élève<select id="quickStudent" required><option value="">Choisir un élève</option>${pupils.map(p=>`<option value="${p.id}">${esc(studentDisplay(p,pupils))}</option>`).join('')}</select></label>
    <div class="observation-fields"><label>Catégorie<select id="quickType"><option>Réussite</option><option>Progression</option><option>Point à travailler</option><option>Engagement</option><option>Comportement</option><option>Technique</option><option>Tactique</option><option>Autre</option></select></label><label>Date<input id="quickDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label></div>
    <label>Séance liée (facultatif)<select id="quickSession"><option value="">Aucune séance</option>${state.cycles.flatMap(c=>(c.sessions||[]).map(s=>`<option value="${c.id}|${s.id}">${esc(c.name)} · ${esc(s.title||'Séance')}</option>`)).join('')}</select></label>
    <label>Observation<textarea id="quickText" rows="2" required placeholder="Ex. Réalise les déplacements avec davantage de fluidité…"></textarea></label>
    <div class="quick-actions"><button class="secondary" type="button" id="quickDictate">🎙 Dicter</button><button class="primary" type="submit">Enregistrer</button></div>
    <p class="voice-status muted" id="quickVoiceStatus">La dictée dépend de la prise en charge du navigateur et peut nécessiter une connexion.</p>
  </form>
</div><div class="student-list">${pupils.length?pupils.map(p=>`<div class="student-item"><button class="student-open" data-open-student="${p.id}"><strong>${esc(studentDisplay(p,pupils))}</strong><small>${state.observations.filter(o=>o.studentId===p.id).length} observation(s) · Ouvrir la fiche →</small></button><button class="mini-btn" data-remove-student="${p.id}">Retirer</button></div>`).join(''):'<p class="muted">Aucun élève dans cette classe. Ajoute-les manuellement ou importe un fichier CSV.</p>'}</div>`;
detail.querySelectorAll('[data-open-student]').forEach(b=>b.onclick=()=>openStudentProfile(b.dataset.openStudent));
$('quickObservationForm').onsubmit=async e=>{
  e.preventDefault();
  const studentId=$('quickStudent').value,text=$('quickText').value.trim();
  if(!studentId||!text)return;
  const pupil=state.students.find(x=>x.id===studentId);
  const selectedSession=$('quickSession')?.value||'';
  const [cycleId,sessionId]=selectedSession?selectedSession.split('|'):[ '', '' ];
  const cycle=state.cycles.find(x=>x.id===cycleId);
  const session=cycle?.sessions?.find(x=>x.id===sessionId);
  await put('observations',{id:uid(),studentId,classId:c.id,date:$('quickDate').value||new Date().toISOString().slice(0,10),type:$('quickType').value,text,cycleId:cycle?.id||'',cycleName:cycle?.name||'',sessionId:session?.id||'',sessionName:session?.title||'',createdAt:new Date().toISOString(),source:'quick-entry'});
  await load();
  selectedClassId=c.id;
  renderClasses();
};
$('quickDictate').onclick=()=>startDictation($('quickText'),$('quickVoiceStatus'));
$('addStudent').onclick=()=>openStudent();$('csvInput').onchange=e=>handleCSV(e.target.files[0]);$('deleteClass').onclick=async()=>{if(!confirm(`Supprimer ${c.name} et tous ses élèves ?`))return;for(const p of pupils){for(const o of state.observations.filter(x=>x.studentId===p.id))await del('observations',o.id);await del('students',p.id);}await del('classes',c.id);selectedClassId=null;await load();};$('renameClass').onclick=()=>openClass(c);detail.querySelectorAll('[data-remove-student]').forEach(b=>b.onclick=async()=>{const p=state.students.find(x=>x.id===b.dataset.removeStudent);if(confirm(`Retirer ${studentDisplay(p,pupils)} de cette classe ?`)){for(const o of state.observations.filter(x=>x.studentId===p.id))await del('observations',o.id);await del('students',p.id);await load();}});}
let editingClass=null;function openClass(c=null){editingClass=c;$('classDialogTitle').textContent=c?'Modifier la classe':'Nouvelle classe';$('className').value=c?.name||'';$('classYear').value=c?.year||state.settings.schoolYear||'';$('classDialog').showModal();$('className').focus();}
$('addClassBtn').onclick=$('quickAddClass').onclick=()=>openClass();$('classForm').onsubmit=async e=>{e.preventDefault();const obj={id:editingClass?.id||uid(),name:$('className').value.trim(),year:$('classYear').value.trim()};if(!obj.name)return;await put('classes',obj);selectedClassId=obj.id;$('classDialog').close();await load();};
function openStudent(){ $('studentForm').reset();$('studentDialog').showModal();$('studentLast').focus();}$('saveStudentBtn').onclick=async e=>{e.preventDefault();const last=$('studentLast').value.trim(),first=$('studentFirst').value.trim();if(!last||!first)return;await put('students',{id:uid(),classId:selectedClassId,last,first,createdAt:new Date().toISOString()});$('studentDialog').close();await load();};


function startDictation(target,status){
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){
    status.textContent="La dictée vocale n'est pas disponible dans ce navigateur. Tu peux saisir ton observation au clavier.";
    return;
  }
  if(status.dataset.listening==='true'){
    status.dataset.stopRequested='true';
    status.textContent="Arrêt de la dictée…";
    const active=status._recognition;
    if(active){try{active.stop();}catch(e){}}
    return;
  }

  const recognition=new SpeechRecognition();
  status._recognition=recognition;
  recognition.lang='fr-FR';
  recognition.interimResults=true;
  recognition.continuous=true;
  recognition.maxAlternatives=1;

  const prefix=target.value.trim();
  let finalParts=[];
  let stopped=false;
  const button=target.closest('form')?.querySelector('#quickDictate')||status.parentElement.querySelector('button');

  const renderTranscript=(interimParts=[])=>{
    // Rebuild from the complete result list on every event instead of appending
    // each event: browsers may resend already-finalized results.
    const normalizedFinal=[];
    for(const part of finalParts){
      const value=String(part||'').trim();
      if(!value)continue;
      const previous=normalizedFinal[normalizedFinal.length-1];
      const key=value.toLocaleLowerCase('fr').replace(/\s+/g,' ').replace(/[.,!?;:]+$/,'');
      const previousKey=previous?.toLocaleLowerCase('fr').replace(/\s+/g,' ').replace(/[.,!?;:]+$/,'');
      if(key!==previousKey)normalizedFinal.push(value);
    }
    const interim=interimParts.map(x=>String(x||'').trim()).filter(Boolean);
    target.value=[prefix,normalizedFinal.join(' '),interim.join(' ')].filter(Boolean).join(' ').trim();
  };

  status.textContent="Écoute en cours… Appuie sur « Arrêter la dictée » pour terminer.";
  status.dataset.listening='true';
  status.dataset.stopRequested='false';
  if(button){button.textContent='■ Arrêter la dictée';button.onclick=()=>{status.dataset.stopRequested='true';status.textContent="Arrêt de la dictée…";try{recognition.stop();}catch(e){}};}

  recognition.onresult=e=>{
    finalParts=[];
    const interimParts=[];
    for(let i=0;i<e.results.length;i++){
      const result=e.results[i];
      const transcript=result?.[0]?.transcript||'';
      if(result.isFinal)finalParts.push(transcript);
      else interimParts.push(transcript);
    }
    renderTranscript(interimParts);
  };
  recognition.onerror=e=>{
    const messages={
      'not-allowed':"Autorise l'accès au microphone dans les paramètres du navigateur.",
      'service-not-allowed':"Le service de reconnaissance vocale n'est pas autorisé.",
      'no-speech':"Aucune parole détectée. Tu peux relancer la dictée.",
      'audio-capture':"Aucun microphone n'a été détecté."
    };
    status.textContent=messages[e.error]||`Dictée interrompue (${e.error}).`;
  };
  recognition.onend=()=>{
    stopped=true;
    renderTranscript([]);
    status.dataset.listening='false';
    status._recognition=null;
    status.textContent="Dictée terminée. Relis et corrige le texte avant de l'enregistrer.";
    if(button){button.textContent='🎙 Dicter';button.onclick=()=>startDictation(target,status);}
  };
  try{recognition.start();}
  catch(err){
    status.dataset.listening='false';
    status._recognition=null;
    status.textContent="Impossible de démarrer la dictée. Vérifie l'autorisation du microphone.";
    if(button){button.textContent='🎙 Dicter';button.onclick=()=>startDictation(target,status);}
  }
}

let activeStudentId=null;
function openStudentProfile(studentId){
  activeStudentId=studentId;
  const p=state.students.find(x=>x.id===studentId);
  if(!p)return;
  const c=state.classes.find(x=>x.id===p.classId);
  const records=state.observations.filter(o=>o.studentId===studentId).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||'').localeCompare(a.createdAt||''));
  const detail=$('classDetail');
  detail.innerHTML=`<div class="profile-head"><button class="text-btn" id="backToClass">← Retour à ${esc(c?.name||'la classe')}</button><p class="eyebrow">FICHE INDIVIDUELLE</p><h3>${esc(studentDisplay(p,state.students.filter(x=>x.classId===p.classId)))}</h3><p class="muted">${esc(c?.name||'Classe inconnue')} · ${records.length} observation(s)</p></div>
  <div class="panel-sub"><h4>Ajouter une observation</h4><form id="observationForm">
    <div class="observation-fields"><label>Date<input id="observationDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label><label>Catégorie<select id="observationType"><option value="Réussite">Réussite</option><option value="Progression">Progression</option><option value="Point à travailler">Point à travailler</option><option value="Engagement">Engagement</option><option value="Comportement">Comportement</option><option value="Technique">Technique</option><option value="Tactique">Tactique</option><option value="Autre">Autre</option></select></label></div>
    <label>Observation<textarea id="observationText" rows="3" required placeholder="Décris un fait observé, une réussite ou un axe de progrès…"></textarea></label>
    <label>Cycle (facultatif)<select id="observationCycle"><option value="">Aucun cycle associé</option>${state.cycles.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
    <button class="primary" type="submit">Enregistrer l'observation</button>
  </form></div>
  <div class="profile-history"><div class="panel-head"><h4>Historique des observations</h4></div>${records.length?records.map(o=>`<article class="observation-card"><div class="observation-meta"><strong>${esc(o.type||'Observation')}</strong><span>${formatDate(o.date)}</span></div><p>${esc(o.text)}</p>${o.cycleName?`<small>${esc(o.cycleName)}${o.sessionName?' · '+esc(o.sessionName):''}</small>`:''}<button class="mini-btn" data-delete-observation="${o.id}">Supprimer</button></article>`).join(''):'<p class="muted">Aucune observation pour le moment.</p>'}</div>`;
  $('backToClass').onclick=()=>renderClasses();
  $('observationForm').onsubmit=async e=>{
    e.preventDefault();
    const text=$('observationText').value.trim();if(!text)return;
    const cycle=state.cycles.find(x=>x.id===$('observationCycle').value);
    await put('observations',{id:uid(),studentId, classId:p.classId,date:$('observationDate').value||new Date().toISOString().slice(0,10),type:$('observationType').value,text,cycleId:cycle?.id||'',cycleName:cycle?.name||'',createdAt:new Date().toISOString()});
    await load();openStudentProfile(studentId);
  };
  detail.querySelectorAll('[data-delete-observation]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer cette observation ?')){await del('observations',b.dataset.deleteObservation);await load();openStudentProfile(studentId);}});
}

function parseCSVMatrix(text){
  const source=text.replace(/^\uFEFF/,'');
  const firstLine=source.split(/\r?\n/,1)[0]||'';
  const delimiters=['; ',',','\t'].map(x=>x.trim()).filter(Boolean);
  const delimiter=delimiters.sort((a,b)=>(firstLine.split(b).length-firstLine.split(a).length))[0]||';';
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<source.length;i++){
    const ch=source[i];
    if(ch==='"'&&source[i+1]==='"'&&quoted){cell+='"';i++;}
    else if(ch==='"')quoted=!quoted;
    else if(ch===delimiter&&!quoted){row.push(cell.trim());cell='';}
    else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&source[i+1]==='\n')i++;row.push(cell.trim());if(row.some(v=>v!==''))rows.push(row);row=[];cell='';}
    else cell+=ch;
  }
  row.push(cell.trim());if(row.some(v=>v!==''))rows.push(row);
  return rows;
}
function normalizedHeader(v){return String(v||'').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();}
function handleCSV(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    const matrix=parseCSVMatrix(String(reader.result||''));
    if(!matrix.length){alert('Le fichier CSV est vide.');return;}
    importHeaders=matrix[0];
    const headers=importHeaders.map(normalizedHeader);
    let first=headers.findIndex(x=>['prenom','firstname','first name'].includes(x));
    let last=headers.findIndex(x=>['nom','lastname','surname','last name'].includes(x));
    importClassIndex=headers.findIndex(x=>['classe','class','division','groupe','group'].includes(x));
    const hasHeaders=first>=0||last>=0||importClassIndex>=0;
    importRows=hasHeaders?matrix.slice(1):matrix;
    if(!importRows.length){alert('Aucune ligne d’élève trouvée.');return;}
    if(first<0)first=1;
    if(last<0)last=0;
    importFirstIndex=Math.min(first,Math.max(0,importHeaders.length-1));
    importLastIndex=Math.min(last,Math.max(0,importHeaders.length-1));
    populateImportColumns();
    refreshImportPreview();
    $('importDialog').showModal();
  };
  reader.onerror=()=>alert('Impossible de lire ce fichier CSV.');
  reader.readAsText(file,'UTF-8');
}
function populateImportColumns(){
  const width=Math.max(importHeaders.length,...importRows.map(r=>r.length));
  const options=Array.from({length:width},(_,i)=>`<option value="${i}">${esc(importHeaders[i]||`Colonne ${i+1}`)}</option>`).join('');
  $('importFirstColumn').innerHTML=options;$('importLastColumn').innerHTML=options;
  $('importFirstColumn').value=String(importFirstIndex);$('importLastColumn').value=String(importLastIndex);
  $('importClassColumn').innerHTML='<option value="-1">Aucune — utiliser la classe sélectionnée</option>'+options;
  $('importClassColumn').value=String(importClassIndex);
  $('importFirstColumn').onchange=e=>{importFirstIndex=Number(e.target.value);refreshImportPreview();};
  $('importLastColumn').onchange=e=>{importLastIndex=Number(e.target.value);refreshImportPreview();};
  $('importClassColumn').onchange=e=>{importClassIndex=Number(e.target.value);refreshImportPreview();};
}
function importClassName(row){return importClassIndex>=0?String(row[importClassIndex]||'').trim():'';}
function refreshImportPreview(){
  const seen=new Set();
  const candidates=importRows.map((row,index)=>{
    const first=String(row[importFirstIndex]||'').trim(),fullLast=String(row[importLastIndex]||'').trim(),last=surnameInitial(fullLast);
    const className=importClassName(row)|| (importClassIndex>=0?'Classe non renseignée':(state.classes.find(c=>c.id===selectedClassId)?.name||'Classe sélectionnée'));
    if(!first||!fullLast)return null;
    const targetClass=state.classes.find(c=>c.name.toLocaleLowerCase('fr')===className.toLocaleLowerCase('fr'));
    const existing=targetClass?state.students.filter(s=>s.classId===targetClass.id):[];
    const key=`${className.toLocaleLowerCase('fr')}|${first.toLocaleLowerCase('fr')}|${fullLast.toLocaleLowerCase('fr')}`;
    const conflict=existing.some(s=>s.first.toLocaleLowerCase('fr')===first.toLocaleLowerCase('fr')&&String(s.last).toLocaleLowerCase('fr')===fullLast.toLocaleLowerCase('fr'))||seen.has(key);
    seen.add(key);
    return {index,first,last,fullLast,className,conflict};
  }).filter(Boolean);
  const groups={};candidates.forEach(p=>groups[p.className]=(groups[p.className]||0)+1);
  const groupText=Object.entries(groups).map(([name,count])=>`${name} : ${count} élève(s)`).join(' · ');
  $('importSummary').textContent=`${candidates.length} élève(s) exploitable(s)${Object.keys(groups).length?' · '+Object.keys(groups).length+' classe(s) détectée(s)':''}. ${groupText}`;
  $('importPreview').innerHTML=candidates.map(p=>`<label class="preview-choice"><input type="checkbox" data-import-row="${p.index}" ${p.conflict?'':'checked'}><span>${esc(p.first)} ${esc(p.last)}. <em>${esc(p.className)}</em>${p.conflict?'<small>Correspondance possible : vérifier si doublon ou homonyme</small>':''}</span></label>`).join('');
  $('confirmImportBtn').disabled=candidates.length===0;
}
$('confirmImportBtn').onclick=async e=>{
  e.preventDefault();
  const selected=new Set([...$('importPreview').querySelectorAll('[data-import-row]:checked')].map(x=>Number(x.dataset.importRow)));
  let added=0,created=0,skipped=0;
  const classMap=new Map(state.classes.map(c=>[c.name.toLocaleLowerCase('fr'),c]));
  const known=new Set(state.students.map(s=>`${s.classId}|${s.first.toLocaleLowerCase('fr')}|${String(s.last).toLocaleLowerCase('fr')}`));
  for(let i=0;i<importRows.length;i++){
    if(!selected.has(i))continue;
    const row=importRows[i],first=String(row[importFirstIndex]||'').trim(),last=String(row[importLastIndex]||'').trim();
    if(!first||!last)continue;
    const className=importClassName(row)||(importClassIndex>=0?'':(state.classes.find(c=>c.id===selectedClassId)?.name||''));
    if(!className){skipped++;continue;}
    const classKey=className.toLocaleLowerCase('fr');
    let targetClass=classMap.get(classKey);
    if(!targetClass){
      targetClass={id:uid(),name:className,year:state.settings.schoolYear||''};
      await put('classes',targetClass);classMap.set(classKey,targetClass);created++;
    }
    const key=`${targetClass.id}|${first.toLocaleLowerCase('fr')}|${last.toLocaleLowerCase('fr')}`;
    if(known.has(key)){skipped++;continue;}
    await put('students',{id:uid(),classId:targetClass.id,first,last,createdAt:new Date().toISOString()});known.add(key);added++;
  }
  const classNames=[...new Set(importRows.filter((_,i)=>selected.has(i)).map(row=>importClassName(row)||(importClassIndex>=0?'':(state.classes.find(c=>c.id===selectedClassId)?.name||''))).filter(Boolean))];
  const firstClass=classNames.length===1?classMap.get(classNames[0].toLocaleLowerCase('fr')):null;
  selectedClassId=firstClass?.id||selectedClassId;
  $('importDialog').close();$('backupStatus').textContent=`${created} classe(s) créée(s), ${added} élève(s) importé(s), ${skipped} doublon(s)/ligne(s) ignoré(s).`;await load();
};
function renderPlanning(){const cycles=$('cycleList');cycles.innerHTML='';if(!state.cycles.length){cycles.className='empty-state';cycles.textContent='Aucun cycle créé. Tu peux ajouter tes cycles manuellement ou créer les cycles par défaut.';}else{cycles.className='cycle-list';state.cycles.forEach(c=>{const el=document.createElement('div');el.className='cycle-item';el.innerHTML=`<div class="cycle-top"><strong>${esc(c.name)}</strong><span><button class="mini-btn" data-add-session="${c.id}">+ Séance</button> <button class="mini-btn" data-delete-cycle="${c.id}">Supprimer</button></span></div><div class="session-list">${(c.sessions||[]).map((s,i)=>`<button class="session-row" data-session="${c.id}|${s.id}"><span>${s.date?new Date(s.date+'T12:00:00').toLocaleDateString('fr-FR')+' · ':''}${esc(s.title||`Séance ${i+1}`)}</span><small>${s.summary?'Résumé renseigné':'Ajouter un résumé'}　›</small></button>`).join('')||'<p class="muted">Aucune séance.</p>'}</div>`;cycles.append(el);});cycles.querySelectorAll('[data-add-session]').forEach(b=>b.onclick=()=>openSession(b.dataset.addSession));cycles.querySelectorAll('[data-delete-cycle]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce cycle et ses séances ?')){await del('cycles',b.dataset.deleteCycle);await load();}});cycles.querySelectorAll('[data-session]').forEach(b=>b.onclick=()=>{const [cid,sid]=b.dataset.session.split('|');openSession(cid,sid);});}
const sem=$('semesterList');sem.innerHTML='';if(!state.semesters.length){sem.className='empty-state';sem.textContent='Aucun semestre défini.';}else{sem.className='semester-list';state.semesters.forEach(s=>{const d=document.createElement('div');d.className='semester-item';d.innerHTML=`<div class="cycle-top"><strong>${esc(s.name)}</strong><button class="mini-btn" data-delete-sem="${s.id}">Supprimer</button></div><p class="muted">${formatDate(s.start)} → ${formatDate(s.end)}</p>`;sem.append(d);});sem.querySelectorAll('[data-delete-sem]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce semestre ?')){await del('semesters',b.dataset.deleteSem);await load();}});}}
$('savePlanning').onclick=async()=>{state.settings.schoolYear=$('schoolYear').value.trim();state.settings.cycleCount=Math.max(1,Number($('cycleCount').value)||5);state.settings.sessionsPerCycle=Math.max(1,Number($('sessionsPerCycle').value)||9);await saveSettings();if(!state.cycles.length&&confirm(`Créer ${state.settings.cycleCount} cycles et ${state.settings.sessionsPerCycle} séances par cycle ?`)){for(let i=1;i<=state.settings.cycleCount;i++){const sessions=Array.from({length:state.settings.sessionsPerCycle},(_,j)=>({id:uid(),title:`Séance ${j+1}`,date:'',summary:''}));await put('cycles',{id:uid(),name:`Cycle ${i}`,sessions});}}await load();};
$('addCycleBtn').onclick=()=>{$('cycleForm').reset();$('cycleSessions').value=state.settings.sessionsPerCycle;$('cycleDialog').showModal();};$('saveCycleBtn').onclick=async e=>{e.preventDefault();const name=$('cycleName').value.trim(),n=Math.max(1,Math.min(30,Number($('cycleSessions').value)||9));if(!name)return;await put('cycles',{id:uid(),name,sessions:Array.from({length:n},(_,i)=>({id:uid(),title:`Séance ${i+1}`,date:'',summary:''}))});$('cycleDialog').close();await load();};
function openSession(cid,sid=null){const c=state.cycles.find(x=>x.id===cid);const s=c.sessions.find(x=>x.id===sid)||{id:uid(),title:`Séance ${c.sessions.length+1}`,date:'',summary:''};activeSession={cid,sid:sid||s.id};$('sessionDialogTitle').textContent=`${c.name} · séance`; $('sessionDate').value=s.date||'';$('sessionTitle').value=s.title||'';$('sessionSummary').value=s.summary||'';$('sessionDialog').showModal();}$('saveSessionBtn').onclick=async e=>{e.preventDefault();const c=state.cycles.find(x=>x.id===activeSession.cid);let s=c.sessions.find(x=>x.id===activeSession.sid);if(!s){s={id:activeSession.sid};c.sessions.push(s);}Object.assign(s,{date:$('sessionDate').value,title:$('sessionTitle').value.trim(),summary:$('sessionSummary').value.trim()});await put('cycles',c);$('sessionDialog').close();await load();};
$('addSemesterBtn').onclick=()=>{$('semesterForm').reset();$('semesterDialog').showModal();};$('saveSemesterBtn').onclick=async e=>{e.preventDefault();const start=$('semesterStart').value,end=$('semesterEnd').value;if(!start||!end||end<start){alert('Vérifie les dates du semestre.');return;}await put('semesters',{id:uid(),name:$('semesterName').value.trim(),start,end});$('semesterDialog').close();await load();};
function formatDate(v){return v?new Date(v+'T12:00:00').toLocaleDateString('fr-FR'):'Date non définie';}function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('exportBtn').onclick=async()=>{const data={app:'Carnet EPS',version:2,exportedAt:new Date().toISOString(),classes:state.classes,students:state.students,observations:state.observations,cycles:state.cycles,semesters:state.semesters,settings:state.settings};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`carnet-eps-sauvegarde-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);$('backupStatus').textContent='Sauvegarde exportée.';};
$('restoreInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(data.app!=='Carnet EPS'||!Array.isArray(data.classes)||!Array.isArray(data.students))throw Error('Fichier non reconnu');if(!confirm('La restauration remplacera les données présentes sur cet appareil. Continuer ?'))return;for(const store of ['classes','students','observations','cycles','semesters','settings']){const tx=db.transaction(store,'readwrite');tx.objectStore(store).clear();await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});}for(const [store,items] of Object.entries({classes:data.classes,students:data.students,observations:data.observations||[],cycles:data.cycles||[],semesters:data.semesters||[]}))for(const item of items)await put(store,item);state.settings=data.settings||state.settings;await saveSettings();await load();$('backupStatus').textContent='Sauvegarde restaurée.';}catch(err){alert('Impossible de restaurer ce fichier : '+err.message);}e.target.value='';};
$('resetBtn').onclick=async()=>{if(!confirm('Effacer définitivement toutes les données de Carnet EPS sur cet appareil ?'))return;if(!confirm('Dernière confirmation : cette action est irréversible sans sauvegarde.'))return;for(const store of ['classes','students','observations','cycles','semesters','settings']){const tx=db.transaction(store,'readwrite');tx.objectStore(store).clear();await new Promise(res=>tx.oncomplete=res);}state={classes:[],students:[],observations:[],cycles:[],semesters:[],settings:{schoolYear:'2026-2027',cycleCount:5,sessionsPerCycle:9}};selectedClassId=null;await load();$('backupStatus').textContent='Toutes les données ont été effacées.';};
let installPrompt;$('installBtn').hidden=true;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').hidden=false;});$('installBtn').onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').hidden=true;};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
(async()=>{try{db=await openDB();await load();}catch(e){alert('Le stockage local ne peut pas être initialisé dans ce navigateur.');console.error(e);}})();
