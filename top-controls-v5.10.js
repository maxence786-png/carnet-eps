/* V5.10 — raccourcis clé IA et sauvegarde */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const KEY_NAME='carnetEPS_gemini_api_key';
const aiDialog=$('aiKeyDialog'),backupDialog=$('backupQuickDialog'),keyInput=$('aiApiKeyInput'),status=$('aiKeyStatus');
function readKey(){try{return localStorage.getItem(KEY_NAME)||'';}catch{return '';}}
function setStatus(message,kind=''){status.textContent=message;status.className='status-text'+(kind?' '+kind:'');}
$('topAIKeyBtn').addEventListener('click',()=>{keyInput.value=readKey();$('toggleAIKeyVisibility').textContent='Afficher';keyInput.type='password';setStatus(readKey()?'Une clé est enregistrée sur cet appareil.':'Aucune clé enregistrée.');aiDialog.showModal();});
$('topBackupBtn').addEventListener('click',()=>backupDialog.showModal());
$('closeAIKeyDialog').addEventListener('click',()=>aiDialog.close());
$('closeBackupDialog').addEventListener('click',()=>backupDialog.close());
$('toggleAIKeyVisibility').addEventListener('click',()=>{const show=keyInput.type==='password';keyInput.type=show?'text':'password';$('toggleAIKeyVisibility').textContent=show?'Masquer':'Afficher';});
$('saveAIKeyBtn').addEventListener('click',()=>{const key=keyInput.value.trim();if(!key){setStatus('Saisis une clé API avant de l’enregistrer.','error');return;}try{localStorage.setItem(KEY_NAME,key);setStatus('Clé enregistrée localement sur cet appareil.','success');}catch{setStatus('Enregistrement impossible dans le stockage local.','error');}});
$('deleteAIKeyBtn').addEventListener('click',()=>{try{localStorage.removeItem(KEY_NAME);keyInput.value='';setStatus('Clé supprimée de cet appareil.','success');}catch{setStatus('Suppression impossible.','error');}});
$('testAIKeyBtn').addEventListener('click',async()=>{const key=keyInput.value.trim()||readKey();if(!key){setStatus('Saisis d’abord une clé API.','error');return;}setStatus('Test de connexion en cours…');$('testAIKeyBtn').disabled=true;try{const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models?key='+encodeURIComponent(key));if(!response.ok){let detail='';try{const data=await response.json();detail=data.error?.message||'';}catch{}throw new Error(detail||'Réponse HTTP '+response.status);}const data=await response.json();const count=Array.isArray(data.models)?data.models.length:0;setStatus('Connexion réussie. '+count+' modèle(s) accessible(s) avec cette clé.','success');}catch(error){setStatus('Échec du test : '+error.message,'error');}finally{$('testAIKeyBtn').disabled=false;}});
$('quickExportBtn').addEventListener('click',()=>{$('exportBtn').click();backupDialog.close();});
$('quickImportBtn').addEventListener('click',()=>{$('restoreInput').click();backupDialog.close();});
})();
