/* One food stock record can reserve quantities across several bags. */
(function(root){'use strict';
const validName=n=>typeof n==='string'&&n&&!['__proto__','prototype','constructor'].includes(n);
function allocations(item){const a=item.kit72Allocations;if(a&&typeof a==='object'&&!Array.isArray(a))return Object.fromEntries(Object.entries(a).filter(([n,q])=>validName(n)&&Number.isFinite(Number(q))&&Number(q)>0).map(([n,q])=>[n,Number(q)]));return validName(item.kit72Bag)&&Number(item.kit72Qty)>0?{[item.kit72Bag]:Number(item.kit72Qty)}:{}}
function total(item){return Object.values(allocations(item)).reduce((n,q)=>n+q,0)}
function packed(item,name){let available=Math.max(0,Number(item.qty)||0);for(const [n,q]of Object.entries(allocations(item)).sort(([a],[b])=>a.localeCompare(b))){const actual=Math.min(available,q);if(n===name)return actual;available-=actual}return 0}
function set(item,value,allowOver=false){const a=Object.fromEntries(Object.entries(value).filter(([,q])=>Number(q)>0));if(Object.entries(a).some(([n,q])=>!validName(n)||!Number.isFinite(q)||q<0)||!allowOver&&Object.values(a).reduce((n,q)=>n+q,0)>Number(item.qty)+1e-8)throw Error('La réservation dépasse le stock alimentaire.');item.kit72Allocations=a;item.kit72Qty=Object.values(a).reduce((n,q)=>n+q,0);item.kit72Bag=Object.keys(a)[0]||'';}
function rename(item,old,name){const a=allocations(item);if(a[old]){a[name]=(a[name]||0)+a[old];delete a[old];set(item,a,true);return true}return false}
function remove(item,name){const a=allocations(item);if(a[name]){delete a[name];set(item,a,true);return true}return false}
root.AnkiraFoodAllocations={allocations,total,packed,set,rename,remove};if(typeof module!=='undefined')module.exports=root.AnkiraFoodAllocations;
})(globalThis);
