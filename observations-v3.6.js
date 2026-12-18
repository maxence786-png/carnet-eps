/* Carnet EPS V3.6 — journal transversal des observations.
   Lecture et filtres locaux uniquement ; aucune donnée élève n'est transmise. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const escJ=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
function fillSelect(el,items,first){
 if(!el)return;const old=el.value;
 el.innerHTML='<option value="">'+first+'</option>'+items.map(x=>'<option value="'+escJ(x.value)+'">'+escJ(x.label)+'</option>').join('');
 if(items.some(x=>x.value===old))el.value=old;
}
function renderJournal(){
 const host=$('observationJournalList');if(!host||typeof state==='undefined')return;
 const cls=$('journalClass')?.value||'',student=$('journalStudent')?.value||'',type=$('journalType')?.value||'';
 const from=$('journalFrom')?.value||'',to=$('journalTo')?.value||'',q=norm($('journalSearch')?.value||'');
 const classes=[...state.classes].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
 fillSelect($('journalClass'),classes.map(c=>({value:c.id,label:c.name})),'Toutes les classes');
 const pupils=state.students.filter(p=>!cls||p.classId===cls).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
 fillSelect($('journalStudent'),pupils.map(p=>({value:p.id,label:studentDisplay(p,pupils)})),'Tous les élèves');
 const chosenStudent=$('journalStudent')?.value||student;
 const types=[...new Set(state.observations.map(o=>o.type||'Observation'))].sort((a,b)=>a.localeCompare(b,'fr'));
 fillSelect($('journalType'),types.map(t=>({value:t,label:t})),'Toutes les catégories');
 const activeType=$('journalType')?.value||type;
 const rows=state.observations.filter(o=>{
  const p=state.students.find(x=>x.id===o.studentId),classId=o.classId||p?.classId||'';
  if(cls&&classId!==cls)return false;
  if(chosenStudent&&o.studentId!==chosenStudent)return false;
  if(activeType&&(o.type||'Observation')!==activeType)return false;
  if(from&&String(o.date||'')<from)return false;
  if(to&&String(o.date||'')>to)return false;
  const c=state.classes.find(x=>x.id===classId);
  return !q||norm([o.text,o.type,o.cycleName,o.sessionName,c?.name,p?.first,p?.last].join(' ')).includes(q);
 }).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 $('journalCount').textContent=rows.length+' observation(s) affichée(s) sur '+state.observations.length;
 host.innerHTML=rows.length?rows.map(o=>{
  const p=state.students.find(x=>x.id===o.studentId),classId=o.classId||p?.classId||'',c=state.classes.find(x=>x.id===classId);
  const label=p?studentDisplay(p,state.students.filter(x=>x.classId===p.classId)):(o.type==='Bilan collectif'?'Bilan collectif':'Observation de classe');
  return '<article class="journal-observation"><div class="journal-observation-head"><div><strong>'+escJ(label)+'</strong><span>'+escJ(c?.name||'Classe non précisée')+'</span></div><time>'+escJ(o.date?new Date(o.date+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée')+'</time></div><span class="journal-type">'+escJ(o.type||'Observation')+'</span><p>'+escJ(o.text||'')+'</p>'+(o.cycleName||o.sessionName?'<small>'+escJ([o.cycleName,o.sessionName].filter(Boolean).join(' · '))+'</small>':'')+'<div class="journal-actions">'+(p?'<button type="button" class="mini-btn" data-journal-student="'+escJ(p.id)+'">Ouvrir la fiche élève</button>':'')+(c?'<button type="button" class="mini-btn" data-journal-class="'+escJ(c.id)+'">Voir la classe</button>':'')+'</div></article>';
 }).join(''):'<div class="journal-empty"><strong>Aucune observation trouvée</strong><p>Modifie les filtres ou efface la recherche.</p></div>';
 host.querySelectorAll('[data-journal-student]').forEach(b=>b.onclick=()=>{showView('classes');selectedClassId=state.students.find(p=>p.id===b.dataset.journalStudent)?.classId;renderClasses();openStudentProfile(b.dataset.journalStudent);});
 host.querySelectorAll('[data-journal-class]').forEach(b=>b.onclick=()=>{selectedClassId=b.dataset.journalClass;showView('classes');renderClasses();});
}
['journalClass','journalStudent','journalType','journalFrom','journalTo'].forEach(id=>$(id)?.addEventListener('change',()=>{if(id==='journalClass'&&$('journalStudent'))$('journalStudent').value='';renderJournal();}));
$('journalSearch')?.addEventListener('input',renderJournal);
$('journalReset')?.addEventListener('click',()=>{['journalClass','journalStudent','journalType','journalFrom','journalTo','journalSearch'].forEach(id=>{if($(id))$(id).value='';});renderJournal();});
const oldRender=window.render;
if(typeof oldRender==='function')window.render=function(){oldRender();renderJournal();};
const oldShow=window.showView;
if(typeof oldShow==='function')window.showView=function(name){oldShow(name);if(name==='observations')renderJournal();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',renderJournal);else renderJournal();
})();
