/* Carnet EPS V2.6 — planning et consultation du classeur 2026-2027 */
let PROGRAMMATION=null, activePlanningItem=null;
async function loadProgrammingSource(){
  try{
    const raw=Uint8Array.from(atob(window.CARNET_EPS_PROGRAMMATION_B64),c=>c.charCodeAt(0));
    const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
    PROGRAMMATION=JSON.parse(await new Response(stream).text());
  }catch(e){console.error('Import programmation',e);PROGRAMMATION=null;}
  renderMyTimetable();renderSourceDocument();renderDashboardPlanning();
}
function allCycleRows(){return (PROGRAMMATION?.cycles||[]).flatMap(c=>c.records||[]);}
function scheduleTimeOrder(value){const m=String(value||'').match(/(\d{1,2})h(\d{2})/i);return m?Number(m[1])*60+Number(m[2]):9999;}
function renderMyTimetable(){
  const host=$('timetableList');if(!host||!PROGRAMMATION)return;
  const cy=$('timetableCycle')?.value||'all',day=$('timetableDay')?.value||'all',week=$('timetableWeek')?.value||'all';
  const all=allCycleRows(),rows=all.filter(x=>x.teacher==='LEROUX'&&(cy==='all'||String(x.cycle)===cy)&&(day==='all'||x.day===day)&&(week==='all'||x.week===week));
  const groups={};rows.forEach(x=>(groups[x.cycle]=groups[x.cycle]||[]).push(x));
  host.innerHTML=Object.keys(groups).length?Object.keys(groups).sort((a,b)=>Number(a)-Number(b)).map(k=>{
    const title=PROGRAMMATION.cycles.find(c=>String(c.cycle)===k)?.title||('Cycle '+k);
    return '<section class="timetable-cycle"><div class="timetable-cycle-head"><div><strong>Cycle '+k+'</strong><small>'+esc(title.replace(/^CYCLE \d+\s*:\s*/i,''))+'</small></div><span>'+groups[k].length+' créneau(x)</span></div>'+groups[k].map(x=>{
      const idx=all.indexOf(x);
      return '<button class="timetable-card" type="button" data-plan-index="'+idx+'"><span class="timetable-day">'+esc(x.day)+' · '+esc(x.time)+'</span><strong>'+esc(x.className)+' · '+esc(x.activity||'Activité non précisée')+'</strong><span class="timetable-meta">'+esc(x.week)+' · '+esc(x.teacher)+'</span><span class="timetable-room">Salle : non attribuée dans la grille source</span><span class="timetable-action">Saisir les observations →</span></button>';
    }).join('')+'</section>';
  }).join(''):'<p class="empty-state">Aucun créneau ne correspond à ces filtres.</p>';
  host.querySelectorAll('[data-plan-index]').forEach(b=>b.onclick=()=>openPlanningObservation(all[Number(b.dataset.planIndex)]));
  const count=$('timetableCount');if(count)count.textContent=rows.length+' créneau(x) LEROUX affiché(s) · 5 cycles';
}
function openPlanningObservation(item){
  activePlanningItem=item;window.activePlanningItem=item;
  const cls=state.classes.find(c=>String(c.name||'').trim().toLocaleLowerCase('fr')===String(item.className||'').trim().toLocaleLowerCase('fr'));
  $('planningObsTitle').textContent=item.className+' · '+(item.activity||'Activité non précisée');
  $('planningObsMeta').textContent='Cycle '+item.cycle+' · '+item.day+' · '+item.time+' · '+item.week;
  $('planningObsDate').value=new Date().toISOString().slice(0,10);
  const pupils=cls?state.students.filter(p=>p.classId===cls.id).sort((a,b)=>a.first.localeCompare(b.first,'fr')):[];
  $('planningObsStudents').innerHTML=cls?(pupils.length?pupils.map(p=>'<div class="planning-pupil-note"><strong>'+esc(studentDisplay(p,pupils))+'</strong><textarea rows="2" data-plan-pupil="'+esc(p.id)+'" placeholder="Observation individuelle…"></textarea><div class="voice-line"><button type="button" class="secondary mini-btn" data-plan-dictate="'+esc(p.id)+'">🎙 Dicter</button><span class="muted" data-plan-status="'+esc(p.id)+'"></span></div></div>').join(''):'<p class="muted">La classe '+esc(item.className)+' existe dans le planning mais aucun élève n’y est encore enregistré.</p>'):'<p class="muted">La classe '+esc(item.className)+' n’existe pas encore dans ton carnet. Tu peux la créer dans « Classes & élèves ». Le bilan collectif reste disponible.</p>';
  $('planningObsCollective').value='';$('planningObsCollectiveStatus').textContent='';
  $('planningObsClassHint').textContent=cls?'Les notes individuelles seront reliées à '+item.className+'.':'Aucune classe ni aucun élève ne sera créé automatiquement.';
  $('planningObservationDialog').showModal();
  $('planningObsStudents').querySelectorAll('[data-plan-dictate]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.planDictate,area=$('planningObsStudents').querySelector('[data-plan-pupil="'+id+'"]'),status=$('planningObsStudents').querySelector('[data-plan-status="'+id+'"]');
    startDictation(area,status);
  });
  $('planningObsDictateCollective').onclick=()=>startDictation($('planningObsCollective'),$('planningObsCollectiveStatus'));
}
$('planningObsSave').onclick=async()=>{
  if(!activePlanningItem)return;
  const item=activePlanningItem,cls=state.classes.find(c=>String(c.name||'').trim().toLocaleLowerCase('fr')===String(item.className||'').trim().toLocaleLowerCase('fr'));
  const date=$('planningObsDate').value||new Date().toISOString().slice(0,10),areas=$('planningObsStudents').querySelectorAll('[data-plan-pupil]');
  const individual=Array.from(areas).filter(a=>a.value.trim()),collective=$('planningObsCollective').value.trim();
  if(!individual.length&&!collective){alert('Ajoute au moins une observation individuelle ou un bilan collectif.');return;}
  if(individual.length&&!cls){alert('La classe doit exister dans « Classes & élèves » pour enregistrer des observations individuelles.');return;}
  for(const area of individual){
    await put('observations',{id:uid(),studentId:area.dataset.planPupil,classId:cls.id,date,type:'Observation de séance',text:area.value.trim(),cycleId:'',cycleName:'Cycle '+item.cycle,sessionId:'',sessionName:item.day+' '+item.time+' · '+item.week+' · '+item.activity,createdAt:new Date().toISOString(),source:'planning-entry'});
  }
  if(collective){
    await put('observations',{id:uid(),studentId:'',classId:cls?.id||'',date,type:'Bilan collectif',text:collective,cycleId:'',cycleName:'Cycle '+item.cycle,sessionId:'',sessionName:item.day+' '+item.time+' · '+item.week+' · '+item.activity,createdAt:new Date().toISOString(),source:'planning-entry-collective'});
  }
  $('planningObservationDialog').close();await load();alert((individual.length+(collective?1:0))+' observation(s) enregistrée(s).');
};
function renderSourceDocument(){
  if(!PROGRAMMATION)return;
  const host=$('sourceSchedule');if(!host)return;
  const cy=$('sourceCycle')?.value||'all',day=$('sourceDay')?.value||'all',week=$('sourceWeek')?.value||'all',teacher=$('sourceTeacher')?.value||'all',q=($('sourceSearch')?.value||'').trim().toLocaleLowerCase('fr');
  const mode=$('sourceDisplayMode')?.value||'day';
  const all=allCycleRows();
  const rows=all.filter(x=>(cy==='all'||String(x.cycle)===cy)&&(day==='all'||x.day===day)&&(week==='all'||x.week===week)&&(teacher==='all'||x.teacher===teacher)&&(!q||[x.teacher,x.className,x.activity,x.day,x.time,x.week,'cycle '+x.cycle].join(' ').toLocaleLowerCase('fr').includes(q)));
  const days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
  const order=(a,b)=>scheduleTimeOrder(a.time)-scheduleTimeOrder(b.time)||String(a.className).localeCompare(String(b.className),'fr');
  const safe=v=>esc(v||'—');
  const slot=x=>'<article class="program-slot"><div class="program-slot-time"><strong>'+safe(x.time)+'</strong><span>'+safe(x.week)+'</span></div><div class="program-slot-main"><strong class="program-class">'+safe(x.className)+'</strong><span class="program-activity">'+safe(x.activity||'Activité non précisée')+'</span><div class="program-slot-meta"><span>Cycle '+safe(x.cycle)+'</span><span>'+safe(x.teacher)+'</span></div></div></article>';
  const grouped={};
  if(mode==='day'){
    days.forEach(d=>{const a=rows.filter(x=>x.day===d).sort(order);if(a.length)grouped[d]=a;});
  }else if(mode==='class'){
    rows.forEach(x=>(grouped[x.className||'Classe non précisée']=grouped[x.className||'Classe non précisée']||[]).push(x));
  }else if(mode==='teacher'){
    rows.forEach(x=>(grouped[x.teacher||'Enseignant non précisé']=grouped[x.teacher||'Enseignant non précisé']||[]).push(x));
  }else{
    rows.forEach(x=>(grouped[x.activity||'Activité non précisée']=grouped[x.activity||'Activité non précisée']||[]).push(x));
  }
  const keys=Object.keys(grouped).sort((a,b)=>mode==='day'?days.indexOf(a)-days.indexOf(b):a.localeCompare(b,'fr'));
  host.innerHTML=keys.length?'<div class="program-groups">'+keys.map(key=>{
    const items=grouped[key].sort((a,b)=>mode==='day'?order(a,b):days.indexOf(a.day)-days.indexOf(b.day)||order(a,b));
    const sub=mode==='day'?items.length+' créneau(x)':mode==='class'?items.length+' affectation(s)':mode==='teacher'?items.length+' affectation(s)':items.length+' créneau(x)';
    return '<section class="program-group"><header class="program-group-head"><div><h4>'+safe(key)+'</h4><small>'+sub+'</small></div><span class="program-group-count">'+items.length+'</span></header><div class="program-group-list">'+items.map(x=>mode==='day'?slot(x):'<article class="program-slot program-slot-wide"><div class="program-slot-context"><strong>'+safe(x.day)+' · '+safe(x.time)+'</strong><span>'+safe(x.week)+'</span></div><div class="program-slot-main"><strong class="program-class">'+safe(x.className)+'</strong><span class="program-activity">'+safe(x.activity||'Activité non précisée')+'</span><div class="program-slot-meta"><span>Cycle '+safe(x.cycle)+'</span><span>'+safe(x.teacher)+'</span></div></div></article>').join('')+'</div></section>';
  }).join('')+'</div>':'<div class="program-empty"><strong>Aucun créneau trouvé</strong><p>Essaie d’élargir les filtres ou de modifier ta recherche.</p><button type="button" class="secondary mini-btn" id="sourceResetFilters">Réinitialiser les filtres</button></div>';
  $('sourceCount').textContent=rows.length+' affectation(s) affichée(s) sur '+all.length+' · '+new Set(rows.map(x=>x.className)).size+' classe(s) · '+new Set(rows.map(x=>x.teacher)).size+' enseignant(s)';
  $('sourceSchedule').querySelector('#sourceResetFilters')?.addEventListener('click',()=>{
    $('sourceCycle').value='all';$('sourceDay').value='all';$('sourceWeek').value='all';$('sourceTeacher').value='all';$('sourceSearch').value='';renderSourceDocument();
  });
  renderGeneralEdt();renderConfiguration();renderTennis();
}
function renderGeneralEdt(){
  const host=$('edtSchedule');if(!host)return;
  const rows=PROGRAMMATION.edt||[];
  host.innerHTML=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'].map(d=>{
    const items=rows.filter(x=>x.day===d);if(!items.length)return '';
    return '<section class="source-day"><h4>'+d+'</h4>'+items.map(x=>'<article class="source-slot"><div class="source-slot-head"><strong>'+esc(x.time)+' · '+esc(x.week)+'</strong><span>'+esc(x.teacher)+'</span></div><div class="source-slot-details"><b>'+esc(x.className)+'</b><em>Emploi du temps général · salle non indiquée</em></div></article>').join('')+'</section>';
  }).join('')||'<p class="muted">Aucune affectation dans l’EDT général.</p>';
}
function renderConfiguration(){
  const host=$('sourceConfiguration');if(!host)return;
  const cfg=PROGRAMMATION.configuration||{};
  host.innerHTML='<div class="config-grid">'+(cfg.cycles||[]).map(c=>'<article class="config-card"><strong>'+esc(c.name)+'</strong><span>'+esc(c.start)+' → '+esc(c.end)+'</span></article>').join('')+'</div><h4>Enseignants référencés</h4><p class="source-chips">'+(PROGRAMMATION.teachers||[]).map(t=>'<span>'+esc(t)+'</span>').join('')+'</p><h4>Activités référencées</h4><div class="config-grid">'+Object.entries(cfg.activities||{}).map(([k,v])=>'<article class="config-card"><strong>'+esc(k)+'</strong><span>'+v.map(esc).join(' · ')+'</span></article>').join('')+'</div><div class="notice warning"><strong>Informations sur les installations</strong><p>'+esc(PROGRAMMATION.roomNotice||'Les salles ne sont pas renseignées de façon exploitable dans les affectations.')+'</p></div><h4>Contraintes et notes du classeur</h4><p class="source-constraints">'+esc(PROGRAMMATION.constraints||'Aucune note renseignée.')+'</p>';
}
function renderTennis(){
  const host=$('tennisSchedule');if(!host)return;
  const rows=(PROGRAMMATION.tennis||[]).filter(x=>x.day||x.time);
  host.innerHTML=rows.length?'<div class="source-table-wrap"><table class="source-table"><thead><tr><th>Jour / date</th><th>Horaire</th><th>Semaine</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.day)+'</td><td>'+esc(x.time)+'</td><td>'+esc(x.week)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Aucun créneau de tennis renseigné.</p>';
}
['timetableCycle','timetableDay','timetableWeek'].forEach(id=>$(id)?.addEventListener('change',renderMyTimetable));
['sourceCycle','sourceDay','sourceWeek','sourceTeacher','sourceDisplayMode'].forEach(id=>$(id)?.addEventListener('change',renderSourceDocument));
$('sourceSearch')?.addEventListener('input',renderSourceDocument);
const _showViewV26=showView;
showView=function(name){_showViewV26(name);if(name==='timetable')renderMyTimetable();if(name==='sourceDoc')renderSourceDocument();};
loadProgrammingSource();


/* V2.8 — tableau de bord opérationnel */
function parseScheduleDate(value){
  if(!value)return null;
  const s=String(value).trim();
  let m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  if(m)return new Date(Number(m[3]),Number(m[2])-1,Number(m[1]));
  m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(m)return new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
  const d=new Date(s);return Number.isNaN(d.getTime())?null:d;
}
function currentProgrammingCycle(){
  if(!PROGRAMMATION)return null;
  const today=new Date();today.setHours(0,0,0,0);
  const periods=PROGRAMMATION.configuration?.cycles||[];
  for(const p of periods){
    const start=parseScheduleDate(p.start),end=parseScheduleDate(p.end);
    if(start&&end&&today>=start&&today<=end){
      const m=String(p.name||'').match(/(\d+)/);
      if(m)return Number(m[1]);
    }
  }
  return null;
}
function renderDashboardPlanning(){
  const host=$('dashboardWeekSchedule');if(!host)return;
  if(!PROGRAMMATION){host.innerHTML='<p class="muted">Le planning importé n’est pas disponible pour le moment.</p>';return;}
  const days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
  const today=new Date(),dayIndex=(today.getDay()+6)%7;
  const cycle=currentProgrammingCycle();
  const cycleRows=allCycleRows().filter(x=>x.teacher==='LEROUX'&&(!cycle||Number(x.cycle)===cycle));
  const dayOrder=days.slice(Math.min(dayIndex,5)).concat(days.slice(0,Math.min(dayIndex,5)));
  const upcoming=cycleRows.filter(x=>days.includes(x.day)).sort((a,b)=>{
    const da=dayOrder.indexOf(a.day),db=dayOrder.indexOf(b.day);
    return da-db||scheduleTimeOrder(a.time)-scheduleTimeOrder(b.time);
  }).slice(0,6);
  const title=$('dashboardWeekTitle'),subtitle=$('dashboardWeekSubtitle');
  if(title)title.textContent=cycle?'Cycle '+cycle+' · Mes prochains créneaux':'Mes prochains créneaux';
  if(subtitle)subtitle.textContent=cycle?'Créneaux du cycle en cours, semaines A et B. Ouvre une séance pour saisir tes observations.':'Planning importé : prochains jours affichés, tous cycles confondus. Vérifie le cycle et la semaine dans le planning complet.';
  if(!upcoming.length){host.innerHTML='<p class="muted">Aucun créneau personnel disponible dans cette période du planning.</p>';return;}
  host.innerHTML=upcoming.map((x,i)=>{
    const idx=allCycleRows().indexOf(x);
    return '<button type="button" class="dashboard-week-row" data-dashboard-plan="'+idx+'"><span class="dashboard-week-date"><strong>'+esc(x.day)+'</strong><small>'+esc(x.time)+'</small></span><span class="dashboard-week-info"><strong>'+esc(x.className)+' · '+esc(x.activity||'Activité non précisée')+'</strong><small>Cycle '+esc(x.cycle)+' · '+esc(x.week)+'</small></span><span class="dashboard-week-cta">Saisir <b>›</b></span></button>';
  }).join('');
  host.querySelectorAll('[data-dashboard-plan]').forEach(b=>b.onclick=()=>openPlanningObservation(allCycleRows()[Number(b.dataset.dashboardPlan)]));
}
const _renderDashboardV28=renderDashboard;
renderDashboard=function(){_renderDashboardV28();renderDashboardPlanning();};
