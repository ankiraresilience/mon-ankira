/* Explicit list navigation: respect mobile sticky headers and enclosing frames. */
(()=>{'use strict';
function show(target){if(typeof target==='string')target=document.getElementById(target);if(!target)return;let covered=0;
for(const bar of document.querySelectorAll('header,.top,.topbar,.essential-menu-hint')){const css=getComputedStyle(bar),r=bar.getBoundingClientRect();if(['fixed','sticky'].includes(css.position)&&r.height>0&&r.top>=-1&&r.top<innerHeight/3)covered=Math.max(covered,r.bottom);}
if(!target.hasAttribute('tabindex'))target.tabIndex=-1;target.style.scrollMarginTop=Math.ceil(covered+16)+'px';target.focus({preventScroll:true});target.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});}
window.AnkiraInventoryFocus={show};
})();
