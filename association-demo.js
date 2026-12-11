/* Associative offer prototype. No server activation or messages are sent. */
(function(root){
 'use strict';
 const KEY='mon-ankira.association-demo.v1';
 function initial(){return {schema:1,status:'inactive',name:'',contactEmail:'',contactAgreement:false,members:100,savedAt:null};}
 function validMembers(n){return Number.isInteger(n)&&n>=1&&n<=1000000;}
 function valid(a){return !!a&&a.schema===1&&['active','inactive'].includes(a.status)&&typeof a.name==='string'&&a.name.length<=160&&typeof a.contactEmail==='string'&&a.contactEmail.length<=254&&typeof a.contactAgreement==='boolean'&&validMembers(a.members)&&(a.savedAt===null||Number.isFinite(Date.parse(a.savedAt)));}
 function emailValid(email){return typeof email==='string'&&email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);}
 function read(){try{const a=JSON.parse(localStorage.getItem(KEY)||'null');return valid(a)?a:initial();}catch{return initial();}}
 function project(annualKg,members){return typeof annualKg==='number'&&Number.isFinite(annualKg)&&annualKg>=0&&annualKg<=1e12&&validMembers(members)?annualKg*members:null;}
 root.MonAnkiraAssociation={KEY,initial,valid,validMembers,emailValid,read,project};
 if(typeof module!=='undefined')module.exports=root.MonAnkiraAssociation;
})(typeof window==='undefined'?globalThis:window);
