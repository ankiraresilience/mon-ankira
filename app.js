'use strict';
const M=MonAnkira,I=MonAnkiraInsights,$=id=>document.getElementById(id);
const A=MonAnkiraAccountDemo,Association=MonAnkiraAssociation;
const preview=window.MON_ANKIRA_PREVIEW===true||location.protocol==='file:';
const MODULES={eau:{title:'Eau',description:'Mes réserves, mes besoins, mes économies.',path:'M12 3C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-12Z'},alimentation:{title:'Alimentation',description:'Mes stocks et mes repas, en toute simplicité.',path:'M5 21c0-10 3-15 14-17 1 10-3 15-11 14M5 21 16 9'},plan72h:{title:'Plan 72H',description:'Mon foyer prêt à faire face aux imprévus.',path:'M7 8V6a5 5 0 0 1 10 0v2M6 8h12l2 13H4L6 8Zm3 6h6m-3-3v6'}};
let lastModule=null,warmFrame=null,toastTimer,installPrompt=null,swReg=null;
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4500);}
function write(key,value){localStorage.setItem(key,JSON.stringify(value));}
function card(name){
 const d=MODULES[name],available=M.AVAILABLE.includes(name),el=document.createElement(available?'button':'div');el.className='app-tile'+(available?'':' unavailable');
 if(available){el.type='button';el.onclick=()=>requestModule(name);}else el.setAttribute('aria-disabled','true');
 const icon=document.createElement('span');icon.className='app-icon';icon.setAttribute('aria-hidden','true');const img=document.createElement('img');img.src='assets/mascots/'+({eau:'eau',alimentation:'production',plan72h:'communication'}[name])+'.webp';img.alt='';img.width=48;img.height=48;icon.append(img);
 const label=document.createElement('span'),title=document.createElement('span'),desc=document.createElement('span');title.className='app-title';title.textContent=d.title;desc.className='app-description';desc.textContent=d.description;label.append(title,desc);
 const tail=document.createElement('span');tail.className=available?'app-arrow':'soon';tail.textContent=available?'→':'Bientôt disponible';if(available)tail.setAttribute('aria-hidden','true');el.append(icon,label,tail);return el;
}

function requestModule(name){
 if(!M.AVAILABLE.includes(name))return;
 if(!M.profile()||!AnkiraHousehold.approved()){
  const dialog=$('householdWarning');if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else toast('Attention, vous n’avez pas renseigné votre foyer. Cliquez en bas à droite sur Mon foyer.');
  $('householdNav').classList.add('needs-attention');return;
 }
 if(location.hash==='#module/'+name)navigate();else location.hash='module/'+name;
}
$('closeHouseholdWarning').onclick=()=>{$('householdWarning').close();$('householdNav').focus();};
$('householdNav').addEventListener('click',()=>$('householdNav').classList.remove('needs-attention'));
function formattedDate(date){return new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'}).format(new Date(date));}
function renderAccount(){
 const account=A.read(),active=account.status==='active';
 const purchase=A.waterPurchase(account);$('waterPurchaseTest').value=account.waterPurchase||'none';$('waterPurchaseEmpty').hidden=!!purchase;$('waterPurchaseCard').hidden=!purchase;
 if(purchase){
  $('waterPurchaseTitle').textContent=purchase.title;$('waterPurchaseBadge').textContent=purchase.badge;$('waterPurchaseBadge').classList.toggle('discovery',purchase.kind==='discovery');
  $('waterPurchasePrice').textContent=purchase.price+' €';$('waterPurchasePayment').textContent=purchase.payment;$('waterPurchaseAccess').textContent=purchase.access;$('waterPurchaseNote').textContent=purchase.note;
  $('waterPurchaseExpiry').hidden=!purchase.expiry;$('waterPurchaseExpiry').textContent=purchase.expiry?'Fin de découverte : '+formattedDate(purchase.expiry)+' (date fictive).':'';
 }
$('accountStatus').textContent=active?'Actif':'Inactif';$('accountStatus').classList.toggle('inactive',!active);
 $('accountRenewal').textContent=active?'Prochain renouvellement : '+formattedDate(account.renewalAt)+' (date fictive).':'Aucun renouvellement prévu dans ce scénario de test.';
 $('accountAction').textContent=active?'Me désabonner':'M’abonner à 30 € / mois';$('accountAction').href=active?'#desabonnement':'#abonnement';
 $('toggleAccountTest').textContent=active?'Simuler un abonnement inactif':'Simuler un abonnement actif';
}
$('waterPurchaseTest').onchange=event=>{try{const a=A.read();a.waterPurchase=event.target.value;if(!A.valid(a))throw Error('Offre invalide');write(A.KEY,a);renderAccount();toast('Achat individuel de test mis à jour. Aucun paiement effectué.');}catch{renderAccount();toast('Impossible d’enregistrer cet exemple d’achat.');}};
$('toggleAccountTest').onclick=()=>{try{const a=A.read();a.status=a.status==='active'?'inactive':'active';write(A.KEY,a);renderAccount();toast('Statut de test modifié. Aucune opération réelle effectuée.');}catch{toast('Impossible d’enregistrer le statut de test.');}};
function renderRequest(action){
 const a=A.read(),cancel=action==='cancel',mail=A.message(a,action);$('requestTitle').textContent=cancel?'Me désabonner':'M’abonner à Mon Ankira';
 $('requestIntro').textContent=cancel?'Vous souhaitez arrêter votre abonnement ? Merci de nous envoyer un e-mail en précisant l’adresse associée à votre compte.':'L’abonnement Mon Ankira est proposé à 30 € par mois. Pour cette phase de test, contactez-nous par e-mail pour demander les modalités d’abonnement.';
 $('renewalReminder').hidden=!cancel||a.status!=='active';$('requestRenewal').textContent=formattedDate(a.renewalAt)+' — date fictive pour les tests';
 $('requestDeadline').textContent='Pour faciliter le traitement, envoyez votre demande au moins 48 heures avant le renouvellement, soit avant le '+formattedDate(A.cutoff(a))+'.';
 $('emailRequest').href=mail.url;$('emailRequest').textContent=cancel?'Préparer mon e-mail de désabonnement':'Préparer ma demande d’abonnement';
 $('requestNotice').textContent=cancel?'Démonstration : préparer cet e-mail ne résilie pas automatiquement votre abonnement et ne change pas le statut affiché. La prise en compte devra être confirmée par Ankira.':'Démonstration : ce parcours ne déclenche aucun paiement et n’active pas automatiquement un abonnement.';
}


function renderAssociation(fillForm=false){
 const a=Association.read(),active=a.status==='active';$('associationStatus').textContent=active?'Actif':'Inactif';$('associationStatus').classList.toggle('inactive',!active);
 $('associationStatusNote').textContent=active?'Socle niveau 1 gratuit dans ce scénario : Eau, Alimentation et Plan 72H. Les services complémentaires restent facultatifs.':'Votre accès associatif sera confirmé par Ankira. Le statut affiché ici est un exemple de test.';
 $('toggleAssociationTest').textContent=active?'Simuler un statut inactif':'Simuler un statut actif';
 if(fillForm){$('associationName').value=a.name;$('associationEmail').value=a.contactEmail;$('associationAgreement').checked=a.contactAgreement;$('associationMembers').value=a.members;}
 const members=Number($('associationMembers').value),annual=currentSummary('eau')?.savings?.annualPotentialCo2Kg??null,total=Association.project(annual,members);
 $('associationCarbon').textContent=number(total,1);
 $('associationScenario').textContent=Association.validMembers(members)?'Si '+number(members)+' adhérent(s) reproduisaient, dans leur foyer, les mêmes gestes que vous…':'Renseignez un nombre entier d’adhérents entre 1 et 1 000 000.';
 $('associationPersonal').textContent=annual!==null?'Votre potentiel actuel : '+number(annual,2)+' kg CO₂e / an pour votre foyer.':'Votre potentiel annuel personnel est encore à compléter.';
 $('associationCarbonNote').textContent=total!==null?'Projection indicative, fondée sur vos actions Eau et '+number(members)+' foyers comparables.':'Complétez vos actions et les informations nécessaires dans Eau pour estimer cet impact.';
}
$('associationMembers').addEventListener('input',()=>{const members=Number($('associationMembers').value);if(Association.validMembers(members)){try{write(Association.KEY,{...Association.read(),members});}catch{toast('L’effectif ne peut pas être enregistré sur cet appareil.');}}renderAssociation(false);});
$('associationForm').onsubmit=event=>{
 event.preventDefault();const previous=Association.read(),a={...previous,name:$('associationName').value.trim(),contactEmail:$('associationEmail').value.trim(),contactAgreement:$('associationAgreement').checked,members:Number($('associationMembers').value),savedAt:new Date().toISOString()};
 if(!Association.valid(a)||!a.name||!Association.emailValid(a.contactEmail)||!a.contactAgreement){toast('Vérifiez le nom, l’e-mail de contact, votre accord et le nombre d’adhérents.');return;}
 try{write(Association.KEY,a);renderAssociation(true);$('associationSaveStatus').textContent='Demande enregistrée sur cet appareil pour les tests. Aucun e-mail n’a été envoyé. La validation de l’accès associatif reste à raccorder.';toast('Vos informations associatives sont enregistrées pour le test.');}catch{toast('Impossible d’enregistrer vos informations.');}
};
$('toggleAssociationTest').onclick=()=>{try{const a=Association.read();a.status=a.status==='active'?'inactive':'active';write(Association.KEY,a);renderAssociation(false);toast('Statut associatif simulé. Aucun accès réel n’a été modifié.');}catch{toast('Impossible d’enregistrer le statut de test.');}};

function currentSummary(name){const record=M.read(M.KEYS[name]);if(!record)return null;if(name==='plan72h'){const progress=AnkiraPlanActions.progress(record);return {preparationScore:progress.score,autonomyDays:null,actionProgress:progress};}const s=M.read(I.PREFIX+name);return s?.module===name&&I.matches(s,record,M.profile())?s:null;}
function number(n,d=0){return typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';}
function renderInsights(){
 const rows=M.MODULES.map(name=>{const s=currentSummary(name),row=document.createElement('div');row.className='preparation-row';const top=document.createElement('div');top.className='row-top';const label=document.createElement('strong');label.textContent=MODULES[name].title;const value=document.createElement('span');
 if(M.AVAILABLE.includes(name)&&s&&s.preparationScore!==null){value.className='score';value.textContent=number(s.preparationScore)+' / 100';}else{value.className='score-pending';value.textContent=M.AVAILABLE.includes(name)?'À renseigner':'À venir';}
 top.append(label,value);const bar=document.createElement('div');bar.className='progress'+(s&&s.preparationScore!==null?'':' pending');bar.setAttribute('aria-hidden','true');if(s&&M.AVAILABLE.includes(name)&&s.preparationScore!==null){const fill=document.createElement('span');fill.style.width=s.preparationScore+'%';bar.append(fill);}row.append(top,bar);
 if(name==='eau'&&s?.autonomyDays!==null&&s?.autonomyDays!==undefined){const note=document.createElement('div');note.className='row-note';note.textContent=number(s.autonomyDays,1)+' jour(s) d’eau potable déclarée · objectif '+number(s.goalDays)+' jour(s)';row.append(note);}return row;});$('preparationRows').replaceChildren(...rows);
 const water=currentSummary('eau'),s=water?.savings;
 $('preparationNote').textContent='Plan 72 h : progression des sept actions de « Mes actions », à parts égales. Pour les autres modules, ouvrez l’application pour actualiser le calcul.';
 $('savingsValue').textContent=number(s?.monthlyPotentialEur,2);
 $('savingsNote').textContent=s?.monthlyPotentialEur!==null&&s?.monthlyPotentialEur!==undefined?'Potentiel supplémentaire des actions à mettre en place dans Eau. Ce montant n’est pas une économie déjà mesurée.':'Choisissez des actions à mettre en place dans Eau pour estimer leur potentiel.';
 $('savingDetail').hidden=!s||!s.doneActions;$('savingDetail').textContent=s?.doneActions?s.doneActions+' action(s) déjà en place, sans les recompter dans ce potentiel.':'';
 $('carbonValue').textContent=number(s?.monthlyPotentialCo2Kg,2);
 $('carbonNote').textContent=s?.monthlyPotentialCo2Kg!==null&&s?.monthlyPotentialCo2Kg!==undefined?'Estimation liée aux mêmes actions d’économie d’eau. Les autres applications compléteront ce suivi.':s?.carbonUnavailableReason||'Les estimations environnementales apparaîtront avec vos actions dans Eau.';
 renderAssociation(false);
 $('syncNote').textContent=water?'Dernière mise à jour Eau · '+new Date(water.updatedAt).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Vos indicateurs se mettent à jour avec vos données.';
}
function householdFormValues(){
 const data=new FormData($('householdForm')),p={postal:String(data.get('postal')||'').trim(),display_name:String(data.get('display_name')||'').trim(),email:String(data.get('email')||'').trim()};
 for(const key of ['adults','teens','children','dogs','cats',...M.WATER_KEYS]){const raw=data.get(key);p[key]=raw===null||String(raw).trim()===''?NaN:Number(raw);}return p;
}
function renderHouseholdNeeds(){const values=M.waterNeeds(householdFormValues());$('householdEssential').textContent=number(values?.essential,2);$('householdHygiene').textContent=number(values?.hygiene,2);}
$('householdForm').addEventListener('input',renderHouseholdNeeds);

function render(fillProfile=false){
 $('homeCards').replaceChildren(...M.MODULES.map(card));const p=M.profile();$('householdTitle').textContent=p?'Mon foyer':'Configurer mon foyer';$('householdSummary').textContent=p?(p.adults+p.teens+p.children)+' personne(s) · '+(p.dogs+p.cats)+' chien(s) et chat(s)':'Une seule fois, pour toutes mes applications.';
 $('householdNavHint').textContent=p?'Configuré':'À compléter';$('householdNav').classList.toggle('is-unset',!p);renderAccount();renderAssociation(fillProfile);
 if(fillProfile){const draft=M.draftProfile();const legacy=M.read('ankira-usage-device-v1',{}).profile||{};$('householdForm').elements.display_name.value=draft.display_name||legacy.display_name||'';$('householdForm').elements.email.value=draft.email||legacy.email||'';for(const key of ['adults','teens','children','dogs','cats','postal','poultry','otherAnimals',...M.WATER_KEYS])$('householdForm').elements[key].value=draft[key]??0;}renderHouseholdNeeds();renderInsights();
}
let moduleLoadTicket=0;
async function loadModule(frame,name){const ticket=++moduleLoadTicket;frame.src='about:blank';if(ticket===moduleLoadTicket&&location.hash.startsWith('#module/'+name))frame.src='modules/'+name+'/index.html';}

function warmSummary(){
 const frame=$('actionsFrame'),ready=AnkiraHousehold.approved();
 $('actionsNeedsProfile').hidden=ready;frame.hidden=!ready;
 if(ready&&(!frame.getAttribute('src')||frame.getAttribute('src')==='about:blank'))frame.src='modules/eau/index.html?surface=actions';
}
function navigate(){
 let route=location.hash.slice(1)||'accueil';if(route==='modules')route='accueil';const parts=route.split('/'),name=parts[0]==='module'?parts[1]:null,section=parts[2]||null;
 if(name&&!M.AVAILABLE.includes(name)){location.replace('#accueil');return;}
 if(name&&!((name==='plan72h'&&section==='crisis')||(['eau','alimentation'].includes(name)&&section==='emergency'))&&(!M.profile()||!AnkiraHousehold.approved())){location.replace('#accueil');requestModule(name);return;}
 const target=name?'moduleView':route==='notifications'?'notifications':route==='abonnement'||route==='desabonnement'?'accountRequest':route==='foyer'?'foyer':route==='actions'?'actionsView':'accueil';if(target==='accountRequest')renderRequest(route==='desabonnement'?'cancel':'subscribe');for(const view of document.querySelectorAll('main>.view'))view.hidden=view.id!==target;
 for(const a of document.querySelectorAll('.bottom-nav a')){if(a.hash==='#'+(name?'accueil':target))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 document.body.classList.toggle('module-open',!!name);
 if(name){$('actionsFrame').src='about:blank';$('moduleTitle').textContent=MODULES[name].title;$('moduleFrame').hidden=false;if(warmFrame){warmFrame.remove();warmFrame=null;}if(lastModule!==name){lastModule=name;loadModule($('moduleFrame'),name);$('moduleFrame').onload=()=>{if(section)$('moduleFrame').contentWindow.postMessage({type:'mon-ankira-open',section},location.origin==='null'?'*':location.origin);window.AnkiraRepereNavigation?.deliver($('moduleFrame'));};}else if(section){$('moduleFrame').contentWindow.postMessage({type:'mon-ankira-open',section},location.origin==='null'?'*':location.origin);window.AnkiraRepereNavigation?.deliver($('moduleFrame'));}}
 else{if(lastModule){$('moduleFrame').src='about:blank';lastModule=null;}$('moduleFrame').hidden=true;renderInsights();if(target==='accueil')warmSummary();}
 $('main').focus({preventScroll:true});window.scrollTo(0,0);
}
let revealWaterGestures=false;
function openWaterGestures(){
 if(!M.profile()||!AnkiraHousehold.approved()){requestModule('eau');return;}
 revealWaterGestures=true;history.replaceState(null,'','#accueil');navigate();warmSummary();
 const details=$('waterGestures');details.open=true;details.scrollIntoView({block:'start',behavior:'instant'});
 const frame=$('actionsFrame');frame.contentWindow?.postMessage({type:'ankira-actions-reveal'},location.origin);
}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>{if(b.dataset.open==='eau'&&b.dataset.section==='savings')openWaterGestures();else if(b.dataset.section){if(!M.profile()||!AnkiraHousehold.approved()){requestModule(b.dataset.open);return;}location.hash='module/'+b.dataset.open+'/'+b.dataset.section;}else requestModule(b.dataset.open)};
$('householdForm').onsubmit=e=>{e.preventDefault();const p=householdFormValues();if(!M.validProfile(p)){toast('Vérifiez les effectifs, le code postal et les besoins en eau. Il faut au moins une personne dans le foyer.');return;}try{
 const edits=[[M.PROFILE,p]];for(const name of M.MODULES){const record=M.read(M.KEYS[name]);if(record)edits.push([M.KEYS[name],M.applyRecord(name,record,p)]);}const old=edits.map(([key])=>[key,localStorage.getItem(key)]);
 try{for(const [key,value] of edits)write(key,value);}catch(error){for(const [key,value] of old){if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}throw error;}
 for(const name of M.MODULES)localStorage.removeItem(I.PREFIX+name);$('profileStatus').textContent='Enregistré. Votre foyer est partagé avec vos applications.';render();warmSummary();toast('Votre foyer est mis à jour.');
 }catch{toast('Enregistrement impossible. Conservez une sauvegarde avant de fermer.');}};
const allowedKeys=['mon-ankira.priorities.v1',Association.KEY,A.KEY,M.PROFILE,M.OFFER,...Object.values(M.KEYS),'ankira-food-products-v1'];
function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function backup(){const records={};for(const k of allowedKeys){const v=localStorage.getItem(k);if(v!==null)records[k]=JSON.parse(v);}return {kind:'mon-ankira-backup',schema:1,createdAt:new Date().toISOString(),records};}
$('backup').onclick=()=>{try{download('Mon_Ankira_Sauvegarde_'+new Date().toISOString().slice(0,10)+'.json',backup());}catch{toast('Sauvegarde impossible : stockage illisible.');}};
function validateBackup(data){
 if(data?.kind!=='mon-ankira-backup'||data.schema!==1||!data.records||typeof data.records!=='object'||Array.isArray(data.records))throw Error('Ce fichier n’est pas une sauvegarde Mon Ankira V1.');
 for(const key of Object.keys(data.records))if(!allowedKeys.includes(key))throw Error('Une entrée de sauvegarde est inconnue.');
 const r=data.records;if(r[Association.KEY]&&!Association.valid(r[Association.KEY]))throw Error('Données associatives invalides.');if(r[A.KEY]&&!A.valid(r[A.KEY]))throw Error('Compte de test invalide.');if(r[M.PROFILE]&&!M.validProfile(r[M.PROFILE]))throw Error('Profil invalide.');
 if(r[M.OFFER]&&(!Array.isArray(r[M.OFFER].purchases)||r[M.OFFER].purchases.some(k=>!M.MODULES.includes(k))||typeof r[M.OFFER].subscription!=='object'||r[M.OFFER].subscription===null))throw Error('Scénario d’offre invalide.');
 if(r[M.KEYS.eau]&&(r[M.KEYS.eau].version!==2||!['stocks','points','filters','bills','questions'].every(k=>Array.isArray(r[M.KEYS.eau][k]))))throw Error('Données Eau invalides.');
 if(r[M.KEYS.alimentation]&&(r[M.KEYS.alimentation].version!==1||!r[M.KEYS.alimentation].profile||!Array.isArray(r[M.KEYS.alimentation].items)))throw Error('Données Alimentation invalides.');
 if(r[M.KEYS.plan72h]&&(r[M.KEYS.plan72h].schema!==1||!r[M.KEYS.plan72h].profile||!r[M.KEYS.plan72h].inv))throw Error('Données Plan 72 h invalides.');
 return data;
}
$('restore').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{
 if(file.size>20*1024*1024)throw Error('Fichier trop volumineux (maximum 20 Mo).');const data=validateBackup(JSON.parse(await file.text()));
 if(!confirm('Remplacer toutes les données locales Mon Ankira par cette sauvegarde ? Téléchargez d’abord une copie de vos données actuelles.'))return;
 const old=Object.fromEntries(allowedKeys.map(k=>[k,localStorage.getItem(k)]));
 try{for(const k of allowedKeys){if(Object.hasOwn(data.records,k))write(k,data.records[k]);else localStorage.removeItem(k);}}catch(error){for(const k of allowedKeys){if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k]);}throw error;}
 location.reload();
 }catch(error){toast('Restauration refusée : '+error.message);}finally{e.target.value='';}};

function connection(){$('network').textContent=navigator.onLine?'Connecté':'Hors connexion';$('network').classList.toggle('offline',!navigator.onLine);}
function installed(){return window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;}
function installationGate(){const gate=!preview&&!installed()&&!/^#module\/(?:eau\/emergency|alimentation\/emergency|plan72h\/crisis)$/.test(location.hash);$('installGate').hidden=!gate;$('appContent').hidden=gate;$('previewNotice').hidden=!preview;if(gate)document.body.classList.remove('module-open');
 if(/iphone|ipad|ipod/i.test(navigator.userAgent)){$('installHelp').textContent='Dans Safari : Partager → Sur l’écran d’accueil. Ouvrez ensuite Mon Ankira depuis son icône.';}else $('installHelp').textContent=installPrompt?'Installez Mon Ankira, puis ouvrez-la depuis son icône.':'Si le bouton ne propose pas encore l’installation, utilisez le menu du navigateur → Installer l’application, puis ouvrez son icône.';
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installationGate();});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installationGate();}else installationGate();};window.addEventListener('appinstalled',()=>{installPrompt=null;$('installHelp').textContent='Installation effectuée. Ouvrez maintenant Mon Ankira depuis son icône.';});window.matchMedia('(display-mode: standalone)').addEventListener('change',installationGate);
window.addEventListener('hashchange',()=>{navigate();installationGate();});window.addEventListener('online',connection);window.addEventListener('offline',connection);
window.addEventListener('message',event=>{if(event.origin!==location.origin||![warmFrame?.contentWindow,$('moduleFrame').contentWindow,$('actionsFrame').contentWindow].includes(event.source))return;if(event.data?.type==='mon-ankira-summary')renderInsights();if(event.data?.type==='ankira-actions-ready'&&revealWaterGestures){revealWaterGestures=false;$('waterGestures').open=true;requestAnimationFrame(()=>$('waterGestures').scrollIntoView({block:'start',behavior:'instant'}));}if(event.data?.type==='ankira-actions-height'&&event.source===$('actionsFrame').contentWindow)$('actionsFrame').style.height=Math.max(200,Math.min(20000,Number(event.data.height)||650))+'px';if(event.data?.type==='ankira-actions-open'&&event.source===$('actionsFrame').contentWindow)location.hash='module/eau/'+event.data.section;});
window.addEventListener('storage',event=>{if(event.key===Association.KEY)renderAssociation(true);else if(event.key===A.KEY)renderAccount();else if(event.key===M.KEYS.plan72h||event.key?.startsWith(I.PREFIX))renderInsights();else if(event.key===M.PROFILE&&!window.MonHouseholdDraft?.dirty){render(true);window.MonHouseholdDraft?.snapshot();warmSummary();}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){renderInsights();installationGate();}});
render(true);connection();navigate();installationGate();
if(!preview&&'serviceWorker'in navigator&&window.isSecureContext){navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async r=>{swReg=r;monObserve(r);await navigator.serviceWorker.ready;swReg=r;/* Eau and the common shell are downloaded atomically during SW installation. */}).catch(()=>{toast('Le mode hors connexion n’est pas encore prêt. Réessayez avec Internet.');});}

window.addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='mon-ankira-push')return;location.hash='module/eau/'+encodeURIComponent(event.data.section||'inbox')});
navigator.serviceWorker?.addEventListener('message',event=>{if(event.data?.type==='mon-ankira-push')location.hash='module/eau/'+encodeURIComponent(event.data.section||'inbox');if(event.data?.type==='inbox')$('moduleFrame').contentWindow?.postMessage({type:'ankira-inbox-refresh'},location.origin)});
let monReload=false;navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(monReload)location.reload()});
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.type==='ankira-update-install-error'&&Array.isArray(e.data.files))$('monUpdateStatus').textContent='Mise à jour incomplète. Fichiers à vérifier dans GitHub : '+e.data.files.filter(x=>typeof x==='string').join(', ')+'. Vos données sont conservées.'});
const monObserved=new WeakSet(),monWorkers=new WeakSet();let monChecking=false;
function monOfferUpdate(){const ready=!!swReg?.waiting;$('monApplyUpdate').hidden=!ready;if(ready)$('monUpdateStatus').textContent='Mise à jour téléchargée. Enregistrez vos brouillons puis appliquez-la.';return ready;}
function monObserve(reg){swReg=reg;const worker=w=>{if(!w||monWorkers.has(w))return;monWorkers.add(w);const state=()=>{if(w.state==='installing')$('monUpdateStatus').textContent='Téléchargement de tous les fichiers de l’application…';if(w.state==='installed')setTimeout(()=>{if(!monOfferUpdate())$('monUpdateStatus').textContent='Téléchargement terminé. Fermez puis rouvrez l’application.'},0);if(w.state==='redundant'&&!reg.waiting)$('monUpdateStatus').textContent='Téléchargement incomplet. Vérifiez le déploiement GitHub et les fichiers dans modules/alimentation. Vos inventaires sont conservés.'};w.addEventListener('statechange',state);state()};if(!monObserved.has(reg)){monObserved.add(reg);reg.addEventListener('updatefound',()=>worker(reg.installing))}worker(reg.installing);monOfferUpdate()}
$('monCheckUpdate').onclick=async()=>{if(monChecking)return;if(!navigator.onLine){$('monUpdateStatus').textContent='Connexion Internet nécessaire pour rechercher une mise à jour.';return}monChecking=true;$('monCheckUpdate').disabled=true;$('monUpdateStatus').textContent='Vérification de la version publiée…';try{const reg=swReg||await navigator.serviceWorker.getRegistration(new URL('index.html',document.baseURI).href);if(!reg)throw Error('Le mode hors connexion n’est pas encore prêt.');monObserve(reg);await reg.update();monObserve(reg);if(!reg.installing&&!monOfferUpdate())$('monUpdateStatus').textContent='Aucune nouvelle version en attente. Version ouverte : 0.39.0. Si GitHub affiche une autre version, vérifiez la réussite du déploiement.';}catch{$('monUpdateStatus').textContent='Vérification impossible. Vérifiez le déploiement et la connexion ; vos données sont conservées.'}finally{monChecking=false;$('monCheckUpdate').disabled=false}};
$('monApplyUpdate').onclick=()=>{if(swReg?.waiting&&confirm('Enregistrez vos brouillons avant de recharger. Appliquer la mise à jour sans effacer vos données ?')){monReload=true;$('monUpdateStatus').textContent='Activation de la version téléchargée…';swReg.waiting.postMessage({type:'ACTIVATE_UPDATE'})}};
if('serviceWorker'in navigator)navigator.serviceWorker.getRegistration(new URL('index.html',document.baseURI).href).then(r=>{if(r)monObserve(r)});

window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===document.getElementById('moduleFrame').contentWindow&&e.data?.type==='ankira-module-open'&&['eau','alimentation','plan72h'].includes(e.data.module))location.hash='module/'+e.data.module+'/'+encodeURIComponent(e.data.section||'home')});

/* Contact fields are mandatory at the next household save; existing stocks stay available. */
(()=>{const note=document.createElement('p');note.id='householdContactReminder';note.className='notice';note.innerHTML='Complétez votre nom et votre adresse e-mail dans <a href="#foyer">Mon foyer</a> pour les échanges avec Ankira.';document.getElementById('myActions').before(note);function update(){const p=MonAnkira.profile();note.hidden=!!(p?.display_name?.trim()&&p?.email?.trim())}window.addEventListener('ankira-household-changed',update);update()})();
