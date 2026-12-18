/* V4.1 — cahier de texte prêt à reporter dans Pronote, stockage local */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
let editingId='';
function clsName(id){return state.classes.find(c=>c.id===id)?.name||'Classe';}
function selectedObservations(classId,date){
 return state.observations.filter(o=>o.classId===classId&&o.date===date&&!o.studentId&&o.type==='Bilan collectif')
 .sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''));
}
function fillClasses(){
 const s=$('cahierClass'),old=s.value;
 s.innerHTML='<option value="">Choisir une classe</option>'+state.classes.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('');
 if(state.classes.some(c=>c.id===old))s.value=old;
}
function buildText(){
 const c=state.classes.find(x=>x.id===$('cahierClass').value),date=$('cahierDate').value;
 const title=$('cahierTitle').value.trim(),objective=$('cahierObjective').value.trim(),content=$('cahierContent').value.trim(),work=$('cahierWork').value.trim(),homework=$('cahierHomework').value.trim();
 const collective= c&&date?selectedObservations(c.id,date).map(o=>o.text.trim()).filter(Boolean):[];
 const parts=[];
 if(title)parts.push(title);
 if(objective)parts.push('Objectif(s) : '+objective);
 if(content)parts.push('Contenu de la séance : '+content);
 if(collective.length)parts.push('Bilan collectif : '+collective.join(' '));
 if(work)parts.push('Travail réalisé / compétences travaillées : '+work);
 if(homework)parts.push('À faire / prochaine séance : '+homework);
 $('cahierOutput').value=parts.join('\n\n');
 $('cahierStatus').textContent=collective.length+' bilan(s) collectif(s) disponibles pour cette classe et cette date. Les observations individuelles sont volontairement exclues.';
}
function resetForm(){
 editingId='';$('cahierClass').value='';$('cahierDate').value=today();$('cahierTitle').value='';$('cahierObjective').value='';$('cahierContent').value='';$('cahierWork').value='';$('cahierHomework').value='';$('cahierOutput').value='';$('cahierSave').textContent='Enregistrer le brouillon';$('cahierStatus').textContent='Choisis une classe et complète les éléments de la séance.';
}
function renderHistory(){
 const host=$('cahierHistory');if(!host)return;
 const q=$('cahierSearch').value.trim().toLocaleLowerCase('fr'),cl=$('cahierFilterClass').value;
 const rows=(state.cahierEntries||[]).filter(x=>(!cl||x.classId===cl)&&(!q||[x.className,x.title,x.text].join(' ').toLocaleLowerCase('fr').includes(q))).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.updatedAt||'').localeCompare(a.updatedAt||''));
 $('cahierCount').textContent=rows.length+' brouillon(s)';
 host.innerHTML=rows.length?rows.map(x=>'<article class="cahier-history-card"><div><strong>'+esc(x.title||'Séance sans titre')+'</strong><small>'+esc(x.className||'Classe')+' · '+new Date((x.date||today())+'T12:00:00').toLocaleDateString('fr-FR')+'</small></div><p>'+esc((x.text||'').slice(0,240))+'</p><div class="cahier-actions"><button class="mini-btn" data-cahier-edit="'+esc(x.id)+'">Modifier</button><button class="mini-btn" data-cahier-copy="'+esc(x.id)+'">Copier</button><button class="mini-btn" data-cahier-delete="'+esc(x.id)+'">Supprimer</button></div></article>').join(''):'<p class="muted">Aucun brouillon enregistré.</p>';
 host.querySelectorAll('[data-cahier-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.cahierEdit));
 host.querySelectorAll('[data-cahier-copy]').forEach(b=>b.onclick=()=>copyEntry(b.dataset.cahierCopy));
 host.querySelectorAll('[data-cahier-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce brouillon ?')){await del('cahierEntries',b.dataset.cahierDelete);await load();renderHistory();}});
}
function edit(id){
 const x=state.cahierEntries.find(v=>v.id===id);if(!x)return;
 editingId=id;$('cahierClass').value=x.classId;$('cahierDate').value=x.date;$('cahierTitle').value=x.title||'';$('cahierObjective').value=x.objective||'';$('cahierContent').value=x.content||'';$('cahierWork').value=x.work||'';$('cahierHomework').value=x.homework||'';$('cahierOutput').value=x.text||'';$('cahierSave').textContent='Mettre à jour le brouillon';$('cahierStatus').textContent='Brouillon chargé pour modification.';showView('cahier');$('cahierOutput').scrollIntoView({behavior:'smooth',block:'center'});
}
async function copyText(value){
 try{await navigator.clipboard.writeText(value);return true;}catch(e){const t=document.createElement('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}t.remove();return ok;}
}
async function copyEntry(id){const x=state.cahierEntries.find(v=>v.id===id);if(x)$('cahierStatus').textContent=await copyText(x.text)?'Texte copié. Tu peux le coller dans Pronote.':'Copie impossible dans ce navigateur.';}
function renderCahier(){
 if(!$('cahierClass'))return;
 if(!$('cahierDate').value)$('cahierDate').value=today();
 fillClasses();
 const f=$('cahierFilterClass'),old=f.value;f.innerHTML='<option value="">Toutes les classes</option>'+state.classes.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('');if(state.classes.some(c=>c.id===old))f.value=old;
 renderHistory();
}
$('cahierGenerate').onclick=buildText;
['cahierClass','cahierDate'].forEach(id=>$(id).addEventListener('change',()=>{buildText();}));
$('cahierSave').onclick=async()=>{
 const classId=$('cahierClass').value,date=$('cahierDate').value||today(),c=state.classes.find(x=>x.id===classId),textValue=$('cahierOutput').value.trim();
 if(!c||!textValue){$('cahierStatus').textContent='Choisis une classe et rédige le contenu avant de sauvegarder.';return;}
 const old=state.cahierEntries.find(x=>x.id===editingId),now=new Date().toISOString();
 const entry={...(old||{}),id:editingId||uid(),classId,className:c.name,date,title:$('cahierTitle').value.trim(),objective:$('cahierObjective').value.trim(),content:$('cahierContent').value.trim(),work:$('cahierWork').value.trim(),homework:$('cahierHomework').value.trim(),text:textValue,createdAt:old?.createdAt||now,updatedAt:now};
 await put('cahierEntries',entry);editingId=entry.id;await load();$('cahierStatus').textContent='Brouillon enregistré localement. Vérifie-le avant de le publier dans Pronote.';renderHistory();
};
$('cahierCopy').onclick=async()=>{$('cahierStatus').textContent=await copyText($('cahierOutput').value)?'Texte copié. Tu peux le coller dans Pronote.':'Copie impossible dans ce navigateur.';};
$('cahierDownload').onclick=()=>{
 const value=$('cahierOutput').value.trim();if(!value){$('cahierStatus').textContent='Aucun texte à exporter.';return;}
 const blob=new Blob([value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='cahier-texte-'+($('cahierDate').value||today())+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('cahierStatus').textContent='Fichier texte préparé.';
};
$('cahierNew').onclick=resetForm;$('cahierFilterClass').onchange=renderHistory;$('cahierSearch').oninput=renderHistory;
const baseShowView=showView;
showView=function(name){baseShowView(name);if(name==='cahier')renderCahier();};
const baseRender=render;
render=function(){baseRender();renderCahier();};
window.renderCahier=renderCahier;
window.prefillCahierFromPlanning=function(data){
 editingId='';showView('cahier');fillClasses();
 $('cahierClass').value=data.classId||'';$('cahierDate').value=data.date||today();
 $('cahierTitle').value=data.title||'';$('cahierObjective').value='';
 $('cahierContent').value=data.content||'';$('cahierWork').value='';$('cahierHomework').value='';
 buildText();$('cahierStatus').textContent='Brouillon prérempli depuis le planning. Complète le bilan et relis avant de copier dans Pronote.';
 $('cahierOutput').scrollIntoView({behavior:'smooth',block:'center'});
};

})();
