// Notifications only. Leave all application navigation and caching to the web app.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('push',event=>{
  let message={};
  try{message=event.data.json()||{};}catch{}
  const testId=/^hsc-test:([a-f0-9-]{36})$/.exec(message.tag)?.[1];
  event.waitUntil(self.registration.showNotification(message.title||'HSC',{
    body:message.body||'HSC update',tag:message.tag||'hsc',icon:'/favicon.svg',
    data:{account:!!testId||message.tag==='hsc-test'}
  }).then(async()=>{
    if(!testId)return;
    // Only the signed-in admin's test gets a receipt. No tracking for club members.
    try{
      await fetch('/api/push',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action:'test-displayed',testId}),signal:AbortSignal.timeout(6000)});
    }catch{/* An offline receipt must never prevent display. */}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const path=event.notification.data?.account?'/?tab=account':'/workspace';
  event.waitUntil(self.clients.openWindow(new URL(path,self.location.origin).href));
});
