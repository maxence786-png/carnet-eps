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
 showConflictNotice(eventConflicts($('calendarEventDate').value,$('calendarEventStart').value,$('calendarEventDuration').value,$('calendarEventId').value,$('calendarEventRepeat').value));
}
function parseSlotTime(value){const matches=[...String(value||'').matchAll(/(\d{1,2})\s*h\s*(\d{2})/gi)];if(!matches.length)return null;const start=Number(matches[0][1])*60+Number(matches[0][2]);const end=matches[1]?Number(matches[1][1])*60+Number(matches[1][2]):start+60;return {start,end};}
function eventCard(e){const start=timeMinutes(e.startTime)||0;return '<article class="calendar-slot calendar-slot-event"><span class="calendar-slot-time">'+esc(e.startTime)+' – '+esc(timeLabel(start+Number(e.duration||60)))+'</span><strong>'+esc(e.title)+'</strong><small>'+esc(({meeting:'Réunion',school:'Vie du collège',outing:'Sortie / événement',training:'Formation',other:'Autre'})[e.type]||'Événement')+(e.place?' · '+esc(e.place):'')+'</small><div class="calendar-slot-actions"><button type="button" class="mini-btn" data-edit-event="'+esc(e.id)+'">Modifier</button><button type="button" class="mini-btn" data-delete-event="'+esc(e.id)+'">Supprimer</button></div></article>';}
function bindEventActions(root){root.querySelectorAll('[data-edit-event]').forEach(b=>b.onclick=()=>editEvent(b.dataset.editEvent));root.querySelectorAll('[data-delete-event]').forEach(b=>b.onclick=async()=>{if(!confirm('Supprimer cet événement ?'))return;await del('calendarEvents',b.dataset.deleteEvent);await load();renderAll();});}
function reminderLabel(v){const n=Number(v)||0;return n===1440?'la veille':n===60?'1 h avant':n+' min avant';}
function eventOccursOn(e,date){const d=parseISO(date),start=parseISO(e.date);if(!d||!start||d<start)return false;if(e.endDate&&date<e.endDate)return true;if(e.repeatUntil&&date>e.repeatUntil)return false;if(!e.repeat||e.repeat==='none')return date===e.date;if(e.repeat==='weekly')return d.getDay()===start.getDay();if(e.repeat==='monthly')return d.getDate()===start.getDate();return date===e.date;}
function eventsForRange(mon,fri){const out=[];for(const e of state.calendarEvents||[]){for(let d=new Date(mon);d<=fri;d=plusDays(d,1)){const date=iso(d);if(eventOccursOn(e,date))out.push({...e,occurrenceDate:date,masterId:e.id});}}return out;}
function overlaps(aStart,aEnd,bStart,bEnd){return aStart<bEnd&&bStart<aEnd;}
function eventConflicts(date,startTime,duration,excludeId,repeat){const start=timeMinutes(startTime);if(start===null)return [];const end=start+Number(duration||60),found=[];const d=parseISO(date);if(!d)return found;
 for(const e of state.calendarEvents||[]){if(e.id===excludeId)continue;if(!eventOccursOn(e,date)&&!(repeat==='weekly'&&e.repeat==='weekly'&&d.getDay()===parseISO(e.date)?.getDay())&&!(repeat==='monthly'&&e.repeat==='monthly'&&d.getDate()===parseISO(e.date)?.getDate()))continue;const es=timeMinutes(e.startTime);if(es!==null&&overlaps(start,end,es,es+Number(e.duration||60)))found.push({kind:'event',title:e.title,time:e.startTime});}
 const rows=typeof allCycleRows==='function'?allCycleRows().filter(x=>x.teacher==='LEROUX'&&x.day===days[(d.getDay()+6)%7]):[];
 rows.forEach(x=>{const t=parseSlotTime(x.time);if(t&&overlaps(start,end,t.start,t.end))found.push({kind:'eps',title:(x.className||'Cours EPS')+' · '+(x.activity||''),time:x.time,week:x.week,cycle:x.cycle});});
 return found;
}
function renderReminders(){const host=$('calendarRemindersList');if(!host)return;const now=new Date(),limit=plusDays(now,14),items=[];
 for(const e of state.calendarEvents||[]){if(!Number(e.reminder))continue;for(let d=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);d<=limit;d=plusDays(d,1)){const date=iso(d);if(!eventOccursOn(e,date))continue;const start=timeMinutes(e.startTime)||0,at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(start/60),start%60);const remindAt=new Date(at.getTime()-Number(e.reminder)*60000);if(remindAt>=now&&remindAt<=limit)items.push({e,date,at,remindAt});}}
 items.sort((a,b)=>a.remindAt-b.remindAt);host.innerHTML=items.length?items.slice(0,12).map(x=>'<article class="calendar-reminder-row"><div><strong>'+esc(x.e.title)+'</strong><small>'+esc(x.at.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}))+' à '+esc(x.e.startTime)+' · Rappel '+esc(x.remindAt.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))+' '+esc(x.remindAt.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))+'</small></div></article>').join(''):'<p class="muted">Aucun rappel programmé dans les 14 prochains jours.</p>';}
function showConflictNotice(conflicts){const host=$('calendarConflictNotice');if(!host)return;if(!conflicts.length){host.className='calendar-conflict-notice';host.textContent='';return;}host.className='calendar-conflict-notice has-conflicts';host.innerHTML='<strong>Attention : chevauchement possible</strong><ul>'+conflicts.map(c=>'<li>'+esc(c.time)+' · '+esc(c.title)+(c.week?' (semaine '+esc(c.week)+')':'')+'</li>').join('')+'</ul><small>Tu peux tout de même enregistrer l’événement si ce chevauchement est volontaire.</small>';}

function unfoldICS(text){return String(text||'').replace(/\r?\n[ \t]/g,'');}
function unescapeICS(s){return String(s||'').replace(/\\n/gi,'\n').replace(/\\,/g,',').replace(/\\;/g,';').replace(/\\\\/g,'\\');}
function icsDate(value,params){
 const raw=String(value||'').trim();if(!raw)return null;
 if(/^\d{8}$/.test(raw))return {date:raw.slice(0,4)+'-'+raw.slice(4,6)+'-'+raw.slice(6,8),time:'08:00',allDay:true};
 const m=raw.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);if(!m)return null;
 if(m[7]){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)));return {date:iso(d),time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),allDay:false};}
 return {date:m[1]+'-'+m[2]+'-'+m[3],time:m[4]+':'+m[5],allDay:false};
}
function parseICS(text){
 const lines=unfoldICS(text).split(/\r?\n/),events=[];let current=null;
 for(const line of lines){if(line==='BEGIN:VEVENT'){current={props:{}};continue;}if(line==='END:VEVENT'){if(current)events.push(current.props);current=null;continue;}if(!current)continue;
 const p=line.indexOf(':');if(p<0)continue;const left=line.slice(0,p),value=line.slice(p+1),parts=left.split(';'),key=parts.shift().toUpperCase(),params={};parts.forEach(x=>{const i=x.indexOf('=');if(i>0)params[x.slice(0,i).toUpperCase()]=x.slice(i+1);});(current.props[key]||(current.props[key]=[])).push({value,params});
 }
 return events.map(p=>{const get=k=>p[k]?.[0],start=get('DTSTART'),end=get('DTEND'),s=icsDate(start?.value,start?.params),e=icsDate(end?.value,end?.params);if(!s)return null;
 const title=unescapeICS(get('SUMMARY')?.value||'Événement Pronote'),uidValue=unescapeICS(get('UID')?.value||'');
 let endDate='';let duration=60;
 if(s.allDay){endDate=e?.date||s.date;duration=480;}
 else if(e){const a=parseISO(s.date),b=parseISO(e.date);const diff=a&&b?Math.round((b-a)/86400000):0;endDate=diff>0?e.date:'';const am=timeMinutes(s.time),bm=timeMinutes(e.time);duration=Math.max(15,(diff*1440)+(bm-am));}
 const description=unescapeICS(get('DESCRIPTION')?.value||''),location=unescapeICS(get('LOCATION')?.value||''),attendees=(p.ATTENDEE||[]).map(x=>unescapeICS(x.value.replace(/^mailto:/i,''))).join(', ');
 const lower=title.toLocaleLowerCase('fr');let type='other';if(/conseil|réunion|reunion|parents-professeurs|commission/.test(lower))type='meeting';else if(/sortie|voyage|rencontre|cross/.test(lower))type='outing';else if(/stage|formation|inspection/.test(lower))type='training';else if(/vacances|férié|ferie|journée|journee|collège|college/.test(lower))type='school';
 return {uid:uidValue,title,date:s.date,startTime:s.time,duration,allDay:s.allDay,endDate,place:location,type,description,attendees};
 }).filter(Boolean);
}
async function importICSFile(file){
 const status=$('calendarIcsStatus');if(!file)return;if(file.size>5*1024*1024){status.textContent='Fichier trop volumineux (maximum 5 Mo).';return;}
 try{const parsed=parseICS(await file.text());if(!parsed.length){status.textContent='Aucun événement exploitable trouvé dans ce fichier.';return;}
 const existing=new Map((state.calendarEvents||[]).filter(e=>e.icsUid).map(e=>[e.icsUid,e]));let added=0,updated=0,ignored=0;
 for(const e of parsed){if(e.uid&&existing.has(e.uid)){const old=existing.get(e.uid);await put('calendarEvents',{...old,...e,id:old.id,icsUid:e.uid,importSource:'Pronote',updatedAt:new Date().toISOString()});updated++;existing.delete(e.uid);continue;}
 if(e.uid&&(state.calendarEvents||[]).some(x=>x.icsUid===e.uid)){ignored++;continue;}
 const id=uid(),stableUid=e.uid||('pronote-'+[e.title,e.date,e.startTime].join('|').toLocaleLowerCase('fr'));e.uid=stableUid;if((state.calendarEvents||[]).some(x=>x.icsUid===stableUid)){ignored++;continue;}await put('calendarEvents',{id,...e,icsUid:stableUid,importSource:'Pronote',repeat:'none',repeatUntil:'',reminder:0,createdAt:new Date().toISOString()});added++;
 }
 await load();renderAll();status.textContent=parsed.length+' événement(s) lu(s) : '+added+' ajouté(s), '+updated+' actualisé(s), '+ignored+' ignoré(s). Les autres événements ont été conservés.';$('calendarIcsFile').value='';
 }catch(err){status.textContent='Impossible de lire ce fichier .ics. Vérifie son format puis réessaie.';}
}
function renderWeek(){
 const host=$('calendarWeekGrid');if(!host)return;const {mon,fri}=weekRange();$('calendarWeekLabel').textContent='Du '+fmt(mon)+' au '+fmt(fri)+' · '+weekDate.getFullYear();
 const rows=typeof allCycleRows==='function'?allCycleRows().filter(x=>x.teacher==='LEROUX'):[];const events=eventsForRange(mon,fri);
 const cy=$('timetableCycle').value,dayFilter=$('timetableDay').value,week=$('timetableWeek').value;
 const visibleRows=rows.filter(x=>(cy==='all'||String(x.cycle)===cy)&&(week==='all'||x.week===week));
 const count=visibleRows.filter(x=>dayFilter==='all'||x.day===dayFilter).length;
 const axis='<div class="calendar-time-axis">'+Array.from({length:14},(_,i)=>'<span style="grid-row:'+(i*2+1)+'">'+String(i+7).padStart(2,'0')+':00</span>').join('')+'</div>';
 const cols=days.map((day,i)=>{if(dayFilter!=='all'&&day!==dayFilter)return '';const date=plusDays(mon,i),dateISO=iso(date);let items=[];
 visibleRows.filter(x=>x.day===day&&(dayFilter==='all'||x.day===day)).forEach(x=>{const t=parseSlotTime(x.time);items.push({kind:'eps',start:t?.start??480,duration:t?Math.max(30,t.end-t.start):60,data:x});});
 events.filter(e=>e.occurrenceDate===dateISO).forEach(e=>items.push({kind:'event',start:e.allDay?420:(timeMinutes(e.startTime)??480),duration:e.allDay?Math.max(60,Number(e.duration||480)):Number(e.duration||60),data:e}));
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
function renderEventsList(){const host=$('calendarEventsList');if(!host)return;const events=[...(state.calendarEvents||[])].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.startTime||'').localeCompare(b.startTime||''));host.innerHTML=events.length?events.map(e=>'<article class="calendar-event-row"><div><strong>'+esc(e.title)+'</strong><small>'+esc(parseISO(e.date)?.toLocaleDateString('fr-FR')||e.date)+' · '+esc(e.startTime)+' · '+esc(durationLabel(e.duration))+(e.repeat==='weekly'?' · Chaque semaine':e.repeat==='monthly'?' · Chaque mois':'')+(e.repeatUntil?' jusqu’au '+esc(parseISO(e.repeatUntil)?.toLocaleDateString('fr-FR')||e.repeatUntil):'')+(Number(e.reminder)>0?' · Rappel '+esc(reminderLabel(e.reminder)):'')+(e.place?' · '+esc(e.place):'')+'</small></div><div class="calendar-event-row-actions"><button type="button" class="mini-btn" data-edit-event="'+esc(e.id)+'">Modifier</button><button type="button" class="mini-btn" data-delete-event="'+esc(e.id)+'">Supprimer</button></div></article>').join(''):'<p class="muted">Aucun événement enregistré pour le moment.</p>';bindEventActions(host);renderReminders();}
function resetForm(){ $('calendarEventForm').reset();$('calendarEventId').value='';$('calendarEventDate').value=iso(new Date());$('calendarEventDuration').value='60';$('calendarEventRepeat').value='none';$('calendarEventRepeatUntil').value='';$('calendarEventRepeatUntil').disabled=true;$('calendarEventReminder').value='0';$('calendarEventStatus').textContent='';$('calendarEventSave').textContent='Enregistrer l’événement';showConflictNotice([]);}
function editEvent(id){const e=state.calendarEvents.find(x=>x.id===id);if(!e)return;$('calendarEventId').value=e.id;$('calendarEventTitle').value=e.title;$('calendarEventDate').value=e.date;$('calendarEventStart').value=e.startTime;$('calendarEventDuration').value=String(e.duration);$('calendarEventPlace').value=e.place||'';$('calendarEventType').value=e.type||'other';$('calendarEventCapture').value=e.capture||'';$('calendarEventRepeat').value=e.repeat||'none';$('calendarEventRepeatUntil').value=e.repeatUntil||'';$('calendarEventRepeatUntil').disabled=$('calendarEventRepeat').value==='none';$('calendarEventReminder').value=String(e.reminder||0);$('calendarEventSave').textContent='Enregistrer les modifications';$('calendarEventForm').scrollIntoView({behavior:'smooth',block:'center'});}
$('calendarEventForm').addEventListener('submit',async e=>{e.preventDefault();const title=$('calendarEventTitle').value.trim(),date=$('calendarEventDate').value,startTime=$('calendarEventStart').value,duration=Number($('calendarEventDuration').value);if(!title||!date||!startTime||!Number.isFinite(duration)||duration<1){$('calendarEventStatus').textContent='Vérifie le nom, la date, l’heure et la durée.';return;}const repeat=$('calendarEventRepeat').value,repeatUntil=$('calendarEventRepeatUntil').value;if(repeatUntil&&repeatUntil<date){$('calendarEventStatus').textContent='La date de fin de répétition doit être postérieure à la première date.';return;}const id=$('calendarEventId').value||uid();const old=state.calendarEvents.find(x=>x.id===id);const conflicts=eventConflicts(date,startTime,duration,id,repeat);showConflictNotice(conflicts);await put('calendarEvents',{...(old||{}),id,title,date,startTime,duration,repeat,repeatUntil:repeat==='none'?'':repeatUntil,reminder:Number($('calendarEventReminder').value||0),place:$('calendarEventPlace').value.trim(),type:$('calendarEventType').value,capture:$('calendarEventCapture').value.trim(),createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()});resetForm();await load();setWeek(parseISO(date));renderAll();$('calendarEventStatus').textContent=conflicts.length?'Événement enregistré. Vérifie les chevauchements signalés.':'Événement enregistré localement.';});
$('calendarEventAnalyze').onclick=parseCapture;$('calendarEventReset').onclick=resetForm;$('calendarAddEventTop').onclick=()=>{$('calendarEventForm').scrollIntoView({behavior:'smooth',block:'center'});$('calendarEventTitle').focus();};
function startEventDictation(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('calendarEventStatus').textContent='Dictée vocale indisponible dans ce navigateur. Tu peux utiliser la saisie manuscrite du clavier.';return;}const rec=new SR();rec.lang='fr-FR';rec.interimResults=false;rec.maxAlternatives=1;$('calendarEventStatus').textContent='Écoute en cours… Dicte le nom, la date, l’heure et la durée.';$('calendarEventDictate').textContent='■ Arrêter';$('calendarEventDictate').onclick=()=>rec.stop();rec.onresult=e=>{$('calendarEventCapture').value=e.results?.[0]?.[0]?.transcript||'';parseCapture();};rec.onerror=e=>$('calendarEventStatus').textContent='Dictée interrompue : '+e.error+'.';rec.onend=()=>{$('calendarEventDictate').textContent='🎙 Dicter l’événement';$('calendarEventDictate').onclick=startEventDictation;
$('calendarIcsFile')?.addEventListener('change',e=>importICSFile(e.target.files?.[0]));
['calendarEventDate','calendarEventStart','calendarEventDuration','calendarEventRepeat'].forEach(id=>$(id).addEventListener('change',()=>{showConflictNotice(eventConflicts($('calendarEventDate').value,$('calendarEventStart').value,$('calendarEventDuration').value,$('calendarEventId').value,$('calendarEventRepeat').value));}));
$('calendarEventRepeat').addEventListener('change',()=>{$('calendarEventRepeatUntil').disabled=$('calendarEventRepeat').value==='none';});};try{rec.start();}catch(e){$('calendarEventStatus').textContent='Impossible de démarrer la dictée.';$('calendarEventDictate').onclick=startEventDictation;}}
$('calendarEventDictate').onclick=startEventDictation;
$('calendarPrevWeek').onclick=()=>setWeek(plusDays(weekDate,-7));$('calendarNextWeek').onclick=()=>setWeek(plusDays(weekDate,7));$('calendarWeekDate').onchange=()=>{const d=parseISO($('calendarWeekDate').value);if(d)setWeek(d);};
['timetableCycle','timetableDay','timetableWeek'].forEach(id=>$(id).addEventListener('change',renderWeek));
function renderAll(){renderWeek();renderEventsList();renderReminders();}
window.renderCalendarWeek=renderAll;const previousRender=window.renderMyTimetable;window.renderMyTimetable=function(){if(typeof previousRender==='function')previousRender();renderAll();};
resetForm();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{setWeek(new Date());renderAll();});else{setWeek(new Date());renderAll();}
})();