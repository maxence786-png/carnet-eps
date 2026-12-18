/* V4.2 — planning personnel en calendrier hebdomadaire */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>typeof window.esc==='function'?window.esc(v??'—'):String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
let mode='week';
function addControls(){
 const host=$('timetableList');if(!host||$('timetableSearch'))return;
 const panel=host.closest('.panel');if(!panel)return;
 const bar=document.createElement('div');bar.className='timetable-v42-toolbar';
 bar.innerHTML='<label>Rechercher un créneau<input id="timetableSearch" type="search" placeholder="Classe ou activité…"></label><div class="timetable-v42-modes"><button type="button" class="active" data-timetable-mode="week">Vue semaine</button><button type="button" data-timetable-mode="cycle">Vue par cycle</button></div>';
 const filters=panel.querySelector('.inline-fields');filters?.insertAdjacentElement('afterend',bar);
 bar.querySelectorAll('[data-timetable-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.timetableMode;bar.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render();});
 $('timetableSearch').addEventListener('input',render);
}
function getRows(){
 const cy=$('timetableCycle')?.value||'all',day=$('timetableDay')?.value||'all',week=$('timetableWeek')?.value||'all',q=($('timetableSearch')?.value||'').trim().toLocaleLowerCase('fr');
 const rows=(typeof allCycleRows==='function'?allCycleRows():[]).filter(x=>x.teacher==='LEROUX'&&(cy==='all'||String(x.cycle)===cy)&&(day==='all'||x.day===day)&&(week==='all'||x.week===week)&&(!q||[x.className,x.activity,x.day,x.time,x.week,'cycle '+x.cycle].join(' ').toLocaleLowerCase('fr').includes(q)));
 return rows.sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||(typeof scheduleTimeOrder==='function'?scheduleTimeOrder(a.time):0)-(typeof scheduleTimeOrder==='function'?scheduleTimeOrder(b.time):0));
}
function render(){
 addControls();
 if(mode==='cycle'){baseRender();return;}
 const host=$('timetableList');if(!host||typeof PROGRAMMATION==='undefined'||!PROGRAMMATION)return;
 const rows=getRows(),all=allCycleRows();
 const groups=days.map(day=>({day,items:rows.filter(x=>x.day===day)})).filter(g=>g.items.length);
 host.innerHTML=groups.length?'<div class="timetable-v42-grid">'+groups.map(g=>'<section class="timetable-v42-day"><header><strong>'+esc(g.day)+'</strong><span>'+g.items.length+' créneau(x)</span></header>'+g.items.map(x=>{
  const idx=all.indexOf(x);
  return '<button type="button" class="timetable-v42-card" data-v42-index="'+idx+'"><span class="timetable-v42-time">'+esc(x.time)+'</span><strong>'+esc(x.className)+'</strong><span>'+esc(x.activity||'Activité non précisée')+'</span><div><small>Cycle '+esc(x.cycle)+'</small><small class="'+(x.week==='SEM A'?'v42-a':'v42-b')+'">'+esc(x.week)+'</small></div><em>Saisir les observations →</em></button>';
 }).join('')+'</section>').join('')+'</div>':'<p class="empty-state">Aucun créneau ne correspond aux filtres.</p>';
 host.querySelectorAll('[data-v42-index]').forEach(b=>b.onclick=()=>openPlanningObservation(all[Number(b.dataset.v42Index)]));
 const count=$('timetableCount');if(count)count.textContent=rows.length+' créneau(x) LEROUX · '+groups.length+' jour(s) affiché(s). Les semaines A et B restent distinctes.';
}
const baseRender=window.renderMyTimetable;
$('planningObsCahier')?.addEventListener('click',()=>{
 const item=window.activePlanningItem||null;
 const dialog=document.getElementById('planningObservationDialog');
 const title=document.getElementById('planningObsTitle')?.textContent||'';
 const meta=document.getElementById('planningObsMeta')?.textContent||'';
 const cls=state.classes.find(c=>String(c.name||'').trim().toLocaleLowerCase('fr')===String(item?.className||'').trim().toLocaleLowerCase('fr'));
 if(!cls){alert('Crée d’abord la classe dans « Classes & élèves » pour rattacher le cahier de texte.');return;}
 if(typeof window.prefillCahierFromPlanning!=='function')return;
 window.prefillCahierFromPlanning({classId:cls.id,date:document.getElementById('planningObsDate')?.value||new Date().toISOString().slice(0,10),title,content:(item?.activity||'Séance EPS')+' — '+meta});
 dialog?.close();
});
function base(){if(typeof baseRender==='function')baseRender();}
window.renderMyTimetable=render;
['timetableCycle','timetableDay','timetableWeek'].forEach(id=>$(id)?.addEventListener('change',render));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
