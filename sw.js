const C='yousef-notes-v3';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='shared-inbox').map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method==='POST'&&url.pathname.endsWith('/share-target')){
    e.respondWith((async()=>{
      try{
        const fd=await e.request.formData();
        const file=fd.get('file');
        if(file&&file.size){
          const cache=await caches.open('shared-inbox');
          await cache.put('shared-file',new Response(file,{
            headers:{'Content-Type':file.type||'application/pdf',
                     'X-File-Name':file.name||'shared.pdf'}}));
        }
      }catch(err){}
      return Response.redirect('./?shared=1',303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  const isNav=e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
  if(isNav){
    e.respondWith(fetch(e.request).then(n=>{
      const c=n.clone();caches.open(C).then(x=>x.put('./index.html',c));return n;
    }).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{
    const c=n.clone();caches.open(C).then(x=>x.put(e.request,c));return n;
  }).catch(()=>caches.match('./index.html'))));
});
