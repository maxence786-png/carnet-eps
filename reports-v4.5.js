/* V4.5 — bilans individuels transversaux, génération locale et impression */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';
let lastReport=null;
function fill(){
 const c=$('reportClass'),s=$('reportStudent');if(!c||!s)return;
 const old=c.value,oldStudent=s.value;
 c.innerHTML='<option value="">Choisir une classe</option>'+state.classes.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
 if(state.classes.some(x=>x.id===old))c.value=old;
 fillStudents(state.students.some(x=>x.id===oldStudent)?oldStudent:'');
}
function fillStudents(selected=''){
 const s=$('reportStudent'),c=$('reportClass');if(!s||!c)return;
 const pupils=state.students.filter(x=>x.classId===c.value).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
 s.innerHTML='<option value="">Choisir un élève</option>'+pupils.map(p=>'<option value="'+esc(p.id)+'">'+esc(studentDisplay(p,pupils))+'</option>').join('');
 if(pupils.some(p=>p.id===selected))s.value=selected;
}
function inRange(date,start,end){return (!date||(date>=start&&date<=end));}
function section(title,body,empty){return '<section class="report-section"><h3>'+esc(title)+'</h3>'+(body||'<p class="muted">'+esc(empty||'Aucune donnée sur la période.')+'</p>')+'</section>';}
function generate(){
 lastReport=null;$('reportPreview').hidden=true;
 const student=state.students.find(x=>x.id===$('reportStudent').value),cl=state.classes.find(x=>x.id===$('reportClass').value);
 const start=$('reportStart').value,end=$('reportEnd').value;
 if(!student||!cl){$('reportStatus').textContent='Choisis une classe et un élève.';return;}
 if(!start||!end||end<start){$('reportStatus').textContent='Vérifie les dates de début et de fin.';return;}
 const display=studentDisplay(student,state.students.filter(x=>x.classId===student.classId));
 const include=id=>$(id).checked;
 const observations=include('reportIncludeObs')?state.observations.filter(o=>o.studentId===student.id&&inRange(o.date,start,end)).sort((a,b)=>(a.date||'').localeCompare(b.date||'')):[];
 const evals=include('reportIncludeEval')?state.evaluations.filter(e=>inRange(e.date,start,end)).map(e=>({evaluation:e,result:(e.results||[]).find(r=>r.studentId===student.id)})).filter(x=>x.result):[];
 const followups=include('reportIncludeFollow')?state.followups.filter(f=>f.studentId===student.id&&(!f.end||f.end>=start)&&(!f.start||f.start<=end)).sort((a,b)=>(a.start||'').localeCompare(b.start||'')):[];
 const discipline=include('reportIncludeDiscipline')?(state.disciplineRecords||[]).filter(r=>r.studentId===student.id&&inRange(r.date,start,end)).sort((a,b)=>(a.date||'').localeCompare(b.date||'')):[];
 const school=include('reportIncludeSchool')?state.schoolResults.filter(r=>r.studentId===student.id&&(!r.date||inRange(r.date,start,end))):[];
 const obsHtml=observations.map(o=>'<article class="report-item"><div><strong>'+esc(o.type||'Observation')+'</strong><time>'+fmt(o.date)+'</time></div><p>'+esc(o.text)+'</p>'+(o.cycleName?'<small>'+esc(o.cycleName)+(o.sessionName?' · '+esc(o.sessionName):'')+'</small>':'')+'</article>').join('');
 const evalHtml=evals.map(({evaluation:e,result:r})=>'<article class="report-item"><div><strong>'+esc(e.title||e.activity||'Évaluation EPS')+'</strong><time>'+fmt(e.date)+'</time></div><p>'+esc(e.activity||'')+(e.cycleName?' · '+esc(e.cycleName):'')+'</p><ul>'+((e.criteria||[]).map((c,i)=>'<li>'+esc(c)+' : <strong>'+esc(r.values?.[i]||'Non renseigné')+'</strong></li>').join(''))+'</ul>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+'</article>').join('');
 const followHtml=followups.map(f=>'<article class="report-item"><div><strong>Fiche de suivi</strong><time>'+fmt(f.start)+' – '+fmt(f.end)+'</time></div><p>Objectifs : '+esc((f.objectives||[]).filter(Boolean).join(' · ')||'Non renseignés')+'</p>'+(f.teacherReview?'<p><strong>Bilan enseignant :</strong> '+esc(f.teacherReview)+'</p>':'')+(f.teacherImprove?'<p><strong>Axes de progrès :</strong> '+esc(f.teacherImprove)+'</p>':'')+(f.studentPositive?'<p><strong>Points positifs (élève) :</strong> '+esc(f.studentPositive)+'</p>':'')+(f.studentImprove?'<p><strong>À améliorer (élève) :</strong> '+esc(f.studentImprove)+'</p>':'')+'</article>').join('');
 const names={mot:'Mot dans le carnet',colle:'Heure de colle',rapport:'Rapport d’incident',exclusion:'Exclusion'};
 const discHtml=discipline.map(r=>'<article class="report-item"><div><strong>'+esc(names[r.type]||r.type)+'</strong><time>'+fmt(r.date)+(r.time?' · '+esc(r.time):'')+'</time></div><p>'+esc(r.description)+'</p>'+(r.followup?'<p><strong>Suite donnée :</strong> '+esc(r.followup)+'</p>':'')+'<small>Statut : '+(r.status==='done'?'Terminé':'À suivre')+'</small></article>').join('');
 const schoolHtml=school.map(r=>'<article class="report-item"><div><strong>'+esc(r.subject||'Matière')+'</strong><time>'+esc(r.period||fmt(r.date))+'</time></div><p>Résultat : <strong>'+esc(r.grade||'Non renseigné')+'</strong>'+(r.average?' · Moyenne : '+esc(r.average):'')+'</p></article>').join('');
 const body=[include('reportIncludeObs')?section('Observations EPS',obsHtml):'',include('reportIncludeEval')?section('Évaluations EPS',evalHtml):'',include('reportIncludeFollow')?section('Fiches de suivi',followHtml):'',include('reportIncludeDiscipline')?section('Suivi éducatif et disciplinaire',discHtml):'',include('reportIncludeSchool')?section('Résultats scolaires importés',schoolHtml):''].join('');
 const counts=[observations.length+' observation(s)',evals.length+' évaluation(s)',followups.length+' fiche(s) de suivi',discipline.length+' entrée(s) éducative(s)',school.length+' résultat(s) scolaire(s)'].join(' · ');
 lastReport={title:'Bilan individuel — '+display,html:'<header class="report-header"><p class="eyebrow">CARNET EPS · BILAN INDIVIDUEL</p><h1>'+esc(display)+'</h1><p>'+esc(cl.name)+' · Du '+fmt(start)+' au '+fmt(end)+'</p><p class="report-meta">'+esc(counts)+'</p></header>'+body+'<footer class="report-footer">Document de synthèse généré à partir des données saisies dans Carnet EPS. Les informations sont descriptives et doivent être relues et contextualisées par l’enseignant avant toute transmission.</footer>'};
 $('reportPreview').innerHTML=lastReport.html;$('reportPreview').hidden=false;$('reportStatus').textContent='Bilan généré. Vérifie le contenu et les dates avant impression ou export PDF.';
}
function hasReportData(student,start,end){
 const id=student.id;
 return ($('reportIncludeObs').checked&&state.observations.some(o=>o.studentId===id&&inRange(o.date,start,end)))
 ||($('reportIncludeEval').checked&&state.evaluations.some(e=>inRange(e.date,start,end)&&(e.results||[]).some(r=>r.studentId===id)))
 ||($('reportIncludeFollow').checked&&state.followups.some(x=>x.studentId===id&&(!x.end||x.end>=start)&&(!x.start||x.start<=end)))
 ||($('reportIncludeDiscipline').checked&&(state.disciplineRecords||[]).some(x=>x.studentId===id&&inRange(x.date,start,end)))
 ||($('reportIncludeSchool').checked&&state.schoolResults.some(x=>x.studentId===id&&(!x.date||inRange(x.date,start,end))));
}
function generateClassBatch(){
 const classId=$('reportClass').value,cl=state.classes.find(x=>x.id===classId),start=$('reportStart').value,end=$('reportEnd').value;
 if(!cl){$('reportStatus').textContent='Choisis une classe avant de générer les bilans groupés.';return;}
 if(!start||!end||end<start){$('reportStatus').textContent='Vérifie les dates de début et de fin.';return;}
 const pupils=state.students.filter(x=>x.classId===classId).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
 if(!pupils.length){$('reportStatus').textContent='Aucun élève enregistré dans cette classe.';return;}
 const selected=pupils.filter(p=>hasReportData(p,start,end));
 if(!selected.length){$('reportStatus').textContent='Aucune donnée ne correspond aux rubriques et à la période sélectionnées.';return;}
 const previous=$('reportStudent').value,pages=[];
 for(let i=0;i<selected.length;i++){
  $('reportStudent').value=selected[i].id;generate();
  if(lastReport)pages.push(lastReport.html);
 }
 $('reportStudent').value=previous;fillStudents(previous);
 lastReport={title:'Bilans individuels — '+cl.name,html:pages.map((html,i)=>'<div class="report-batch-page"'+(i?' style="break-before:page;page-break-before:always"':'')+'>'+html+'</div>').join('')};
 $('reportPreview').innerHTML=lastReport.html;$('reportPreview').hidden=false;
 $('reportStatus').textContent=pages.length+' bilan(s) préparé(s) pour '+cl.name+'. '+(pupils.length-selected.length)+' élève(s) sans donnée dans les rubriques et la période choisies ont été ignorés. Relis l’ensemble avant impression.';
}
function printReport(){
 if(!lastReport){$('reportStatus').textContent='Génère d’abord un bilan.';return;}
 const w=window.open('','_blank');if(!w){$('reportStatus').textContent='Autorise les fenêtres contextuelles pour imprimer le bilan.';return;}
 w.document.open();w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+esc(lastReport.title)+'</title><style>body{font:13px Arial,sans-serif;color:#26352d;margin:28px;line-height:1.5}.report-header{border-bottom:2px solid #476b57;padding-bottom:14px;margin-bottom:20px}.eyebrow{font-size:10px;letter-spacing:1px;color:#57715f}h1{font-size:24px;margin:6px 0}h2,h3{font-size:16px;color:#31543f}.report-section{margin:18px 0;break-inside:avoid}.report-item{border-bottom:1px solid #dfe6e0;padding:9px 0;break-inside:avoid}.report-item>div{display:flex;justify-content:space-between;gap:12px}.report-item time,.report-item small{font-size:11px;color:#64736a}.report-item p{margin:5px 0}.report-footer{margin-top:24px;padding-top:10px;border-top:1px solid #ddd;color:#69756d;font-size:10px}.report-meta{font-size:11px;color:#68776e}@media print{body{margin:14mm}}</style></head><body>'+lastReport.html+'</body></html>');w.document.close();w.focus();setTimeout(()=>w.print(),350);
}
$('reportClass').addEventListener('change',()=>{lastReport=null;$('reportPreview').hidden=true;fillStudents();$('reportStatus').textContent='Classe modifiée. Sélectionne un élève puis génère le bilan.';});
$('reportGenerate').onclick=generate;$('reportPrint').onclick=printReport;$('reportGenerateClass').onclick=generateClassBatch;
['reportStart','reportEnd','reportStudent','reportIncludeObs','reportIncludeEval','reportIncludeFollow','reportIncludeDiscipline','reportIncludeSchool'].forEach(id=>$(id).addEventListener('change',()=>{if(lastReport)generate();}));
function render(){if(!$('reportClass'))return;if(!$('reportStart').value)$('reportStart').value=(state.settings.schoolYear||'2026-2027').slice(0,4)+'-09-01';if(!$('reportEnd').value)$('reportEnd').value=today();fill();if($('reportPreview')&&!lastReport)$('reportPreview').hidden=true;}
const oldShow=window.showView;window.showView=function(name){if(typeof oldShow==='function')oldShow(name);if(name==='reports')render();};
const oldRender=window.render;window.render=function(){if(typeof oldRender==='function')oldRender();render();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
window.openStudentReport=function(studentId){
 const pupil=state.students.find(x=>x.id===studentId);if(!pupil)return;
 lastReport=null;showView('reports');fill();
 $('reportClass').value=pupil.classId;fillStudents(studentId);$('reportStudent').value=studentId;
 $('reportPreview').hidden=true;$('reportStatus').textContent='Élève sélectionné depuis sa fiche. Choisis la période et les rubriques, puis génère le bilan.';
};
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-open-student-report]');if(!button)return;
 window.openStudentReport(button.dataset.openStudentReport);
});

})();
