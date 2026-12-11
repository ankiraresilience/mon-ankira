'use strict';
const VERSION='0.8.0',PREFIX='mon-ankira:'+self.registration.scope+':',CACHE=PREFIX+VERSION;
const SHELL=['index.html','style.css','app.js','shared.js','insights.js','account-demo.js','association-demo.js','saphir.js','manifest.webmanifest','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png','assets/maskable-512.png','assets/logo-officiel.png','assets/mascotte-ankira.png','modules/eau/index.html'];
const MODULES={eau:['modules/eau/index.html'],alimentation:['modules/alimentation/index.html'],plan72h:['modules/plan72h/index.html']};
const absolute=p=>new URL(p,self.registration.scope).href;
const ASSETS=new Set([...SHELL,...Object.values(MODULES).flat()].map(absolute));
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(SHELL.map(p=>new Request(absolute(p),{cache:'reload'})));})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const atRoot=url.href===self.registration.scope;const href=atRoot?absolute('index.html'):url.origin+url.pathname;
 if(!ASSETS.has(href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(href);if(cached)return cached;const response=await fetch(req);if(response.ok)await cache.put(href,response.clone());return response;})());
});
self.addEventListener('message',event=>event.waitUntil((async()=>{
 const port=event.ports[0]||{postMessage:()=>{}};
 try{
  const cache=await caches.open(CACHE),modules=[...new Set((event.data.modules||[]).filter(k=>Object.hasOwn(MODULES,k)))];
  if(event.data.type==='PREPARE'){
   // Never cache API responses, authentication, uploads or user-specific server data.
   for(const name of modules)for(const path of MODULES[name]){const req=new Request(absolute(path),{cache:'reload'});const response=await fetch(req);if(!response.ok)throw Error('Téléchargement incomplet pour '+name+'. Réessayez avec Internet.');await cache.put(absolute(path),response);}
   for(const path of SHELL)if(!await cache.match(absolute(path)))throw Error('Fichiers communs incomplets. Rechargez avec Internet.');
   port.postMessage({count:modules.length});
  }else if(event.data.type==='STATUS'){
   let ready=0;const shellReady=(await Promise.all(SHELL.map(p=>cache.match(absolute(p))))).every(Boolean);
   if(shellReady)for(const name of modules)if((await Promise.all(MODULES[name].map(p=>cache.match(absolute(p))))).every(Boolean))ready++;
   port.postMessage({ready,total:modules.length});
  }
 }catch(error){port.postMessage({error:error.message||'Vérification impossible.'});}
})()));
