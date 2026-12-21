/* Concrete actions share the Water checklist vocabulary; original stores remain authoritative. */
(()=>{'use strict';
const app=document.currentScript.dataset.app,food=app==='alimentation',root=document.getElementById('essentialActionContents');
if(!root)return;
let selected=null;
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const route=id=>food?goto(id):go(id);
function records(){return food?state.resilience.actions35||{}:S.actions35||{}}
function mark(key,on){const value={...records()};if(on)value[key]=new Date().toISOString();else delete value[key];if(food){state.resilience.actions35=value;save()}else txn(()=>{S.actions35=value});draw()}
function incomplete(){return state.items.filter(i=>i.qty>0&&AnkiraFoodEstimateUI.issues(i).length)}
function definitions(){if(food){const pending=incomplete();selected=records().selected||selected;if(!pending.some(i=>i.id===selected))selected=null;return [
 {key:'choose',title:'Choisir un produit incomplet',text:pending.length?pending.length+' fiche(s) à préciser. Choisissez ci-dessous le produit à compléter.':state.items.some(i=>i.qty>0)?'Aucun point à préciser détecté dans les fiches en stock.':'Ajoutez un produit à votre inventaire pour commencer.',auto:true,done:!!selected||(state.items.some(i=>i.qty>0)&&!pending.length)},
 {key:'label',title:'Reporter les données de l’étiquette',text:'Pour le produit choisi, renseignez le poids ou le volume net, les valeurs nutritionnelles et les informations utiles. Les valeurs estimées restent distinctes des données saisies.',button:selected?'Compléter ce produit':'Voir mon inventaire',run:()=>selected?editItem(selected):route('stock')},
 {key:'autonomy',title:'Vérifier mon autonomie recalculée',text:'Le calcul se met à jour automatiquement après chaque enregistrement. Consultez le résultat et les données restant à préciser.',button:'Voir mon autonomie',run:()=>route('plan')},
 {key:'trial',title:'Tester mon autonomie',text:'Simulez les contraintes d’eau, de cuisson ou d’électricité pour examiner les aliments utilisables.',button:'Tester ma situation',run:()=>route('emergency')}
 ]}return [
 {key:'home',title:'Vérifier mon autonomie à la maison',text:'Retrouvez les 14 repères de préparation et vérifiez ce qui est réellement prêt.',button:'Vérifier mes repères',run:()=>route('home72'),auto:true,done:AnkiraSimple72.homeComplete()},
 {key:'bag',title:'Créer ou compléter un sac d’évacuation',text:'Créez un sac vide ou ouvrez un sac existant, puis ajoutez ce que vous y placez réellement.',button:'Préparer mes sacs',run:()=>route('evac72')},
 {key:'inventory',title:'Inventorier tout mon matériel',text:'Faites le tour de la maison et renseignez les objets, quantités et emplacements utiles.',button:'Ouvrir mon inventaire',run:()=>route('inventory')},
 {key:'maintenance',title:'Vérifier et entretenir mon kit',text:'Contrôlez l’état des équipements, leurs piles, leurs dates utiles et les rappels enregistrés.',button:'Vérifier mon kit',run:()=>route('maintenance')},
 ...[['food','Préparer un repas sans cuisson'],['water','Vérifier la disponibilité de l’eau'],['aid','Vérifier ma trousse de secours']].map(([key,title])=>{const step=PREP_STEPS.find(s=>s.key===key),test=S.fieldTests[key];return {key,title,text:step.steps.join(' · ')+(key==='aid'?' Vérification du matériel uniquement, sans essai de médicaments ni geste médical.':''),button:'Préparer et consigner ma vérification',run:()=>{capFocus=key;route('simulator')},auto:true,done:test?.outcome==='success',note:test?.at?'Dernier essai déclaré : '+test.at:null}})
 ]}
function draw(){const defs=definitions(),done=defs.filter(d=>d.auto?d.done:records()[d.key]).length;
root.replaceChildren();const panel=node('details',null,'card concrete-actions35');panel.open=true;panel.append(node('summary','Mes actions concrètes'));
const count=node('p',done+' / '+defs.length+' actions terminées','muted');count.setAttribute('aria-live','polite');panel.append(count,node('p','Cochez une action quand elle est réellement terminée. Les vérifications déjà enregistrées sont reprises automatiquement. Ouvrir une fonction ne valide pas l’action.','mini'));
for(const d of defs){const row=node('div',null,'concrete-row35'),label=node('label',null,'check'),check=node('input');check.type='checkbox';check.checked=!!(d.auto?d.done:records()[d.key]);check.disabled=!!d.auto;check.onchange=()=>mark(d.key,check.checked);const copy=node('span'),title=node('strong',d.title);if(check.checked)title.className='taskdone';copy.append(title,node('span',d.text,'mini action-description35'));if(d.note)copy.append(node('span',d.note,'mini action-description35'));label.append(check,copy);row.append(label);
if(food&&d.key==='choose'){const pending=incomplete();if(pending.length){const picker=node('select');picker.setAttribute('aria-label','Produit incomplet à compléter');const placeholder=node('option','Choisir un produit…');placeholder.value='';picker.append(placeholder);for(const i of pending){const option=node('option',i.name);option.value=i.id;option.selected=i.id===selected;picker.append(option)}picker.value=selected||'';picker.onchange=()=>{selected=picker.value||null;state.resilience.actions35={...records(),selected:selected||''};save();draw()};row.append(picker)}else if(!state.items.some(i=>i.qty>0)){const b=node('button','Ajouter mon premier produit','btn secondary');b.type='button';b.onclick=()=>route('add');row.append(b)}}
if(d.run){const b=node('button',d.button,'btn secondary');b.type='button';b.onclick=d.run;row.append(b)}panel.append(row)}root.append(panel)}
function tidyFood(){if(!food)return;
for(const b of document.querySelectorAll('#nav [data-essential-route="missions"]'))b.remove();
for(const b of document.querySelectorAll('#mobileNav [data-nav="missions"]')){b.dataset.nav='essential-actions';b.textContent='✓ Mes actions';b.onclick=()=>goto('essential-actions')}
const host=document.getElementById('homeMission');if(host){const box=node('article',null,'card'),title=node('h2','Mes actions'),p=node('p','Complétez vos produits, vérifiez votre autonomie et testez votre situation.'),b=node('button','Choisir mes actions','btn');b.type='button';b.onclick=()=>goto('essential-actions');box.append(title,p,b);host.replaceChildren(box)}
}
if(food){const originalGoto=goto;goto=function(id){return originalGoto(id==='missions'?'essential-actions':id)}}
const previousRender=render;render=function(...args){const result=previousRender(...args);tidyFood();if(document.querySelector('.page.active')?.id==='essential-actions')draw();return result};
window.AnkiraActions35={draw};tidyFood();
const style=node('style');style.textContent='.concrete-actions35>summary{font-size:18px;font-weight:700;cursor:pointer}.concrete-row35{padding:14px 0;border-bottom:1px solid var(--line,#dbe5e8)}.concrete-row35:last-child{border-bottom:0}.concrete-row35 .check{display:flex;align-items:flex-start;gap:10px;line-height:1.55}.concrete-row35 .check input{width:19px!important;height:19px;flex:0 0 19px;margin-top:3px;accent-color:var(--teal,#087f82)}.action-description35{display:block;color:var(--muted,#627782);font-size:13px;font-weight:400;margin-top:4px}.concrete-row35>.btn,.concrete-row35>select{margin:8px 0 0 29px;max-width:calc(100% - 29px)}.concrete-row35>select{display:block;width:calc(100% - 29px);font:inherit;padding:12px;border:1px solid var(--line,#dbe5e8);border-radius:6px}.concrete-row35 .taskdone{text-decoration:line-through;color:var(--muted,#627782)}';document.head.append(style);
})();
