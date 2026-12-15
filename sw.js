const app = {"version":"0.1.0","build":"stage-8-pages-2026-12-15.27","originScope":"pages-test","fingerprint":"80031e905fcbbe9d","assets":[["assets/InterVariable-DiVDrmQJ.woff2","sha256-aTt31PMu6bi/yZVYm1+tXpmt8oMnOGYfVAL5l4QpqOM="],["assets/encore-B5NfgMdD.webp","sha256-AEuzr8/8OToOf0ppmKgh7qoeux+bJTlx35pVH0gfegw="],["assets/envision-DmtRvhNR.webp","sha256-ryKBlwAY99DyA1gFet6Y7JkyN0QWfRz6gjxWJjNeRWc="],["assets/envista-B063H9vd.webp","sha256-nXgAKlVR/YVkHpzwQ3BHcjjbXZq7tO8f/GnN/vGpByg="],["assets/equinox-CWjOGWv2.webp","sha256-EY8+LuO8l1T79AAakCyZhKZLPEkLmUitvAUih4V1agM="],["assets/index-CIPWd7VH.js","sha256-U6VbC3fPw0GcMBVi5SUbnlLmFo1PbiwN1raBVgKxeMo="],["assets/index-CgoO2SPI.css","sha256-lBK/C0N91n1OoSEXfPtaHHMqgyRGnOBX7UXxBaUxowA="],["assets/logo-stacked-on-dark-BO7w-7Qt.png","sha256-smDdz3q5Qecz4kCIFh/qVn7aDKeyfEsbawyRUZB5qyM="],["assets/logo-stacked-on-light-ET6h0YEg.png","sha256-vL/57XpaT52pyeszxfJ3aCp6GvxKvwZEF1QmXdGP0EM="],["assets/malibu-DbHOzLDS.webp","sha256-KWYzW6S9Wp48dvT7EXZIptiNOZ5ya8WpMOwsutBc5+4="],["assets/report-pdf-Cplio5V4.js","sha256-SKP4jkgh91y51DosT71FhutIorLcCED40cmPz91UENc="],["assets/report-zip--dvQmb4F.js","sha256-M/ftz/KTcFAaBFspqzf+qTOQMDzDNuoZUHpgshrZJF8="],["assets/terrain-IDTon7sh.webp","sha256-9Op8fccpYkbxlHMQxMRJ4c7QYN/oDmsh1nNOJdibkHk="],["assets/trailblazer-B4iwmxc8.webp","sha256-RwCd6EpomNuOsr8nYYAttSJVy81X7zFaaPiD9Hrf74I="],["assets/trax-B-tkIlD-.webp","sha256-NA9ebafFVcQpKIOvNQuWMnNK/cpA2x/pQg10MJiP2n8="],["assets/vehicle-placeholder-tTBOU8PY.webp","sha256-vf+bwKfppmGJuIAIGaNt9sQ+h174ubS0DBM9zYtKG10="],["assets/welcome-on-dark-n2zaAJYg.png","sha256-zA/uDE/p9kS60uyko3ukELbyA3Bxyb6OsJ/RGZgEvkA="],["assets/welcome-on-light-Di_0PaWU.png","sha256-hrY8K952MiV42ECLHzenv4SFdLEzj8WVbCv5XIY3Shw="],["icon-192.png","sha256-XP34RcUbbVgHfSO3Mqy/f5I4x3StRBo6OGb5aieRiRo="],["icon-512.png","sha256-j94h1OVcBhFwbiTJ5mSjDZB0tnZhHjTkpEJ4Ky2JHNI="],["index.html","sha256-xmHLNjeGveQYVghUlsy+l0QsYZ083psl7sX8LHGMO5g="],["manifest.webmanifest","sha256-xSYGprdDdYNSQtBPsBIeQ5zFTRr61fA6rJiD7oDiL1c="]]};
const scope = self.registration.scope;
const prefix = 'iron-space-next:' + app.originScope + ':' + scope + ':';
const cacheName = prefix + app.build + ':' + app.fingerprint;
const route = name => new URL(name,scope).href;
const staticUrls = new Set(app.assets.map(([name])=>route(name)));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      const verified=await Promise.all(app.assets.map(async ([name,integrity])=>{
        const url=route(name);
        const response=await fetch(url,{cache:'reload',integrity,redirect:'error'});
        if(!response.ok)throw new Error('Не удалось подготовить ресурс '+name);
        return [url,response];
      }));
      // Cache writes use canonical URL keys, with download integrity checked above.
      for(const [url,response] of verified)await cache.put(url,response);
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    for(const key of keys) if(key.startsWith(prefix) && key!==cacheName) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(scope))return;
  const url=new URL(request.url);
  if(url.pathname===new URL(scope).pathname||url.pathname===new URL('index.html',scope).pathname||staticUrls.has(url.origin+url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      const key=request.mode==='navigate'?route('index.html'):url.origin+url.pathname;
      return await cache.match(key) || fetch(request);
    })());
  }
});

self.addEventListener('message', event => {
  const reply=event.ports[0];
  if(event.data==='BUILD')reply?.postMessage({build:app.build,version:app.version});
  if(event.data==='OFFLINE_STATUS')event.waitUntil((async()=>{
    try {
      const cache=(await caches.has(cacheName))?await caches.open(cacheName):undefined;
      const keys=new Set((await cache?.keys()??[]).map(request=>request.url));
      reply?.postMessage({build:app.build,version:app.version,ok:[...staticUrls].every(url=>keys.has(url))});
    } catch { reply?.postMessage({build:app.build,version:app.version,ok:false}); }
  })());
  if(event.data==='ACTIVATE')event.waitUntil((async()=>{
    const tabs=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(client=>client.url.startsWith(scope));
    if(tabs.length!==1||tabs[0].id!==event.source?.id){
      reply?.postMessage({error:'Закройте другие вкладки IRON SPACE и попробуйте снова.'});
      return;
    }
    void self.skipWaiting();
    reply?.postMessage({ok:true});
  })());
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const url=route('./#/notifications');
    const client=(await self.clients.matchAll({type:'window'})).find(tab=>tab.url.startsWith(scope));
    if(client){await client.focus();client.postMessage({type:'OPEN_NOTICES'});}
    else await self.clients.openWindow(url);
  })());
});
