// Notifications only. Leave all application navigation and caching to the web app.
self.addEventListener('push',event=>{
  let message={};
  try{message=event.data.json()||{};}catch{}
  event.waitUntil(self.registration.showNotification(message.title||'HSC',{
    body:message.body||'HSC update',tag:message.tag||'hsc',icon:'/favicon.svg',
    data:{account:message.tag==='hsc-test'}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const path=event.notification.data?.account?'/?tab=account':'/workspace';
  event.waitUntil(self.clients.openWindow(new URL(path,self.location.origin).href));
});
