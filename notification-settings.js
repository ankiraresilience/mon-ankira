/* ANKIRA V0.52 — notifications optional, local access independent. */
(()=>{'use strict';
const ROOT=new URL('./',document.baseURI).href,HOME=new URL('index.html',ROOT).href;
const KEY='ankira.mon-push-registration.v1',STATE='ankira.mon-push-state.v1',PREF='ankira.mon-push-preference.v2';
const $=id=>document.getElementById(id),read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const host=$('foyer');if(!host)return;
const box=document.createElement('section');box.id='monPushSettings';box.className='card';
box.innerHTML='<h2>Mes notifications ANKIRA</h2><p>Recevez des conseils et alertes pour votre secteur. Vos applications restent accessibles même sans notifications.</p><label>Code postal<input id="monPushPostal" inputmode="numeric" maxlength="5" pattern="[0-9]{5}"></label><p id="monPushStatus" role="status" aria-live="polite">Vérification en cours…</p><div class="actions"><button type="button" id="monPushEnable">Activer mes notifications</button><button type="button" class="secondary" id="monPushCheck">Vérifier mon inscription</button><button type="button" class="secondary" id="monPushOff" hidden>Désactiver sur cette installation</button></div><p id="monPushHelp" hidden>Les notifications sont bloquées dans les réglages du navigateur ou du téléphone. Modifiez ces réglages si vous souhaitez les réactiver.</p>';
host.prepend(box);const input=$('monPushPostal');
const postal=()=>window.AnkiraHousehold?.profile()?.postal||read(KEY)?.postal||localStorage.getItem('ankira-push-postal')||'';
input.value=postal();let dirty=false;input.addEventListener('input',()=>{dirty=true});
const banner=document.createElement('aside');banner.id='monActivationBanner';banner.hidden=true;banner.innerHTML='<strong>Vos notifications ANKIRA nécessitent une vérification.</strong> <button type="button" id="monActivationOpen">Réactiver mes notifications</button> <button type="button" class="secondary" id="monPushDismiss">Plus tard</button>';($('appContent')||document.querySelector('main')||document.body).prepend(banner);
let current={...(read(STATE)||{}),status:'checking'},running=null,timer=0,attempt=0,lastCheck=0;
const pref=()=>read(PREF)||{},savePref=v=>write(PREF,{...pref(),...v}),supported=()=>window.isSecureContext&&'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
if(!read(PREF)){const previous=read(STATE);if(previous?.status==='disabled')savePref({disabled:true});else if(previous?.permission==='denied'&&!read(KEY))savePref({refused:true});}
const expired=s=>s?.expirationTime!=null&&Number(s.expirationTime)<=Date.now();
const remind=()=>!pref().disabled&&!pref().refused&&Date.now()>Number(pref().dismissUntil||0);
const emergency=()=>/^#module\/(?:eau\/emergency|alimentation\/emergency|plan72h\/crisis)$/.test(location.hash);
function paint(){
 const p=pref(),registered=current.status==='registered',permission=current.permission;
 $('monPushEnable').disabled=!!running;$('monPushCheck').disabled=!!running;
 $('monPushEnable').textContent=registered?'Actualiser mon inscription':'Activer mes notifications';
 $('monPushHelp').hidden=permission!=='denied';$('monPushOff').hidden=p.disabled||(!read(KEY)?.token&&!registered);$('monPushOff').disabled=!!running;
 banner.hidden=!!running||emergency()||!remind()||!['permission_required','blocked','action_required'].includes(current.status);
 $('monActivationOpen').textContent=current.status==='permission_required'&&!read(KEY)?'Activer mes notifications':'Réactiver mes notifications';
}
function publish(status,permission,message,extra={}){current={status,permission,checked_at:new Date().toISOString(),...extra};write(STATE,current);$('monPushStatus').textContent=message;window.dispatchEvent(new Event('ankira-push-state-changed'));paint()}
async function fingerprint(s){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.endpoint)))].map(n=>n.toString(16).padStart(2,'0')).join('')}
async function ownRegistration(create=false){let reg=await navigator.serviceWorker.getRegistration(HOME);if(reg&&reg.scope!==ROOT)reg=null;if(!reg&&create)reg=await navigator.serviceWorker.register(new URL('sw.js',ROOT).href,{scope:ROOT,updateViaCache:'none'});if(reg&&!reg.active&&create){await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service Worker non prêt')),15000))]);reg=await navigator.serviceWorker.getRegistration(HOME);if(!reg?.active||reg.scope!==ROOT)throw Error('Service Worker non prêt')}return reg}
async function api(action,body={}){if(!navigator.onLine)throw Error('Connexion indisponible');const key=window.ANKIRA_SUPABASE_ANON,endpoint=window.ANKIRA_PUSH_API;if(!endpoint||!key)throw Error('Service non configuré');const r=await fetch(endpoint,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({action,...body}),cache:'no-store',signal:AbortSignal.timeout(20000)});const j=await r.json();if(!r.ok)throw Error(j.error||j.message||'Inscription non confirmée');return j}
function retry(){clearTimeout(timer);timer=setTimeout(()=>inspect(true),Math.min(300000,5000*2**Math.min(attempt++,6)))}
function clearRetry(){clearTimeout(timer);attempt=0}
function localState(stored,permission,message){publish('unverified',permission,message,{postal:stored.postal,confirmed_at:stored.confirmed_at,server_pending:true})}
async function check({manual=false,desired,permissionPromise,disable=false}={}){
 const prior=read(KEY),p=pref();let permission=window.Notification?.permission||'unavailable';
 if(disable){savePref({disabled:true,refused:false});try{const reg=await ownRegistration(),sub=await reg?.pushManager.getSubscription();if(sub)await sub.unsubscribe();if(prior?.token)await api('unsubscribe',{token:prior.token});localStorage.removeItem(KEY);if(localStorage.getItem('ankira-push-token')===prior?.token)localStorage.removeItem('ankira-push-token');clearRetry()}catch{retry()}publish('disabled',permission,'Notifications désactivées sur cette installation.');return}
 if(p.disabled&&!manual){if(prior?.token){try{const reg=await ownRegistration(),sub=await reg?.pushManager.getSubscription();if(sub)await sub.unsubscribe();await api('unsubscribe',{token:prior.token});localStorage.removeItem(KEY);if(localStorage.getItem('ankira-push-token')===prior.token)localStorage.removeItem('ankira-push-token');clearRetry()}catch{retry()}}publish('disabled',permission,'Notifications désactivées sur cette installation.');return}
 if(!supported()){clearRetry();publish('unsupported',permission,'Notifications indisponibles dans ce navigateur.');return}
 try{
  if(permissionPromise){permission=await permissionPromise;if(permission!=='granted'){savePref({refused:true});clearRetry();publish(permission==='denied'?'blocked':'permission_required',permission,'Autorisation non accordée. Vous pourrez revenir dans Mon foyer.');return}}
  if(permission!=='granted'){clearRetry();publish(permission==='denied'?'blocked':'permission_required',permission,permission==='denied'?'Notifications bloquées dans les réglages.':'Activez les notifications si vous le souhaitez.');return}
  savePref({disabled:false,refused:false});
  const cp=(desired||input.value.trim()||postal());if(!/^\d{5}$/.test(cp)){clearRetry();publish('action_required',permission,'Renseignez un code postal à cinq chiffres dans Mon foyer.');return}
  const reg=await ownRegistration(true);let sub=await reg.pushManager.getSubscription(),renewed=false;
  if(sub&&expired(sub)){await sub.unsubscribe();sub=null}
  if(!sub){renewed=true;const data=await api('key');if(typeof data.key!=='string')throw Error('Clé Push absente');const raw=atob(data.key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(data.key.length/4)*4,'='));try{sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,c=>c.charCodeAt(0))})}catch(e){if(!manual&&(e.name==='NotAllowedError'||e.name==='InvalidStateError')){clearRetry();publish('action_required',permission,'Le navigateur nécessite votre intervention pour renouveler l’inscription.');return}throw e}}
  const hash=await fingerprint(sub),same=prior?.scope===ROOT&&prior.endpoint_hash===hash&&prior.token&&prior.postal===cp&&!prior.needsRefresh;
  if(same&&!manual&&!renewed&&Date.now()-Date.parse(prior.confirmed_at)<86400000){clearRetry();publish('registered',permission,'Notifications confirmées pour '+cp+'.',{subscription:true,postal:cp,confirmed_at:prior.confirmed_at});return}
  // The existing token is reused for re-registration. Preserve verified preferences if recorded.
  const opts=prior?.preferences||{alerts_enabled:true,challenges_enabled:true,advice_enabled:true};
  const ack=await api('subscribe',{postal:cp,subscription:sub.toJSON(),token:prior?.scope===ROOT?prior.token:null,...opts});
  if(typeof ack.token!=='string'||!ack.token)throw Error('Inscription serveur non confirmée');
  const stored={scope:ROOT,postal:cp,endpoint_hash:hash,token:ack.token,confirmed_at:new Date().toISOString(),preferences:opts};
  write(KEY,stored);localStorage.setItem('ankira-push-token',ack.token);localStorage.setItem('ankira-push-postal',cp);input.value=cp;dirty=false;clearRetry();savePref({dismissUntil:0});publish('registered',permission,'Notifications confirmées pour '+cp+'.',{subscription:true,postal:cp,confirmed_at:stored.confirmed_at});
  window.dispatchEvent(new Event('ankira-push-activated'));window.AnkiraDataSync?.flush(true);
 }catch(e){if(prior?.token&&permission==='granted')localState(prior,permission,'Dernière inscription conservée. Vérification serveur en attente.');else publish('unverified',permission,'Vérification temporairement indisponible. Nouvel essai automatique.');retry()}
}
function start(options={}){if(running){return running}lastCheck=Date.now();running=Promise.resolve().then(()=>check(options)).finally(()=>{running=null;paint()});paint();return running}
function inspect(force=false){if(!force&&Date.now()-lastCheck<15000)return running||Promise.resolve(current);return start()}
function activate(cp){if(running)return running;const desired=typeof cp==='string'?cp:input.value.trim();if(!/^\d{5}$/.test(desired)){ $('monPushStatus').textContent='Renseignez le code postal à cinq chiffres.';input.focus();return Promise.resolve({confirmed:false})}
 savePref({disabled:false,refused:false,dismissUntil:0});let permissionPromise;if(supported()&&Notification.permission==='default'){try{permissionPromise=Notification.requestPermission()}catch(e){publish('action_required','default','Autorisation non disponible : '+e.message);return Promise.resolve({confirmed:false})}}return start({manual:true,desired,permissionPromise}).then(()=>({confirmed:current.status==='registered'&&!current.server_pending,postal:current.postal}))}
function open(){location.hash='#foyer';box.scrollIntoView({block:'center',behavior:'smooth'});$('monPushEnable').focus({preventScroll:true})}
$('monPushEnable').onclick=()=>activate();$('monPushCheck').onclick=()=>inspect(true);$('monPushOff').onclick=()=>start({disable:true});$('monActivationOpen').onclick=open;$('monPushDismiss').onclick=()=>{savePref({dismissUntil:Date.now()+7*86400000});paint()};
function household(){if(!dirty)input.value=postal();if(running)running.finally(()=>inspect(true));else inspect(true)}
window.addEventListener('focus',()=>inspect());window.addEventListener('online',()=>inspect(true));window.addEventListener('hashchange',paint);window.addEventListener('ankira-household-changed',household);window.addEventListener('storage',e=>{if(e.key==='mon-ankira.profile.v1')household()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)inspect()});
if(navigator.permissions?.query)navigator.permissions.query({name:'notifications'}).then(p=>p.addEventListener('change',()=>inspect(true))).catch(()=>{});
const style=document.createElement('style');style.textContent='#monPushSettings{padding:20px;border:1px solid #bfd4dc;border-radius:14px;background:white;margin:20px 0}#monPushSettings label{display:block;margin:12px 0}#monPushSettings input{padding:10px;border:1px solid #bfd4dc;border-radius:8px;max-width:160px;display:block}#monPushSettings .actions{display:flex;flex-wrap:wrap;gap:10px}#monActivationBanner{padding:14px;background:#e6f1fb;border:1px solid #bfd3e9;border-radius:12px;margin:12px auto;max-width:680px}#monActivationBanner[hidden]{display:none}#monActivationBanner button{margin-top:8px}';document.head.append(style);
window.AnkiraPushSettings={activate,inspect,open,get state(){return {...current}},get scope(){return ROOT}};
inspect(true);
})();
