/* V4.19: retire suggestions, retain all referenced records and stable IDs. */
(()=>{'use strict';
const retired=new Set(['eq003','eq009','eq010','eq011','eq013','eq014','eq015','eq027','eq028','eq029','eq030','eq031','eq032','eq035','eq039','eq044','eq045','eq057','eq060','eq061','eq066','eq077','eq102','eq130','eq131','eq132']);
const rechargeable=CATALOG.find(e=>e.id==='eq052');if(rechargeable){rechargeable.name='Piles rechargeables';rechargeable.syn=[...new Set([...(rechargeable.syn||[]),'accumulateurs rechargeables','piles rechargeables'])]}
const matches=CATALOG.find(e=>e.id==='eq039');for(const [id,name]of [['eq171','Allumettes — petit format'],['eq172','Allumettes — grand format']])if(!CATALOG.some(e=>e.id===id))CATALOG.push({...structuredClone(matches),id,name,syn:[name,'allumettes'],precaution:'Format et quantité à préciser selon le matériel possédé. Conserver au sec et utiliser selon les consignes du fabricant.'});
function retained(e){const r=S.inv[e.id];return !!r&&(r.owned===true||Object.values(AnkiraBags72.allocations(e)).some(q=>q>0)||['notes','specs','role','room'].some(k=>typeof r[k]==='string'&&r[k].trim()))}
const originalEquipment=equipment;equipment=function(){return originalEquipment().filter(e=>!retired.has(e.id)||retained(e))};
// Both direct catalogue consumers and the inventory pool keep retired items only when already recorded.
const originalPool=guidePool;guidePool=function(){return originalPool().filter(e=>!retired.has(e.id)||retained(e))};
const oldPersist=persist;
function metadata(){return Object.fromEntries(originalEquipment().filter(e=>Object.hasOwn(S.inv,e.id)).map(e=>[e.id,{name:e.name,category:e.cat,retired:retired.has(e.id)}]))}
function foodSignature32(food){const rows=(food?.items||[]).map(i=>[i.id,i.qty??null,i.weight??null,i.kit72GrossKg??null,Object.entries(i.kit72Allocations||((i.kit72Bag&&i.kit72Qty>0)?{[i.kit72Bag]:i.kit72Qty}:{})).sort(([a],[b])=>a.localeCompare(b))]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])));const text=JSON.stringify(rows);let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(16)+':'+text.length}
function currentFoodSignature(){try{return foodSignature32(JSON.parse(localStorage.getItem('ankira-food-v1')||'null'))}catch{return null}}
function snapshot(){return {schema:1,rulesVersion:'4.21.0',computedAt:new Date().toISOString(),foodSignature:currentFoodSignature(),bags:Object.keys(S.bags).map(name=>{const b=S.bags[name],w=bagWeight(name);return {name,references:AnkiraBagsRepli.cardSummary(name).references,carrier:b.carrier||'',knownKg:w.total,unknownWeights:w.unknown,estimatedWeights:w.estimated,waterPackedL:b.waterPackedL??null}})}}
persist=function(...args){S.catalogue32=metadata();try{S.bagSummary32=snapshot()}catch(e){S.bagSummary32={schema:1,computedAt:new Date().toISOString(),error:'Poids à recalculer : '+e.message,bags:[]}}return oldPersist(...args)};
const oldRender=render;render=function(...args){const result=oldRender(...args);if(active==='inventory'){document.getElementById('retiredCatalogueNote')?.remove();const rows=originalEquipment().filter(e=>retired.has(e.id)&&retained(e));if(rows.length){const note=document.createElement('p');note.id='retiredCatalogueNote';note.className='notice';note.textContent='Vos anciennes fiches restent conservées et modifiables : '+rows.map(e=>e.name).join(', ')+'. Ces objets ne sont plus proposés aux nouveaux inventaires.';document.getElementById('inventory').append(note)}}return result};
window.addEventListener('storage',e=>{if(e.key==='ankira-food-v1')persist()});
window.AnkiraCatalogue32={retired,retained,metadata,snapshot};
// Save only metadata and computed summaries; possession, quantities, notes and allocations stay unchanged.
if(JSON.stringify(S.catalogue32||{})!==JSON.stringify(metadata())||!S.bagSummary32||S.bagSummary32.rulesVersion!=='4.21.0'||S.bagSummary32.bags?.some(b=>b.references===undefined)||S.bagSummary32.foodSignature!==currentFoodSignature())persist();
if(active==='inventory')render();
})();
