/* V5.0 — préparation d'appréciations EPS factuelles, sans IA distante */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('fr-FR'):'';
let generated=false;
function fillStudents(){
 const c=$('appreciationClass'),s=$('appreciationStudent');if(!c||!s)return;
 const oldC=c.value,oldS=s.value;
 c.innerHTML='<option value="">Choisir une classe</option>'+state.classes.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
 if(state.classes.some(x=>x.id===oldC))c.value=oldC;
 const pupils=state.students.filter(x=>x.classId===c.value).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
 s.innerHTML='<option value="">Choisir un élève</option>'+pupils.map(p=>'<option value="'+esc(p.id)+'">'+esc(studentDisplay(p,pupils))+'</option>').join('');
 if(pupils.some(p=>p.id===oldS))s.value=oldS;
}
function collect(){
 const p=state.students.find(x=>x.id===$('appreciationStudent').value);
 const start=$('appreciationStart').value,end=$('appreciationEnd').value;
 if(!p||!start||!end||end<start)return null;
 const within=d=>!d||(d>=start&&d<=end);
 const obs=state.observations.filter(o=>o.studentId===p.id&&within(o.date)).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 const evals=state.evaluations.filter(e=>e.classId===p.classId&&within(e.date)).map(e=>({e,r:(e.results||[]).find(x=>x.studentId===p.id)})).filter(x=>x.r);
 const follow=state.followups.filter(f=>f.studentId===p.id&&(!f.end||f.end>=start)&&(!f.start||f.start<=end));
 return {p,obs,evals,follow,start,end};
}
function generate(){
 generated=false;
 const d=collect();if(!d){$('appreciationStatus').textContent='Choisis une classe, un élève et une période valide.';return;}
 const {p,obs,evals,follow,start,end}=d;
 if(!obs.length&&!evals.length&&!follow.length){$('appreciationStatus').textContent='Aucune observation, évaluation ou fiche de suivi trouvée sur cette période. Ajoute des éléments ou élargis la période.';$('appreciationText').value='';return;}
 const positives=obs.filter(o=>['Réussite','Progression','Engagement'].includes(o.type));
 const axes=obs.filter(o=>['Point à travailler','Comportement'].includes(o.type));
 const skills=obs.filter(o=>['Technique','Tactique'].includes(o.type));
 const other=obs.filter(o=>!['Réussite','Progression','Engagement','Point à travailler','Comportement','Technique','Tactique'].includes(o.type));
 const snippets=arr=>arr.map(o=>String(o.text||'').trim()).filter(Boolean);
 const unique=a=>[...new Set(a)];
 const parts=[];
 const style=$('appreciationStyle').value;
 if(positives.length){const texts=unique(snippets(positives));parts.push(style==='courte'?'Des réussites et des progrès ont été observés.':'Les observations soulignent '+texts.slice(0,2).join(' ; ').replace(/[.!?]+$/,'')+'.');}
 if(skills.length){const texts=unique(snippets(skills));parts.push('Sur le plan moteur et méthodologique : '+texts.slice(0,2).join(' ; ').replace(/[.!?]+$/,'')+'.');}
 if(axes.length){const texts=unique(snippets(axes));parts.push('Un point de vigilance reste à travailler : '+texts.slice(0,2).join(' ; ').replace(/[.!?]+$/,'')+'.');}
 if(other.length){parts.push('Autres éléments relevés : '+unique(snippets(other)).slice(0,1).join(' ; ').replace(/[.!?]+$/,'')+'.');}
 const evalLines=[];
 evals.forEach(({e,r})=>{
  const vals=(e.criteria||[]).map((criterion,i)=>({criterion,value:r.values?.[i]})).filter(x=>String(x.value||'').trim());
  vals.slice(0,3).forEach(x=>evalLines.push(x.criterion+' : '+x.value));
  if(r.comment)evalLines.push(r.comment);
 });
 if(evalLines.length)parts.push('Les évaluations de la période font apparaître : '+unique(evalLines).slice(0,3).join(' ; ').replace(/[.!?]+$/,'')+'.');
 if(follow.length){const objectives=unique(follow.flatMap(f=>f.objectives||[]).filter(Boolean));if(objectives.length)parts.push('Les objectifs de travail identifiés portent notamment sur '+objectives.slice(0,2).join(' et ')+'.');}
 let intro=style==='courte'?'En EPS, ':style==='bulletin'?'En EPS, sur la période du '+fmt(start)+' au '+fmt(end)+', ':'Sur la période du '+fmt(start)+' au '+fmt(end)+', ';
 let output=intro+parts.join(' ');
 if(style==='bulletin'&&!/\.$/.test(output))output+='.';
 $('appreciationText').value=output;
 $('appreciationEvidence').textContent=obs.length+' observation(s), '+evals.length+' évaluation(s) et '+follow.length+' fiche(s) de suivi prises en compte. Les formulations sont assemblées à partir des données saisies : relis, corrige et contextualise avant utilisation.';
 $('appreciationStatus').textContent='Proposition générée. Elle n’est pas enregistrée automatiquement.';
 generated=true;
}
async function copy(){
 const area=$('appreciationText');if(!area.value.trim())return;
 try{await navigator.clipboard.writeText(area.value);}catch(e){area.focus();area.select();document.execCommand('copy');}
 $('appreciationStatus').textContent='Appréciation copiée. Tu peux la coller dans ton outil de saisie.';
}
function invalidate(){generated=false;$('appreciationEvidence').textContent='';$('appreciationStatus').textContent='Paramètres modifiés : génère à nouveau la proposition pour actualiser les données.';}
function render(){
 if(!$('appreciationClass'))return;
 const prev=$('appreciationClass').value;fillStudents();
 if(!prev&&!$('appreciationStart').value)$('appreciationStart').value=(state.settings.schoolYear||'2026-2027').slice(0,4)+'-09-01';
 if(!$('appreciationEnd').value)$('appreciationEnd').value=today();
}
$('appreciationClass').addEventListener('change',()=>{fillStudents();invalidate();});
['appreciationStudent','appreciationStart','appreciationEnd','appreciationStyle'].forEach(id=>$(id).addEventListener('change',invalidate));
async function generateBatch(){
 const classId=$('appreciationClass').value,start=$('appreciationStart').value,end=$('appreciationEnd').value;
 const pupils=state.students.filter(p=>p.classId===classId).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
 if(!classId||!start||!end||end<start){$('appreciationBatchStatus').textContent='Choisis une classe et une période valide.';return;}
 if(!pupils.length){$('appreciationBatchStatus').textContent='Aucun élève dans cette classe.';return;}
 const select=$('appreciationStudent'),oldStudent=select.value,oldText=$('appreciationText').value;
 const blocks=[];let skipped=0;
 for(const p of pupils){
  select.value=p.id;generate();
  if(generated&&$('appreciationText').value.trim())blocks.push(studentDisplay(p,pupils)+'\n'+$('appreciationText').value.trim());
  else skipped++;
 }
 select.value=oldStudent;$('appreciationText').value=oldText;generated=false;
 $('appreciationBatchText').value=blocks.join('\n\n'+'—'.repeat(24)+'\n\n');
 $('appreciationBatchStatus').textContent=blocks.length+' appréciation(s) préparée(s) · '+skipped+' élève(s) sans élément sur la période. Relis et personnalise chaque texte avant utilisation.';
}
async function copyBatch(){
 const area=$('appreciationBatchText');if(!area.value.trim())return;
 try{await navigator.clipboard.writeText(area.value);}catch(e){area.focus();area.select();document.execCommand('copy');}
 $('appreciationBatchStatus').textContent='Toutes les appréciations ont été copiées.';
}
$('appreciationGenerate').onclick=generate;$('appreciationCopy').onclick=copy;$('appreciationGenerateBatch').onclick=generateBatch;$('appreciationCopyBatch').onclick=copyBatch;
const oldShow=window.showView;window.showView=function(name){if(typeof oldShow==='function')oldShow(name);if(name==='appreciations')render();};
const oldRender=window.render;window.render=function(){if(typeof oldRender==='function')oldRender();render();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
window.openStudentAppreciation=function(id){const p=state.students.find(x=>x.id===id);if(!p)return;showView('appreciations');fillStudents();$('appreciationClass').value=p.classId;fillStudents();$('appreciationStudent').value=id;invalidate();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-open-student-appreciation]');if(b)window.openStudentAppreciation(b.dataset.openStudentAppreciation);});
})();
