import {env} from 'cloudflare:workers';
import {buildPushPayload,type PushSubscription} from '@block65/webcrypto-web-push';
import {AccessError,digest} from './member-access';
import type {Alert} from './push-policy';

export function serverKeys():{subject:string;privateKey:string;publicKey:string}{
  const raw=(env as unknown as Record<string,string>).HSC_WEB_PUSH_KEYS;
  if(!raw)throw new AccessError(503,'Push is unavailable.');
  const {publicKey,privateKey}=JSON.parse(raw);
  return {subject:'https://hamiltonskatingclub.memberportal.dev/',publicKey,privateKey};
}
export async function validateSubscription(value:unknown){
  const sub=value as PushSubscription;
  const invalid=new AccessError(400,'Invalid subscription.');
  if(!sub||typeof sub.endpoint!=='string'||sub.endpoint.length>2048)throw invalid;
  let url:URL;
  try{url=new URL(sub.endpoint);}catch{throw invalid;}
  const host=url.hostname;
  if(url.protocol!=='https:'||url.port||url.username||url.password||url.hash||url.pathname==='/'||
     !(host==='fcm.googleapis.com'||host==='updates.push.services.mozilla.com'||
       host==='web.push.apple.com'||host.endsWith('.web.push.apple.com')||host.endsWith('.notify.windows.com')))throw invalid;
  const {p256dh,auth}=sub.keys??{};
  if(typeof p256dh!=='string'||typeof auth!=='string'||!/^B[\w-]{86}$/.test(p256dh)||!/^[-\w]{22}$/.test(auth))throw invalid;
  try{
    const key=Uint8Array.from(atob(p256dh.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    await crypto.subtle.importKey('raw',key,{name:'ECDH',namedCurve:'P-256'},false,[]);
  }catch{throw invalid;}
  return {endpoint:url.href,expirationTime:null,keys:{p256dh,auth}};
}
export async function sendPush(subscription:PushSubscription,data:Alert){
  const topic=(await digest(data.tag)).slice(0,32);
  const payload=await buildPushPayload({data,options:{ttl:3600,topic,urgency:'high'}},subscription,serverKeys());
  const response=await fetch(subscription.endpoint,{...payload,redirect:'error',signal:AbortSignal.timeout(6000)});
  await response.body?.cancel();
  if(response.status===404||response.status===410)return 'expired';
  return response.ok?'accepted':'retry';
}
