/* V4.20: retire navigation only; calculations and saved terrain equipment stay available. */
(()=>{'use strict';
const retired=new Set(['preparation72','bivouac']);
for(let i=pages.length-1;i>=0;i--)if(retired.has(pages[i][0]))pages.splice(i,1);
for(const id of retired){const page=document.getElementById(id);if(page){page.hidden=true;page.inert=true;page.classList.remove('active');page.style.display='none'}}
function clean(){for(const node of document.querySelectorAll('[data-go],[data-simple-route],[data-essential-route],[data-p72-view],[data-p72-focus],a[href]')){const dest=node.dataset.go||node.dataset.simpleRoute||node.dataset.essentialRoute||'',hash=node.getAttribute('href')?.replace(/^#/,'');if(retired.has(dest)||retired.has(hash)||node.hasAttribute('data-p72-view')||node.hasAttribute('data-p72-focus'))node.remove()}document.getElementById('p72Home')?.remove()}
const previousGo=go;go=function(id){return previousGo(retired.has(id)?'home':id)};
const previousRender=render;render=function(...args){if(retired.has(active))active='home';const value=previousRender(...args);clean();return value};
// Legacy advisor review links go to the axis chooser, while the analysis engine is preserved.
if(window.AnkiraPreparation72)AnkiraPreparation72.show=()=>go('home');
function redirectHash(){let route;try{route=decodeURIComponent(location.hash.slice(1))}catch{return;}if(retired.has(route)){history.replaceState(null,'',location.pathname+location.search+'#home');go('home')}}
window.addEventListener('storage',e=>{if(e.key==='ankira-food-v1'&&active==='evac72')render()});
window.addEventListener('hashchange',redirectHash);redirectHash();
const observer=new MutationObserver(clean);for(const id of ['nav','home','home72']){const root=document.getElementById(id);if(root)observer.observe(root,{childList:true,subtree:true})}
nav();clean();if(retired.has(active))go('home');
window.AnkiraPlan33={retired,clean};
})();
