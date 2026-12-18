/* Carnet EPS V3.5 — calendrier hebdomadaire lisible et navigation A/B.
   Les données proviennent exclusivement du classeur importé. Aucun créneau n'est daté artificiellement. */
(function(){
'use strict';
const days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
const host=()=>document.getElementById('sourceSchedule');
const safe=v=>typeof esc==='function'?esc(v??'—'):String(v??'—').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function filteredRows(){
 const cy=document.getElementById('sourceCycle')?.value||'all';
 const day=document.getElementById('sourceDay')?.value||'all';
 const week=document.getElementById('sourceWeek')?.value||'all';
 const teacher=document.getElementById('sourceTeacher')?.value||'all';
 const q=(document.getElementById('sourceSearch')?.value||'').trim().toLocaleLowerCase('fr');
 return (typeof allCycleRows==='function'?allCycleRows():[]).filter(x=>
  (cy==='all'||String(x.cycle)===cy)&&(day==='all'||x.day===day)&&
  (week==='all'||x.week===week)&&(teacher==='all'||x.teacher===teacher)&&
  (!q||[x.teacher,x.className,x.activity,x.day,x.time,x.week,'cycle '+x.cycle].join(' ').toLocaleLowerCase('fr').includes(q))
 );
}
function addNavigator(){
 const schedule=host();if(!schedule||document.getElementById('sourceWeekNavigator'))return;
 const nav=document.createElement('div');nav.id='sourceWeekNavigator';nav.className='v35-week-nav';
 nav.innerHTML='<div><strong>Vue calendrier de la semaine</strong><small>Organisation par jour et horaire, à partir de la grille source.</small></div><div class="v35-week-buttons" role="group" aria-label="Filtrer par semaine"><button type="button" data-week="all">A + B</button><button type="button" data-week="SEM A">Semaine A</button><button type="button" data-week="SEM B">Semaine B</button></div>';
 schedule.parentNode.insertBefore(nav,schedule);
 nav.querySelectorAll('[data-week]').forEach(btn=>btn.addEventListener('click',()=>{
  const select=document.getElementById('sourceWeek');if(!select)return;
  select.value=btn.dataset.week; if(typeof renderSourceDocument==='function')renderSourceDocument();
 }));
}
function renderCalendar(){
 const schedule=host();if(!schedule||typeof PROGRAMMATION==='undefined'||!PROGRAMMATION)return;
 addNavigator();
 const rows=filteredRows();
 const nav=document.getElementById('sourceWeekNavigator');
 const active=document.getElementById('sourceWeek')?.value||'all';
 nav?.querySelectorAll('[data-week]').forEach(b=>{b.classList.toggle('active',b.dataset.week===active);b.setAttribute('aria-pressed',String(b.dataset.week===active));});
 const order=(a,b)=>scheduleTimeOrder(a.time)-scheduleTimeOrder(b.time)||String(a.className||'').localeCompare(String(b.className||''),'fr');
 const byDay=days.map(d=>({day:d,items:rows.filter(x=>x.day===d).sort(order)})).filter(g=>g.items.length);
 const section=document.createElement('section');section.className='v35-calendar';
 section.innerHTML='<div class="v35-calendar-head"><div><h4>Calendrier hebdomadaire</h4><p>Les semaines A et B sont distinguées selon le classeur. Les horaires ne sont pas convertis en dates calendaires.</p></div><span>'+rows.length+' créneau(x)</span></div>';
 if(!byDay.length){section.insertAdjacentHTML('beforeend','<p class="v35-empty">Aucun créneau ne correspond aux filtres actuels.</p>');}
 else{
  const grid=document.createElement('div');grid.className='v35-day-grid';
  byDay.forEach(group=>{
   const col=document.createElement('section');col.className='v35-day-column';
   const head=document.createElement('header');head.innerHTML='<strong>'+safe(group.day)+'</strong><span>'+group.items.length+' créneau(x)</span>';col.append(head);
   group.items.forEach(x=>{
    const own=String(x.teacher||'').toUpperCase()==='LEROUX';
    const card=document.createElement(own?'button':'article');
    card.className='v35-slot'+(own?' v35-slot-own':'');if(own)card.type='button';
    card.innerHTML='<div class="v35-slot-top"><strong>'+safe(x.time)+'</strong><span class="'+(x.week==='SEM A'?'week-a':x.week==='SEM B'?'week-b':'week-other')+'">'+safe(x.week)+'</span></div><strong class="v35-slot-class">'+safe(x.className)+'</strong><span class="v35-slot-activity">'+safe(x.activity||'Activité non précisée')+'</span><div class="v35-slot-meta"><span>Cycle '+safe(x.cycle)+'</span><span>'+safe(x.teacher)+'</span></div>'+(own?'<span class="v35-slot-action">Saisir les observations →</span>':'');
    if(own)card.addEventListener('click',()=>openPlanningObservation(x));
    col.append(card);
   });
   grid.append(col);
  });
  section.append(grid);
 }
 schedule.append(section);
}
const previous=window.renderSourceDocument;
if(typeof previous==='function')window.renderSourceDocument=function(){previous();renderCalendar();};
['sourceCycle','sourceDay','sourceWeek','sourceTeacher','sourceDisplayMode'].forEach(id=>document.getElementById(id)?.addEventListener('change',renderCalendar));
document.getElementById('sourceSearch')?.addEventListener('input',renderCalendar);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(typeof renderSourceDocument==='function')renderSourceDocument();});
else if(typeof renderSourceDocument==='function')renderSourceDocument();
})();
