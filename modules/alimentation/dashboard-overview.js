(()=>{'use strict';const home=document.getElementById('home'),metrics=document.getElementById('metrics');
 home.querySelector('.hero').hidden=true;const old=metrics.previousElementSibling;if(old?.classList.contains('sectionhead')&&old.textContent.includes('Votre vue d’ensemble'))old.remove();
 const overview=document.createElement('section');overview.id='situationOverview';overview.innerHTML='<div class="pagehead"><p class="eyebrow">Mon tableau de bord · Alimentation</p><h1>Votre situation en un regard</h1><p>Vos réserves et votre autonomie, à partir de votre inventaire.</p></div>';overview.append(metrics);home.prepend(overview);
})();
