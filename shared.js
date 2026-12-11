/* Common local data and rights model. Prototype only: server authorization is separate. */
(function(root){
 'use strict';
 const PROFILE='mon-ankira.profile.v1', OFFER='mon-ankira.offer-test.v1';
 const KEYS={eau:'ankira_eau_v2',alimentation:'ankira-food-v1',plan72h:'ankira.plan72h.v1'};
 const MODULES=['eau','alimentation','plan72h'];
 const AVAILABLE=MODULES.slice();
 const WATER_DEFAULTS={humanLiters:3,dogLiters:2,catLiters:0.25,hygiene:3,other:0};
 const WATER_LIMITS={humanLiters:[0.1,30],dogLiters:[0.1,30],catLiters:[0.05,10],hygiene:[0,100],other:[0,500]};
 const WATER_KEYS=Object.keys(WATER_DEFAULTS);
 function waterValueValid(key,value){const [min,max]=WATER_LIMITS[key];return typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;}
 function validProfile(p){return !!p&&['adults','teens','children','dogs','cats'].every(k=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=50)&&p.adults+p.teens+p.children>=1&&p.adults+p.teens+p.children<=100&&p.teens+p.children<=50&&typeof p.postal==='string'&&/^([0-9]{5})?$/.test(p.postal)&&WATER_KEYS.every(k=>p[k]===undefined||waterValueValid(k,p[k]));}
 function read(key,fallback=null){try{const x=localStorage.getItem(key);return x===null?fallback:JSON.parse(x);}catch{return fallback;}}
 function normalizeProfile(p,water=read(KEYS.eau)){
  if(!validProfile(p))return null;
  const food=read(KEYS.alimentation);const result={...p,poultry:p.poultry??food?.pets?.find(x=>x.id==='poultry')?.count??0,otherAnimals:p.otherAnimals??food?.pets?.find(x=>x.id==='other')?.count??0};for(const k of WATER_KEYS)result[k]=waterValueValid(k,p[k])?p[k]:waterValueValid(k,water?.[k])?water[k]:WATER_DEFAULTS[k];return result;
 }
 function profile(){return normalizeProfile(read(PROFILE));}
 function draftProfile(){
  const current=profile();if(current)return current;
  const water=read(KEYS.eau),count=(k,fallback=0)=>Number.isInteger(water?.[k])&&water[k]>=0&&water[k]<=50?water[k]:fallback;
  const draft={adults:count('adults',1),teens:0,children:count('children'),dogs:count('dogs'),cats:count('cats'),postal:typeof water?.rainPostal==='string'&&/^([0-9]{5})?$/.test(water.rainPostal)?water.rainPostal:''};
  if(draft.adults+draft.children===0)draft.adults=1;
  return normalizeProfile(draft,water);
 }
 function waterNeeds(p){const n=normalizeProfile(p);if(!n)return null;const people=n.adults+n.teens+n.children;return {people,essential:people*n.humanLiters+n.dogs*n.dogLiters+n.cats*n.catLiters+n.other,hygiene:people*n.hygiene};}
 function access(offer,now=Date.now()){
  const purchases=MODULES.filter(k=>(offer.purchases||[]).includes(k));
  const end=Date.parse(offer.subscription?.until||'');
  const subscribed=['active','cancelled'].includes(offer.subscription?.status)&&Number.isFinite(end)&&end>now;
  return {modules:subscribed?MODULES.slice():purchases,notifications:subscribed,advisor:subscribed,subscribed};
 }
 function defaultOffer(){return {purchases:[],subscription:{status:'active',until:new Date(Date.now()+30*864e5).toISOString()}};}
 function applyRecord(name,record,p){
  if(!p||!record||typeof record!=='object')return record;
  p=normalizeProfile(p,name==='eau'?record:read(KEYS.eau));if(!p)return record;
  if(name==='eau')Object.assign(record,{adults:p.adults,children:p.children+p.teens,dogs:p.dogs,cats:p.cats,rainPostal:p.postal,...Object.fromEntries(WATER_KEYS.map(k=>[k,p[k]]))});
  if(name==='plan72h'&&record.profile)Object.assign(record.profile,{adults:p.adults,children:p.children+p.teens,postal:p.postal,dogs:p.dogs,cats:p.cats,humanLiters:p.humanLiters,dogLiters:p.dogLiters,catLiters:p.catLiters,hygiene:p.hygiene,otherDailyLiters:p.other});
  if(name==='alimentation'&&record.profile){
   record.profile.people=p.adults+p.teens+p.children;record.profile.waterDaily=p.humanLiters;
   if(record.resilience){const prev=record.resilience.household||[];record.resilience.household=[['Adultes',p.adults,2000],['Adolescents',p.teens,2000],['Enfants',p.children,2000]].map(([label,count,kcal],i)=>({label,count,kcal:prev[i]?.kcal||kcal}));}
  }
  return record;
 }
 function mount(name){
  const p=profile(),key=KEYS[name],data=read(key);
  if(p&&data)localStorage.setItem(key,JSON.stringify(applyRecord(name,data,p)));
  // Modules remain independently scoped in the frame; no duplicate PWA registration.
  window.addEventListener('DOMContentLoaded',()=>{
   if(window===window.top)return;
   const check=()=>{
    const current=read(OFFER,defaultOffer());
    if(!AVAILABLE.includes(name))return;
    const p=profile();if(p){
     if(name==='eau'){const box=document.getElementById('houseFields')?.closest('.card');if(box){box.hidden=true;box.setAttribute('aria-hidden','true');}}
     const ids=name==='eau'?['adults','children','dogs','cats',...WATER_KEYS]:name==='alimentation'?['people','houseCount0','houseCount1','houseCount2']:[];
     for(const id of ids){const el=document.getElementById(id);if(el){el.readOnly=true;el.title='Composition du foyer à modifier dans Mon Ankira';const field=el.closest('.field');if(field)field.hidden=true;}}
     if(name==='alimentation')for(const [id,value] of [['houseCount0',p.adults],['houseCount1',p.teens],['houseCount2',p.children],['people',p.adults+p.teens+p.children]]){const el=document.getElementById(id);if(el)el.value=value;}
     if(name==='plan72h')for(const el of document.querySelectorAll('#profileForm [name="adults"],#profileForm [name="children"],#profileForm [name="postal"]')){el.readOnly=true;el.title='À modifier dans Mon Ankira';const field=el.closest('.field');if(field)field.hidden=true;}
    }
    // Commercial services are intentionally not connected in the prototype.
    for(const id of ['advisor','consultant']){const section=document.getElementById(id);if(section?.classList.contains('active')&&!section.querySelector('[data-mon-service]')){
     section.innerHTML='<div class="card" data-mon-service><h1>Votre accompagnement Ankira</h1><p>'+ (access(current).advisor?'Votre scénario inclut le suivi du conseiller. Le raccordement au compte et au service sera réalisé avant la mise en service.':'Le suivi du conseiller est réservé aux offres qui l’incluent. Vos achats à l’unité restent accessibles sans ce service.')+'</p><p>Version de test : aucun message ni document n’est envoyé.</p></div>';
    }}
   };
   check();new MutationObserver(check).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
   if(location.hash==='#restaurer')setTimeout(()=>{
    const input=document.getElementById(name==='eau'?'backupImport':name==='alimentation'?'importData':'importFile');
    // Leave file selection to an explicit user gesture in the native module UI.
    const a=document.createElement('p');a.style.cssText='padding:12px;background:#fff3cc;color:#433800';a.textContent='Reprise des données : utilisez « Restaurer une sauvegarde » ou « Importer une sauvegarde » dans les réglages du module. Le profil Mon Ankira s’applique à vos calculs.';document.body.prepend(a);
   },0);
  });
 }
 root.MonAnkira={PROFILE,OFFER,KEYS,MODULES,AVAILABLE,WATER_DEFAULTS,WATER_KEYS,waterValueValid,normalizeProfile,draftProfile,waterNeeds,validProfile,read,profile,access,defaultOffer,applyRecord};
 root.MonAnkiraBridge={mount};
 if(typeof module!=='undefined')module.exports=root.MonAnkira;
})(typeof window==='undefined'?globalThis:window);
