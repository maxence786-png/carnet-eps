/* Carnet EPS V5.6 — événements du collège et emploi du temps hebdomadaire */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>typeof window.esc==='function'?window.esc(v??''):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function parseISO(s){const [y,m,d]=String(s||'').split('-').map(Number);return y&&m&&d?new Date(y,m-1,d,12):null;}
function mondayOf(d){const x=new Date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);x.setHours(12,0,0,0);return x;}
function fmt(d){return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'});}
function plusDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
function timeMinutes(t){const m=String(t||'').match(/(\d{1,2})\s*(?:h|:)(\d{2})?/i);return m?Number(m[1])*60+Number(m[2]||0):null;}
function timeLabel(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
function durationLabel(v){const n=Number(v)||60,h=Math.floor(n/60),m=n%60;return h?(h+' h'+(m?' '+m+' min':'')):m+' min';}
let weekDate=mondayOf(new Date());
function weekRange(){const mon=mondayOf(weekDate);return {mon,fri:plusDays(mon,4)};}
function setWeek(d){weekDate=mondayOf(d);$('calendarWeekDate').value=iso(weekDate);renderWeek();}
function parseDateFromText(text){
 const t=text.toLocaleLowerCase('fr');let m=t.match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\b/);
 if(m){let y=m[3]?Number(m[3]):new Date().getFullYear();if(y<100)y+=2000;const d=new Date(y,Number(m[2])-1,Number(m[1]),12);if(d.getDate()===Number(m[1])&&d.getMonth()===Number(m[2])-1)return d;}
 m=t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);if(m)return parseISO(m[0]);
 if(/\bdemain\b/.test(t))return plusDays(new Date(),1);
 if(/\baujourd'hui\b|\bce jour\b/.test(t))return new Date();
 m=t.match(/\b(\d{1,2})\s+(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)(?:\s+(\d{4}))?/);
 if(m){const months=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];const key=m[2].replace('fevrier','février').replace('aout','août').replace('decembre','décembre');const d=new Date(Number(m[3]||new Date().getFullYear()),months.indexOf(key),Number(m[1]),12);return d;}
 const names=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];const wd=names.findIndex(n=>new RegExp('\\b'+n+'\\b').test(t));
 if(wd>=0){const d=new Date();d.setHours(12,0,0,0);let delta=(wd-d.getDay()+7)%7;if(delta===0&&/prochain|prochaine/.test(t))delta=7;d.setDate(d.getDate()+delta);return d;}
 return null;
}
function parseCapture(){
 const text=$('calendarEventCapture').value.trim();if(!text){$('calendarEventStatus').textContent='Ajoute d’abord une phrase à analyser.';return;}
 const date=parseDateFromText(text);if(date)$('calendarEventDate').value=iso(date);
 const tm=[...text.matchAll(/\b(\d{1,2})\s*(?:h|:)(\d{2})?\b/gi)].map(m=>String(Number(m[1])).padStart(2,'0')+':'+String(m[2]||'00').padStart(2,'0'));
 if(tm.length)$('calendarEventStart').value=tm[0];
 const range=text.match(/\bde\s+(\d{1,2})\s*(?:h|:)\s*(\d{0,2})\s*(?:à|a|-)\s*(\d{1,2})\s*(?:h|:)\s*(\d{0,2})\b/i);
 const dur=text.match(/\bpendant\s+(\d+(?:[,.]\d+)?)\s*(h|heure|heures|min|minute|minutes)\b/i);
 if(range){const a=Number(range[1])*60+Number(range[2]||0),b=Number(range[4])*60+Number(range[5]||0);if(b>a)$('calendarEventDuration').value=String(b-a);$('calendarEventStart').value=String(range[1]).padStart(2,'0')+':'+String(range[2]||'00').padStart(2,'0');}
 else if(dur){const n=Number(dur[1].replace(',','.'));$('calendarEventDuration').value=String(Math.max(15,Math.min(720,/h|heure/i.test(dur[2])?Math.round(n*60):Math.round(n))));}
 else if(tm.length>1){const a=timeMinutes(tm[0]),b=timeMinutes(tm[1]);if(b>a)$('calendarEventDuration').value=String(b-a);}
 if(!$('calendarEventTitle').value.trim()){let clean=text.replace(/\b(aujourd'hui|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/gi,'').replace(/\b\d{1,2}\s+(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)(?:\s+\d{4})?\b/gi,'').replace(/\b\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?\b/g,'').replace(/\b\d{1,2}\s*(?:h|:)\s*\d{0,2}\b/gi,'').replace(/\b(pendant\s+)?\d+(?:[,.]\d+)?\s*(?:h|heures?|minutes?|min)\b/gi,'').replace(/\b(de|du|le|la|à|a|au|aux|prochain|prochaine)\b/gi,' ').replace(/\s+/g,' ').replace(/[,.]$/,'').trim();$('calendarEventTitle').value=clean.charAt(0).toLocaleUpperCase('fr')+clean.slice(1);}
 const lower=text.toLocaleLowerCase('fr');
 if(/\b(conseil|réunion|reunion|commission|équipe|equipe|parents-professeurs)\b/.test(lower))$('calendarEventType').value='meeting';
 else if(/\b(sortie|voyage|cross|spectacle|forum|journée portes ouvertes)\b/.test(lower))$('calendarEventType').value='outing';
 else if(/\b(formation|stage|inspection|animation pédagogique)\b/.test(lower))$('calendarEventType').value='training';
 else if(/\b(kermesse|cérémonie|ceremonie|journée|journee|fête|fete|événement|evenement)\b/.test(lower))$('calendarEventType').value='school';
 const place=text.match(/\b(?:au|à la|dans la|salle)\s+([\p{L}][\p{L}' -]{1,35})/iu);
 if(place&&!$('calendarEventPlace').value)$('calendarEventPlace').value=place[1].trim().replace(/[,.]$/,'');
 const missing=[];if(!$('calendarEventDate').value)missing.push('date');if(!$('calendarEventStart').value)missing.push('heure');if(!$('calendarEventTitle').value.trim())missing.push('nom');
 $('calendarEventStatus').textContent=(date||tm.length?'Informations détectées. ':'')+(missing.length?'À compléter : '+missing.join(', ')+'.':'Vérifie les champs avant d’enregistrer.');
}
function parseSlotTime(value){const matches=[...String(value||'').matchAll(/(\d{1,2})\s*h\s*(\d{2})/gi)];if(!matches.length)return null;const start=Number(matches[0][1])*60+Number(matches[0][2]);const end=matches[1]?Number(matches[1][1])*60+Number(matches[1][2]):start+60;return {start,end};}
function eventCard(e){const start=timeMinutes(e.startTime)||0;return '<article class="calendar-slot calendar-slot-event"><span class="calendar-slot-time">'+esc(e.startTime)+' – '+esc(timeLabel(start+Number(e.duration||60)))+'</span><strong>'+esc(e.title)+'</strong><small>'+esc(({meeting:'Réunion',school:'Vie du collège',outing:'Sortie / événement',training:'Formation',other:'Autre'})[e.type]||'Événement')+(e.place?' · '+esc(e.place):'')+'</small><div class="calendar-slot-actions"><button type="button" class="mini-btn" data-edit-event="'+esc(e.id)+'">Modifier</button><button type="button" class="mini-btn" data-delete-event="'+esc(e.id)+'">Supprimer</button></div></article>';}
function bindEventActions(root){root.querySelectorAll('[data-edit-event]').forEach(b=>b.onclick=()=>editEvent(b.dataset.editEvent));root.querySelectorAll('[data-delete-event]').forEach(b=>b.onclick=async()=>{if(!confirm('Supprimer cet événement ?'))return;await del('calendarEvents',b.dataset.deleteEvent);await load();renderAll();});}
function renderWeek(){
 const host=$('calendarWeekGrid');if(!host)return;const {mon,fri}=weekRange();$('calendarWeekLabel').textContent='Du '+fmt(mon)+' au '+fmt(fri)+' · '+weekDate.getFullYear();
 const rows=typeof allCycleRows==='function'?allCycleRows().filter(x=>x.teacher==='LEROUX'):[];const events=(state.calendarEvents||[]).filter(e=>e.date>=iso(mon)&&e.date<=iso(fri));
 const cy=$('timetableCycle').value,dayFilter=$('timetableDay').value,week=$('timetableWeek').value;
 const visibleRows=rows.filter(x=>(cy==='all'||String(x.cycle)===cy)&&(week==='all'||x.week===week));
 const count=visibleRows.filter(x=>dayFilter==='all'||x.day===dayFilter).length;
 const axis='<div class="calendar-time-axis">'+Array.from({length:14},(_,i)=>'<span style="grid-row:'+(i*2+1)+'">'+String(i+7).padStart(2,'0')+':00</span>').join('')+'</div>';
 const cols=days.map((day,i)=>{if(dayFilter!=='all'&&day!==dayFilter)return '';const date=plusDays(mon,i),dateISO=iso(date);let items=[];
 visibleRows.filter(x=>x.day===day&&(dayFilter==='all'||x.day===day)).forEach(x=>{const t=parseSlotTime(x.time);items.push({kind:'eps',start:t?.start??480,duration:t?Math.max(30,t.end-t.start):60,data:x});});
 events.filter(e=>e.date===dateISO).forEach(e=>items.push({kind:'event',start:timeMinutes(e.startTime)??480,duration:Number(e.duration||60),data:e}));
 items.sort((a,b)=>a.start-b.start);
 const cards=items.map(item=>{const row=Math.max(1,Math.min(26,Math.floor((item.start-420)/30)+1));const span=Math.max(1,Math.min(26-row+1,Math.ceil(item.duration/30)));const style='grid-row:'+row+' / span '+span;
 if(item.kind==='event')return '<article class="calendar-slot calendar-slot-event" style="'+style+'"><span class="calendar-slot-time">'+esc(item.data.startTime)+' – '+esc(timeLabel(item.start+item.duration))+'</span><strong>'+esc(item.data.title)+'</strong><small>'+esc(({meeting:'Réunion',school:'Vie du collège',outing:'Sortie / événement',training:'Formation',other:'Autre'})[item.data.type]||'Événement')+(item.data.place?' · '+esc(item.data.place):'')+'</small><div class="calendar-slot-actions"><button type="button" class="mini-btn" data-edit-event="'+esc(item.data.id)+'">Modifier</button><button type="button" class="mini-btn" data-delete-event="'+esc(item.data.id)+'">Supprimer</button></div></article>';
 return '<button type="button" class="calendar-slot calendar-slot-eps" style="'+style+'" data-open-eps="'+esc(allCycleRows().indexOf(item.data))+'"><span class="calendar-slot-time">'+esc(item.data.time||'Hora non précisée')+'</span><strong>'+esc(item.data.className)+' · '+esc(item.data.activity||'EPS')+'</strong><small>Cycle '+esc(item.data.cycle)+' · '+esc(item.data.week)+'</small><small>Saisir les observations →</small></button>';
 }).join('');
 return '<section class="calendar-day-column"><header class="calendar-day-head"><strong>'+day+' '+date.getDate()+'</strong><small>'+items.length+' élément(s)</small></header><div class="calendar-day-timeline">'+cards+'</div></section>';
 }).join('');
 host.innerHTML=axis+cols;
 host.querySelectorAll('[data-open-eps]').forEach(b=>b.onclick=()=>{const x=allCycleRows()[Number(b.dataset.openEps)];if(x)openPlanningObservation(x);});bindEventActions(host);
 if($('timetableCount'))$('timetableCount').textContent=count+' créneau(x) EPS récurrents · '+events.length+' événement(s) daté(s) cette semaine. Les horaires sont positionnés sur une échelle commune de 7 h à 21 h.';
}
function renderEventsList(){const host=$('calendarEventsList');if(!host)return;const events=[...(state.calendarEvents||[])].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.startTime||'').localeCompare(b.startTime||''));host.innerHTML=events.length?events.map(e=>'<article class="calendar-event-row"><div><strong>'+esc(e.title)+'</strong><small>'+esc(parseISO(e.date)?.toLocaleDateString('fr-FR')||e.date)+' · '+esc(e.startTime)+' · '+esc(durationLabel(e.duration))+(e.place?' · '+esc(e.place):'')+'</small></div><div class="calendar-event-row-actions"><button type="button" class="mini-btn" data-edit-event="'+esc(e.id)+'">Modifier</button><button type="button" class="mini-btn" data-delete-event="'+esc(e.id)+'">Supprimer</button></div></article>').join(''):'<p class="muted">Aucun événement enregistré pour le moment.</p>';bindEventActions(host);}
function resetForm(){ $('calendarEventForm').reset();$('calendarEventId').value='';$('calendarEventDate').value=iso(new Date());$('calendarEventDuration').value='60';$('calendarEventStatus').textContent='';$('calendarEventSave').textContent='Enregistrer l’événement';}
function editEvent(id){const e=state.calendarEvents.find(x=>x.id===id);if(!e)return;$('calendarEventId').value=e.id;$('calendarEventTitle').value=e.title;$('calendarEventDate').value=e.date;$('calendarEventStart').value=e.startTime;$('calendarEventDuration').value=String(e.duration);$('calendarEventPlace').value=e.place||'';$('calendarEventType').value=e.type||'other';$('calendarEventCapture').value=e.capture||'';$('calendarEventSave').textContent='Enregistrer les modifications';$('calendarEventForm').scrollIntoView({behavior:'smooth',block:'center'});}
$('calendarEventForm').addEventListener('submit',async e=>{e.preventDefault();const title=$('calendarEventTitle').value.trim(),date=$('calendarEventDate').value,startTime=$('calendarEventStart').value,duration=Number($('calendarEventDuration').value);if(!title||!date||!startTime||!Number.isFinite(duration)||duration<1){$('calendarEventStatus').textContent='Vérifie le nom, la date, l’heure et la durée.';return;}const id=$('calendarEventId').value||uid();const old=state.calendarEvents.find(x=>x.id===id);await put('calendarEvents',{...(old||{}),id,title,date,startTime,duration,place:$('calendarEventPlace').value.trim(),type:$('calendarEventType').value,capture:$('calendarEventCapture').value.trim(),createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()});resetForm();await load();setWeek(parseISO(date));renderAll();$('calendarEventStatus').textContent='Événement enregistré localement.';});
$('calendarEventAnalyze').onclick=parseCapture;$('calendarEventReset').onclick=resetForm;$('calendarAddEventTop').onclick=()=>{$('calendarEventForm').scrollIntoView({behavior:'smooth',block:'center'});$('calendarEventTitle').focus();};
function startEventDictation(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('calendarEventStatus').textContent='Dictée vocale indisponible dans ce navigateur. Tu peux utiliser la saisie manuscrite du clavier.';return;}const rec=new SR();rec.lang='fr-FR';rec.interimResults=false;rec.maxAlternatives=1;$('calendarEventStatus').textContent='Écoute en cours… Dicte le nom, la date, l’heure et la durée.';$('calendarEventDictate').textContent='■ Arrêter';$('calendarEventDictate').onclick=()=>rec.stop();rec.onresult=e=>{$('calendarEventCapture').value=e.results?.[0]?.[0]?.transcript||'';parseCapture();};rec.onerror=e=>$('calendarEventStatus').textContent='Dictée interrompue : '+e.error+'.';rec.onend=()=>{$('calendarEventDictate').textContent='🎙 Dicter l’événement';$('calendarEventDictate').onclick=startEventDictation;};try{rec.start();}catch(e){$('calendarEventStatus').textContent='Impossible de démarrer la dictée.';$('calendarEventDictate').onclick=startEventDictation;}}
$('calendarEventDictate').onclick=startEventDictation;
$('calendarPrevWeek').onclick=()=>setWeek(plusDays(weekDate,-7));$('calendarNextWeek').onclick=()=>setWeek(plusDays(weekDate,7));$('calendarWeekDate').onchange=()=>{const d=parseISO($('calendarWeekDate').value);if(d)setWeek(d);};
['timetableCycle','timetableDay','timetableWeek'].forEach(id=>$(id).addEventListener('change',renderWeek));
function renderAll(){renderWeek();renderEventsList();}
window.renderCalendarWeek=renderAll;const previousRender=window.renderMyTimetable;window.renderMyTimetable=function(){if(typeof previousRender==='function')previousRender();renderAll();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{setWeek(new Date());renderAll();});else{setWeek(new Date());renderAll();}
})();