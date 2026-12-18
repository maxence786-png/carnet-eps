/* V5.3–V5.5 — analyse des compétences, progression et documents pédagogiques */
(function(){
'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const levels=['À renforcer','En cours','Maîtrisé','Non observé'];
const dateOK=(d,a,b)=>!d||((!a||d>=a)&&(!b||d<=b));
const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';
let docHTML='';
function options(el,items,placeholder,keep=true){const old=keep?el.value:'';el.innerHTML='<option value="">'+placeholder+'</option>'+items.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.label)+'</option>').join('');if(items.some(x=>x.id===old))el.value=old;}
function fillAnalysis(){
 const c=$('caClass'),y=$('caCycle'),pc=$('prClass'),ps=$('prStudent'),dc=$('docClass'),ds=$('docStudent');
 if(!c||!y||!pc||!ps||!dc||!ds)return;
 const classes=state.classes.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(x=>({id:x.id,label:x.name}));
 options(c,classes,'Choisir une classe');options(pc,classes,'Choisir une classe');options(dc,classes,'Choisir une classe');
 const cycles=state.cycles.filter(x=>!x.classId||!c.value||x.classId===c.value).map(x=>({id:x.id,label:x.name+(x.activity?' — '+x.activity:'')}));
 options(y,cycles,'Tous les cycles');
 const students=state.students.filter(x=>x.classId===pc.value).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr')).map(x=>({id:x.id,label:studentDisplay(x,state.students.filter(p=>p.classId===x.classId))}));
 options(ps,students,'Choisir un élève');const dStudents=state.students.filter(x=>x.classId===dc.value).sort((a,b)=>a.first.localeCompare(b.first,'fr')).map(x=>({id:x.id,label:studentDisplay(x,state.students.filter(p=>p.classId===x.classId))}));
 options(ds,dStudents,'Choisir un élève');
 $('docStudentWrap').hidden=$('docMode').value!=='student';
}
function competence(){
 const classId=$('caClass').value,cycleId=$('caCycle').value,host=$('caOutput');
 if(!classId){host.innerHTML='<p class="muted">Choisis une classe pour afficher l’analyse.</p>';return;}
 const evals=state.evaluations.filter(e=>e.classId===classId&&(!cycleId||e.cycleId===cycleId));
 const map=new Map();
 evals.forEach(e=>(e.criteria||[]).forEach((criterion,i)=>{
  if(!map.has(criterion))map.set(criterion,{counts:Object.fromEntries([...levels,'Non renseigné'].map(x=>[x,0])),records:0,evals:0});
  const item=map.get(criterion);item.evals++;
  (e.results||[]).forEach(r=>{const value=r.values?.[i];item.counts[levels.includes(value)?value:'Non renseigné']++;item.records++;});
 }));
 if(!map.size){host.innerHTML='<div class="panel"><p>Aucune évaluation avec critères pour cette sélection.</p></div>';return;}
 const total=[...map.values()].reduce((n,x)=>n+x.records,0);
 host.innerHTML='<div class="analysis-summary"><article><strong>'+evals.length+'</strong><span>évaluations</span></article><article><strong>'+map.size+'</strong><span>critères suivis</span></article><article><strong>'+total+'</strong><span>résultats élèves enregistrés</span></article></div>'+[...map.entries()].map(([name,item])=>{
  const observed=item.counts['Maîtrisé']+item.counts['En cours']+item.counts['À renforcer']+item.counts['Non observé'];
  const denom=observed||1;
  return '<article class="analysis-card"><div class="analysis-card-head"><strong>'+esc(name)+'</strong><small>'+item.evals+' évaluation(s) · '+observed+' résultat(s) renseigné(s)</small></div><div class="analysis-bar">'+levels.map(l=>'<span class="seg seg-'+(l==='À renforcer'?'low':l==='En cours'?'mid':l==='Maîtrisé'?'high':'na')+'" style="width:'+(item.counts[l]/denom*100)+'%" title="'+esc(l)+' : '+item.counts[l]+'"></span>').join('')+'</div><div class="analysis-legend">'+levels.map(l=>'<span>'+esc(l)+' <b>'+item.counts[l]+'</b></span>').join('')+'<span>Non renseigné <b>'+item.counts['Non renseigné']+'</b></span></div></article>';
 }).join('')+'<p class="muted">Les effectifs correspondent aux saisies disponibles. Une absence de résultat ne signifie pas une difficulté ou une absence de compétence.</p>';
}
function progression(){
 const classId=$('prClass').value,studentId=$('prStudent').value,criterion=$('prCriterion').value,host=$('prOutput');
 if(!classId||!studentId){host.innerHTML='<p class="muted">Choisis une classe et un élève.</p>';return;}
 const records=state.evaluations.filter(e=>e.classId===classId&&(e.criteria||[]).includes(criterion)).flatMap(e=>{
  const i=e.criteria.indexOf(criterion),r=(e.results||[]).find(x=>x.studentId===studentId),value=r?.values?.[i];
  return r?[{date:e.date||'',title:e.title||'Évaluation',activity:e.activity||'',value:levels.includes(value)?value:(value||'Non renseigné'),comment:r.comment||''}]:[];
 }).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 if(!criterion){host.innerHTML='<p class="muted">Choisis un critère.</p>';return;}
 if(!records.length){host.innerHTML='<div class="panel"><p>Aucun résultat enregistré pour cet élève et ce critère.</p></div>';return;}
 const order={'À renforcer':0,'En cours':1,'Maîtrisé':2};
 const standard=records.every(r=>Object.prototype.hasOwnProperty.call(order,r.value));
 let trend='Évolution non calculée';
 if(standard&&records.length>=2){const first=order[records[0].value],last=order[records.length-1].value;trend=order[last]>first?'Niveau renseigné en hausse':order[last]<first?'Niveau renseigné en baisse':'Niveau renseigné stable';}
 const pupil=state.students.find(x=>x.id===studentId);
 host.innerHTML='<div class="analysis-summary"><article><strong>'+records.length+'</strong><span>évaluation(s)</span></article><article><strong>'+esc(records[records.length-1].value)+'</strong><span>dernier niveau saisi</span></article><article><strong>'+esc(trend)+'</strong><span>lecture chronologique</span></article></div><div class="panel"><h3>'+esc(studentDisplay(pupil,state.students.filter(p=>p.classId===classId)))+' · '+esc(criterion)+'</h3>'+records.map((r,i)=>'<div class="progress-entry"><span class="progress-dot"></span><div><strong>'+esc(r.title)+'</strong><small>'+fmt(r.date)+(r.activity?' · '+esc(r.activity):'')+'</small><p>'+esc(r.value)+'</p>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+'</div></div>').join('')+'</div><p class="muted">Cette lecture compare les libellés saisis dans le temps. Elle ne constitue pas une note, un diagnostic ni une appréciation automatique de l’élève.</p>';
}
function refreshCriterion(){
 const classId=$('prClass').value,studentId=$('prStudent').value,select=$('prCriterion'),old=select.value;
 const set=new Set(state.evaluations.filter(e=>e.classId===classId).flatMap(e=>e.criteria||[]));
 const arr=[...set].sort((a,b)=>a.localeCompare(b,'fr'));select.innerHTML='<option value="">Choisir un critère</option>'+arr.map(x=>'<option>'+esc(x)+'</option>').join('');
 if(arr.includes(old))select.value=old;progression();
}
function generateDocument(){
 const mode=$('docMode').value,classId=$('docClass').value,studentId=$('docStudent').value,start=$('docStart').value,end=$('docEnd').value;
 if(!classId|| (mode==='student'&&!studentId) || (start&&end&&end<start)){$('docStatus').textContent='Vérifie la classe, l’élève et les dates.';return;}
 const pupils=state.students.filter(p=>p.classId===classId&&(mode==='class'||p.id===studentId));
 const include={obs:$('docObs').checked,eval:$('docEval').checked,follow:$('docFollow').checked,discipline:$('docDiscipline').checked,school:$('docSchool').checked};
 const sections=pupils.map(p=>{
  const inRange=d=>dateOK(d,start,end);
  let html='<article class="doc-person"><h3>'+esc(studentDisplay(p,state.students.filter(x=>x.classId===classId)))+'</h3>';
  if(include.obs){const items=state.observations.filter(o=>o.studentId===p.id&&inRange(o.date)).sort((a,b)=>(a.date||'').localeCompare(b.date||''));html+='<h4>Observations EPS</h4>'+(items.length?items.map(o=>'<p><small>'+fmt(o.date)+' · '+esc(o.type||'Observation')+'</small><br>'+esc(o.text||'')+'</p>').join(''):'<p class="muted">Aucune observation sur la période.</p>');}
  if(include.eval){const items=state.evaluations.filter(e=>e.classId===classId&&inRange(e.date)).map(e=>({e,r:(e.results||[]).find(r=>r.studentId===p.id)})).filter(x=>x.r);html+='<h4>Évaluations EPS</h4>'+(items.length?items.map(({e,r})=>'<p><strong>'+esc(e.title)+'</strong> · '+fmt(e.date)+'<br>'+esc((e.criteria||[]).map((cr,i)=>cr+' : '+(r.values?.[i]||'Non renseigné')).join(' · '))+(r.comment?'<br>'+esc(r.comment):'')+'</p>').join(''):'<p class="muted">Aucune évaluation sur la période.</p>');}
  if(include.follow){const items=state.followups.filter(f=>f.studentId===p.id&&(!f.end||inRange(f.end)||(!start||f.end>=start)&&(!end||f.start<=end)));html+='<h4>Fiches de suivi</h4>'+(items.length?items.map(f=>'<p><strong>'+fmt(f.start)+' – '+fmt(f.end)+'</strong><br>Objectifs : '+esc((f.objectives||[]).filter(Boolean).join(' ; '))+'<br>Bilan enseignant : '+esc(f.teacherReview||'Non renseigné')+'</p>').join(''):'<p class="muted">Aucune fiche sur la période.</p>');}
  if(include.discipline){const items=state.disciplineRecords.filter(r=>r.studentId===p.id&&inRange(r.date));html+='<h4>Vie scolaire</h4>'+(items.length?items.map(r=>'<p>'+fmt(r.date)+' · '+esc(r.type)+' · '+esc(r.description)+' · '+esc(r.status==='done'?'Traité':'En cours')+'</p>').join(''):'<p class="muted">Aucun élément sur la période.</p>');}
  if(include.school){const items=state.schoolResults.filter(r=>r.studentId===p.id&&inRange(r.date));html+='<h4>Résultats scolaires importés</h4>'+(items.length?items.map(r=>'<p>'+esc(r.subject)+' · '+esc(r.period)+' : '+esc(r.grade)+(r.average?' (moyenne '+esc(r.average)+')':'')+'</p>').join(''):'<p class="muted">Aucun résultat sur la période.</p>');}
  return html+'</article>';
 });
 const className=state.classes.find(c=>c.id===classId)?.name||'Classe';
 docHTML='<div class="doc-document"><h2>'+(mode==='student'?'Bilan individuel':'Synthèse de classe')+' — '+esc(className)+'</h2><p>Période : '+(start?fmt(start):'début non précisé')+' au '+(end?fmt(end):'aujourd’hui')+'</p>'+ (sections.join('')||'<p>Aucun élève dans cette sélection.</p>')+'<p class="muted">Document généré à partir des données locales de Carnet EPS. À relire et compléter avant toute transmission.</p></div>';
 $('docOutput').innerHTML=docHTML;$('docStatus').textContent='Document préparé : '+pupils.length+' élève(s). Rien n’a été envoyé.';
}
function printDocument(){
 if(!docHTML){$('docStatus').textContent='Prépare d’abord le document.';return;}
 const w=window.open('','_blank');if(!w){$('docStatus').textContent='Autorise la fenêtre d’impression pour ce site puis réessaie.';return;}
 w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Document pédagogique EPS</title><style>body{font:12px Arial;color:#24362d;margin:18mm}h2{font-size:22px}h3{font-size:16px;border-bottom:1px solid #ccc;padding-bottom:6px}h4{margin:18px 0 6px;color:#315b48}.doc-person{break-inside:avoid;border-bottom:1px solid #ddd;padding:8px 0 16px}.doc-person p{line-height:1.5;margin:6px 0}small{color:#66776d}@media print{.doc-person{break-inside:avoid}}</style></head><body>'+docHTML+'</body></html>');w.document.close();w.focus();setTimeout(()=>w.print(),300);
}
$('caClass').addEventListener('change',()=>{fillAnalysis();competence();});$('caCycle').addEventListener('change',competence);
$('prClass').addEventListener('change',()=>{fillAnalysis();refreshCriterion();});$('prStudent').addEventListener('change',progression);$('prCriterion').addEventListener('change',progression);
$('docMode').addEventListener('change',()=>{fillAnalysis();$('docOutput').innerHTML='';docHTML='';});$('docClass').addEventListener('change',()=>{fillAnalysis();$('docOutput').innerHTML='';docHTML='';});
$('docGenerate').onclick=generateDocument;$('docPrint').onclick=printDocument;
function render(){fillAnalysis();competence();refreshCriterion();}
const oldShow=window.showView;window.showView=function(name){if(typeof oldShow==='function')oldShow(name);if(['competenceAnalysis','progression','documents'].includes(name))render();};
const oldRender=window.render;window.render=function(){if(typeof oldRender==='function')oldRender();render();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
