/* Transport contract: read only summaries produced by integrated modules. */
(function(root){
 'use strict';
 const PREFIX='mon-ankira.summary.v1.';
 function fingerprint(value){const s=JSON.stringify(value);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
 function finite(v,min=0,max=1e12){return typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;}
 function valid(s){return !!s&&s.schema===1&&['eau','alimentation','plan72h'].includes(s.module)&&typeof s.sourceFingerprint==='string'&&typeof s.profileFingerprint==='string'&&Number.isFinite(Date.parse(s.updatedAt))&&(s.preparationScore===null||finite(s.preparationScore,0,100))&&(s.autonomyDays===null||finite(s.autonomyDays))&&s.savings&&['monthlyPotentialEur','annualPotentialEur','monthlyPotentialLiters','monthlyPotentialCo2Kg'].every(k=>s.savings[k]===null||finite(s.savings[k],k.endsWith('Eur')?-1e12:0))&&(s.savings.annualPotentialCo2Kg===undefined||s.savings.annualPotentialCo2Kg===null||finite(s.savings.annualPotentialCo2Kg))&&Number.isInteger(s.savings.doneActions)&&s.savings.doneActions>=0;}
 function matches(s,record,profile){return valid(s)&&s.sourceFingerprint===fingerprint(record)&&s.profileFingerprint===fingerprint(profile);}
 root.MonAnkiraInsights={PREFIX,fingerprint,valid,matches};
 if(typeof module!=='undefined')module.exports=root.MonAnkiraInsights;
})(typeof window==='undefined'?globalThis:window);
