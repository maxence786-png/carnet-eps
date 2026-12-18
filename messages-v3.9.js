/* V3.9 — préparation locale de messages aux familles */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let currentStudentId='';
const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('fr-FR'):'Date non précisée';
function openParentMessage(studentId=''){currentStudentId=studentId||'';showView('parentMessages');renderParentMessages();}
function renderParentMessages(){
 const cls=$('parentMessageClass'),oldClass=cls.value,pupil=$('parentMessageStudent'),oldStudent=currentStudentId||pupil.value;
 cls.innerHTML='<option value="">Choisir une classe</option>'+state.classes.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
 const p=state.students.find(x=>x.id===oldStudent);cls.value=p?.classId||oldClass||'';
 fillStudents(oldStudent);renderObservationChoices();
}
function fillStudents(selected=''){
 const cls=$('parentMessageClass'),pupil=$('parentMessageStudent');
 const list=state.students.filter(x=>!cls.value||x.classId===cls.value).sort((x,y)=>x.first.localeCompare(y.first,'fr'));
 pupil.innerHTML='<option value="">Choisir un élève</option>'+list.map(x=>'<option value="'+esc(x.id)+'">'+esc(studentDisplay(x,list))+'</option>').join('');
 if(list.some(x=>x.id===selected))pupil.value=selected;currentStudentId=pupil.value||'';
}
function renderObservationChoices(){
 const host=$('parentMessageObservations'),id=$('parentMessageStudent').value;currentStudentId=id;
 if(!id){host.innerHTML='<p class="muted">Choisis une classe puis un élève.</p>';$('parentMessageGenerate').disabled=true;return;}
 const records=state.observations.filter(o=>o.studentId===id).sort((x,y)=>(y.date||'').localeCompare(x.date||'')||(y.createdAt||'').localeCompare(x.createdAt||''));
 host.innerHTML=records.length?records.map((o,i)=>'<label class="parent-observation-choice"><input type="checkbox" data-parent-observation="'+esc(o.id)+'" '+(i<3?'checked':'')+'><span><strong>'+esc(o.type||'Observation')+' · '+fmt(o.date)+'</strong><small>'+esc(o.text)+'</small>'+(o.sessionName?'<small>'+esc(o.sessionName)+'</small>':'')+'</span></label>').join(''):'<p class="muted">Aucune observation individuelle enregistrée.</p>';
 $('parentMessageGenerate').disabled=!records.length;
}
function makeDraft(){
 const id=$('parentMessageStudent').value,p=state.students.find(x=>x.id===id),cl=state.classes.find(x=>x.id===p?.classId);if(!p)return;
 const chosen=[...$('parentMessageObservations').querySelectorAll('[data-parent-observation]:checked')].map(x=>state.observations.find(o=>o.id===x.dataset.parentObservation)).filter(Boolean).sort((x,y)=>(x.date||'').localeCompare(y.date||''));
 if(!chosen.length){$('parentMessageStatus').textContent='Sélectionne au moins une observation.';return;}
 const greeting=$('parentMessageGreeting').value.trim()||'Madame, Monsieur',sign=$('parentMessageSignature').value.trim()||'Cordialement';
 const facts=chosen.map(o=>'• '+fmt(o.date)+' — '+(o.type?o.type+' : ':'')+o.text).join('\n');
 $('parentMessageSubject').value='Point de suivi en EPS — '+p.first+' '+(p.last||'').charAt(0).toUpperCase()+'.';
 $('parentMessageBody').value=greeting+',\n\nJe souhaite vous faire part de quelques éléments concernant le parcours de '+p.first+' en EPS au sein de la classe de '+(cl?.name||'votre enfant')+'.\n\nÉléments observés :\n'+facts+'\n\nJe reste disponible pour échanger avec vous si besoin.\n\n'+sign;
 $('parentMessagePreview').hidden=false;$('parentMessageStatus').textContent=chosen.length+' observation(s) intégrée(s). Relis et adapte le message avant de le transmettre.';
}
async function copyValue(value){
 try{await navigator.clipboard.writeText(value);return true;}catch(e){const area=document.createElement('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();let ok=false;try{ok=document.execCommand('copy');}catch(err){}area.remove();return ok;}
}
$('parentMessageClass').addEventListener('change',()=>{fillStudents('');renderObservationChoices();$('parentMessagePreview').hidden=true;});
$('parentMessageStudent').addEventListener('change',()=>{currentStudentId=$('parentMessageStudent').value;renderObservationChoices();$('parentMessagePreview').hidden=true;});
$('parentMessageGenerate').onclick=makeDraft;
$('parentMessageCopySubject').onclick=async()=>{$('parentMessageStatus').textContent=await copyValue($('parentMessageSubject').value)?'Objet copié.':'Copie non disponible : sélectionne le texte manuellement.';};
$('parentMessageCopyBody').onclick=async()=>{$('parentMessageStatus').textContent=await copyValue($('parentMessageBody').value)?'Message copié. Tu peux le coller dans NEO.':'Copie non disponible : sélectionne le texte manuellement.';};
$('parentMessageCopyAll').onclick=async()=>{const t='Objet : '+$('parentMessageSubject').value+'\n\n'+$('parentMessageBody').value;let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){const area=$('parentMessageBody');area.value=t;area.focus();area.select();try{ok=document.execCommand('copy');}catch(err){}}$('parentMessageStatus').textContent=ok?'Objet et message copiés. Colle-les dans NEO.':'Sélectionne le texte pour le copier manuellement.';};
window.openParentMessage=openParentMessage;window.renderParentMessages=renderParentMessages;
})();