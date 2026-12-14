const id='lifequest-CACHE_ID',files=['./','./index.html','./app.webmanifest','./icon.svg','./icon192.png','./icon512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lifequest-')&&k!==id).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(id).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))})

