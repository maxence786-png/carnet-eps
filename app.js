const DB_NAME='carnet-eps-v1', DB_VERSION=10;
let importRows=[], importHeaders=[], importFirstIndex=0, importLastIndex=1, importClassIndex=-1;
let db, state={classes:[],students:[],observations:[],cycles:[],semesters:[],followups:[],evaluations:[],schoolResults:[],disciplineRecords:[],parentMessages:[],cahierEntries:[],calendarEvents:[],classMeetings:[],classAppreciations:[],classDocs:[],settings:{schoolYear:'2026-2027',cycleCount:5,sessionsPerCycle:9}}, selectedClassId=null, pendingImport=[], activeSession=null;
const $=id=>document.getElementById(id); const uid=()=>crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(16).slice(2)}`;
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;['classes','students','observations','cycles','semesters','settings','followups','evaluations','schoolResults','disciplineRecords','parentMessages','cahierEntries','calendarEvents','classMeetings','classAppreciations','classDocs'].forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:'id'});});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function all(store){return new Promise((resolve,reject)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function put(store,obj){return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(obj);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
function del(store,id){return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
async function load(){
  [state.classes,state.students,state.observations,state.cycles,state.semesters,state.followups,state.evaluations,state.schoolResults,state.disciplineRecords,state.parentMessages,state.cahierEntries,state.calendarEvents,state.classMeetings,state.classAppreciations,state.classDocs]=await Promise.all(['classes','students','observations','cycles','semesters','followups','evaluations','schoolResults','disciplineRecords','parentMessages','cahierEntries','calendarEvents','classMeetings','classAppreciations','classDocs'].map(all));
  const s=await all('settings');if(s[0])state.settings={...state.settings,...s[0]};render();
}
async function saveSettings(){await put('settings',{id:'main',...state.settings});}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===name));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.view===name));if(name==='classes')renderClasses();if(name==='planning')renderPlanning();if(name==='followups')renderFollowups();if(name==='evaluations')renderEvaluations();if(name==='school')renderSchoolResults();if(name==='discipline'&&typeof renderDiscipline==='function')renderDiscipline();if(name==='parentMessages'&&typeof renderParentMessages==='function')renderParentMessages();if(name==='classMain'&&typeof renderClassMain==='function')renderClassMain();}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>showView(t.dataset.view)));
if($('classSearch'))$('classSearch').addEventListener('input',()=>renderClasses());if($('globalSearch'))$('globalSearch').addEventListener('input',renderGlobalSearch);if($('progressClassFilter'))$('progressClassFilter').addEventListener('change',renderProgressOverview);document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.goto)));
function render(){renderDashboard();if(typeof renderDiscipline==='function')renderDiscipline();renderHomeCapture();renderClasses();renderPlanning();renderFollowups();renderEvaluations();renderSchoolResults();if(typeof renderClassMain==='function')renderClassMain();$('schoolYear').value=state.settings.schoolYear||'';$('cycleCount').value=state.settings.cycleCount;$('sessionsPerCycle').value=state.settings.sessionsPerCycle;}
function renderDashboard(){ $('statClasses').textContent=state.classes.length;$('statStudents').textContent=state.students.length;$('statCycles').textContent=state.cycles.length||state.settings.cycleCount;$('statSessions').textContent=state.cycles.reduce((n,c)=>n+(c.sessions||[]).length,0)||state.settings.cycleCount*state.settings.sessionsPerCycle;const host=$('dashboardClasses');host.className='class-grid';host.innerHTML='';if(!state.classes.length){host.className='empty-state';host.textContent='Aucune classe pour le moment. Ajoute ta première classe pour commencer.';renderDashboardInsights();renderProgressOverview();return;}state.classes.forEach(c=>{const b=document.createElement('button');b.className='class-card';b.innerHTML=`<strong>${esc(c.name)}</strong><span>${state.students.filter(s=>s.classId===c.id).length} élève(s) · ${esc(c.year||'Année non précisée')}</span>`;b.onclick=()=>{selectedClassId=c.id;showView('classes');renderClasses();};host.append(b);});renderDashboardInsights();renderProgressOverview();}


function renderProgressOverview(){
  const host=$('dashboardProgress');if(!host)return;
  const filter=$('progressClassFilter');
  const previous=filter?.value||'';
  if(filter){filter.innerHTML='<option value="">Toutes les classes</option>'+state.classes.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');filter.value=state.classes.some(c=>c.id===previous)?previous:'';}
  const classId=filter?.value||'';
  const cycles=state.cycles.filter(c=>!classId||!c.classId||c.classId===classId);
  if(!cycles.length){host.innerHTML='<p class="muted">Aucun cycle correspondant. Crée un cycle dans Programmation pour commencer le suivi.</p>';return;}
  host.innerHTML=cycles.map(c=>{
    const sessions=c.sessions||[];
    const prepared=sessions.filter(se=>String(se.objectives||'').trim()||String(se.situations||'').trim()||String(se.summary||'').trim()||String(se.material||'').trim()).length;
    const documented=sessions.filter(se=>state.observations.some(o=>o.sessionId===se.id)||String(se.summary||'').trim()).length;
    const evals=state.evaluations.filter(e=>e.cycleId===c.id);
    const resultCount=evals.reduce((n,e)=>n+(e.results||[]).length,0);
    const linkedClass=state.classes.find(x=>x.id===c.classId);
    const pct=sessions.length?Math.round(prepared.length/sessions.length*100):0;
    return `<article class="progress-cycle"><div class="progress-cycle-head"><div><strong>${esc(c.name)}</strong><small>${esc(c.activity||'APSA non précisée')}${linkedClass?' · '+esc(linkedClass.name):' · Toutes classes'}</small></div><span class="progress-percent">${pct}%</span></div><div class="progress-track" role="progressbar" aria-label="Séances préparées pour ${esc(c.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div><div class="progress-metrics"><span><b>${prepared}/${sessions.length}</b> séances préparées</span><span><b>${documented}</b> avec bilan/observations</span><span><b>${evals.length}</b> évaluation(s) · <b>${resultCount}</b> résultat(s)</span></div></article>`;
  }).join('');
}

function openDashboardStudent(studentId){
  const pupil=state.students.find(x=>x.id===studentId);if(!pupil)return;
  selectedClassId=pupil.classId;showView('classes');renderClasses();openStudentProfile(studentId);
}
function renderDashboardInsights(){
  const today=new Date().toISOString().slice(0,10);
  const followHost=$('dashboardFollowups'),recentHost=$('dashboardRecent');
  if(followHost){
    const active=state.followups.filter(f=>(f.start||'')<=today&&(f.end||'')>=today).sort((a,b)=>(a.end||'').localeCompare(b.end||''));
    followHost.innerHTML=active.length?active.slice(0,5).map(f=>{
      const p=state.students.find(x=>x.id===f.studentId),c=state.classes.find(x=>x.id===f.classId);
      const name=p?studentDisplay(p,state.students.filter(x=>x.classId===p.classId)):'Élève indisponible';
      return `<button class="dashboard-row" data-followup-open="${esc(f.id)}"><span><strong>${esc(name)}</strong><small>${esc(c?.name||'Classe')} · Jusqu’au ${formatDate(f.end)}</small></span><span class="row-arrow">›</span></button>`;
    }).join(''):'<p class="muted">Aucune fiche active cette semaine.</p>';
    followHost.querySelectorAll('[data-followup-open]').forEach(b=>b.onclick=()=>{showView('followups');openFollowup(b.dataset.followupOpen);});
  }
  if(recentHost){
    const recent=[...state.observations].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,5);
    recentHost.innerHTML=recent.length?recent.map(o=>{
      const p=state.students.find(x=>x.id===o.studentId),c=state.classes.find(x=>x.id===(o.classId||p?.classId));
      const label=p?studentDisplay(p,state.students.filter(x=>x.classId===p.classId)):(o.type==='Bilan collectif'?'Bilan collectif':'Observation de classe');
      return `<button class="dashboard-row" ${p?`data-recent-student="${esc(p.id)}"`:''}><span><strong>${esc(label)} · ${esc(c?.name||'Classe')}</strong><small>${esc(o.type||'Observation')} · ${formatDate(o.date)} · ${esc((o.text||'').slice(0,92))}${(o.text||'').length>92?'…':''}</small></span><span class="row-arrow">›</span></button>`;
    }).join(''):'<p class="muted">Aucune observation enregistrée pour le moment.</p>';
    recentHost.querySelectorAll('[data-recent-student]').forEach(b=>b.onclick=()=>openDashboardStudent(b.dataset.recentStudent));
  }
  renderGlobalSearch();
}
function renderGlobalSearch(){
  const input=$('globalSearch'),host=$('globalSearchResults');if(!input||!host)return;
  const q=(input.value||'').trim().toLocaleLowerCase('fr');
  if(!q){host.innerHTML='<p class="muted">Commence à saisir pour rechercher.</p>';return;}
  const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
  const classes=state.classes.filter(c=>norm(c.name).includes(norm(q))).slice(0,5);
  const pupils=state.students.filter(p=>{
    const c=state.classes.find(x=>x.id===p.classId);
    return norm(`${p.first} ${p.last} ${c?.name||''}`).includes(norm(q));
  }).slice(0,8);
  const items=[];
  classes.forEach(c=>items.push(`<button class="dashboard-row" data-search-class="${esc(c.id)}"><span><strong>Classe · ${esc(c.name)}</strong><small>${state.students.filter(p=>p.classId===c.id).length} élève(s)</small></span><span class="row-arrow">›</span></button>`));
  pupils.forEach(p=>{const classmates=state.students.filter(x=>x.classId===p.classId),c=state.classes.find(x=>x.id===p.classId);items.push(`<button class="dashboard-row" data-search-student="${esc(p.id)}"><span><strong>${esc(studentDisplay(p,classmates))}</strong><small>${esc(c?.name||'Classe non précisée')}</small></span><span class="row-arrow">›</span></button>`);});
  host.innerHTML=items.length?items.join(''):'<p class="muted">Aucun résultat. Essaie un autre prénom ou nom de classe.</p>';
  host.querySelectorAll('[data-search-class]').forEach(b=>b.onclick=()=>{selectedClassId=b.dataset.searchClass;showView('classes');renderClasses();});
  host.querySelectorAll('[data-search-student]').forEach(b=>b.onclick=()=>openDashboardStudent(b.dataset.searchStudent));
}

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
function renderHomeCapture(){
  const host=$('homeCapture');if(!host)return;
  const classOptions=state.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const sessions=state.cycles.flatMap(cy=>(cy.sessions||[]).map(se=>`<option value="${cy.id}|${se.id}">${esc(cy.name)} · ${esc(se.title||'Séance')}</option>`)).join('');
  host.innerHTML=`<div class="home-capture-fields"><label>Classe<select id="homeCaptureClass"><option value="">Détection automatique depuis la dictée</option>${classOptions}</select></label><label>Date<input id="homeCaptureDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label><label>Séance (facultatif)<select id="homeCaptureSession"><option value="">Aucune séance</option>${sessions}</select></label></div>
  <label>Compte rendu (texte ou dictée)<textarea id="homeCaptureText" rows="4" placeholder="Ex. 5B, séance 3 : Lucas progresse dans ses déplacements. Emma doit être plus attentive. Le groupe a bien respecté les règles…"></textarea></label>
  <label>Bilan collectif (facultatif)<textarea id="homeCaptureCollective" rows="2" placeholder="Ambiance générale, réussite collective, points à retravailler…"></textarea></label>
  <div class="quick-actions"><button type="button" class="secondary" id="homeCaptureDictate">🎙 Dicter le compte rendu</button><button type="button" class="primary" id="homeCaptureAnalyze">Analyser et préparer</button></div><p class="voice-status muted" id="homeCaptureStatus">Aucune donnée ne sera enregistrée sans ta validation.</p><div id="homeCaptureReview"></div>`;
  const capture=$('homeCaptureText'),status=$('homeCaptureStatus'),review=$('homeCaptureReview');
  $('homeCaptureDictate').onclick=()=>startDictation(capture,status);
  $('homeCaptureAnalyze').onclick=()=>{
    const raw=capture.value.trim();if(!raw&&!$('homeCaptureCollective').value.trim()){status.textContent='Saisis ou dicte un compte rendu, ou renseigne le bilan collectif.';return;}
    let chosen=state.classes.find(c=>c.id===$('homeCaptureClass').value), detected=false;
    if(!chosen&&raw){const norm=normalizeSpeechName(raw);const hits=state.classes.filter(c=>{const n=normalizeSpeechName(c.name);return n&&new RegExp(`(^| )${n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?= |$)`).test(norm);});
      if(hits.length===1){chosen=hits[0];detected=true;}else if(hits.length>1){status.textContent='Plusieurs classes semblent correspondre. Choisis explicitement la bonne classe.';return;}}
    if(!chosen){status.textContent='Impossible d’identifier la classe avec certitude. Sélectionne-la dans la liste avant de continuer.';return;}
    const pupils=state.students.filter(p=>p.classId===chosen.id);if(!pupils.length){status.textContent='Cette classe ne contient aucun élève. Ajoute ou importe d’abord sa liste.';return;}
    const classPrefix=new RegExp('^\\s*'+chosen.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:\\s*[,;:]\\s*(?:séance\\s*\\d+)?\\s*)?','i');
    const analysisText=raw.replace(classPrefix,'').trim();
    const matches=findNamedStudents(analysisText,pupils),drafts=[];
    if(matches.length){
      matches.forEach((m,i)=>{const next=matches[i+1]?.start??analysisText.length;const pupil=pupils.find(p=>p.id===m.studentId);const segment=analysisText.slice(m.start,next).replace(new RegExp('^'+pupil.first.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),'').trim().replace(/^[,;:. -]+/,'');if(segment)drafts.push({text:segment,studentId:m.ambiguous?'':m.studentId,type:guessObservationType(segment),ambiguous:m.ambiguous});});
    }else if(analysisText){drafts.push({text:analysisText,studentId:'',type:'Autre',unmatched:true});}
    const collective=$('homeCaptureCollective').value.trim();
    review.innerHTML=`<h4>Vérification — ${esc(chosen.name)}</h4><p class="muted">${detected?'Classe détectée automatiquement.':'Classe sélectionnée.'} Vérifie les propositions et attribue manuellement toute observation non reconnue. Rien n’est encore enregistré.</p>`;
    const cards=[];
    drafts.forEach(d=>{
      const card=document.createElement('div');card.className='capture-draft';
      const select=document.createElement('select');select.innerHTML='<option value="">À attribuer manuellement</option>'+pupils.map(p=>`<option value="${p.id}">${esc(studentDisplay(p,pupils))}</option>`).join('');select.value=d.studentId;
      const type=document.createElement('select');['Réussite','Progression','Point à travailler','Engagement','Comportement','Technique','Tactique','Autre'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;type.append(o);});type.value=d.type;
      const area=document.createElement('textarea');area.rows=2;area.value=d.text;
      const lab=document.createElement('label');lab.textContent=d.ambiguous?'Prénom ambigu : choisis le bon élève':d.unmatched?'Élève non identifié : attribution obligatoire':'Élève';lab.append(select);
      const tl=document.createElement('label');tl.textContent='Catégorie';tl.append(type);const al=document.createElement('label');al.textContent='Observation';al.append(area);card.append(lab,tl,al);review.append(card);cards.push({select,type,area});
    });
    const collectiveWrap=document.createElement('div');collectiveWrap.className='capture-draft';const collectiveTitle=document.createElement('strong');collectiveTitle.textContent='Bilan collectif';const collectiveArea=document.createElement('textarea');collectiveArea.rows=3;collectiveArea.value=collective;collectiveArea.placeholder='Bilan général de la classe…';collectiveWrap.append(collectiveTitle,collectiveArea);review.append(collectiveWrap);
    const save=document.createElement('button');save.type='button';save.className='primary';save.textContent='Valider et enregistrer';save.onclick=async()=>{
      const invalid=cards.some(x=>x.area.value.trim()&&!x.select.value);if(invalid){status.textContent='Attribue chaque observation individuelle à un élève avant de valider, ou efface la proposition qui ne convient pas.';return;}
      const date=$('homeCaptureDate').value||new Date().toISOString().slice(0,10),sessionValue=$('homeCaptureSession').value;
      for(const d of cards){if(d.area.value.trim())await saveClassObservation(chosen,d.select.value,d.area.value.trim(),date,sessionValue,d.type.value);}
      if(collectiveArea.value.trim())await saveCollectiveObservation(chosen,collectiveArea.value.trim(),date,sessionValue);
      const count=cards.filter(d=>d.area.value.trim()).length+(collectiveArea.value.trim()?1:0);capture.value='';$('homeCaptureCollective').value='';review.innerHTML='';status.textContent=`${count} élément(s) enregistré(s) pour ${chosen.name}.`;await load();
    };
    review.append(save);status.textContent=`${drafts.length} proposition(s) individuelle(s) et un bilan collectif à vérifier.`;
  };
}
async function saveCollectiveObservation(c,text,date,sessionValue){
  const [cycleId,sessionId]=sessionValue?sessionValue.split('|'):['',''];const cycle=state.cycles.find(x=>x.id===cycleId),session=cycle?.sessions?.find(x=>x.id===sessionId);
  await put('observations',{id:uid(),studentId:'',classId:c.id,date:date||new Date().toISOString().slice(0,10),type:'Bilan collectif',text,cycleId:cycle?.id||'',cycleName:cycle?.name||'',sessionId:session?.id||'',sessionName:session?.title||'',createdAt:new Date().toISOString(),source:'home-capture-collective'});
}

function renderClasses(){const list=$('classList');list.innerHTML='';const search=($('classSearch')?.value||'').trim().toLocaleLowerCase('fr');if(!state.classes.length){list.className='class-list empty-state';list.textContent='Aucune classe créée.';}else{list.className='class-list';const visible=state.classes.filter(c=>c.name.toLocaleLowerCase('fr').includes(search));if(!visible.length){list.className='empty-state';list.textContent='Aucune classe ne correspond à cette recherche.';}visible.forEach(c=>{const b=document.createElement('button');b.className='class-row'+(selectedClassId===c.id?' selected':'');b.innerHTML=`<span><strong>${esc(c.name)}</strong><small>${state.students.filter(s=>s.classId===c.id).length} élève(s)</small></span><span>›</span>`;b.onclick=()=>{selectedClassId=c.id;renderClasses();};list.append(b);});}const detail=$('classDetail'),c=state.classes.find(x=>x.id===selectedClassId);if(!c){detail.innerHTML='<div class="empty-placeholder"><div class="placeholder-icon">♧</div><h3>Sélectionne une classe</h3><p class="muted">Tu pourras y importer une liste d’élèves ou les ajouter manuellement.</p></div>';return;}const pupils=state.students.filter(s=>s.classId===c.id).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));detail.innerHTML=`<div class="detail-title"><div><p class="eyebrow">CLASSE SÉLECTIONNÉE</p><h3>${esc(c.name)}</h3><p class="muted">${esc(c.year||'Année non précisée')} · ${pupils.length} élève(s)</p></div><button class="mini-btn" id="renameClass">Modifier</button></div><div class="student-actions"><button class="primary" id="addStudent">+ Ajouter un élève</button><label class="secondary file-label">Importer CSV<input type="file" id="csvInput" accept=".csv,text/csv" hidden></label><button class="mini-btn" id="deleteClass">Supprimer la classe</button></div><div class="quick-entry panel-sub">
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
renderClassCaptureTools(c,pupils,detail);
$('addStudent').onclick=()=>openStudent();$('csvInput').onchange=e=>handleCSV(e.target.files[0]);$('deleteClass').onclick=async()=>{if(!confirm(`Supprimer ${c.name} et tous ses élèves ?`))return;for(const p of pupils){for(const o of state.observations.filter(x=>x.studentId===p.id))await del('observations',o.id);for(const store of ['classMeetings','classAppreciations','classDocs'])for(const item of state[store].filter(x=>x.studentId===p.id))await del(store,item.id);await del('students',p.id);}for(const store of ['classMeetings','classAppreciations','classDocs'])for(const item of state[store].filter(x=>x.classId===c.id))await del(store,item.id);await del('classes',c.id);selectedClassId=null;await load();};$('renameClass').onclick=()=>openClass(c);detail.querySelectorAll('[data-remove-student]').forEach(b=>b.onclick=async()=>{const p=state.students.find(x=>x.id===b.dataset.removeStudent);if(confirm(`Retirer ${studentDisplay(p,pupils)} de cette classe ?`)){for(const o of state.observations.filter(x=>x.studentId===p.id))await del('observations',o.id);for(const store of ['classMeetings','classAppreciations','classDocs'])for(const item of state[store].filter(x=>x.studentId===p.id))await del(store,item.id);await del('students',p.id);await load();}});}

function guessObservationType(text){
  const t=String(text||'').toLocaleLowerCase('fr');
  if(/respect|règle|cadre|écoute|interrompt|attitude|comportement|calme|conflit/.test(t))return 'Comportement';
  if(/attentif|attention|concentr|dispers|consigne|écoute/.test(t))return 'Point à travailler';
  if(/progrès|progresse|réussi|réussite|maîtrise|amélior|bravo|effort/.test(t))return 'Progression';
  if(/participe|participation|engag|investi|motivé/.test(t))return 'Engagement';
  if(/technique|placement|geste|coordination/.test(t))return 'Technique';
  if(/tactique|stratég|choix de jeu/.test(t))return 'Tactique';
  return 'Autre';
}
function normalizeSpeechName(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function findNamedStudents(text,pupils){
  const normalized=normalizeSpeechName(text), matches=[];
  pupils.forEach(p=>{
    const full=normalizeSpeechName(`${p.first} ${p.last}`);
    const first=normalizeSpeechName(p.first);
    [full,first].filter(Boolean).forEach(name=>{
      const re=new RegExp(`(^| )(${name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})(?= |$)`,'g');
      let m;while((m=re.exec(normalized))!==null){
        const start=m.index+(m[1]?m[1].length:0);
        matches.push({start,end:start+m[2].length,studentId:p.id,matched:name,ambiguous:pupils.filter(x=>normalizeSpeechName(x.first)===first).length>1&&name===first});
      }
    });
  });
  matches.sort((a,b)=>a.start-b.start||(b.end-b.start)-(a.end-a.start));
  const chosen=[];
  matches.forEach(m=>{if(!chosen.some(x=>m.start<x.end&&m.end>x.start))chosen.push(m);});
  return chosen;
}
function renderClassCaptureTools(c,pupils,detail){
  const panel=document.createElement('section');panel.className='panel-sub class-capture';
  panel.innerHTML=`<div class="panel-head"><div><h4>Dictée de classe et classement automatique</h4><p class="muted">Parle naturellement en citant les prénoms. Les propositions seront vérifiées avant enregistrement.</p></div></div>
  <label>Dictée générale<textarea id="classCaptureText" rows="3" placeholder="Ex. Lucas a bien respecté les consignes. Emma doit rester davantage concentrée…"></textarea></label>
  <div class="observation-fields"><label>Date<input id="classCaptureDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label><label>Séance (facultatif)<select id="classCaptureSession"><option value="">Aucune séance</option>${state.cycles.flatMap(cy=>(cy.sessions||[]).map(s=>`<option value="${cy.id}|${s.id}">${esc(cy.name)} · ${esc(s.title||'Séance')}</option>`)).join('')}</select></label></div>
  <div class="quick-actions"><button type="button" class="secondary" id="classCaptureDictate">🎙 Dicter la classe</button><button type="button" class="primary" id="classCaptureAnalyze">Analyser et répartir</button></div>
  <p class="voice-status muted" id="classCaptureStatus">Aucune observation n'est enregistrée avant ta validation.</p>
  <div id="classCaptureReview"></div>
  <div class="roster-capture"><h4>Notes individuelles rapides</h4><p class="muted">Tu peux aussi dicter ou écrire directement à côté de chaque élève.</p><div id="rosterCaptureRows"></div></div>`;
  detail.append(panel);
  const rows=panel.querySelector('#rosterCaptureRows');
  pupils.forEach(p=>{
    const row=document.createElement('div');row.className='roster-note-row';
    const name=document.createElement('strong');name.textContent=studentDisplay(p,pupils);
    const area=document.createElement('textarea');area.rows=2;area.placeholder='Observation pour cet élève…';area.id=`rosterNote_${p.id}`;
    const actions=document.createElement('div');actions.className='quick-actions';
    const mic=document.createElement('button');mic.type='button';mic.className='secondary';mic.textContent='🎙 Dicter';
    const status=document.createElement('span');status.className='voice-status muted';status.textContent='';
    mic.onclick=()=>startDictation(area,status);
    const save=document.createElement('button');save.type='button';save.className='mini-btn';save.textContent='Enregistrer';
    save.onclick=async()=>{
      const text=area.value.trim();if(!text){status.textContent='Saisis une observation avant de l’enregistrer.';return;}
      await saveClassObservation(c,p.id,text,$('classCaptureDate').value,$('classCaptureSession').value,guessObservationType(text));
      area.value='';status.textContent='Observation enregistrée.';await load();selectedClassId=c.id;renderClasses();
    };
    actions.append(mic,save,status);row.append(name,area,actions);rows.append(row);
  });
  const capture=$('classCaptureText'),status=$('classCaptureStatus'),review=$('classCaptureReview');
  $('classCaptureDictate').onclick=()=>startDictation(capture,status);
  $('classCaptureAnalyze').onclick=()=>{
    const raw=capture.value.trim();if(!raw){status.textContent='Dicte ou saisis d’abord une observation.';return;}
    const matches=findNamedStudents(raw,pupils), drafts=[];
    if(!matches.length)drafts.push({text:raw,studentId:'',type:guessObservationType(raw)});
    else{
      if(matches[0].start>0){const lead=raw.slice(0,matches[0].start).trim();if(lead)drafts.push({text:lead,studentId:'',type:guessObservationType(lead)});}
      matches.forEach((m,i)=>{
        const next=matches[i+1]?.start??raw.length;
        const segment=raw.slice(m.start,next).replace(new RegExp('^'+pupils.find(p=>p.id===m.studentId).first,'i'),'').trim().replace(/^[,;:. -]+/,'');
        if(segment)drafts.push({text:segment,studentId:m.ambiguous?'':m.studentId,type:guessObservationType(segment),ambiguous:m.ambiguous});
      });
    }
    review.innerHTML='<h4>Vérification avant enregistrement</h4><p class="muted">Vérifie chaque élève, chaque catégorie et le texte proposé.</p>';
    drafts.forEach((d,i)=>{
      const card=document.createElement('div');card.className='capture-draft';
      const select=document.createElement('select');select.innerHTML='<option value="">À attribuer manuellement</option>'+pupils.map(p=>`<option value="${p.id}">${esc(studentDisplay(p,pupils))}</option>`).join('');select.value=d.studentId;
      const type=document.createElement('select');['Réussite','Progression','Point à travailler','Engagement','Comportement','Technique','Tactique','Autre'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;type.append(o);});type.value=d.type;
      const textArea=document.createElement('textarea');textArea.rows=2;textArea.value=d.text;
      const label=document.createElement('label');label.textContent=d.ambiguous?'Prénom ambigu : choisis le bon élève':'Élève';label.append(select);
      const typeLabel=document.createElement('label');typeLabel.textContent='Catégorie';typeLabel.append(type);
      const textLabel=document.createElement('label');textLabel.textContent='Observation';textLabel.append(textArea);
      card.append(label,typeLabel,textLabel);review.append(card);d.card={select,type,textArea};
    });
    const confirm=document.createElement('button');confirm.type='button';confirm.className='primary';confirm.textContent='Valider et enregistrer les observations';
    confirm.onclick=async()=>{
      const ready=drafts.filter(d=>d.card.select.value&&d.card.textArea.value.trim());
      if(!ready.length){status.textContent='Aucune observation complète avec un élève attribué.';return;}
      for(const d of ready)await saveClassObservation(c,d.card.select.value,d.card.textArea.value.trim(),$('classCaptureDate').value,$('classCaptureSession').value,d.card.type.value);
      status.textContent=`${ready.length} observation(s) enregistrée(s).`;capture.value='';review.innerHTML='';await load();selectedClassId=c.id;renderClasses();
    };
    review.append(confirm);status.textContent=`${drafts.length} proposition(s) à vérifier. Rien n'est encore enregistré.`;
  };
}
async function saveClassObservation(c,studentId,text,date,sessionValue,type){
  const [cycleId,sessionId]=sessionValue?sessionValue.split('|'):['',''];
  const cycle=state.cycles.find(x=>x.id===cycleId),session=cycle?.sessions?.find(x=>x.id===sessionId);
  await put('observations',{id:uid(),studentId,classId:c.id,date:date||new Date().toISOString().slice(0,10),type,text,cycleId:cycle?.id||'',cycleName:cycle?.name||'',sessionId:session?.id||'',sessionName:session?.title||'',createdAt:new Date().toISOString(),source:'class-capture'});
}

let editingClass=null;function openClass(c=null){editingClass=c;$('classDialogTitle').textContent=c?'Modifier la classe':'Nouvelle classe';$('className').value=c?.name||'';$('classYear').value=c?.year||state.settings.schoolYear||'';$('classDialog').showModal();$('className').focus();}
$('addClassBtn').onclick=$('quickAddClass').onclick=()=>openClass();$('closeClassDialog').onclick=$('cancelClassDialog').onclick=()=>{$('classDialog').close();};$('classForm').onsubmit=async e=>{e.preventDefault();const obj={id:editingClass?.id||uid(),name:$('className').value.trim(),year:$('classYear').value.trim()};if(!obj.name){$('className').focus();return;}await put('classes',obj);selectedClassId=obj.id;$('classDialog').close();await load();};
function openStudent(){ $('studentForm').reset();$('studentDialog').showModal();$('studentLast').focus();}$('saveStudentBtn').onclick=async e=>{e.preventDefault();const last=$('studentLast').value.trim(),first=$('studentFirst').value.trim();if(!last||!first)return;await put('students',{id:uid(),classId:selectedClassId,last,first,createdAt:new Date().toISOString()});$('studentDialog').close();await load();};


function startDictation(target,status){
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){
    status.textContent="La dictée vocale n'est pas disponible dans ce navigateur. Tu peux saisir ton observation au clavier.";
    return;
  }
  if(status.dataset.listening==='true'){
    const active=status._recognition;
    if(active){try{active.stop();}catch(e){}}
    return;
  }
  const recognition=new SpeechRecognition();
  status._recognition=recognition;
  recognition.lang='fr-FR';
  recognition.interimResults=false;
  recognition.continuous=false;
  recognition.maxAlternatives=1;
  const prefix=target.value.trim();
  const button=target.closest('form')?.querySelector('#quickDictate')||target.parentElement?.querySelector('[data-dictate-target]')||status.parentElement.querySelector('button');
  let accepted=false;
  status.dataset.listening='true';
  status.textContent="Écoute en cours… Parle, puis attends la fin de la reconnaissance.";
  if(button){button.textContent='■ Arrêter';button.onclick=()=>{try{recognition.stop();}catch(e){}};}
  recognition.onresult=e=>{
    if(accepted)return;
    const result=e.results?.[e.resultIndex]||e.results?.[0];
    const transcript=String(result?.[0]?.transcript||'').trim();
    if(!transcript)return;
    accepted=true;
    const clean=s=>String(s||'').toLocaleLowerCase('fr').replace(/\s+/g,' ').replace(/[.,!?;:]+$/,'').trim();
    // A final result is accepted only once. Exact duplicate of the existing ending is ignored.
    const existing=clean(prefix), incoming=clean(transcript);
    target.value=existing && (existing===incoming || existing.endsWith(' '+incoming)) ? prefix : [prefix,transcript].filter(Boolean).join(' ');
    target.dispatchEvent(new Event('input',{bubbles:true}));
  };
  recognition.onerror=e=>{
    const messages={'not-allowed':"Autorise l'accès au microphone dans les paramètres du navigateur.",'service-not-allowed':"Le service de reconnaissance vocale n'est pas autorisé.",'no-speech':"Aucune parole détectée. Tu peux relancer la dictée.",'audio-capture':"Aucun microphone n'a été détecté."};
    status.textContent=messages[e.error]||`Dictée interrompue (${e.error}).`;
  };
  recognition.onend=()=>{
    status.dataset.listening='false';status._recognition=null;
    if(button){button.textContent='🎙 Dicter';button.onclick=()=>startDictation(target,status);}
    if(accepted)status.textContent="Dictée terminée. Relis le texte avant de l'enregistrer.";
    else if(!status.textContent.startsWith("Autorise")&&!status.textContent.startsWith("Aucune"))status.textContent="Aucun texte reconnu. Tu peux réessayer.";
  };
  try{recognition.start();}catch(err){
    status.dataset.listening='false';status._recognition=null;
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
  detail.innerHTML=`<div class="profile-head"><button class="text-btn" id="backToClass">← Retour à ${esc(c?.name||'la classe')}</button><p class="eyebrow">FICHE INDIVIDUELLE</p><h3>${esc(studentDisplay(p,state.students.filter(x=>x.classId===p.classId)))}</h3><p class="muted">${esc(c?.name||'Classe inconnue')} · ${records.length} observation(s)</p><button type="button" class="secondary" data-open-student-report="${studentId}">Préparer le bilan individuel</button><button type="button" class="secondary" data-open-student-appreciation="${studentId}">Préparer une appréciation EPS</button></div>
  <div class="panel-sub"><h4>Ajouter une observation</h4><form id="observationForm">
    <div class="observation-fields"><label>Date<input id="observationDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label><label>Catégorie<select id="observationType"><option value="Réussite">Réussite</option><option value="Progression">Progression</option><option value="Point à travailler">Point à travailler</option><option value="Engagement">Engagement</option><option value="Comportement">Comportement</option><option value="Technique">Technique</option><option value="Tactique">Tactique</option><option value="Autre">Autre</option></select></label></div>
    <label>Observation<textarea id="observationText" rows="3" required placeholder="Décris un fait observé, une réussite ou un axe de progrès…"></textarea></label>
    <label>Cycle (facultatif)<select id="observationCycle"><option value="">Aucun cycle associé</option>${state.cycles.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
    <button class="primary" type="submit">Enregistrer l'observation</button>
  </form></div>
  <div class="panel-sub"><h4>Résultats scolaires importés</h4>${state.schoolResults.filter(r=>r.studentId===studentId).length?state.schoolResults.filter(r=>r.studentId===studentId).map(r=>`<p>${esc(r.subject)} · ${esc(r.period||'Période non précisée')} : <strong>${esc(r.grade)}</strong></p>`).join(''):'<p class="muted">Aucun résultat scolaire importé.</p>'}</div><div class="panel-sub"><h4>Évaluations EPS</h4>${state.evaluations.filter(ev=>(ev.results||[]).some(r=>r.studentId===studentId)).map(ev=>{const r=ev.results.find(x=>x.studentId===studentId);return `<p><strong>${esc(ev.activity)} — ${esc(ev.title)}</strong><br>${esc((ev.criteria||[]).map((c,i)=>c+': '+(r.values?.[i]||'Non renseigné')).join(' · '))}</p>`;}).join('')||'<p class="muted">Aucun résultat d’évaluation EPS.</p>'}</div><div class="profile-history"><div class="panel-head"><h4>Historique des observations</h4></div>${records.length?records.map(o=>`<article class="observation-card"><div class="observation-meta"><strong>${esc(o.type||'Observation')}</strong><span>${formatDate(o.date)}</span></div><p>${esc(o.text)}</p>${o.cycleName?`<small>${esc(o.cycleName)}${o.sessionName?' · '+esc(o.sessionName):''}</small>`:''}<button class="mini-btn" data-delete-observation="${o.id}">Supprimer</button></article>`).join(''):'<p class="muted">Aucune observation pour le moment.</p>'}</div>
  <div class="panel-sub"><div class="panel-head"><h4>Contacter la famille</h4><span class="profile-count">${(state.parentMessages||[]).filter(m=>m.studentId===studentId).length} message(s)</span></div><p class="muted">Préparer un message à partir des observations sélectionnées, puis le copier dans la messagerie NEO.</p><button type="button" class="secondary" data-parent-message-student="${studentId}">Préparer un message aux parents</button><div class="profile-message-history">${(state.parentMessages||[]).filter(m=>m.studentId===studentId).sort((x,y)=>(y.updatedAt||'').localeCompare(x.updatedAt||'')).slice(0,5).map(m=>`<div class="profile-message-row"><span><strong>${esc(m.subject||'Message sans objet')}</strong><small>${formatDate((m.sentAt||m.createdAt||'').slice(0,10))} · ${m.status==='sent'?'Envoyé':m.status==='copied'?'Copié pour NEO':'Brouillon'}</small></span></div>`).join('')||'<p class="muted">Aucun message enregistré.</p>'}</div></div>  <div class="panel-sub profile-discipline"><div class="panel-head"><h4>Suivi éducatif & disciplinaire</h4><span class="profile-count">${(state.disciplineRecords||[]).filter(r=>r.studentId===studentId).length} entrée(s)</span></div>${(state.disciplineRecords||[]).filter(r=>r.studentId===studentId).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(r=>{const labels={mot:'Mot dans le carnet',colle:'Heure de colle',rapport:"Rapport d'incident",exclusion:'Exclusion'};const date=r.date?new Date(r.date+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';return `<article class="profile-discipline-card"><div class="observation-meta"><strong>${esc(labels[r.type]||'Suivi')}</strong><span>${esc(date)}${r.time?' · '+esc(r.time):''}</span></div><p>${esc(r.description||'')}</p>${r.followup?`<small>Suite : ${esc(r.followup)}</small>`:''}<div class="profile-discipline-actions"><span class="discipline-status ${r.status==='done'?'done':''}">${r.status==='done'?'Terminé':'À suivre'}</span>${r.status!=='done'?`<button class="mini-btn" data-profile-discipline-done="${esc(r.id)}">Marquer terminé</button>`:''}</div></article>`}).join('')||'<p class="muted">Aucun mot, rapport, incident ou retenue enregistré pour cet élève.</p>'}</div>`;
  detail.querySelectorAll('[data-parent-message-student]').forEach(b=>b.onclick=()=>openParentMessage(b.dataset.parentMessageStudent));
  $('backToClass').onclick=()=>renderClasses();
  $('observationForm').onsubmit=async e=>{
    e.preventDefault();
    const text=$('observationText').value.trim();if(!text)return;
    const cycle=state.cycles.find(x=>x.id===$('observationCycle').value);
    await put('observations',{id:uid(),studentId, classId:p.classId,date:$('observationDate').value||new Date().toISOString().slice(0,10),type:$('observationType').value,text,cycleId:cycle?.id||'',cycleName:cycle?.name||'',createdAt:new Date().toISOString()});
    await load();openStudentProfile(studentId);
  };
  detail.querySelectorAll('[data-delete-observation]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer cette observation ?')){await del('observations',b.dataset.deleteObservation);await load();openStudentProfile(studentId);}});
  detail.querySelectorAll('[data-profile-discipline-done]').forEach(b=>b.onclick=async()=>{const r=state.disciplineRecords.find(x=>x.id===b.dataset.profileDisciplineDone);if(r){await put('disciplineRecords',{...r,status:'done'});await load();openStudentProfile(studentId);}});
}

function parseCSVWithDelimiter(source,delimiter){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<source.length;i++){const ch=source[i];
  if(ch==='"'&&quoted&&source[i+1]==='"'){cell+='"';i++;}
  else if(ch==='"'&&(cell===''||quoted)){quoted=!quoted;}
  else if(ch===delimiter&&!quoted){row.push(cell.trim());cell='';}
  else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&source[i+1]==='\n')i++;row.push(cell.trim());if(row.some(v=>v!==''))rows.push(row);row=[];cell='';}
  else cell+=ch;
 }
 if(quoted)throw new Error('Le fichier contient un guillemet non refermé. Réexporte-le au format CSV.');
 row.push(cell.trim());if(row.some(v=>v!==''))rows.push(row);return rows;
}
function parseCSVMatrix(source){
 source=String(source||'').replace(/^\uFEFF/,'').replace(/\u0000/g,'');
 let best=[],bestScore=-Infinity;
 for(const delimiter of [';',',','\t','|']){let rows;try{rows=parseCSVWithDelimiter(source,delimiter);}catch{continue;}if(!rows.length)continue;
  const widths=rows.slice(0,20).map(r=>r.length),multi=widths.filter(n=>n>1).length,counts={};widths.forEach(n=>counts[n]=(counts[n]||0)+1);
  const consistency=Math.max(0,...Object.values(counts))/widths.length,score=multi*10+consistency*5+Math.max(0,widths[0]-1);
  if(score>bestScore){bestScore=score;best=rows;}
 }return best;
}
function normalizedHeader(v){return String(v||'').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2019']/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function normalizeIdentity(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLocaleLowerCase('fr');}
function headerKind(v){
 const h=normalizedHeader(v),c=h.replace(/\s/g,'');
 if(['prenom','prenoms','firstname','first name','given name','eleve prenom','prenom eleve'].includes(h)||['prenom','prenoms','firstname','givenname'].includes(c))return 'first';
 if(['nom','noms','lastname','last name','surname','family name','eleve nom','nom eleve'].includes(h)||['nom','noms','lastname','surname','familyname'].includes(c))return 'last';
 if(['classe','class','division','groupe','group','class name'].includes(h)||['classe','class','division','groupe','group'].includes(c))return 'class';
 return '';
}
async function readCSVFile(file){
 const buffer=await file.arrayBuffer(),bytes=new Uint8Array(buffer);
 if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le').decode(buffer).replace(/^\uFEFF/,'');
 if(bytes[0]===254&&bytes[1]===255)return new TextDecoder('utf-16be').decode(buffer).replace(/^\uFEFF/,'');
 try{return new TextDecoder('utf-8',{fatal:true}).decode(buffer).replace(/^\uFEFF/,'');}
 catch{return new TextDecoder('windows-1252').decode(buffer).replace(/^\uFEFF/,'');}
}
async function handleCSV(file){
 if(!file)return;
 try{
  const matrix=parseCSVMatrix(await readCSVFile(file));
  if(!matrix.length){alert('Le fichier CSV est vide ou son format n’a pas pu être reconnu. Réexporte-le depuis Excel ou Numbers en CSV.');return;}
  let header=-1,first=-1,last=-1,klass=-1;
  for(let i=0;i<Math.min(matrix.length,10);i++){const kinds=matrix[i].map(headerKind),f=kinds.indexOf('first'),l=kinds.indexOf('last');if(f>=0&&l>=0){header=i;first=f;last=l;klass=kinds.indexOf('class');break;}}
  const width=Math.max(...matrix.map(r=>r.length));
  if(header>=0){importHeaders=Array.from({length:width},(_,i)=>matrix[header][i]||('Colonne '+(i+1)));importRows=matrix.slice(header+1);importFirstIndex=first;importLastIndex=last;importClassIndex=klass;}
  else{importHeaders=Array.from({length:width},(_,i)=>'Colonne '+(i+1));importRows=matrix;importFirstIndex=width>1?1:0;importLastIndex=0;importClassIndex=-1;}
  importRows=importRows.filter(row=>row.some(v=>String(v||'').trim()!==''));
  if(!importRows.length){alert('Les en-têtes ont été détectés, mais aucune ligne d’élève n’a été trouvée.');return;}
  populateImportColumns();refreshImportPreview();$('importDialog').showModal();
 }catch(error){console.error(error);alert(error?.message||'Impossible de lire ce fichier CSV.');}
 finally{const input=$('csvInput');if(input)input.value='';}
}
function populateImportColumns(){
 const width=Math.max(importHeaders.length,...importRows.map(r=>r.length));
 const options=Array.from({length:width},(_,i)=>'<option value="'+i+'">'+esc(importHeaders[i]||('Colonne '+(i+1)))+'</option>').join('');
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
 const seen=new Set(),candidates=importRows.map((row,index)=>{
  const first=String(row[importFirstIndex]||'').trim(),fullLast=String(row[importLastIndex]||'').trim();
  const className=importClassName(row)||(importClassIndex>=0?'Classe non renseignée':(state.classes.find(c=>c.id===selectedClassId)?.name||'Classe sélectionnée'));
  if(!first||!fullLast)return null;
  const targetClass=state.classes.find(c=>normalizeIdentity(c.name)===normalizeIdentity(className)),existing=targetClass?state.students.filter(s=>s.classId===targetClass.id):[];
  const key=normalizeIdentity(className)+'|'+normalizeIdentity(first)+'|'+normalizeIdentity(fullLast);
  const conflict=existing.some(s=>normalizeIdentity(s.first)===normalizeIdentity(first)&&normalizeIdentity(s.last)===normalizeIdentity(fullLast))||seen.has(key);
  seen.add(key);return {index,first,last:surnameInitial(fullLast),fullLast,className,conflict};
 }).filter(Boolean);
 const groups={};candidates.forEach(p=>groups[p.className]=(groups[p.className]||0)+1);
 const groupText=Object.entries(groups).map(([name,count])=>name+' : '+count+' élève(s)').join(' · '),invalid=importRows.length-candidates.length;
 $('importSummary').textContent=candidates.length+' élève(s) détecté(s) · '+Object.keys(groups).length+' classe(s). '+groupText+(invalid?' · '+invalid+' ligne(s) sans prénom ou nom ignorée(s)':'')+'. Vérifie les colonnes avant de confirmer.';
 $('importPreview').innerHTML=candidates.map(p=>'<label class="preview-choice"><input type="checkbox" data-import-row="'+p.index+'" '+(p.conflict?'':'checked')+'><span>'+esc(p.first)+' '+esc(p.last)+'. <em>'+esc(p.className)+'</em>'+(p.conflict?'<small>Doublon possible : vérifie avant de cocher</small>':'')+'</span></label>').join('');
 $('confirmImportBtn').disabled=candidates.length===0;
}
$('confirmImportBtn').onclick=async e=>{
 e.preventDefault();const selected=new Set([...$('importPreview').querySelectorAll('[data-import-row]:checked')].map(x=>Number(x.dataset.importRow)));
 let added=0,created=0,skipped=0;const classMap=new Map(state.classes.map(c=>[normalizeIdentity(c.name),c]));
 const known=new Set(state.students.map(s=>s.classId+'|'+normalizeIdentity(s.first)+'|'+normalizeIdentity(s.last)));
 for(let i=0;i<importRows.length;i++){if(!selected.has(i))continue;const row=importRows[i],first=String(row[importFirstIndex]||'').trim(),last=String(row[importLastIndex]||'').trim();if(!first||!last){skipped++;continue;}
  const className=importClassName(row)||(importClassIndex>=0?'':(state.classes.find(c=>c.id===selectedClassId)?.name||''));if(!className){skipped++;continue;}
  const classKey=normalizeIdentity(className);let targetClass=classMap.get(classKey);
  if(!targetClass){targetClass={id:uid(),name:className,year:state.settings.schoolYear||''};await put('classes',targetClass);classMap.set(classKey,targetClass);created++;}
  const key=targetClass.id+'|'+normalizeIdentity(first)+'|'+normalizeIdentity(last);if(known.has(key)){skipped++;continue;}
  await put('students',{id:uid(),classId:targetClass.id,first,last,createdAt:new Date().toISOString()});known.add(key);added++;
 }
 const classNames=[...new Set(importRows.filter((_,i)=>selected.has(i)).map(row=>importClassName(row)||(importClassIndex>=0?'':(state.classes.find(c=>c.id===selectedClassId)?.name||''))).filter(Boolean))];
 const firstClass=classNames.length===1?classMap.get(normalizeIdentity(classNames[0])):null;selectedClassId=firstClass?.id||selectedClassId;
 $('importDialog').close();$('backupStatus').textContent=created+' classe(s) créée(s), '+added+' élève(s) importé(s), '+skipped+' doublon(s)/ligne(s) ignoré(s).';await load();
};

// Fiches de suivi hebdomadaires — grille inspirée de la fiche papier fournie.
const FOLLOWUP_DAYS=[['lun','Lundi'],['mar','Mardi'],['mer','Mercredi'],['jeu','Jeudi'],['ven','Vendredi']];
const FOLLOWUP_SLOTS=['8h30–9h30','9h30–10h30','10h30–11h30','11h30–12h30','14h–15h','15h–16h','16h–17h'];
let activeFollowupId=null;
function mondayOf(date=new Date()){const d=new Date(date);d.setHours(12,0,0,0);const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d.toISOString().slice(0,10);}
function plusDays(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
function renderFollowups(){
 const list=$('followupList');if(!list)return;const sorted=[...state.followups].sort((a,b)=>(b.start||'').localeCompare(a.start||''));list.innerHTML='';
 if(!sorted.length){list.className='class-list empty-state';list.textContent='Aucune fiche de suivi pour le moment.';}else{list.className='class-list';sorted.forEach(f=>{const p=state.students.find(x=>x.id===f.studentId);const c=state.classes.find(x=>x.id===f.classId);const b=document.createElement('button');b.className='class-row'+(activeFollowupId===f.id?' selected':'');b.innerHTML=`<span><strong>${esc(p?studentDisplay(p,state.students.filter(x=>x.classId===p.classId)):'Élève supprimé')}</strong><small>${esc(c?.name||'Classe')} · ${formatDate(f.start)} → ${formatDate(f.end)}</small></span><span>›</span>`;b.onclick=()=>openFollowup(f.id);list.append(b);});}
}
function openFollowup(id=null,template=null){
 activeFollowupId=id;let f=template||state.followups.find(x=>x.id===id);
 if(!f){const start=mondayOf();f={id:uid(),studentId:'',classId:'',start,end:plusDays(start,4),objectives:['Être sérieux et attentif','Respecter les autres et le cadre de la classe'],ratings:{},studentPositive:'',studentImprove:'',teacherReview:'',teacherImprove:'',parentSignature:''};}
 const editor=$('followupEditor');const pupils=[...state.students].sort((a,b)=>a.first.localeCompare(b.first,'fr'));
 const pupilOptions=pupils.map(p=>`<option value="${p.id}" ${f.studentId===p.id?'selected':''}>${esc(studentDisplay(p,state.students.filter(x=>x.classId===p.classId)))} — ${esc(state.classes.find(c=>c.id===p.classId)?.name||'')}</option>`).join('');
 const cells=FOLLOWUP_DAYS.map(([day,label])=>`<th colspan="3">${label}</th>`).join('');
 const sub=FOLLOWUP_DAYS.map(()=>'<th>Obj. 1</th><th>Obj. 2</th><th>Adulte</th>').join('');
 const rows=FOLLOWUP_SLOTS.map((slot,si)=>`<tr><th>${slot}</th>${FOLLOWUP_DAYS.map(([day])=>{const key=day+'-'+si;const r=f.ratings?.[key]||{};return `<td><select class="rating-select" data-rating="${key}" data-objective="one"><option value="">—</option>${['A','B','C','D'].map(v=>`<option ${r.one===v?'selected':''}>${v}</option>`).join('')}</select></td><td><select class="rating-select" data-rating="${key}" data-objective="two"><option value="">—</option>${['A','B','C','D'].map(v=>`<option ${r.two===v?'selected':''}>${v}</option>`).join('')}</select></td><td><input class="adult-sign" data-sign="${key}" value="${esc(r.signature||'')}" aria-label="Signature adulte ${label} ${slot}" placeholder="—"></td>`;}).join('')}</tr>`).join('');
 editor.innerHTML=`<div class="followup-editor-head"><div><p class="eyebrow">FICHE HEBDOMADAIRE</p><h3>${id?'Modifier la fiche':'Nouvelle fiche de suivi'}</h3></div>${id?'<div class="followup-head-actions"><button class="mini-btn" id="nextFollowup">Semaine suivante</button><button class="mini-btn" id="deleteFollowup">Supprimer</button></div>':''}</div>
 <div class="followup-fields"><label>Élève<select id="fuStudent"><option value="">Choisir un élève</option>${pupilOptions}</select></label><label>Début de semaine<input type="date" id="fuStart" value="${f.start||''}"></label><label>Fin de semaine<input type="date" id="fuEnd" value="${f.end||''}"></label></div>
 <div class="followup-objectives"><label>Objectif 1<input id="fuObj1" maxlength="120" value="${esc(f.objectives?.[0]||'')}" placeholder="Ex. Être sérieux et attentif"></label><label>Objectif 2<input id="fuObj2" maxlength="120" value="${esc(f.objectives?.[1]||'')}" placeholder="Ex. Respecter le cadre de la classe"></label></div>
 <p class="muted small-text">Évaluation : <b>A</b> = très bien ou bien · <b>B</b> = partiellement atteint · <b>C</b> = fait des efforts · <b>D</b> = ne fait aucun effort. Laisse la case vide si le créneau n'a pas été évalué.</p>
 <div class="followup-grid-wrap"><table class="followup-grid"><thead><tr><th rowspan="2">Horaire</th>${cells}</tr><tr>${sub}</tr></thead><tbody>${rows}</tbody></table></div>
 <div class="followup-review"><section><h4>Évaluation de la semaine par l'élève</h4><label>Points positifs<textarea id="fuStudentPositive" rows="3">${esc(f.studentPositive||'')}</textarea></label><label>Points encore à améliorer<textarea id="fuStudentImprove" rows="3">${esc(f.studentImprove||'')}</textarea></label></section><section><h4>Évaluation de la semaine par le professeur principal</h4><label>Bilan<textarea id="fuTeacherReview" rows="3">${esc(f.teacherReview||'')}</textarea></label><label>Points à améliorer et/ou à retravailler<textarea id="fuTeacherImprove" rows="3">${esc(f.teacherImprove||'')}</textarea></label></section><section><h4>Famille</h4><label>Signature des parents<textarea id="fuParentSignature" rows="3">${esc(f.parentSignature||'')}</textarea></label></section></div>
 <div class="action-row"><button class="primary" id="saveFollowup">Enregistrer la fiche</button><button class="secondary" id="printFollowup">Imprimer / PDF</button></div><p id="fuStatus" class="status-text" aria-live="polite"></p>`;
 $('fuStudent').value=f.studentId||'';
 $('saveFollowup').onclick=async()=>{const studentId=$('fuStudent').value;const pupil=state.students.find(x=>x.id===studentId);if(!pupil){alert('Choisis un élève avant d’enregistrer.');return;}const start=$('fuStart').value,end=$('fuEnd').value;if(!start||!end||end<start){alert('Vérifie les dates de la semaine.');return;}const ratings={};document.querySelectorAll('[data-rating]').forEach(el=>{const k=el.dataset.rating;ratings[k]??={};ratings[k][el.dataset.objective]=el.value;});document.querySelectorAll('[data-sign]').forEach(el=>{const k=el.dataset.sign;ratings[k]??={};ratings[k].signature=el.value.trim();});const obj={...f,id:f.id,studentId,classId:pupil.classId,start,end,objectives:[$('fuObj1').value.trim(),$('fuObj2').value.trim()],ratings,studentPositive:$('fuStudentPositive').value.trim(),studentImprove:$('fuStudentImprove').value.trim(),teacherReview:$('fuTeacherReview').value.trim(),teacherImprove:$('fuTeacherImprove').value.trim(),parentSignature:$('fuParentSignature').value.trim(),updatedAt:new Date().toISOString()};if(!obj.objectives[0]&&!obj.objectives[1]){alert('Renseigne au moins un objectif.');return;}await put('followups',obj);activeFollowupId=obj.id;await load();openFollowup(obj.id);$('fuStatus').textContent='Fiche enregistrée sur cet appareil.';};
 $('printFollowup').onclick=()=>printFollowup(f);
 const nextBtn=$('nextFollowup');if(nextBtn)nextBtn.onclick=()=>{const start=plusDays(f.start,7);openFollowup(null,{id:uid(),studentId:f.studentId,classId:f.classId,start,end:plusDays(start,4),objectives:[...(f.objectives||[])],ratings:{},studentPositive:'',studentImprove:'',teacherReview:'',teacherImprove:'',parentSignature:''});};
 const delBtn=$('deleteFollowup');if(delBtn)delBtn.onclick=async()=>{if(confirm('Supprimer définitivement cette fiche ?')){await del('followups',f.id);activeFollowupId=null;await load();}};
 renderFollowups();
}
$('newFollowupBtn').onclick=()=>openFollowup();
function printFollowup(fallback){const student=state.students.find(x=>x.id===$('fuStudent').value);if(!student){alert('Choisis un élève avant l’impression.');return;}const f={start:$('fuStart').value,end:$('fuEnd').value,objectives:[$('fuObj1').value,$('fuObj2').value],studentPositive:$('fuStudentPositive').value,studentImprove:$('fuStudentImprove').value,teacherReview:$('fuTeacherReview').value,teacherImprove:$('fuTeacherImprove').value,parentSignature:$('fuParentSignature').value};const ratings={};document.querySelectorAll('[data-rating]').forEach(el=>{const k=el.dataset.rating;ratings[k]??={};ratings[k][el.dataset.objective]=el.value;});document.querySelectorAll('[data-sign]').forEach(el=>{const k=el.dataset.sign;ratings[k]??={};ratings[k].signature=el.value;});const c=state.classes.find(x=>x.id===student.classId);const days=FOLLOWUP_DAYS.map(([d,l])=>`<th colspan="3">${l}</th>`).join('');const sub=FOLLOWUP_DAYS.map(()=>'<th>Obj.1</th><th>Obj.2</th><th>Adulte</th>').join('');const rows=FOLLOWUP_SLOTS.map((slot,i)=>`<tr><th>${slot}</th>${FOLLOWUP_DAYS.map(([d])=>{const r=ratings[d+'-'+i]||{};return `<td>${esc(r.one||'')}</td><td>${esc(r.two||'')}</td><td>${esc(r.signature||'')}</td>`;}).join('')}</tr>`).join('');const w=window.open('','_blank');if(!w){alert('Autorise la fenêtre d’impression dans ton navigateur.');return;}w.document.write(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>Fiche de suivi</title><style>body{font:12px Arial;color:#222;margin:18px}h1{font-size:20px}table{border-collapse:collapse;width:100%;font-size:9px}th,td{border:1px solid #777;padding:5px;text-align:center}th:first-child{text-align:left}.objectives{margin:14px 0}.review{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:15px}.review section{border:1px solid #777;padding:8px;min-height:120px;white-space:pre-wrap}.muted{color:#555}@media print{button{display:none}}</style><h1>Fiche de suivi — ${esc(student.first)} ${esc(surnameInitial(student.last))}.</h1><p>${esc(c?.name||'')} · ${formatDate(f.start)} au ${formatDate(f.end)}</p><div class="objectives"><b>Objectif 1 :</b> ${esc(f.objectives[0])}<br><b>Objectif 2 :</b> ${esc(f.objectives[1])}</div><table><thead><tr><th rowspan="2">Horaire</th>${days}</tr><tr>${sub}</tr></thead><tbody>${rows}</tbody></table><p class="muted">A : très bien ou bien · B : partiellement atteint · C : fait des efforts · D : ne fait aucun effort</p><div class="review"><section><b>Bilan de l'élève — points positifs</b><br>${esc(f.studentPositive)}<br><br><b>À améliorer</b><br>${esc(f.studentImprove)}</section><section><b>Bilan du professeur principal</b><br>${esc(f.teacherReview)}<br><br><b>À retravailler</b><br>${esc(f.teacherImprove)}</section><section><b>Signature des parents</b><br>${esc(f.parentSignature)}</section></div><script>window.onload=()=>window.print()<\/script></html>`);w.document.close();}

function renderPlanning(){const cycles=$('cycleList');cycles.innerHTML='';if(!state.cycles.length){cycles.className='empty-state';cycles.textContent='Aucun cycle créé. Tu peux ajouter tes cycles manuellement ou créer les cycles par défaut.';}else{cycles.className='cycle-list';state.cycles.forEach(c=>{const el=document.createElement('div');el.className='cycle-item';el.innerHTML=`<div class="cycle-top"><strong>${esc(c.name)}</strong><span><button class="mini-btn" data-add-session="${c.id}">+ Séance</button> <button class="mini-btn" data-delete-cycle="${c.id}">Supprimer</button></span></div>${c.activity||c.objectives||c.competencies?`<p class="muted cycle-meta">${esc(c.activity||'Activité non précisée')}${c.objectives?' · '+esc(c.objectives):''}${c.competencies?' · '+esc(c.competencies):''}</p>`:''}<div class="session-list">${(c.sessions||[]).map((s,i)=>`<button class="session-row" data-session="${c.id}|${s.id}"><span>${s.date?new Date(s.date+'T12:00:00').toLocaleDateString('fr-FR')+' · ':''}${esc(s.title||`Séance ${i+1}`)}</span><small>${s.summary?'Résumé renseigné':'Ajouter un résumé'}　›</small></button>`).join('')||'<p class="muted">Aucune séance.</p>'}</div>`;cycles.append(el);});cycles.querySelectorAll('[data-add-session]').forEach(b=>b.onclick=()=>openSession(b.dataset.addSession));cycles.querySelectorAll('[data-delete-cycle]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce cycle et ses séances ?')){await del('cycles',b.dataset.deleteCycle);await load();}});cycles.querySelectorAll('[data-session]').forEach(b=>b.onclick=()=>{const [cid,sid]=b.dataset.session.split('|');openSession(cid,sid);});}
const sem=$('semesterList');sem.innerHTML='';if(!state.semesters.length){sem.className='empty-state';sem.textContent='Aucun semestre défini.';}else{sem.className='semester-list';state.semesters.forEach(s=>{const d=document.createElement('div');d.className='semester-item';d.innerHTML=`<div class="cycle-top"><strong>${esc(s.name)}</strong><button class="mini-btn" data-delete-sem="${s.id}">Supprimer</button></div><p class="muted">${formatDate(s.start)} → ${formatDate(s.end)}</p>`;sem.append(d);});sem.querySelectorAll('[data-delete-sem]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce semestre ?')){await del('semesters',b.dataset.deleteSem);await load();}});}}
$('savePlanning').onclick=async()=>{state.settings.schoolYear=$('schoolYear').value.trim();state.settings.cycleCount=Math.max(1,Number($('cycleCount').value)||5);state.settings.sessionsPerCycle=Math.max(1,Number($('sessionsPerCycle').value)||9);await saveSettings();if(!state.cycles.length&&confirm(`Créer ${state.settings.cycleCount} cycles et ${state.settings.sessionsPerCycle} séances par cycle ?`)){for(let i=1;i<=state.settings.cycleCount;i++){const sessions=Array.from({length:state.settings.sessionsPerCycle},(_,j)=>({id:uid(),title:`Séance ${j+1}`,date:'',summary:''}));await put('cycles',{id:uid(),name:`Cycle ${i}`,sessions});}}await load();};
$('addCycleBtn').onclick=()=>{$('cycleForm').reset();$('cycleSessions').value=state.settings.sessionsPerCycle;$('cycleClass').innerHTML='<option value="">Toutes les classes / non précisée</option>'+state.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');$('cycleDialog').showModal();};$('saveCycleBtn').onclick=async e=>{e.preventDefault();const name=$('cycleName').value.trim(),n=Math.max(1,Math.min(30,Number($('cycleSessions').value)||9));if(!name)return;await put('cycles',{id:uid(),name,activity:$('cycleActivity').value.trim(),classId:$('cycleClass').value,objectives:$('cycleObjectives').value.trim(),competencies:$('cycleCompetencies').value.trim(),sessions:Array.from({length:n},(_,i)=>({id:uid(),title:`Séance ${i+1}`,date:'',summary:'',objectives:'',situations:'',material:''}))});$('cycleDialog').close();await load();};
function renderSessionStudentNotes(){const host=$('sessionStudentNotes');if(!host)return;const classId=$('sessionClass').value;const pupils=state.students.filter(p=>p.classId===classId).sort((a,b)=>a.first.localeCompare(b.first,'fr'));if(!classId||!pupils.length){host.innerHTML='<p class="muted">Choisis une classe pour afficher les élèves.</p>';return;}const c=state.cycles.find(x=>x.id===activeSession?.cid),session=c?.sessions?.find(x=>x.id===activeSession?.sid);host.innerHTML=pupils.map(p=>{const old=state.observations.find(o=>o.studentId===p.id&&o.source==='session-entry'&&o.cycleId===c?.id&&o.sessionId===activeSession?.sid);return `<label class="session-note-row"><strong>${esc(studentDisplay(p,pupils))}</strong><textarea data-session-note="${p.id}" rows="2" placeholder="Observation pour cet élève…">${esc(old?.text||'')}</textarea></label>`;}).join('');}
function openSession(cid,sid=null){const c=state.cycles.find(x=>x.id===cid);const s=c.sessions.find(x=>x.id===sid)||{id:uid(),title:`Séance ${c.sessions.length+1}`,date:'',summary:''};activeSession={cid,sid:sid||s.id};$('sessionDialogTitle').textContent=`${c.name} · séance`;$('sessionDate').value=s.date||'';$('sessionTitle').value=s.title||'';$('sessionSummary').value=s.summary||'';$('sessionObjectives').value=s.objectives||'';$('sessionSituations').value=s.situations||'';$('sessionMaterial').value=s.material||'';$('sessionClass').innerHTML='<option value="">Séance non rattachée à une classe</option>'+state.classes.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('');$('sessionClass').value=s.classId||selectedClassId||'';$('sessionClass').onchange=renderSessionStudentNotes;renderSessionStudentNotes();$('sessionDialog').showModal();}
$('saveSessionBtn').onclick=async e=>{e.preventDefault();const c=state.cycles.find(x=>x.id===activeSession.cid);let s=c.sessions.find(x=>x.id===activeSession.sid);if(!s){s={id:activeSession.sid};c.sessions.push(s);}Object.assign(s,{date:$('sessionDate').value,title:$('sessionTitle').value.trim(),summary:$('sessionSummary').value.trim(),objectives:$('sessionObjectives').value.trim(),situations:$('sessionSituations').value.trim(),material:$('sessionMaterial').value.trim(),classId:$('sessionClass').value});await put('cycles',c);const classId=$('sessionClass').value;const pupils=state.students.filter(p=>p.classId===classId);for(const p of pupils){const area=document.querySelector(`[data-session-note="${p.id}"]`);const text=area?.value.trim()||'';const old=state.observations.find(o=>o.studentId===p.id&&o.source==='session-entry'&&o.cycleId===c.id&&o.sessionId===activeSession.sid);if(text){await put('observations',{id:old?.id||uid(),studentId:p.id,classId,date:$('sessionDate').value||new Date().toISOString().slice(0,10),type:'Observation de séance',text,cycleId:c.id,cycleName:c.name,sessionId:activeSession.sid,sessionName:s.title,createdAt:old?.createdAt||new Date().toISOString(),source:'session-entry'});}else if(old)await del('observations',old.id);} $('sessionDialog').close();await load();};
$('addSemesterBtn').onclick=()=>{$('semesterForm').reset();$('semesterDialog').showModal();};$('saveSemesterBtn').onclick=async e=>{e.preventDefault();const start=$('semesterStart').value,end=$('semesterEnd').value;if(!start||!end||end<start){alert('Vérifie les dates du semestre.');return;}await put('semesters',{id:uid(),name:$('semesterName').value.trim(),start,end});$('semesterDialog').close();await load();};
function renderEvaluations(){
 const filter=$('evalClassFilter'),list=$('evaluationList');if(!filter)return;
 const previous=filter.value;filter.innerHTML='<option value="">Toutes les classes</option>'+state.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');filter.value=previous;
 const activity=($('evalActivityFilter')?.value||'').toLocaleLowerCase('fr');const items=state.evaluations.filter(e=>(!filter.value||e.classId===filter.value)&&(!activity||String(e.activity).toLocaleLowerCase('fr').includes(activity))).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 $('evalCount').textContent=state.evaluations.length;$('evalResultCount').textContent=state.evaluations.reduce((n,e)=>n+(e.results||[]).length,0);$('evalStudentCount').textContent=new Set(state.evaluations.flatMap(e=>(e.results||[]).map(r=>r.studentId))).size;
 list.innerHTML='';if(!items.length){list.className='empty-state';list.textContent='Aucune évaluation correspondant au filtre.';return;}list.className='cycle-list';items.forEach(e=>{const c=state.classes.find(x=>x.id===e.classId);const row=document.createElement('article');row.className='cycle-item';row.innerHTML=`<div class="cycle-top"><div><strong>${esc(e.title)}</strong><p class="muted">${esc(c?.name||'Classe supprimée')} · ${esc(e.activity)} · ${formatDate(e.date)}</p></div><button class="mini-btn" data-edit-eval="${e.id}">Ouvrir la grille</button></div><p class="muted">${(e.criteria||[]).map(esc).join(' · ')||'Aucun critère renseigné'} · ${(e.results||[]).length} résultat(s)</p>`;list.append(row);});list.querySelectorAll('[data-edit-eval]').forEach(b=>b.onclick=()=>openEvaluationGrid(b.dataset.editEval));
}
function openEvaluationGrid(id){const ev=state.evaluations.find(x=>x.id===id);if(!ev)return;const pupils=state.students.filter(s=>s.classId===ev.classId).sort((a,b)=>a.first.localeCompare(b.first,'fr'));const criteria=ev.criteria||[];const results=ev.results||[];const host=$('evaluationList');const editor=document.createElement('div');editor.className='panel evaluation-editor';editor.innerHTML=`<div class="panel-head"><div><h3>${esc(ev.title)}</h3><p class="muted">${esc(ev.activity)} · ${esc(state.classes.find(c=>c.id===ev.classId)?.name||'')}</p></div><button class="text-btn" id="closeEvalEditor">Fermer</button></div><p class="muted">Renseigne un niveau ou une remarque pour chaque critère. Les niveaux sont personnalisables et ne constituent pas une décision automatique.</p><div class="evaluation-grid">${pupils.map(p=>{const old=results.find(r=>r.studentId===p.id)||{};return `<section class="eval-pupil"><strong>${esc(studentDisplay(p,pupils))}</strong>${criteria.map((cr,i)=>`<label>${esc(cr)}<select data-eval-result="${p.id}" data-criterion="${i}"><option value="">Non renseigné</option><option ${old.values?.[i]==='Maîtrisé'?'selected':''}>Maîtrisé</option><option ${old.values?.[i]==='En cours'?'selected':''}>En cours</option><option ${old.values?.[i]==='À renforcer'?'selected':''}>À renforcer</option><option ${old.values?.[i]==='Non observé'?'selected':''}>Non observé</option></select></label>`).join('')}<label>Commentaire<textarea data-eval-comment="${p.id}" rows="2">${esc(old.comment||'')}</textarea></label></section>`;}).join('')}</div><button class="primary" id="saveEvalResults">Enregistrer les résultats</button>`;host.prepend(editor);$('closeEvalEditor').onclick=()=>editor.remove();$('saveEvalResults').onclick=async()=>{const map=new Map();editor.querySelectorAll('[data-eval-result]').forEach(el=>{const id=el.dataset.evalResult;map.set(id,map.get(id)||{studentId:id,values:{},comment:''});map.get(id).values[el.dataset.criterion]=el.value;});editor.querySelectorAll('[data-eval-comment]').forEach(el=>{map.set(el.dataset.evalComment,map.get(el.dataset.evalComment)||{studentId:el.dataset.evalComment,values:{},comment:''});map.get(el.dataset.evalComment).comment=el.value.trim();});ev.results=[...map.values()].filter(r=>Object.values(r.values).some(Boolean)||r.comment);ev.updatedAt=new Date().toISOString();await put('evaluations',ev);await load();openEvaluationGrid(id);};}
$('newEvaluationBtn').onclick=()=>{if(!state.classes.length){alert('Crée d’abord une classe et importe ses élèves.');return;}$('evaluationForm').reset();$('evalClass').innerHTML=state.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');$('evalCycle').innerHTML='<option value="">Aucun cycle</option>'+state.cycles.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');$('evalDate').value=new Date().toISOString().slice(0,10);$('evaluationDialog').showModal();};
$('saveEvaluationBtn').onclick=async e=>{e.preventDefault();const criteria=$('evalCriteria').value.split(/\n+/).map(x=>x.trim()).filter(Boolean);if(!criteria.length){alert('Ajoute au moins un critère, un par ligne.');return;}const cid=$('evalCycle').value,cycle=state.cycles.find(c=>c.id===cid);await put('evaluations',{id:uid(),title:$('evalTitle').value.trim(),classId:$('evalClass').value,activity:$('evalActivity').value.trim(),cycleId:cid,cycleName:cycle?.name||'',date:$('evalDate').value,criteria,results:[],createdAt:new Date().toISOString()});$('evaluationDialog').close();await load();};
$('evalClassFilter').onchange=renderEvaluations;$('evalActivityFilter').oninput=renderEvaluations;
function renderSchoolResults(){const host=$('schoolResultsList');if(!host)return;host.innerHTML='';if(!state.schoolResults.length){host.className='empty-state';host.textContent='Aucun résultat importé.';return;}host.className='cycle-list';state.schoolResults.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).forEach(r=>{const el=document.createElement('article');el.className='cycle-item';el.innerHTML=`<div class="cycle-top"><strong>${esc(r.studentDisplay||r.first+' '+surnameInitial(r.last)+'.')}</strong><span>${esc(r.className||'')}</span></div><p>${esc(r.subject||'Matière non précisée')} · ${esc(r.period||'Période non précisée')} · <strong>${esc(r.grade||'')}</strong>${r.average?' / moyenne '+esc(r.average):''}</p>`;host.append(el);});}
$('schoolCsvInput').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const matrix=parseCSVMatrix(await file.text());if(matrix.length<2)throw Error('Fichier vide ou sans lignes de données.');const headers=matrix[0].map(normalizedHeader);const idx=(names)=>headers.findIndex(h=>names.includes(h));const first=idx(['prenom','firstname']),last=idx(['nom','lastname','surname']),cl=idx(['classe','class','division']),subject=idx(['matiere','discipline','subject']),period=idx(['periode','period','trimestre']),grade=idx(['note','resultat','grade']),average=idx(['moyenne','average']),date=idx(['date']);if([first,last,cl,subject,grade].some(x=>x<0))throw Error('Colonnes nécessaires manquantes : prénom, nom, classe, matière et note.');let added=0,unmatched=0,duplicates=0;const knownSchool=new Set(state.schoolResults.map(r=>`${r.studentId}|${normalizeIdentity(r.subject)}|${normalizeIdentity(r.period)}|${normalizeIdentity(r.grade)}|${normalizeIdentity(r.date)}`));for(const row of matrix.slice(1)){const f=(row[first]||'').trim(),l=(row[last]||'').trim(),cn=(row[cl]||'').trim();if(!f||!l||!cn)continue;const c=state.classes.find(x=>normalizeIdentity(x.name)===normalizeIdentity(cn));const pupil=c&&state.students.find(x=>x.classId===c.id&&normalizeIdentity(x.first)===normalizeIdentity(f)&&normalizeIdentity(x.last)===normalizeIdentity(l));if(!pupil){unmatched++;continue;}const item={id:uid(),studentId:pupil.id,classId:c.id,className:c.name,first:pupil.first,last:pupil.last,studentDisplay:studentDisplay(pupil,state.students.filter(x=>x.classId===c.id)),subject:row[subject]||'',period:period>=0?row[period]||'':'',grade:row[grade]||'',average:average>=0?row[average]||'':'',date:date>=0?row[date]||'':'',source:file.name};const key=`${item.studentId}|${normalizeIdentity(item.subject)}|${normalizeIdentity(item.period)}|${normalizeIdentity(item.grade)}|${normalizeIdentity(item.date)}`;if(knownSchool.has(key)){duplicates++;continue;}knownSchool.add(key);await put('schoolResults',item);added++;}await load();$('schoolImportStatus').textContent=`${added} résultat(s) importé(s), ${duplicates} doublon(s) ignoré(s), ${unmatched} ligne(s) non rapprochée(s). Les correspondances non certaines ont été ignorées.`;}catch(err){$('schoolImportStatus').textContent='Import impossible : '+err.message;}e.target.value='';};
function formatDate(v){return v?new Date(v+'T12:00:00').toLocaleDateString('fr-FR'):'Date non définie';}function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('exportBtn').onclick=async()=>{const data={app:'Carnet EPS',version:4,appVersion:'5.13',exportedAt:new Date().toISOString(),classes:state.classes,students:state.students,observations:state.observations,cycles:state.cycles,semesters:state.semesters,followups:state.followups,evaluations:state.evaluations,schoolResults:state.schoolResults,disciplineRecords:state.disciplineRecords,parentMessages:state.parentMessages,cahierEntries:state.cahierEntries,calendarEvents:state.calendarEvents,classMeetings:state.classMeetings,classAppreciations:state.classAppreciations,classDocs:state.classDocs,settings:state.settings};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`carnet-eps-sauvegarde-${new Date().toISOString().slice(0,10)}.json`;a.style.display='none';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('backupStatus').textContent='Sauvegarde exportée.';};
$('restoreInput').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(data.app!=='Carnet EPS'||!Array.isArray(data.classes)||!Array.isArray(data.students))throw Error('Fichier non reconnu : classes et élèves manquants.');
  if(Number(data.version||0)>4)throw Error('Cette sauvegarde provient d’une version plus récente de Carnet EPS.');
  const stores=['classes','students','observations','cycles','semesters','followups','evaluations','schoolResults','disciplineRecords','parentMessages','cahierEntries','calendarEvents','classMeetings','classAppreciations','classDocs'];
  const payload={classes:data.classes,students:data.students,observations:data.observations||[],cycles:data.cycles||[],semesters:data.semesters||[],followups:data.followups||[],evaluations:data.evaluations||[],schoolResults:data.schoolResults||[],disciplineRecords:data.disciplineRecords||[],parentMessages:data.parentMessages||[],cahierEntries:data.cahierEntries||[],calendarEvents:data.calendarEvents||[],classMeetings:data.classMeetings||[],classAppreciations:data.classAppreciations||[],classDocs:data.classDocs||[]};
  for(const store of stores){
   if(!Array.isArray(payload[store]))throw Error('Structure invalide pour les données : '+store+'.');
   for(const item of payload[store])if(!item||typeof item!=='object'||Array.isArray(item)||typeof item.id!=='string'||!item.id.trim())throw Error('Une entrée est invalide dans '+store+'. La sauvegarde n’a pas été appliquée.');
  }
  if(!confirm('La restauration remplacera les données présentes sur cet appareil. Le fichier a été vérifié. Continuer ?')){e.target.value='';return;}
  const settings={id:'main',...(data.settings&&typeof data.settings==='object'&&!Array.isArray(data.settings)?data.settings:state.settings)};
  await new Promise((resolve,reject)=>{
   const tx=db.transaction([...stores,'settings'],'readwrite');
   stores.forEach(store=>{const objectStore=tx.objectStore(store);objectStore.clear();payload[store].forEach(item=>objectStore.put(item));});
   const settingsStore=tx.objectStore('settings');settingsStore.clear();settingsStore.put(settings);
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Restauration annulée.'));
  });
  await load();$('backupStatus').textContent='Sauvegarde restaurée. Les données précédentes ont été remplacées après vérification.';
 }catch(err){alert('Impossible de restaurer ce fichier : '+err.message);}
 e.target.value='';
};
$('resetBtn').onclick=async()=>{if(!confirm('Effacer définitivement toutes les données de Carnet EPS sur cet appareil ?'))return;if(!confirm('Dernière confirmation : cette action est irréversible sans sauvegarde.'))return;const stores=['classes','students','observations','cycles','semesters','settings','followups','evaluations','schoolResults','disciplineRecords','parentMessages','cahierEntries','calendarEvents','classMeetings','classAppreciations','classDocs'];try{await new Promise((resolve,reject)=>{const tx=db.transaction(stores,'readwrite');stores.forEach(store=>tx.objectStore(store).clear());tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Effacement annulé.'));});}catch(error){alert('Impossible d’effacer les données : '+error.message);return;}state={classes:[],students:[],observations:[],cycles:[],semesters:[],followups:[],evaluations:[],schoolResults:[],disciplineRecords:[],parentMessages:[],cahierEntries:[],calendarEvents:[],classMeetings:[],classAppreciations:[],classDocs:[],settings:{schoolYear:'2026-2027',cycleCount:5,sessionsPerCycle:9}};selectedClassId=null;await load();$('backupStatus').textContent='Toutes les données ont été effacées.';};
let installPrompt;$('installBtn').hidden=true;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').hidden=false;});$('installBtn').onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').hidden=true;};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
(async()=>{try{db=await openDB();await load();}catch(e){alert('Le stockage local ne peut pas être initialisé dans ce navigateur.');console.error(e);}})();
