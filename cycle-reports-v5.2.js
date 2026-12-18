/* V5.2 — bilans de fin de cycle, calculs descriptifs locaux */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lastHTML='';
function fill(){
 const c=$('cycleReportClass'),cy=$('cycleReportCycle');if(!c||!cy)return;
 const oldC=c.value,oldY=cy.value;
 c.innerHTML='<option value="">Choisir une classe</option>'+state.classes.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
 c.value=state.classes.some(x=>x.id===oldC)?oldC:'';
 const cycles=state.cycles.filter(x=>!x.classId||!c.value||x.classId===c.value);
 cy.innerHTML='<option value="">Choisir un cycle</option>'+cycles.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+(x.activity?' — '+esc(x.activity):'')+'</option>').join('');
 cy.value=cycles.some(x=>x.id===oldY)?oldY:'';
}
function generate(){
 const classId=$('cycleReportClass').value,cycleId=$('cycleReportCycle').value;
 const cycle=state.cycles.find(x=>x.id===cycleId);
 if(!classId||!cycle){$('cycleReportStatus').textContent='Sélectionne une classe et un cycle.';return;}
 const pupils=state.students.filter(p=>p.classId===classId).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
 const evals=state.evaluations.filter(e=>e.classId===classId&&e.cycleId===cycleId);
 const obs=state.observations.filter(o=>o.classId===classId&&(o.cycleId===cycleId||(!o.cycleId&&o.cycleName===cycle.name)));
 const names={'Maîtrisé':'Maîtrisé','En cours':'En cours','À renforcer':'À renforcer','Non observé':'Non observé'};
 const counts={};let resultEntries=0;
 evals.forEach(e=>(e.criteria||[]).forEach((criterion,i)=>{
  const key=criterion;counts[key]=counts[key]||{'Maîtrisé':0,'En cours':0,'À renforcer':0,'Non observé':0,'Non renseigné':0};
  (e.results||[]).forEach(r=>{const v=names[r.values?.[i]]?r.values[i]:'Non renseigné';counts[key][v]++;if(v!=='Non renseigné')resultEntries++;});
 }));
 const criterionHTML=Object.entries(counts).map(([k,v])=>'<article class="cycle-report-criterion"><strong>'+esc(k)+'</strong><div class="cycle-report-counts">'+Object.entries(v).map(([label,n])=>'<span>'+esc(label)+' : <b>'+n+'</b></span>').join('')+'</div></article>').join('');
 const pupilHTML=pupils.map(p=>{
  const pr=evals.flatMap(e=>(e.results||[]).filter(r=>r.studentId===p.id).map(r=>({e,r})));
  const po=obs.filter(o=>o.studentId===p.id);
  if(!pr.length&&!po.length)return '';
  const rows=pr.map(({e,r})=>'<div class="cycle-report-eval"><strong>'+esc(e.title)+'</strong><small>'+esc(e.activity||cycle.activity||'')+' · '+esc(e.date||'Date non précisée')+'</small><p>'+esc((e.criteria||[]).map((cr,i)=>cr+' : '+(r.values?.[i]||'Non renseigné')).join(' · '))+'</p>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+'</div>').join('');
  return '<article class="cycle-report-pupil"><h4>'+esc(studentDisplay(p,pupils))+'</h4>'+rows+(po.length?'<div class="cycle-report-observations"><strong>Observations</strong>'+po.sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map(o=>'<p><small>'+esc(o.date||'Date non précisée')+' · '+esc(o.type||'Observation')+'</small><br>'+esc(o.text||'')+'</p>').join('')+'</div>':'')+'</article>';
 }).filter(Boolean).join('');
 const noData=pupils.length-(pupilHTML.match(/class="cycle-report-pupil"/g)||[]).length;
 lastHTML='<div class="cycle-report-document"><h2>Bilan de cycle — '+esc(cycle.name)+'</h2><p><strong>Classe :</strong> '+esc(state.classes.find(x=>x.id===classId)?.name||'')+' · <strong>Activité :</strong> '+esc(cycle.activity||'Non précisée')+'</p><p><strong>Évaluations :</strong> '+evals.length+' · <strong>Résultats renseignés :</strong> '+resultEntries+' · <strong>Observations :</strong> '+obs.length+'</p><h3>Synthèse par critère</h3>'+(criterionHTML||'<p>Aucun critère évalué pour ce cycle.</p>')+'<h3>Suivi individuel</h3>'+(pupilHTML||'<p>Aucun résultat individuel ou observation associé à ce cycle.</p>')+'<p class="cycle-report-footnote">'+noData+' élève(s) sans donnée associée à ce cycle. Les catégories sont descriptives et ne constituent pas une moyenne ni un classement.</p></div>';
 $('cycleReportOutput').innerHTML=lastHTML;
 $('cycleReportStatus').textContent=evals.length+' évaluation(s), '+resultEntries+' résultat(s) renseigné(s), '+obs.length+' observation(s), '+noData+' élève(s) sans donnée.';
}
function printReport(){
 if(!lastHTML){$('cycleReportStatus').textContent='Génère d’abord un bilan.';return;}
 const w=window.open('','_blank');if(!w){$('cycleReportStatus').textContent='Autorise la fenêtre d’impression pour ce site puis réessaie.';return;}
 w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Bilan de cycle EPS</title><style>body{font:12px Arial,sans-serif;color:#202b25;margin:24px}h2{font-size:22px}h3{margin-top:24px;border-bottom:1px solid #bbb;padding-bottom:6px}.cycle-report-criterion,.cycle-report-pupil{border:1px solid #ddd;border-radius:8px;padding:10px;margin:9px 0;break-inside:avoid}.cycle-report-counts{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}.cycle-report-eval{margin:8px 0;padding:8px;background:#f6f7f6}.cycle-report-eval p,.cycle-report-observations p{margin:5px 0}.cycle-report-pupil h4{margin:0 0 8px}.cycle-report-footnote{font-size:10px;color:#666;margin-top:20px}@media print{body{margin:12mm}}</style></head><body>'+lastHTML+'</body></html>');
 w.document.close();w.focus();setTimeout(()=>w.print(),300);
}
$('cycleReportClass').addEventListener('change',()=>{fill();lastHTML='';$('cycleReportOutput').innerHTML='';});
$('cycleReportCycle').addEventListener('change',()=>{lastHTML='';$('cycleReportOutput').innerHTML='';});
$('cycleReportGenerate').onclick=generate;$('cycleReportPrint').onclick=printReport;
function render(){if(!$('cycleReportClass'))return;fill();}
const oldShow=window.showView;window.showView=function(name){if(typeof oldShow==='function')oldShow(name);if(name==='cycleReports')render();};
const oldRender=window.render;window.render=function(){if(typeof oldRender==='function')oldRender();render();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
