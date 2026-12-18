
/* Carnet EPS V2.6 — extension planning 2026-2027 */
const PROGRAMMATION_GZIP_B64="H4sIADNBJWsC/+WaXW+bShCG/4rFtSvVWeAc9Y7vpHLiKsTVOYpy4dpIiZQ4kpNcRFX/e4EYmNmdWWCJZZpKlS8aWJb3nY9nl73+aa1f1/eZ9WU2tZ7uH5+frC/X19a/tzPn0+zz7eyzNbXS6HziWdOf1vxlu7kr/55487M09S6u8j87+d+sMHu4izfWzfTamkeXi+V/+f/ZUf7jrzaTYGHd3Eyt89WOuN0O85/T1Va+Oc5/vPXu8e3WbLfeZdXdyzi+XPxfXBTgJ3zNXvbXhEt/cZYWl3jgkim82S0ePF9t19muvPl7tt00zwAzFMVTkteH/KpfxRCKOP7fLE6Cxcl1Ebk6J7eiS+gkjDoirEZFs7KTLqI1U4JDuj54I/2oUM9web4oR3VjrFUtohPil6BDBz3RKeZytXnmfHGKZ31/vL/PXmVfPI0veK7wXemQ4hzz39GxYDyOHcAYKiOH+rV35eTWyV2x8186j+qbbb9jYDZeRXXOQkfqEZ2oUgEOJ3xSMtfr4oWXTr4tlpeTq8UyncyjdBJdpNFZcpG7UYyt6L2/TXhgJtA/NyILo1PYup8ILTWrloipGGwGZFzx/wxXCG3ReMO0pebCdLo3GZ28eX6a/cPyRZMZAa4BdOuiBUPBQ/ssNTy9YG7A1xO2zzd1kZXNjfC4uADC3qrI5veVje8sqPQdW82kS44MUfPm17Qm35Nh5LvaPmVExAePDz/u7Da2oyZa9hJ4u4bvwGUc31WXqAbtKaANfatwMaXfDy1QoghkQMCqQmXZIPO0ZJ9W7dC8lCwoRD1tG5dnqirfpZ5WvwUbQWrBqZJcg1tgXNzeaHfwVBkuR6FljMG9bAtGY9uh7KHzc5hvRjAMHs2FKO4odQLz4AUCCfMOv0zbP+0gTFy+ouiFbs10NGRMSSe4RQ8a1oSPR2cUh8lMGTGSm5kT0xxNeLmeEd3nNHwHwoq1X+qRFY1xiEdVHY4LUPnUEx69W4D2NfrRsioa233k0nhsNZNuGWOuJqRlMYiWqwUEjnZ11as0a1AqcJ+p79VAIKUqzAxmAQMs1hNyZbQhIX88URJFlP5UrKgiQqnxYQjS64WmpEQ6leV4UB6riMIRMjsrKFiIkkL2IVSNQB+SehhjSzsCokgyZeE+ZgVjMOtQthB5OMgsIwCmF2iqRxFMUw1S1YJjeiElc71WJ4aALxXBbsR4UIJYtaeloV5FLxEzAQhGNAHe0RjDgi65iDcSmJkQ1eRMIJfifNvTb6GjCGLNlhuebnXgBqxodGtHdVEPZQTSDdwRpjTj+4pU/I6uZ9IlVQboCSnXHkS5yoZlBLc9NEBXf0HEbaS5VcNz9UUc0DW9j15z6Bl3f9zAjHA/miCJJEh/upUVESH9AbkEmxalwHRUWKIyWxqUxyWiwZQdi/uiTryA4+NVKMdQ6hEUj//W0+ELPwgfU6jt7FEwDo8OYAeVdoNcMuJZZoml+BOhY1EMNIHNFwwp3PGNdPXyfCCahRtBMm/RZxFalw6MYCIm4w+PaYK0I/GGA9r3VJicENnTTIBW4Sjbo8sKG0KM2VJ300mGd0Jb2zgoiHr0AkcR3m3DVl1LkW1ELnjH1jFpTY5BOkKIdQZBLPttgshipfGqp4BizTExqZXWD+DAjbMEjK+HWbCC782yH1WXRNrZ6I20lDACbYViuGnRS5DrPdfnjixLY/LA9Ja4SsdiOkUTL2pZ4U9Wl7VIvUs+lqcBJrJ6NDFkyrR9TArGYNI7e0EnHm3SaTePjJC2TlU2CHF30JzMKzlHOc7q8wHYsqoYArRNBZJhqzYU0xb/fVKvliBNddTzaj1xdhS+cDBLLHPNtKUmQzYzE5ClTj2D9qRhsBabudN5HICRNYTt4U0VNDxbugdCE5YlD4rHrcXuqDomurRYDVcx//cbCjHKBJ42AAA=";
let importedSchedule=[];
async function decodeProgramming(){
  try{
    const raw=Uint8Array.from(atob(PROGRAMMATION_GZIP_B64),c=>c.charCodeAt(0));
    const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
    importedSchedule=JSON.parse(await new Response(stream).text());
  }catch(err){console.error('Lecture du planning impossible',err);importedSchedule=[];}
}
const CYCLE_DATES={1:'01/09/2026 – 16/10/2026',2:'02/11/2026 – 18/12/2026',3:'04/01/2027 – 05/02/2027',4:'22/02/2027 – 02/04/2027',5:'19/04/2027 – 03/07/2027'};
let activePlanningItem=null;
function flatImportedSchedule(){
  const rows=[];
  importedSchedule.forEach(c=>c.slots.forEach(slot=>{
    const [time,week,days]=slot;
    Object.entries(days).forEach(([day,entries])=>entries.forEach(entry=>rows.push({cycle:c.cycle,time,week,day,teacher:entry[0],className:entry[1],activity:entry[2]||''})));
  }));
  return rows;
}
function renderTimetable(){
  const host=$('timetableList');if(!host)return;
  const all=flatImportedSchedule(),cycle=$('timetableCycle')?.value||'all',day=$('timetableDay')?.value||'all',week=$('timetableWeek')?.value||'all';
  const mine=all.filter(x=>x.teacher==='LEROUX'&&(cycle==='all'||String(x.cycle)===cycle)&&(day==='all'||x.day===day)&&(week==='all'||x.week===week));
  const groups={};mine.forEach(x=>(groups[x.cycle]=groups[x.cycle]||[]).push(x));
  host.innerHTML=Object.keys(groups).length?Object.entries(groups).map(([cy,items])=>'<section class="timetable-cycle"><div class="timetable-cycle-head"><div><strong>Cycle '+cy+'</strong><small>'+CYCLE_DATES[cy]+'</small></div><span>'+items.length+' créneau(x)</span></div>'+items.map(x=>'<button class="timetable-card" data-plan-index="'+all.indexOf(x)+'"><span class="timetable-day">'+x.day+' · '+x.time+'</span><strong>'+esc(x.className)+' · '+esc(x.activity||'Activité non précisée')+'</strong><span class="timetable-meta">'+x.week+' · '+x.teacher+'</span><span class="timetable-action">Saisir les observations →</span></button>').join('')+'</section>').join(''):'<p class="empty-state">Aucun créneau ne correspond à ces filtres.</p>';
  host.querySelectorAll('[data-plan-index]').forEach(b=>b.onclick=()=>openPlanningObservation(all[Number(b.dataset.planIndex)]));
  const count=$('timetableCount');if(count)count.textContent=mine.length+' créneau(x) affiché(s)';
}
function renderSourceSchedule(){
  const host=$('sourceSchedule');if(!host)return;
  const all=flatImportedSchedule(),cycle=$('sourceCycle')?.value||'1';
  const rows=all.filter(x=>String(x.cycle)===cycle).sort((a,b)=>['Lundi','Mardi','Mercredi','Jeudi','Vendredi'].indexOf(a.day)-['Lundi','Mardi','Mercredi','Jeudi','Vendredi'].indexOf(b.day)||xTime(a.time)-xTime(b.time)||a.week.localeCompare(b.week));
  const days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
  host.innerHTML=days.map(day=>{
    const dayRows=rows.filter(x=>x.day===day);if(!dayRows.length)return '';
    const slots=[...new Set(dayRows.map(x=>x.time+'|'+x.week))];
    return '<section class="source-day"><h4>'+day+'</h4>'+slots.map(key=>{
      const [time,week]=key.split('|'),entries=dayRows.filter(x=>x.time===time&&x.week===week);
      return '<div class="source-slot"><strong>'+time+' · '+week+'</strong><div>'+entries.map(x=>'<span class="source-teacher"><b>'+esc(x.teacher)+'</b><small>'+esc(x.className)+(x.activity?' · '+esc(x.activity):'')+'</small><em>Salle non indiquée dans cette ligne</em></span>').join('')+'</div></div>';
    }).join('')+'</section>';
  }).join('')||'<p class="muted">Aucune répartition renseignée pour ce cycle.</p>';
}
function xTime(t){return Number(String(t).split('h')[0])*60+Number((String(t).split('-')[0].split('h')[1]||'0'));}
function openPlanningObservation(item){
  activePlanningItem=item;
  const cls=state.classes.find(c=>c.name.toLocaleLowerCase('fr')===item.className.toLocaleLowerCase('fr'));
  $('planningObsTitle').textContent=item.className+' · '+item.activity;
  $('planningObsMeta').textContent='Cycle '+item.cycle+' · '+item.day+' · '+item.time+' · '+item.week+' · '+CYCLE_DATES[item.cycle];
  $('planningObsDate').value=new Date().toISOString().slice(0,10);
  const pupils=cls?state.students.filter(p=>p.classId===cls.id).sort((a,b)=>a.first.localeCompare(b.first,'fr')):[];
  $('planningObsStudents').innerHTML=pupils.length?pupils.map(p=>'<div class="planning-pupil-note"><strong>'+esc(studentDisplay(p,pupils))+'</strong><textarea rows="2" data-plan-pupil="'+esc(p.id)+'" placeholder="Observation individuelle…"></textarea><div class="voice-line"><button type="button" class="secondary mini-btn" data-plan-dictate="'+esc(p.id)+'">🎙 Dicter</button><span class="muted" data-plan-status="'+esc(p.id)+'"></span></div></div>').join(''):'<p class="muted">'+(cls?'Aucun élève dans cette classe pour le moment.':'La classe n’existe pas encore dans ton carnet. Tu peux la créer dans « Classes & élèves » ; le planning restera consultable.')+'</p>';
  $('planningObsCollective').value='';$('planningObsCollectiveStatus').textContent='';
  $('planningObsClassHint').textContent=cls?'Les observations seront reliées à '+item.className+'.':'Aucune classe/élève ne sera créée automatiquement.';
  $('planningObservationDialog').showModal();
  $('planningObsStudents').querySelectorAll('[data-plan-dictate]').forEach(b=>b.onclick=()=>{const id=b.dataset.planDictate;const area=$('planningObsStudents').querySelector('[data-plan-pupil="'+id+'"]');const status=$('planningObsStudents').querySelector('[data-plan-status="'+id+'"]');startDictation(area,status);});
  $('planningObsDictateCollective').onclick=()=>startDictation($('planningObsCollective'),$('planningObsCollectiveStatus'));
}
$('planningObsSave').onclick=async()=>{
  if(!activePlanningItem)return;
  const item=activePlanningItem,cls=state.classes.find(c=>c.name.toLocaleLowerCase('fr')===item.className.toLocaleLowerCase('fr'));
  const date=$('planningObsDate').value||new Date().toISOString().slice(0,10),pupils=$('planningObsStudents').querySelectorAll('[data-plan-pupil]');
  let saved=0;
  for(const area of pupils){const text=area.value.trim();if(!text)continue;await put('observations',{id:uid(),studentId:area.dataset.planPupil,classId:cls.id,date,type:'Observation de séance',text,cycleName:'Cycle '+item.cycle,sessionName:item.day+' '+item.time+' · '+item.week+' · '+item.activity,createdAt:new Date().toISOString(),source:'planning-entry'});saved++;}
  const collective=$('planningObsCollective').value.trim();
  if(collective){await put('observations',{id:uid(),studentId:'',classId:cls?.id||'',date,type:'Bilan collectif',text:collective,cycleName:'Cycle '+item.cycle,sessionName:item.day+' '+item.time+' · '+item.week+' · '+item.activity,createdAt:new Date().toISOString(),source:'planning-entry-collective'});saved++;}
  $('planningObservationDialog').close();await load();alert(saved+' observation(s) enregistrée(s).');
};
$('timetableCycle').onchange=renderTimetable;$('timetableDay').onchange=renderTimetable;$('timetableWeek').onchange=renderTimetable;$('sourceCycle').onchange=renderSourceSchedule;
async function initImportedProgramming(){await decodeProgramming();renderTimetable();renderSourceSchedule();}
initImportedProgramming();
const _showViewV25=showView;
showView=function(name){_showViewV25(name);if(name==='timetable')renderTimetable();if(name==='sourceDoc')renderSourceSchedule();};
