/* V3.7 — suivi éducatif local */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const names={mot:'Mot dans le carnet',colle:'Heure de colle',rapport:"Rapport d'incident",exclusion:'Exclusion'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const plus=(d,n)=>{let x=new Date((d||today())+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);};
const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';
const pupil=p=>p?studentDisplay(p,state.students.filter(s=>s.classId===p.classId)):'Élève non retrouvé';
function fill(){
 const c=$('disciplineClass'),f=$('disciplineFilterClass');if(!c||!f)return;
 const old=c.value,oldf=f.value;
 c.innerHTML='<option value="">Choisir une classe</option>'+state.classes.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
 f.innerHTML='<option value="">Toutes les classes</option>'+state.classes.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
 if(state.classes.some(x=>x.id===old))c.value=old;if(state.classes.some(x=>x.id===oldf))f.value=oldf;fillPupils();
}
function fillPupils(selected=''){
 const s=$('disciplineStudent'),c=$('disciplineClass');if(!s||!c)return;
 const ps=state.students.filter(p=>!c.value||p.classId===c.value).sort((a,b)=>a.first.localeCompare(b.first,'fr'));
 s.innerHTML='<option value="">Choisir un élève</option>'+ps.map(p=>'<option value="'+esc(p.id)+'">'+esc(pupil(p))+'</option>').join('');
 if(ps.some(p=>p.id===selected))s.value=selected;
}
function reset(){
 $('disciplineForm').reset();$('disciplineRecordId').value='';$('disciplineDate').value=today();$('disciplineReminderDate').value=plus(today(),7);
 $('disciplineFormTitle').textContent='Enregistrer une situation';$('disciplineSaveBtn').textContent='Enregistrer';$('disciplineCancelEdit').hidden=true;fill();fields();
}
function fields(){
 const t=$('disciplineType').value;
 document.querySelectorAll('.discipline-time-field').forEach(x=>x.hidden=t!=='colle');
 document.querySelectorAll('.discipline-reminder-field').forEach(x=>x.hidden=t!=='mot');
 document.querySelectorAll('.discipline-end-field').forEach(x=>x.hidden=t!=='exclusion');
}
function dueDate(r){return r.type==='mot'?(r.reminderDate||''):r.type==='colle'?(r.date||''):'';}
function card(r){
 const p=state.students.find(x=>x.id===r.studentId),c=state.classes.find(x=>x.id===r.classId),d=dueDate(r);
 const late=r.status!=='done'&&d&&d<today();
 const when=r.type==='mot'?'À vérifier le '+fmt(r.reminderDate):r.type==='colle'?'Retenue le '+fmt(r.date)+(r.time?' à '+r.time:''):'Le '+fmt(r.date)+(r.endDate?' · fin '+fmt(r.endDate):'');
 return '<article class="discipline-card '+(late?'is-late':'')+'"><div class="discipline-card-head"><div><strong><button type="button" class="discipline-student-link" data-open-profile="'+esc(r.studentId)+'">'+esc(pupil(p))+'</button> · '+esc(c?.name||'Classe inconnue')+'</strong><small>'+esc(when)+'</small></div><span class="discipline-status '+(r.status==='done'?'done':'')+'">'+(r.status==='done'?'Terminé':late?'En retard':'À suivre')+'</span></div><span class="discipline-kind">'+esc(names[r.type])+'</span><p>'+esc(r.description)+'</p>'+(r.followup?'<p class="discipline-followup"><strong>Suite :</strong> '+esc(r.followup)+'</p>':'')+'<div class="discipline-actions">'+(r.status==='done'?'<button class="mini-btn" data-reopen="'+esc(r.id)+'">Réouvrir</button>':'<button class="mini-btn" data-done="'+esc(r.id)+'">Marquer terminé</button>')+'<button class="mini-btn" data-edit="'+esc(r.id)+'">Modifier</button><button class="mini-btn" data-delete="'+esc(r.id)+'">Supprimer</button></div></article>';
}
async function status(id,value){const r=state.disciplineRecords.find(x=>x.id===id);if(r){await put('disciplineRecords',{...r,status:value});await load();}}
function bind(host){
 host.querySelectorAll('[data-open-profile]').forEach(b=>b.onclick=()=>{showView('classes');openStudentProfile(b.dataset.openProfile);});
 host.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>status(b.dataset.done,'done'));
 host.querySelectorAll('[data-reopen]').forEach(b=>b.onclick=()=>status(b.dataset.reopen,'open'));
 host.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));
 host.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer cette entrée ?')){await del('disciplineRecords',b.dataset.delete);await load();}});
}
function edit(id){
 const r=state.disciplineRecords.find(x=>x.id===id);if(!r)return;
 $('disciplineRecordId').value=id;$('disciplineType').value=r.type;$('disciplineClass').value=r.classId;fillPupils(r.studentId);
 $('disciplineDate').value=r.date||today();$('disciplineTime').value=r.time||'';$('disciplineReminderDate').value=r.reminderDate||'';
 $('disciplineEndDate').value=r.endDate||'';$('disciplineDescription').value=r.description||'';$('disciplineFollowup').value=r.followup||'';
 $('disciplineFormTitle').textContent='Modifier une situation';$('disciplineSaveBtn').textContent='Enregistrer les modifications';$('disciplineCancelEdit').hidden=false;fields();
 $('disciplineForm').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderDiscipline(){
 if(!$('disciplineHistory'))return;fill();
 const records=[...(state.disciplineRecords||[])].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const upcoming=records.filter(r=>r.status!=='done'&&dueDate(r)).sort((a,b)=>dueDate(a).localeCompare(dueDate(b))||(a.time||'').localeCompare(b.time||''));
 const up=$('disciplineUpcoming');up.innerHTML=upcoming.length?upcoming.map(card).join(''):'<div class="discipline-empty">Aucune échéance à venir.</div>';bind(up);
 const type=$('disciplineFilterType').value,cls=$('disciplineFilterClass').value,st=$('disciplineFilterStatus').value,q=$('disciplineSearch').value.toLocaleLowerCase('fr');
 const rows=records.filter(r=>{
  if(type&&r.type!==type)return false;if(cls&&r.classId!==cls)return false;if(st&&r.status!==st)return false;
  const p=state.students.find(x=>x.id===r.studentId),c=state.classes.find(x=>x.id===r.classId);
  return !q||[p?.first,p?.last,c?.name,r.description,r.followup,names[r.type]].join(' ').toLocaleLowerCase('fr').includes(q);
 });
 const hist=$('disciplineHistory');hist.innerHTML=rows.length?rows.map(card).join(''):'<div class="discipline-empty">Aucune entrée correspondante.</div>';bind(hist);
 const counts={mot:0,colle:0,rapport:0,exclusion:0};records.filter(r=>r.status!=='done').forEach(r=>counts[r.type]++);
 $('disciplineStats').innerHTML=Object.entries(counts).map(([k,v])=>'<div class="discipline-stat"><strong>'+v+'</strong><span>'+esc(names[k])+' · en cours</span></div>').join('');
 const mini=upcoming.filter(r=>r.type==='mot'||r.type==='colle').slice(0,6).map(r=>{
  const p=state.students.find(x=>x.id===r.studentId),c=state.classes.find(x=>x.id===r.classId);
  return '<article class="discipline-card"><strong>'+esc(pupil(p))+' · '+esc(c?.name||'')+'</strong><small> '+esc(names[r.type])+' · '+esc(r.type==='mot'?'À vérifier '+fmt(r.reminderDate):fmt(r.date)+(r.time?' à '+r.time:''))+'</small></article>';
 }).join('')||'<div class="discipline-empty">Aucun mot à vérifier ou retenue programmée.</div>';
 if($('disciplineDashboardAgenda'))$('disciplineDashboardAgenda').innerHTML=mini;
 if($('disciplineTimetableAgenda'))$('disciplineTimetableAgenda').innerHTML=mini;
}
$('disciplineClass').addEventListener('change',()=>fillPupils());
$('disciplineType').addEventListener('change',fields);
$('disciplineDate').addEventListener('change',()=>{if($('disciplineType').value==='mot'&&!$('disciplineRecordId').value)$('disciplineReminderDate').value=plus($('disciplineDate').value,7);});
$('disciplineNewBtn').onclick=()=>{reset();$('disciplineForm').scrollIntoView({behavior:'smooth'});};
$('disciplineCancelEdit').onclick=reset;
function smartDictate(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('disciplineVoiceStatus').textContent="Dictée vocale indisponible dans ce navigateur.";return;}
 const rec=new SR();rec.lang='fr-FR';rec.interimResults=false;rec.maxAlternatives=1;
 $('disciplineVoiceStatus').textContent="Écoute en cours… Dicte par exemple : « J’ai mis un mot à Mathis en 5A ».";
 $('disciplineDictate').textContent='■ Arrêter';$('disciplineDictate').onclick=()=>rec.stop();
 rec.onresult=e=>{
  const phrase=String(e.results?.[0]?.[0]?.transcript||'').trim();if(!phrase)return;
  $('disciplineDescription').value=phrase;
  const n=phrase.toLocaleLowerCase('fr').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  let type='';if(/\\b(mot|carnet)\\b/i.test(phrase))type='mot';else if(/\\b(colle|retenue)\\b/i.test(phrase))type='colle';else if(/\\b(rapport|incident)\\b/i.test(phrase))type='rapport';else if(/\\b(exclu|exclusion)\\b/i.test(phrase))type='exclusion';
  if(type)$('disciplineType').value=type;fields();
  const classes=state.classes.filter(c=>n.includes(String(c.name).toLocaleLowerCase('fr').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'')));
  if(classes.length===1){$('disciplineClass').value=classes[0].id;fillPupils();}
  const candidates=state.students.filter(p=>(!$('disciplineClass').value||p.classId===$('disciplineClass').value)&&n.includes(String(p.first).toLocaleLowerCase('fr').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'')));
  if(candidates.length===1){if(!$('disciplineClass').value){$('disciplineClass').value=candidates[0].classId;fillPupils();}$('disciplineStudent').value=candidates[0].id;}
  if(type==='mot')$('disciplineReminderDate').value=/semaine prochaine/i.test(phrase)?plus(today(),7):plus(today(),7);
  if(type==='colle'){const tm=phrase.match(/\\b(\\d{1,2})\\s*h\\s*(\\d{1,2})?\\b/i);if(tm)$('disciplineTime').value=String(tm[1]).padStart(2,'0')+':'+String(tm[2]||'00').padStart(2,'0');}
  if(/demain/i.test(phrase))$('disciplineDate').value=plus(today(),1);
  if(n.includes('apresdemain'))$('disciplineDate').value=plus(today(),2);
  $('disciplineVoiceStatus').textContent=(type?'Type détecté. ':'')+(classes.length===1?'Classe détectée. ':'')+(candidates.length===1?'Élève détecté. ':'Vérifie la classe et l’élève.')+'Relis et complète les champs avant d’enregistrer.';
 };
 rec.onerror=e=>{$('disciplineVoiceStatus').textContent='Dictée interrompue : '+e.error+'.';};
 rec.onend=()=>{$('disciplineDictate').textContent='🎙 Dicter';$('disciplineDictate').onclick=smartDictate;};
 try{rec.start();}catch(e){$('disciplineVoiceStatus').textContent='Impossible de démarrer la dictée.';$('disciplineDictate').textContent='🎙 Dicter';}
}
$('disciplineDictate').onclick=smartDictate;
$('disciplineForm').onsubmit=async e=>{
 e.preventDefault();const type=$('disciplineType').value,date=$('disciplineDate').value||today(),classId=$('disciplineClass').value,studentId=$('disciplineStudent').value;
 if(!classId||!studentId){alert('Choisis une classe et un élève.');return;}
 const description=$('disciplineDescription').value.trim();if(!description)return;
 const id=$('disciplineRecordId').value||uid(),old=state.disciplineRecords.find(x=>x.id===id);
 const r={...(old||{}),id,type,classId,studentId,date,time:type==='colle'?$('disciplineTime').value:'',reminderDate:type==='mot'?$('disciplineReminderDate').value:'',endDate:type==='exclusion'?$('disciplineEndDate').value:'',description,followup:$('disciplineFollowup').value.trim(),status:old?.status||'open',createdAt:old?.createdAt||new Date().toISOString()};
 if(type==='mot'&&!r.reminderDate){alert('Indique une date de vérification.');return;}
 if(type==='colle'&&!r.time){alert('Indique l’heure de la retenue.');return;}
 await put('disciplineRecords',r);reset();await load();$('disciplineHistory').scrollIntoView({behavior:'smooth'});
};
$('disciplineFilterType').onchange=renderDiscipline;$('disciplineFilterClass').onchange=renderDiscipline;$('disciplineFilterStatus').onchange=renderDiscipline;$('disciplineSearch').oninput=renderDiscipline;
reset();
window.renderDiscipline=renderDiscipline;
})();