/* V5.9 — suivi de la classe principale (PP), données locales */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';
async function copyText(text){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true;}}catch{}const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();let ok=false;try{ok=document.execCommand('copy');}catch{}area.remove();return ok;}
function anonymizeText(value,roster){let out=String(value||'');const names=[];roster.forEach(p=>{const full=[p.first,p.last].filter(Boolean).join(' ').trim();if(full.length>2)names.push(full);if(p.first&&p.first.length>2)names.push(p.first);});names.sort((x,y)=>y.length-x.length);for(const name of names){const lower=out.toLocaleLowerCase('fr'),needle=name.toLocaleLowerCase('fr');let from=0,pos,next='';while((pos=lower.indexOf(needle,from))>=0){const before=pos===0?'':lower[pos-1],after=pos+needle.length>=lower.length?'':lower[pos+needle.length];const left=!before||!/[a-zA-ZÀ-ÿ]/.test(before),right=!after||!/[a-zA-ZÀ-ÿ]/.test(after);next+=out.slice(from,pos)+(left&&right?'[élève anonymisé]':out.slice(pos,pos+needle.length));from=pos+needle.length;}out=next+out.slice(from);}return out;}
const currentClass=()=>');try{out=out.replace(new RegExp('(^|[^A-Za-zÀ-ÿ])'+safe+'(?=$|[^A-Za-zÀ-ÿ])','gi'),'$1[élève anonymisé]');}catch{}}return out;}
const currentClass=()=>state.classes.find(c=>c.id===state.settings.mainClassId)||null;
const pupils=()=>state.students.filter(p=>p.classId===currentClass()?.id).sort((a,b)=>a.first.localeCompare(b.first,'fr')||a.last.localeCompare(b.last,'fr'));
let activeDocId='';
function options(items,selected,placeholder){return '<option value="">'+placeholder+'</option>'+items.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===selected?'selected':'')+'>'+esc(x.label)+'</option>').join('');}
function render(){
 const cls=currentClass(),sel=$('ppMainClass');if(!sel)return;
 const previous=sel.value;
 sel.innerHTML=options(state.classes.map(c=>({id:c.id,label:c.name})),state.settings.mainClassId||previous,'Choisir la classe principale');
 if(cls&&sel.value!==cls.id)sel.value=cls.id;
 const empty=!cls;
 $('ppNoClass').hidden=!empty;$('ppWorkspace').hidden=empty;
 if(empty){$('ppMainClassStatus').textContent=state.classes.length?'Sélectionne ta classe principale puis valide.':'Ajoute d’abord ta classe dans « Classes & élèves ». ';return;}
 $('ppMainClassStatus').textContent='Classe principale : '+cls.name+' · '+pupils().length+' élèves';
 renderMeetings(cls);renderIncidents(cls);renderAppreciations(cls);renderDocs(cls);fillPupils();
}
function fillPupils(){
 const list=pupils(),opts=options(list.map(p=>({id:p.id,label:studentDisplay(p,list)})),'','Toute la classe');
 ['ppMeetingStudent','ppAppStudent','ppDocStudent'].forEach(id=>{const el=$(id);if(!el)return;const old=el.value;el.innerHTML=opts;el.value=old;});
}
function renderMeetings(cls){
 const rows=state.classMeetings.filter(x=>x.classId===cls.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 $('ppMeetingCount').textContent=rows.length+' rendez-vous';
 $('ppMeetingList').innerHTML=rows.length?rows.map(r=>{
 const p=state.students.find(x=>x.id===r.studentId);
 return '<article class="pp-record"><div><strong>'+esc(p?studentDisplay(p,state.students.filter(x=>x.classId===cls.id)):'Rendez-vous collectif')+'</strong><span>'+fmt(r.date)+' · '+esc(r.participants||'Famille')+'</span></div><p><b>Objet :</b> '+esc(r.subject||'Non précisé')+'</p><p>'+esc(r.summary||'')+'</p>'+(r.actions?'<p><b>Décisions / suites :</b> '+esc(r.actions)+'</p>':'')+(r.nextDate?'<small>Prochain point : '+fmt(r.nextDate)+'</small>':'')+'<button class="mini-btn" data-pp-delete-meeting="'+esc(r.id)+'">Supprimer</button></article>';
 }).join(''):'<p class="muted">Aucun rendez-vous enregistré pour cette classe.</p>';
 $('ppMeetingList').querySelectorAll('[data-pp-delete-meeting]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce rendez-vous ?')){await del('classMeetings',b.dataset.ppDeleteMeeting);await refresh();}});
}
function renderIncidents(cls){
 const rows=state.disciplineRecords.filter(x=>x.classId===cls.id&&['rapport','exclusion','colle'].includes(x.type)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 $('ppIncidentCount').textContent=rows.length+' situation(s)';
 $('ppIncidentList').innerHTML=rows.length?rows.map(r=>{
 const p=state.students.find(x=>x.id===r.studentId);
 const type={rapport:'Rapport',exclusion:'Exclusion',colle:'Retenue'}[r.type]||r.type;
 return '<article class="pp-record"><div><strong>'+esc(p?studentDisplay(p,state.students.filter(x=>x.classId===cls.id)):'Élève non retrouvé')+'</strong><span>'+fmt(r.date)+' · '+type+'</span></div><p>'+esc(r.description||'')+'</p>'+(r.followup?'<small>Suivi : '+esc(r.followup)+'</small>':'')+'</article>';
 }).join(''):'<p class="muted">Aucun incident, rapport ou retenue enregistré dans le suivi disciplinaire pour cette classe.</p>';
}
function renderAppreciations(cls){
 const rows=state.classAppreciations.filter(x=>x.classId===cls.id).sort((a,b)=>(b.period||'').localeCompare(a.period||'')||(a.subject||'').localeCompare(b.subject||''));
 $('ppAppCount').textContent=rows.length+' appréciation(s)';
 $('ppAppList').innerHTML=rows.length?rows.map(r=>{
 const p=state.students.find(x=>x.id===r.studentId);
 return '<article class="pp-record"><div><strong>'+esc(r.subject||'Matière non précisée')+(r.studentId?' · '+esc(p?studentDisplay(p,state.students.filter(x=>x.classId===cls.id)):'Élève'):' · Classe')+'</strong><span>'+esc(r.period||'Période non précisée')+'</span></div><p>'+esc(r.text||'')+'</p>'+(r.source?'<small>Source : '+esc(r.source)+'</small>':'')+'<button class="mini-btn" data-pp-delete-app="'+esc(r.id)+'">Supprimer</button></article>';
 }).join(''):'<p class="muted">Importe ou saisis les appréciations des autres matières pour commencer.</p>';
 $('ppAppList').querySelectorAll('[data-pp-delete-app]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer cette appréciation ?')){await del('classAppreciations',b.dataset.ppDeleteApp);await refresh();}});
}
function renderDocs(cls){
 const rows=state.classDocs.filter(x=>x.classId===cls.id).sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
 $('ppDocCount').textContent=rows.length+' fichier(s)';
 $('ppDocList').innerHTML=rows.length?rows.map(r=>'<article class="pp-record"><div><strong>'+esc(r.fileName)+'</strong><span>'+esc(r.subject||'Matière non précisée')+' · '+fmt((r.createdAt||'').slice(0,10))+' · '+Math.round(r.size/1024)+' Ko</span></div>'+(r.extractedText?'<p>'+esc(r.extractedText.slice(0,500))+'</p>':'<p class="muted">Fichier conservé localement. Pour exploiter son contenu, extrais ou copie l’appréciation dans le champ de saisie ci-dessus.</p>')+'<div class="action-row"><button class="mini-btn" data-pp-download="'+esc(r.id)+'">Ouvrir / télécharger</button><button class="mini-btn" data-pp-delete-doc="'+esc(r.id)+'">Supprimer</button></div></article>').join(''):'<p class="muted">Aucun fichier importé.</p>';
 $('ppDocList').querySelectorAll('[data-pp-download]').forEach(b=>b.onclick=()=>{const r=state.classDocs.find(x=>x.id===b.dataset.ppDownload);if(!r)return;const a=document.createElement('a');a.href=r.dataUrl;a.download=r.fileName;a.target='_blank';a.click();});
 $('ppDocList').querySelectorAll('[data-pp-delete-doc]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce fichier local ?')){await del('classDocs',b.dataset.ppDeleteDoc);await refresh();}});
}
async function refresh(){state.classMeetings=await all('classMeetings');state.classAppreciations=await all('classAppreciations');state.classDocs=await all('classDocs');render();}
$('ppMainClass').addEventListener('change',()=>{$('ppMainClassStatus').textContent='Clique sur « Définir comme classe principale » pour confirmer.';});
$('ppSetMainClass').onclick=async()=>{const id=$('ppMainClass').value;if(!id)return;state.settings.mainClassId=id;await saveSettings();render();};
$('ppMeetingDate').value=today();
$('ppMeetingForm').onsubmit=async e=>{
 e.preventDefault();const cls=currentClass();if(!cls)return;
 await put('classMeetings',{id:uid(),classId:cls.id,studentId:$('ppMeetingStudent').value||'',date:$('ppMeetingDate').value,participants:$('ppMeetingParticipants').value.trim(),subject:$('ppMeetingSubject').value.trim(),summary:$('ppMeetingSummary').value.trim(),actions:$('ppMeetingActions').value.trim(),nextDate:$('ppMeetingNextDate').value,createdAt:new Date().toISOString()});
 e.target.reset();$('ppMeetingDate').value=today();await refresh();
};
$('ppAppForm').onsubmit=async e=>{
 e.preventDefault();const cls=currentClass();if(!cls)return;
 await put('classAppreciations',{id:uid(),classId:cls.id,studentId:$('ppAppStudent').value||'',subject:$('ppAppSubject').value.trim(),period:$('ppAppPeriod').value.trim(),text:$('ppAppText').value.trim(),source:$('ppAppSource').value.trim(),createdAt:new Date().toISOString()});
 e.target.reset();await refresh();
};
$('ppFileInput').onchange=async e=>{
 const cls=currentClass(),files=[...(e.target.files||[])];if(!cls||!files.length)return;
 let added=0,skipped=0;
 for(const file of files){
  if(file.size>5*1024*1024){skipped++;continue;}
  const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);});
  const isText=/\.(txt|csv|md)$/i.test(file.name);let extractedText='';
  if(isText){try{extractedText=await file.text();}catch{}}
  const doc={id:uid(),classId:cls.id,studentId:$('ppDocStudent').value||'',subject:$('ppDocSubject').value.trim(),period:$('ppDocPeriod').value.trim(),fileName:file.name,mime:file.type||'application/octet-stream',size:file.size,dataUrl,extractedText,createdAt:new Date().toISOString()};
  await put('classDocs',doc);added++;
  if(extractedText.trim())await put('classAppreciations',{id:uid(),classId:cls.id,studentId:doc.studentId,subject:doc.subject||file.name,period:doc.period,text:extractedText.trim(),source:file.name,createdAt:new Date().toISOString()});
 }
 $('ppFileStatus').textContent=added+' fichier(s) importé(s) et conservé(s) sur cet appareil.'+(skipped?' '+skipped+' fichier(s) ignoré(s) (plus de 5 Mo).':'');
 e.target.value='';await refresh();
};
$('ppPrepareAI').onclick=async()=>{
 const cls=currentClass();if(!cls)return;
 const rows=state.classAppreciations.filter(x=>x.classId===cls.id&&x.subject!=='Synthèse générale IA');
 if(!rows.length){$('ppAIStatus').textContent='Ajoute d’abord les appréciations des matières.';return;}
 const roster=pupils();const anonymize=new Map(roster.map((p,i)=>[p.id,'Élève '+(i+1)]));
 const content=rows.map(r=>'- '+(r.studentId?(anonymize.get(r.studentId)||'Élève')+' · ':'')+(r.subject||'Matière')+' · '+(r.period||'Période non précisée')+' : '+anonymizeText(r.text,roster)).join('\n');
 const prompt='Tu es un assistant de rédaction pédagogique. À partir exclusivement des appréciations ci-dessous, rédige une appréciation générale de la classe concernée pour le conseil de classe. Fais une synthèse équilibrée des points forts collectifs, des axes de progrès et de la dynamique de travail. Ne crée aucun fait, ne déduis aucun diagnostic et ne cite aucun élève. Si les appréciations sont contradictoires ou insuffisantes, signale-le. Propose une version concise (4 à 6 phrases) et une version plus détaillée. Les identifiants Élève 1, Élève 2… sont anonymisés : ne cherche pas à les réidentifier.\n\nAPPRÉCIATIONS FOURNIES :\n'+content+'\n\nRédige uniquement à partir de ces éléments.';
 const ok=await copyText(prompt);
 $('ppAIStatus').textContent=ok?'Consigne copiée. Ouvre ChatGPT, colle-la et joins éventuellement les documents en veillant à ne pas transmettre de données nominatives ou sensibles. Colle ensuite la synthèse reçue dans le champ ci-dessous.':'Copie impossible : sélectionne et copie le texte préparé.';
 $('ppAIPrompt').value=prompt;$('ppAIResultPanel').hidden=false;
};
$('ppSaveAIResult').onclick=async()=>{const cls=currentClass(),text=$('ppAIResult').value.trim();if(!cls||!text)return;await put('classAppreciations',{id:uid(),classId:cls.id,studentId:'',subject:'Synthèse générale IA',period:$('ppAppPeriod').value.trim()||'Période en cours',text,source:'Synthèse relue et validée manuellement',createdAt:new Date().toISOString()});$('ppAIStatus').textContent='Synthèse enregistrée dans le suivi de la classe.';await refresh();};
window.renderClassMain=render;
})();
