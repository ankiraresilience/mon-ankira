/* Test account only. This file does not grant paid access or process payments. */
(function(root){
 'use strict';
 const KEY='mon-ankira.account-demo.v1',EMAIL='ankira.resilience@gmail.com',PRICE=30;
 function initial(){return {schema:1,status:'active',renewalAt:'2027-01-15T10:00:00+01:00',waterPurchase:'one_shot'};}
 function valid(a){return !!a&&a.schema===1&&['active','inactive'].includes(a.status)&&Number.isFinite(Date.parse(a.renewalAt))&&(a.waterPurchase===undefined||['none','one_shot','discovery'].includes(a.waterPurchase));}
 function read(){const a=root.AnkiraSaphirAccess?.snapshot();return {schema:1,status:a?.active?'active':'inactive',renewalAt:a?.paid_until||'1970-01-01T00:00:00Z',waterPurchase:'none'};}
 function waterPurchase(a){
  const kind=a.waterPurchase||'none';
  if(kind==='one_shot')return {kind,module:'eau',title:'Eau · achat à l’unité',price:40,payment:'Paiement unique',access:'Accès sans limite de durée',badge:'Acquis',expiry:null,note:'Toutes les mises à jour publiées pour Eau sont incluses. Notifications et conseiller non inclus.'};
  if(kind==='discovery')return {kind,module:'eau',title:'Eau · offre découverte',price:9,payment:'Paiement unique',access:'Découverte d’un mois · exemple de test',badge:'Découverte',expiry:'2027-01-10T12:00:00+01:00',note:'Pas de passage automatique à l’abonnement. Notifications et conseiller non inclus.'};
  return null;
 }
 function cutoff(a){return new Date(Date.parse(a.renewalAt)-48*60*60*1000);}
 function message(a,action){
  const renewal=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'}).format(new Date(a.renewalAt));
  const subject=action==='cancel'?'Demande de désabonnement Mon Ankira':'Demande d’abonnement Mon Ankira';
  const body=action==='cancel'?'Bonjour,\n\nJe souhaite demander le désabonnement de mon compte Mon Ankira avant le prochain renouvellement.\n\nAdresse e-mail de mon compte : [à compléter]\nDate de renouvellement affichée dans le test : '+renewal+' (date fictive).\n\nMerci de me confirmer la prise en compte et la date de fin d’accès.\n\nCordialement,':'Bonjour,\n\nJe souhaite recevoir les modalités pour m’abonner à Mon Ankira à 30 € par mois.\n\nAdresse e-mail de mon compte : [à compléter]\n\nMerci de m’indiquer les prochaines étapes.\n\nCordialement,';
  return {subject,body,url:'mailto:'+EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)};
 }
 root.MonAnkiraAccountDemo={KEY,EMAIL,PRICE,initial,valid,read,waterPurchase,cutoff,message};
 if(typeof module!=='undefined')module.exports=root.MonAnkiraAccountDemo;
})(typeof window==='undefined'?globalThis:window);
