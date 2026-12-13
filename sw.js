const version='mgc-0.1.0'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.js','style.css','icon.svg','manifest.webmanifest',...['equipment','exercises','language','plans','rules','swaps'].map(k=>k+'.json')])))
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mgc-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
