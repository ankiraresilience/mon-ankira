/* One seven-action checklist for Plan 72 h and Mon Ankira. */
(function(root){'use strict';
const keys=['home','bag','inventory','maintenance','food','water','aid'];
const homeItems=['radio','medicines','firstaid','tools','food','warm','light','charger','glasses','cash','water','papers','keys','games'];
function completed(record,key){const saved=record?.actions35||{};if(Object.hasOwn(saved,key))return saved[key]===true||typeof saved[key]==='string'&&saved[key].length>0;
if(key==='home')return homeItems.every(id=>record?.simple72?.home?.[id]?.ready===true||record?.simple72?.home?.[id]?.na===true);
return ['food','water','aid'].includes(key)&&record?.fieldTests?.[key]?.outcome==='success';}
function progress(record){const done=keys.filter(key=>completed(record,key)).length;return {done,total:keys.length,score:Math.round(done/keys.length*100)};}
root.AnkiraPlanActions={keys,completed,progress};
})(typeof window==='undefined'?globalThis:window);
