/* V5.11 — appui réglementaire vérifiable pour les messages aux parents
   Les références sont proposées comme repères généraux. L'enseignant vérifie leur pertinence
   et le règlement intérieur de son établissement avant toute utilisation. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const generate=$('parentMessageGenerate');
if(!generate||$('parentMessageLegalSupport'))return;
const style=document.createElement('style');
style.textContent='.parent-legal-support{border:1px solid var(--line);border-radius:14px;padding:14px;margin:14px 0;background:#f8fbf8}.parent-legal-support .panel-head{margin-bottom:10px}.parent-legal-support label{display:grid;gap:6px;margin:10px 0}.parent-legal-support .check-line{display:flex;align-items:flex-start;gap:9px;font-weight:600}.parent-legal-support input[type=checkbox]{width:18px;height:18px;flex:0 0 auto;margin-top:2px}.parent-legal-support input:not([type=checkbox]),.parent-legal-support textarea{width:100%;box-sizing:border-box}.parent-legal-support .small-text{font-size:12px;line-height:1.45}';
document.head.append(style);
const signature=$('parentMessageSignature');
const panel=document.createElement('section');
panel.id='parentMessageLegalSupport';
panel.className='parent-legal-support';
panel.innerHTML=`
 <div class="panel-head"><div><p class="eyebrow">NOUVEAU · V5.11</p><h3>Appuyer le message sur des textes officiels</h3><p class="muted">Sélectionne uniquement les références adaptées aux faits observés.</p></div></div>
 <label class="check-line"><input type="checkbox" id="parentLegalL5111"> Ajouter l'article L.511-1 du Code de l'éducation</label>
 <p class="small-text muted">Rappelle que les obligations des élèves comprennent l'accomplissement des tâches liées aux études, l'assiduité et le respect des règles de fonctionnement et de la vie collective.</p>
 <label class="check-line"><input type="checkbox" id="parentLegalR5111"> Ajouter l'article R.511-1 du Code de l'éducation</label>
 <p class="small-text muted">Précise que les obligations applicables aux élèves et les modalités d'assiduité sont déterminées par le règlement intérieur de l'établissement.</p>
 <label>Importer le règlement intérieur (PDF, texte sélectionnable)<input id="parentLegalRIPdf" type="file" accept="application/pdf"></label>
 <p id="parentLegalPdfStatus" class="small-text muted">Le PDF sera lu localement dans ton navigateur. Les PDF scannés sans couche texte ne pourront pas être extraits automatiquement.</p>
 <label>Texte extrait du PDF — sélectionne uniquement le passage utile puis copie-le dans l'extrait ci-dessous<textarea id="parentLegalRIExtract" rows="5" readonly placeholder="Le texte extrait apparaîtra ici…"></textarea></label>
 <label>Référence du règlement intérieur (facultatif)<input id="parentLegalRIArticle" placeholder="Ex. Article 3 – Respect des personnes et du matériel"></label>
 <label>Extrait exact du règlement intérieur (facultatif)<textarea id="parentLegalRIText" rows="3" placeholder="Colle ici le passage pertinent du règlement intérieur de ton établissement…"></textarea></label>
 <p class="small-text muted">Les références sélectionnées et l'extrait du règlement seront ajoutés au brouillon avec leurs sources. Vérifie leur pertinence et leur actualité avant de conserver ou d'envoyer le message.</p>
`;
signature.parentNode.insertBefore(panel,signature);
const template=$('parentMessageTemplate');
$('parentLegalRIPdf').addEventListener('change',async ev=>{
 const file=ev.target.files&&ev.target.files[0]; if(!file)return;
 const status=$('parentLegalPdfStatus');
 if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf')){status.textContent='Choisis un fichier PDF.';ev.target.value='';return;}
 if(file.size>15*1024*1024){status.textContent='Fichier trop volumineux (15 Mo maximum).';ev.target.value='';return;}
 status.textContent='Lecture du PDF en cours…';
 try{
  if(!window.pdfjsLib){
   await new Promise((resolve,reject)=>{
    const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';sc.onload=resolve;sc.onerror=()=>reject(new Error('Bibliothèque PDF indisponible.'));document.head.append(sc);
   });
  }
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const data=new Uint8Array(await file.arrayBuffer());
  const pdf=await window.pdfjsLib.getDocument({data}).promise;
  if(pdf.numPages>80)throw new Error('Le PDF dépasse 80 pages. Importe une version plus courte.');
  let all='';
  for(let n=1;n<=pdf.numPages;n++){
   const page=await pdf.getPage(n),content=await page.getTextContent();
   const lines=content.items.map(x=>x.str).filter(Boolean).join(' ');
   all+='\\n[Page '+n+']\\n'+lines;
  }
  if(all.replace(/\\s/g,'').length<40)throw new Error('Aucun texte exploitable détecté. Le PDF est peut-être un scan image.');
  $('parentLegalRIExtract').value=all.trim();
  if(!$('parentLegalRIArticle').value.trim())$('parentLegalRIArticle').value='Règlement intérieur — '+file.name;
  status.textContent='Texte extrait de '+pdf.numPages+' page(s). Sélectionne uniquement le passage pertinent, copie-le, puis colle-le dans le champ « Extrait exact ». Rien du PDF complet ne sera ajouté au mail.';
 }catch(err){status.textContent='Import impossible : '+err.message;}
});
function applyDefaults(){
 const incident=['behavior','incident'].includes(template.value);
 $('parentLegalL5111').checked=incident;
 $('parentLegalR5111').checked=incident;
}
template.addEventListener('change',applyDefaults);
applyDefaults();
const previous=generate.onclick;
generate.onclick=function(event){
 if(typeof previous==='function')previous.call(this,event);
 const body=$('parentMessageBody');
 if(!body)return;
 const marker='\n\nRéférences et repères réglementaires (à vérifier) :';
 const base=body.value.split(marker)[0].trimEnd();
 const refs=[];
 if($('parentLegalL5111').checked)refs.push("• Code de l’éducation, article L.511-1 : les obligations des élèves comprennent l’accomplissement des tâches inhérentes aux études, l’assiduité et le respect des règles de fonctionnement et de la vie collective.\n  Source officielle : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006525119");
 if($('parentLegalR5111').checked)refs.push("• Code de l’éducation, article R.511-1 : les obligations applicables aux élèves et les modalités de l’obligation d’assiduité sont déterminées par le règlement intérieur de l’établissement.\n  Source officielle : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000020743458");
 const ri=$('parentLegalRIArticle').value.trim(),riText=$('parentLegalRIText').value.trim();
 if(ri||riText)refs.push('• Règlement intérieur de l’établissement'+(ri?' — '+ri:'')+(riText?' : « '+riText+' »':'')+'.');
 if(refs.length){
  body.value=base+marker+'\n'+refs.join('\n')+'\n\nCes références constituent des repères généraux. Elles ne qualifient pas à elles seules les faits et ne déterminent pas une sanction. Vérifier le règlement intérieur applicable et adapter le message à la situation précise.';
  $('parentMessageStatus').textContent='Références ajoutées au brouillon : vérifie leur pertinence et le passage du règlement intérieur.';
 }
};
})();
