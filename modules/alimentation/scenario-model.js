/* Ankira Alimentation V3.31 — household estimates, never a food-safety certification. */
(function(root){'use strict';
const VERSION='3.31.0';
const DEFAULTS={minutesPerPreparation:20,preparationsPerDay:2,includedCookingLPerPerson:.5};
const n=x=>x!==''&&x!==null&&x!==undefined&&Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function config(s){const c=s.resilience?.scenarioConfig46||{};return {minutesPerPreparation:n(c.minutesPerPreparation)>0?Math.min(240,n(c.minutesPerPreparation)):20,preparationsPerDay:n(c.preparationsPerDay)>0?Math.min(6,n(c.preparationsPerDay)):2,includedCookingLPerPerson:n(c.includedCookingLPerPerson)!==null?Math.min(5,n(c.includedCookingLPerPerson)):.5};}
function describe(raw,F,catalog={}){const tags=[...(Array.isArray(raw.tags)?raw.tags:[]),...(Array.isArray(catalog?.categories_tags)?catalog.categories_tags:[]),...(Array.isArray(catalog?.packaging_tags)?catalog.packaging_tags:[])];const text=norm([raw.name,raw.packaging,raw.packLabel,catalog?.product_name_fr,catalog?.product_name,catalog?.categories,...tags].join(' ')),explicit=['direct','side','cook','ingredient','unknown'].includes(raw.usageOverride)?raw.usageOverride:null;
 const canned=/conserve|bocal|appertis|sterilis|en:canned/.test(text),dryStaple=/pates|\briz\b|semoule|couscous|farine|lentilles?.*(?:sech|sec)|haricots?.*(?:sech|sec)|pois casses/.test(text)&&!canned;
 let use,assumed=false;
 if(explicit)use=explicit==='side'?'direct':explicit;
 else if(/cuisson obligatoire|a cuire|\bcru[es]?\b/.test(text))use='cook';
 else if(['direct','side'].includes(raw.usage))use='direct';
 else if(/deshydrat|lyophilis|en poudre/.test(text)&&raw.category!=='fruit'){use='cook';assumed=true;}
 else if(canned&&/legume|vegetable|carotte|haricot|lentille|pois|fruit|peche|poire|ananas|compote|thon|sardine|maquereau|poisson|rillettes|pate de|terrine|cassoulet|ravioli|choucroute|plat (?:cuisine|prepare)/.test(text)&&!/pate a|pate brisee|pate feuilletee/.test(text)){use='direct';assumed=true;}
 else if(dryStaple||raw.category==='starch'&&!/pain|biscuit|biscotte|flocon|cereale.*petit/.test(text)){use='cook';assumed=true;}
 else if(/biscuit|compote|biscotte|fruits? secs|raisin sec|noix|noisette|amande|chocolat|pain|lait uht|huile|beurre|jus de|thon|sardines?|maquereau/.test(text)||raw.category==='fruit'){use='direct';assumed=true;}
 else if(raw.usage==='cook'||/steak|viande|poulet|oeuf|pomme de terre|plat prepare|soupe/.test(text)||raw.category==='meal'){use='cook';assumed=true;}
 else use='unknown';
 let storage=raw.storage;
 if(!['ambient','chilled','frozen'].includes(storage))storage=F?.inferStorage?.({...raw,tags})||'unknown';
 if(storage==='unknown'&&(canned||dryStaple||/biscuit|compote|biscotte|fruits? secs|raisin sec|chocolat|huile|lait uht/.test(text)))storage='ambient';
 return {use,storage,assumed,storageAssumed:raw.storage!==storage||raw.storageConfirmed!==true,canned,dryStaple,text};
}
function waterInfo(s,w,flags,c){
 const people=n(s.profile?.people)||0;
 if(w&&Array.isArray(w.stocks)){
  const potable=w.stocks.filter(r=>r.type==='Eau potable'),known=w.stocks.length>0&&potable.every(r=>n(r.volume)!==null),liters=potable.reduce((v,r)=>v+(n(r.volume)||0),0),raw=w.stocks.filter(r=>r.type!=='Eau potable').reduce((v,r)=>v+(n(r.volume)||0),0);
  const keys=['adults','children','humanLiters','dogs','dogLiters','cats','catLiters','other'];const sharedKnown=keys.every(k=>n(w[k])!==null);
  const daily=sharedKnown?(n(w.adults)+n(w.children))*n(w.humanLiters)+n(w.dogs)*n(w.dogLiters)+n(w.cats)*n(w.catLiters)+n(w.other):people*(n(s.profile.waterDaily)||3)+(s.pets||[]).reduce((v,p)=>v+(n(p.count)||0)*(n(p.water)||0),0);
  const all=(w.filters||[]).filter(f=>n(f.used)!==null&&n(f.life)>n(f.used)&&n(f.daily)>0),filters=all.filter(f=>!flags.power||/sans electricite/.test(norm(f.power)));
  const selected=w.includeRawInGoal===true&&raw>0;
  return {known,potable:liters,raw,daily,source:'eau',selected,filters,blockedPower:all.length>filters.length,allowance:Math.min(daily,people*c.includedCookingLPerPerson),rawAvailable:selected&&filters.length>0};
 }
 const known=s.resilience?.equipment?.waterKnown===true&&n(s.profile?.water)!==null;
 const daily=people*(n(s.profile?.waterDaily)||3)+(s.pets||[]).reduce((v,p)=>v+(n(p.count)||0)*(n(p.water)||0),0);
 return {known,potable:n(s.profile?.water)||0,raw:0,daily,source:'alimentation-legacy',selected:false,filters:[],blockedPower:false,allowance:Math.min(daily,people*c.includedCookingLPerPerson),rawAvailable:false};
}
function waterAt(w,days,treated){return w.potable+(treated&&w.rawAvailable?Math.min(w.raw,w.filters.reduce((v,f)=>v+Math.min(n(f.life)-n(f.used),n(f.daily)*days),0)):0);}
function estimate(s,flags={},options={}){
 const F=options.features||root.FoodFeatures,E=options.estimates||root.AnkiraFoodEstimates,c=config(s),people=n(s.profile?.people)||0,daily=people*(n(s.profile?.kcal)||0),eq=s.resilience?.equipment||{},w=waterInfo(s,options.water,flags,c);
 const fuelLimited=!flags.noCook&&!!(eq.normal==='none'||flags.power&&eq.normal!=='gas'),fuelKnown=n(eq.fuelMinutes)!==null;
 const fuelBudget=fuelLimited?(eq.backup&&fuelKnown?n(eq.fuelMinutes):0):Infinity,cookAvailable=!flags.noCook&&(!fuelLimited||fuelBudget>0);
 const missing=[],usable=[],excluded=[],conditional=[],assumptions=[];
 const exclude=(i,why,reason,uncertain=false)=>{excluded.push({i,why,reason,uncertain});if(uncertain)conditional.push(i)};
 if(!(daily>0))missing.push('Composition ou besoin énergétique du foyer manquant.');
 for(const raw of (s.items||[]).filter(i=>n(i.qty)>0&&i.category!=='pet')){
  const catalog=options.catalog?.(raw)||{},i=E?.effective?E.effective(raw,catalog):raw,desc=describe(raw,F,catalog);
  if(F?.dateStatus?.(i).blocked||F?.excludedFood?.(i,{...s.preferences,allergies:s.resilience?.allergies||s.preferences?.allergies})){exclude(i,'Date ou contraintes alimentaires incompatibles.','restriction');continue;}
  if(flags.power&&(desc.storage==='chilled'||desc.storage==='frozen'||i.opened)){exclude(i,'Produit au froid ou ouvert : conservation à évaluer séparément.','cold');continue;}
  if(flags.power&&desc.storage!=='ambient'){exclude(i,'Conservation sans électricité non identifiable.','storage',true);continue;}
  if(n(i.weight)===null||n(i.kcal)===null||!(n(i.weight)>0)){exclude(i,'Poids ou calories non disponibles.','energy',true);continue;}
  if(!['direct','cook'].includes(desc.use)){exclude(i,'Mode de préparation non identifiable dans le catalogue.','usage',true);continue;}
  if(flags.noCook&&desc.use==='cook'){exclude(i,'Cet aliment nécessite une cuisson.','cooking');continue;}
  if(desc.use==='cook'&&!cookAvailable){exclude(i,'Cuisson de secours indisponible ou durée non renseignée.','cooking',!!eq.backup&&!fuelKnown);continue;}
  const kcal=F?.kcal?F.kcal(i):(n(i.qty)||0)*n(i.weight)*n(i.kcal)/100;
  if(!Number.isFinite(kcal)||kcal<0){exclude(i,'Calories non disponibles.','energy',true);continue;}
  const cooking=desc.use==='cook',exactFuel=cooking&&n(raw.cookMinutes)!==null,exactWater=cooking&&n(raw.prepWater)!==null;
  const fuel=cooking?(exactFuel?n(raw.cookMinutes)*n(i.qty):daily>0?kcal/daily*c.minutesPerPreparation*c.preparationsPerDay:0):0;
  let water=0;if(cooking){if(exactWater)water=n(raw.prepWater)*n(i.qty);else if(desc.dryStaple){const kg=n(i.weight)*n(i.qty)/1000;water=kg*(/lentille|haricot|pois casse/.test(desc.text)?3:6);}else if(!desc.canned)water=daily>0?kcal/daily*people*.25:0;}
  usable.push({i,kcal,water,fuel,cooking,assumed:desc.assumed||flags.power&&desc.storageAssumed||cooking&&!exactFuel||cooking&&!exactWater,usage:desc.use,waterAssumed:cooking&&!exactWater,fuelAssumed:cooking&&!exactFuel});
 }
 if(flags.noWater&&!w.known)missing.push('Réserve d’eau potable à renseigner dans Eau, même si elle est de 0 L.');
 const energy=usable.reduce((v,r)=>v+r.kcal,0),upper=daily>0?energy/daily:0;
 if(!energy&&conditional.length&&!missing.length){const reasons=new Set(excluded.filter(r=>r.uncertain).map(r=>r.reason));missing.push(reasons.has('cooking')?'Durée totale de cuisson de secours manquante.':reasons.has('energy')?'Poids ou calories manquants dans les produits.':reasons.has('storage')?'Conservation des produits non identifiable sans électricité.':'Préparation des produits non identifiable dans le catalogue.');}
 function feasible(days,treated){
  if(!(daily>0))return false;
  const rows=usable.filter(r=>!r.i.date||r.i.dateType!=='DLC'||!F?.addDays||r.i.date>=F.addDays(F.today(),Math.max(0,Math.ceil(days)-1)));
  const waterBudget=flags.noWater?waterAt(w,days,treated)-Math.max(0,w.daily-w.allowance)*days:Infinity;
  if(flags.noWater&&(waterAt(w,days,treated)+1e-8<w.daily*days||waterBudget<0))return false;
  const cost=(r,mode)=>mode==='fuel'?r.fuel/Math.max(1,r.kcal):mode==='water'?r.water/Math.max(1,r.kcal):(fuelLimited?r.fuel/Math.max(1,fuelBudget):0)+(flags.noWater?r.water/Math.max(.001,waterBudget):0);
  for(const mode of ['combined','fuel','water']){let need=daily*days,water=waterBudget,fuel=fuelBudget;const ranked=[...rows].sort((a,b)=>cost(a,mode)/(mode==='combined'?Math.max(1,a.kcal):1)-cost(b,mode)/(mode==='combined'?Math.max(1,b.kcal):1));
   for(const row of ranked){if(need<=1e-6)return true;const fraction=Math.max(0,Math.min(1,need/Math.max(1,row.kcal),flags.noWater&&row.water?Math.max(0,water)/row.water:1,fuelLimited&&row.fuel?Math.max(0,fuel)/row.fuel:1));need-=row.kcal*fraction;if(flags.noWater)water-=row.water*fraction;if(fuelLimited)fuel-=row.fuel*fraction;}
   if(need<=1e-6)return true;
  }return false;
 }
 function solve(treated){if(missing.length)return null;if(!upper)return 0;let lo=0,hi=Math.min(upper,3650);for(let k=0;k<55;k++){const mid=(lo+hi)/2;if(feasible(mid,treated))lo=mid;else hi=mid;}return lo<1e-7?0:Math.min(upper,lo);}
 const days=solve(false),withTreatment=flags.noWater&&w.selected&&w.rawAvailable?solve(true):null;
 const cookingCapacityDays=eq.backup&&fuelKnown?n(eq.fuelMinutes)/(c.minutesPerPreparation*c.preparationsPerDay):null;
 let limit='food';if(missing.length)limit='missing';else if(flags.noWater&&days<upper-1e-5)limit='water';else if(fuelLimited&&usable.some(r=>r.cooking)&&days<upper-1e-5||excluded.some(r=>r.reason==='cooking')&&!flags.noCook)limit='cooking';else if(flags.noCook)limit='noCook';
 const partial=conditional.length>0||usable.some(r=>r.assumed);
 assumptions.push('Estimation calorique pour le foyer ; elle ne garantit ni des menus équilibrés ni l’état sanitaire des produits.');
 if(fuelLimited)assumptions.push(c.minutesPerPreparation+' minutes par préparation pour le foyer, '+c.preparationsPerDay+' préparations par jour. Les durées précises déjà saisies restent prioritaires.');
 if(flags.noWater){assumptions.push('Besoin quotidien Eau : '+w.daily+' L/j, cuisine comprise. Jusqu’à '+w.allowance+' L/j de préparation sont compris dans ce volume ; seul le dépassement est ajouté.');assumptions.push('À défaut de précision : pâtes/riz/semoule secs 6 L/kg ; légumineuses sèches 3 L/kg ; conserves réchauffées 0 L ajouté ; autres cuissons 0,25 L/personne/jour alimentaire. Conventions de simulation ajustables, pas des consignes de préparation.');}
 if(usable.some(r=>r.usage==='direct'&&r.assumed))assumptions.push('Produits directement consommables estimés d’après le catalogue ; les consignes de l’étiquette restent prioritaires.');
 return {version:VERSION,days,withTreatmentDays:withTreatment,energyDays:upper,usable,excluded,conditional,waterDaily:w.daily,fuelLimited,cookAvailable,knownWater:w.known,water:{potableLiters:w.potable,rawLiters:w.raw,source:w.source,rawSelected:w.selected,rawAvailable:w.rawAvailable,rawBlockedByPower:w.blockedPower,dailyLiters:w.daily,includedPreparationLiters:w.allowance},cooking:{availableMinutes:fuelKnown?n(eq.fuelMinutes):null,backup:!!eq.backup,preparations: cookingCapacityDays===null?null:n(eq.fuelMinutes)/c.minutesPerPreparation,capacityDays:cookingCapacityDays,limited:fuelLimited},config:c,partial,missing,limiter:limit,assumptions};
}
function compact(r){return {version:r.version,days:r.days,withTreatmentDays:r.withTreatmentDays,energyDays:r.energyDays,partial:r.partial,limiter:r.limiter,missing:r.missing,water:r.water,cooking:r.cooking,config:r.config,assumptions:r.assumptions,usableProducts:r.usable.length,excludedProducts:r.excluded.length,exclusions:r.excluded.map(x=>({id:x.i.id,name:x.i.name,reason:x.reason,why:x.why}))};}
const api={version:VERSION,defaults:DEFAULTS,config,describe,estimate,compact};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AnkiraFoodScenarios=api;
})(typeof window==='undefined'?globalThis:window);
