const version='coach-preview-2.0.2'
const assets=['./','index.html','app.js','library.json','style.css','manifest.webmanifest','../icon.svg','media.md']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets.map(a=>new Request(new URL(a,self.location),{cache:'reload'})))))
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('coach-preview-')&&x!==version).map(x=>caches.delete(x)))).then(()=>clients.claim()))
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onfetch=e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}