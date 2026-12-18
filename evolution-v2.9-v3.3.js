/* Carnet EPS — évolutions V2.9 à V3.3
   Extension additive : aucun changement de schéma IndexedDB. */
(function(){
'use strict';
const byId=id=>document.getElementById(id);
const escText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateText=v=>v?new Date(v+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';
const monday=(d=new Date())=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.toISOString().slice(0,10);};
const plus=(v,n)=>{const d=new Date(v+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};
function studentName(p){return typeof studentDisplay==='function'?studentDisplay(p,state.students.filter(s=>s.classId===p.classId)):p.first+' '+String(p.last||'').charAt(0)+'.';}
function profileRecords(id){
 const p=state.students.find(s=>s.id===id);if(!p)return [];
 const items=[];
 state.observations.filter(o=>o.studentId===id).forEach(o=>items.push({date:o.date,type:o.type||'Observation',text:o.text,detail:[o.cycleName,o.sessionName].filter(Boolean).join(' · '),kind:'observation'}));
 state.evaluations.forEach(e=>{const r=(e.results||[]).find(x=>x.studentId===id);if(r)items.push({date:e.date,type:'Évaluation EPS · '+(e.title||e.activity),text:(e.criteria||[]).map((c,i)=>c+' : '+(r.values?.[i]||'Non renseigné')).join(' · ')+(r.comment?' — '+r.comment:''),detail:e.activity||'',kind:'evaluation'});});
 state.schoolResults.filter(r=>r.studentId===id).forEach(r=>items.push({date:r.date,type:'Résultat scolaire · '+(r.subject||'Matière'),text:(r.period?r.period+' · ':'')+(r.grade||'Résultat non précisé')+(r.average?' · moyenne '+r.average:''),detail:r.className||'',kind:'school'}));
 state.followups.filter(f=>f.studentId===id).forEach(f=>{const vals=Object.values(f.ratings||{}).flatMap(r=>[r.one,r.two]).filter(Boolean);const count={A:0,B:0,C:0,D:0};vals.forEach(v=>{if(count[v]!==undefined)count[v]++;});items.push({date:f.end||f.start,type:'Fiche de suivi · '+dateText(f.start)+' au '+dateText(f.end),text:(f.objectives||[]).filter(Boolean).join(' / ')+' — évaluations : '+Object.entries(count).filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(', ')+(f.teacherReview?' — Bilan : '+f.teacherReview:''),detail:f.teacherImprove||'',kind:'followup'});});
 return items.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
}
function printDocument(title,body){
 const w=window.open('','_blank');if(!w){alert('Autorise les fenêtres contextuelles pour préparer le document.');return;}
 w.document.open();w.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>'+escText(title)+'</title><style>body{font:12px Arial,sans-serif;color:#202b25;margin:24px;line-height:1.45}h1{font-size:21px;margin:0 0 5px}h2{font-size:15px;margin:22px 0 8px;color:#24563e}.muted{color:#66736b}section{border:1px solid #dce5de;border-radius:8px;padding:10px;margin:8px 0;break-inside:avoid}table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #ccd6ce;padding:6px;text-align:left;vertical-align:top}th{background:#edf3ee}.tag{font-weight:bold;color:#24563e}@media print{body{margin:12mm}button{display:none}}</style><h1>'+escText(title)+'</h1><p class="muted">Carnet EPS · document préparé le '+new Date().toLocaleDateString('fr-FR')+'</p>'+body+'<script>window.onload=()=>window.print()<\/script></html>');w.document.close();
}
/* V2.9 — profil élève enrichi : chronologie unifiée et accès aux actions. */
const originalProfile=window.openStudentProfile;
if(typeof originalProfile==='function'){
 window.openStudentProfile=function(id){
  originalProfile(id);
  const p=state.students.find(s=>s.id===id),host=byId('classDetail');if(!p||!host)return;
  const records=profileRecords(id),followups=state.followups.filter(f=>f.studentId===id).sort((a,b)=>(b.start||'').localeCompare(a.start||''));
  const cycles=state.cycles.filter(c=>!c.classId||c.classId===p.classId);
  const panel=document.createElement('section');panel.className='panel-sub v29-profile';
  panel.innerHTML='<div class="panel-head"><div><p class="eyebrow">SUIVI GLOBAL</p><h4>Parcours de l’élève</h4><p class="muted">'+records.length+' élément(s) · '+followups.length+' fiche(s) hebdomadaire(s)</p></div><div class="profile-actions"><button type="button" class="mini-btn" id="v29NewFollowup">+ Fiche de suivi</button><button type="button" class="mini-btn" id="v33PrintStudent">Bilan imprimable</button></div></div><div class="v29-summary"><span><strong>'+state.observations.filter(o=>o.studentId===id).length+'</strong><small>Observations</small></span><span><strong>'+state.evaluations.filter(e=>(e.results||[]).some(r=>r.studentId===id)).length+'</strong><small>Évaluations</small></span><span><strong>'+followups.length+'</strong><small>Fiches de suivi</small></span></div><h4>Historique chronologique</h4><div class="v29-timeline">'+(records.length?records.map(r=>'<article class="v29-timeline-item '+r.kind+'"><div class="v29-timeline-meta"><strong>'+escText(r.type)+'</strong><time>'+dateText(r.date)+'</time></div><p>'+escText(r.text||'')+'</p>'+(r.detail?'<small>'+escText(r.detail)+'</small>':'')+'</article>').join(''):'<p class="muted">Aucune donnée de suivi enregistrée pour cet élève.</p>')+'</div><h4>Cycles et séances associés à sa classe</h4><div class="v29-cycle-links">'+(cycles.length?cycles.map(c=>'<div><strong>'+escText(c.name)+'</strong><small>'+escText(c.activity||'Activité non précisée')+' · '+(c.sessions||[]).length+' séance(s)</small>'+(c.sessions||[]).map((se,i)=>'<button type="button" class="v32-session-link" data-v32-session="'+escText(c.id)+'|'+escText(se.id)+'">'+escText(se.title||'Séance '+(i+1))+(se.date?' · '+dateText(se.date):'')+'</button>').join('')+'</div>').join(''):'<p class="muted">Aucun cycle associé.</p>')+'</div>';
  const old=host.querySelector('.v29-profile');if(old)old.remove();host.append(panel);
  panel.querySelectorAll('[data-v32-session]').forEach(b=>b.onclick=()=>{const parts=b.dataset.v32Session.split('|');showView('planning');openSession(parts[0],parts[1]);});
  byId('v29NewFollowup').onclick=()=>{const start=monday();openFollowup(null,{id:uid(),studentId:id,classId:p.classId,start,end:plus(start,4),objectives:['Être sérieux et attentif','Respecter les autres et le cadre de la classe'],ratings:{},studentPositive:'',studentImprove:'',teacherReview:'',teacherImprove:'',parentSignature:''});showView('followups');};
  byId('v33PrintStudent').onclick=()=>{const c=state.classes.find(x=>x.id===p.classId);const body='<p><b>Élève :</b> '+escText(studentName(p))+' · <b>Classe :</b> '+escText(c?.name||'')+'</p><h2>Synthèse</h2><p>'+state.observations.filter(o=>o.studentId===id).length+' observation(s), '+state.evaluations.filter(e=>(e.results||[]).some(r=>r.studentId===id)).length+' évaluation(s), '+followups.length+' fiche(s) de suivi.</p><h2>Historique</h2>'+records.map(r=>'<section><div class="tag">'+escText(r.type)+' · '+dateText(r.date)+'</div><p>'+escText(r.text||'')+'</p><small>'+escText(r.detail||'')+'</small></section>').join('');printDocument('Bilan individuel — '+studentName(p),body);};
 };
}
/* V3.0 — suivi hebdomadaire : repères de complétude, sans note automatique. */
const originalRenderFollowups=window.renderFollowups;
if(typeof originalRenderFollowups==='function'){
 window.renderFollowups=function(){originalRenderFollowups();const host=byId('followupEditor');if(!host||!state.followups.length)return;
  const existing=host.querySelector('.v30-followup-overview');if(existing)existing.remove();
  const current=monday(),active=state.followups.filter(f=>f.start<=plus(current,4)&&f.end>=current);
  const summary=document.createElement('div');summary.className='notice v30-followup-overview';
  summary.innerHTML='<strong>Repères de suivi de la semaine</strong><p>'+active.length+' fiche(s) couvrent la semaine en cours, pour '+new Set(active.map(f=>f.studentId)).size+' élève(s). Les fiches historiques restent consultables dans la liste.</p>';
  host.prepend(summary);
 };
}
/* V3.2 — rattachement explicite des observations aux cycles/séances dans le parcours élève.
   Les identifiants déjà enregistrés sont conservés ; aucun rapprochement approximatif. */
const originalOpenSession=window.openSession;
if(typeof originalOpenSession==='function')window.openSession=function(cid,sid){originalOpenSession(cid,sid);};
/* V3.3 — bilan de classe imprimable, limité aux informations pédagogiques déjà stockées. */
const originalRenderClasses=window.renderClasses;
if(typeof originalRenderClasses==='function'){
 window.renderClasses=function(){originalRenderClasses();const c=state.classes.find(x=>x.id===selectedClassId),host=byId('classDetail');if(!c||!host||host.querySelector('#v33PrintClass'))return;
  const btn=document.createElement('button');btn.type='button';btn.id='v33PrintClass';btn.className='secondary mini-btn';btn.textContent='Exporter le bilan de classe · PDF';const actions=host.querySelector('.student-actions');if(actions)actions.append(btn);else host.prepend(btn);
  btn.onclick=()=>{const pupils=state.students.filter(s=>s.classId===c.id).sort((a,b)=>a.first.localeCompare(b.first,'fr'));const rows=pupils.map(p=>{const obs=state.observations.filter(o=>o.studentId===p.id),ev=state.evaluations.filter(e=>(e.results||[]).some(r=>r.studentId===p.id)),fu=state.followups.filter(f=>f.studentId===p.id);return '<tr><td>'+escText(studentName(p))+'</td><td>'+obs.length+'</td><td>'+ev.length+'</td><td>'+fu.length+'</td><td>'+escText(obs.sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0]?.text||'')+'</td></tr>';}).join('');
   printDocument('Bilan de classe — '+c.name,'<p><b>Classe :</b> '+escText(c.name)+' · '+pupils.length+' élève(s) · Année '+escText(c.year||'non précisée')+'</p><table><thead><tr><th>Élève</th><th>Obs.</th><th>Éval.</th><th>Fiches</th><th>Dernière observation</th></tr></thead><tbody>'+rows+'</tbody></table><p class="muted">Synthèse descriptive des données saisies. Les nombres ne constituent pas une évaluation automatique des élèves.</p>');
  };
 };
}
})();