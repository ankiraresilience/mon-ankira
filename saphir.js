/* Consultant actions use Mon Ankira's account state. UI prototype only. */
(function(root){
 'use strict';
 const MESSAGE="Vous n'avez pas d'abonnement actif, cette fonctionnalité n'est disponible que pour nos abonnés, en attendant nous vous souhaitons tout de même de profiter de nos applications dont vous avez déjà l'usage.";
 function active(account){return account?.schema===1&&account.status==='active'&&Number.isFinite(Date.parse(account.renewalAt))&&Date.parse(account.renewalAt)>Date.now();}
 function mail(subject,body){return 'mailto:ankira.resilience@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);}
 root.MonAnkiraSaphir={active,mail,MESSAGE};
 if(typeof module!=='undefined')module.exports=root.MonAnkiraSaphir;
 if(typeof document==='undefined')return;
 const topics={savings:{title:'Concrétiser mes économies avec mon conseiller',body:'Bonjour,\n\nJe souhaite être accompagné pour choisir et mettre en place des actions adaptées à mon foyer afin de concrétiser mon potentiel d’économies.\n\nMa demande :\n'},assessment:{title:'Demander un bilan personnalisé',body:'Bonjour,\n\nJe souhaite demander un bilan personnalisé de la préparation de mon foyer.\n\nMa demande :\n'},contact:{title:'Contacter mon conseiller',body:'Bonjour,\n\nJe souhaite échanger avec mon conseiller Ankira.\n\nMa demande :\n'}};
 let action='contact',returnFocus=null;
 const gate=document.getElementById('saphirDialog'),request=document.getElementById('saphirRequestDialog');
 function show(dialog){if(!dialog.open)dialog.showModal();}
 function refreshLink(){const topic=topics[action];document.getElementById('saphirRequestMail').href=mail(topic.title,topic.body+document.getElementById('saphirRequestText').value.trim()+'\n\nAdresse e-mail de mon compte : [à compléter]\n\nCordialement,');}
 function open(kind,button){action=Object.hasOwn(topics,kind)?kind:'contact';returnFocus=button;if(!active(root.MonAnkiraAccountDemo.read())){show(gate);return;}document.getElementById('saphirRequestTitle').textContent=topics[action].title;document.getElementById('saphirRequestText').value='';refreshLink();show(request);}
 for(const button of document.querySelectorAll('[data-mon-premium]'))button.addEventListener('click',()=>open(button.dataset.monPremium,button));
 document.getElementById('saphirClose').onclick=()=>gate.close();
 document.getElementById('saphirRequestClose').onclick=()=>request.close();
 document.getElementById('saphirSubscribe').addEventListener('click',()=>gate.close());
 document.getElementById('saphirRequestText').addEventListener('input',refreshLink);
 document.getElementById('saphirRequestMail').addEventListener('click',event=>{if(!active(root.MonAnkiraAccountDemo.read())){event.preventDefault();request.close();show(gate);return;}refreshLink();});
 for(const dialog of [gate,request])dialog.addEventListener('close',()=>returnFocus?.focus());
})(typeof window==='undefined'?globalThis:window);
