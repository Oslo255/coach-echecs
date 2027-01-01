/* Chess Coach — cache versionné et limité à cette application */
const PREFIX='coach-echecs:'+new URL(self.registration.scope).pathname+':';
const RELEASE='21.0.0';
const CACHE=PREFIX+'v'+RELEASE+'-parcours2';
const DISCOVERY=['jouer.html','decouverte.js','decouverte.css','nouveautes.css','parcours.js','dialogue.js','lichess.js','club.js'];
const CORE=[...DISCOVERY,'./','index.html','app.js','interface.css','obsidian.css','navigation.css','knights.svg','knight.webp','core.js','academy.js','academy-deep.js','move-guide.js','strategy.js','finals.js','data.js','chess.js','puzzles-db.json','manifest.webmanifest','icon-192.png','icon-180.png','icon-512.png','confidentialite.html','amis.html','social.css','social-config.js','social-api.js','social-ui.js','backup.js','auth-gate.js','coach-ai.js','coach-ai.css','i18n.js','i18n.css','voice-coach.js','professor.js','professor-view.js','professor.css','training-lab.js','training-view.js','training-lab.css','arena.js'];
// Téléchargement à la demande ou lors de la préparation complète hors ligne.
const ENGINES=['stockfish-18-lite-single.js','stockfish-18-lite-single.wasm','stockfish.js','stockfish.wasm','stockfish.asm.js',
 'speech/worker.js','speech/engine.js','speech/espeak-ng.data','voix-fr/worker.js','voix-fr/ESpeak.js','voix-fr/index.js','voix-fr/mespeak_config.json','voix-fr/fr.json'];
// Le premier chargement et le cache hors connexion demandent le même lot de fichiers.
// Les paramètres de connexion ne sont jamais utilisés comme clés de cache.
const PACKS=['source','en','zh','hi','es','ar','bn','pt','id','ur'].map(code=>'i18n/'+code+'.json');
const versioned=new Set([...DISCOVERY,...PACKS,'academy.js','academy-deep.js','./','index.html','amis.html','confidentialite.html','social.css','navigation.css','core.js','social-config.js','social-api.js','social-ui.js','backup.js','auth-gate.js','app.js','coach-ai.js','coach-ai.css','i18n.js','i18n.css','voice-coach.js','professor.js','professor-view.js','professor.css','training-lab.js','training-view.js','training-lab.css','arena.js'].map(p=>new URL(p,self.registration.scope).pathname));
const abs=p=>{
 const url=new URL(p,self.registration.scope);
 if(versioned.has(url.pathname))url.search='?v='+RELEASE;
 return url.href;
};
const assetSet=new Set([...CORE,...ENGINES,...PACKS].map(abs));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(p=>new Request(abs(p),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(req,{ignoreSearch:true});if(cached)return cached;try{return await fetch(req);}catch{return new Response('Page indisponible hors connexion.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}})());return;}
 const key=abs(u.pathname);if(!assetSet.has(key))return;
 if(versioned.has(u.pathname)&&u.searchParams.has('v')&&u.searchParams.get('v')!==RELEASE)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(key);if(cached)return cached;try{const res=await fetch(req);if(res.ok)await c.put(key,res.clone());return res;}catch{return new Response('Ressource indisponible hors connexion.',{status:503});}})());
});
self.addEventListener('message',e=>{
 if(e.data?.type==='UPDATE_NOW'){e.waitUntil(self.skipWaiting());return;}
 if(e.data?.type==='OFFLINE_STATUS'){
  const port=e.ports[0];e.waitUntil((async()=>{try{const c=await caches.open(CACHE),paths=[...CORE,...ENGINES,...PACKS];const matches=await Promise.all(paths.map(p=>c.match(abs(p))));const cached=matches.filter(r=>r?.ok).length;port?.postMessage({cached,total:paths.length,ready:cached===paths.length});}catch{port?.postMessage({ready:false});}})());return;
 }
 if(e.data?.type!=='OFFLINE_DOWNLOAD')return;
 const port=e.ports[0];
 e.waitUntil((async()=>{try{const c=await caches.open(CACHE);for(const path of [...CORE,...ENGINES,...PACKS]){const url=abs(path);if(!await c.match(url)){const r=await fetch(url);if(!r.ok)throw Error(path+' : HTTP '+r.status);await c.put(url,r);}}port?.postMessage({ok:true});}catch(err){port?.postMessage({ok:false,error:String(err.message||err)});}})());
});
