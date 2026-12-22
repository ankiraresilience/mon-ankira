/* Client inventory focuses on possession, quantity and weight. Analysis keeps the original metadata. */
(()=>{'use strict';
showObject=function(id){editItem(id)};
potentialSummary=function(){return '<p>'+owned().length+' type(s) d’objets déclarés. Leur possession ne les place pas dans un sac.</p>'};
renderInventoryDiscovery=function(){document.getElementById('inventoryDiscovery')?.replaceChildren()};
potential=function(){document.getElementById('potential').innerHTML=head('Mon accompagnement','Analyse Ankira','Votre conseiller examine le contenu et les possibilités de votre matériel lors de l’analyse du sac.')+'<article class="card"><button class="ankira-saphir" data-analysis40><span class="saphir-words"><small>VIA ABONNEMENT ACTIF</small><strong>Demander une analyse de mes sacs</strong></span></button></article>'};
for(const p of pages)if(p[0]==='potential')p[1]='Analyse Ankira';
function clean(){const inventory=document.getElementById('inventory');if(inventory&&!document.getElementById('inventoryPossessionNote')){const note=document.createElement('p');note.id='inventoryPossessionNote';note.className='notice';note.textContent='L’inventaire décrit ce que vous possédez à domicile. Il ne remplit pas vos sacs. Dans le parcours des sacs, confirmez séparément chaque rangement réel.';inventory.querySelector('.pagehead')?.after(note)}document.querySelector('#inventory .guide-tools [data-go="potential"]')?.remove();document.getElementById('equipmentOptimization')?.remove();document.getElementById('inventoryDiscovery')?.replaceChildren();document.querySelectorAll('#home [data-go="potential"]').forEach(b=>b.closest('article')?.remove());document.querySelectorAll('[data-guide-info]').forEach(b=>b.textContent='Fiche')}
const oldRender=render;render=function(...args){const result=oldRender(...args);clean();return result};
AnkiraEssential.buildNav();clean();
})();
