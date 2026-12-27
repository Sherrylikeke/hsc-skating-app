import {AccessError,rateLimit,requireRole,type Member} from './member-access';
import {groupChanges,type Language} from './push-policy';
import type {Device} from './push-store';
import {sendPush,validateSubscription} from './web-push';

// The device id is a digest. Never expose subscription URLs or browser keys.
const ownDevices=`FROM hsc_push_devices d JOIN hsc_members m ON m.id=d.member_id
  WHERE d.member_id=? AND d.version=? AND m.auth_version=d.version
    AND m.role='admin' AND m.status='active'`;
export async function adminDevices(db:D1Database,member:Member){
  requireRole(member,'admin');
  const {results}=await db.prepare('SELECT d.id,d.enabled,d.subscription '+ownDevices+' ORDER BY d.enabled DESC')
    .bind(member.id,member.auth_version).all<Pick<Device,'id'|'enabled'|'subscription'>>();
  return results.map(({id,enabled,subscription})=>{
    const host=new URL(JSON.parse(subscription).endpoint).hostname;
    const service=host==='fcm.googleapis.com'?'Chrome / Android':host.endsWith('push.apple.com')?'Apple':
      host.endsWith('mozilla.com')?'Firefox':host.endsWith('windows.com')?'Windows':'Web Push';
    return {id,enabled,service};
  });
}

// Render a fictional change in memory, without touching the competition outbox or Bell.
export function adminPreview(lang:Language,testId:string){
  const code=testId.slice(0,6).toUpperCase();
  const payload=JSON.stringify({
    eventId:'demo',eventName:lang==='zh'?'[测试 '+code+'] HSC Winter Classic':'[TEST '+code+'] HSC Winter Classic',
    skaterName:'Jamie Chen',scheduleChanged:true,
    changedSessions:[{date:'2027-01-16',start:'14:30',end:'15:05',rink:'Pad A',category:'STAR 5'}]
  });
  const [{alert}]=groupChanges([{seq:1,skater_id:'demo',payload}],new Set(['demo']),['schedule'],lang);
  return {...alert,tag:'hsc-test:'+testId};
}

// One short-lived diagnostic per device. Never store a notification body or subscription here.
async function ensureTests(db:D1Database){
  await db.prepare(`CREATE TABLE IF NOT EXISTS hsc_push_tests (
    test_id TEXT PRIMARY KEY,device_id TEXT NOT NULL UNIQUE REFERENCES hsc_push_devices(id) ON DELETE CASCADE,
    expires INTEGER NOT NULL,displayed INTEGER NOT NULL DEFAULT 0
  )`).run();
}

export async function testReceipt(db:D1Database,member:Member,testId:unknown,displayed:boolean){
  requireRole(member,'admin');
  if(typeof testId!=='string'||!/^[a-f0-9-]{36}$/.test(testId))throw new AccessError(400,'Invalid test.');
  await ensureTests(db);
  const where=' WHERE test_id=? AND expires>? AND device_id IN (SELECT d.id '+ownDevices+')';
  const args=[testId,Date.now(),member.id,member.auth_version];
  if(displayed)await db.prepare('UPDATE hsc_push_tests SET displayed=1'+where).bind(...args).run();
  const row=await db.prepare('SELECT displayed FROM hsc_push_tests'+where).bind(...args).first<{displayed:number}>();
  if(!row)throw new AccessError(404,'Test not found.');
  return {displayed:!!row.displayed};
}

export async function adminTest(db:D1Database,member:Member,id:unknown){
  requireRole(member,'admin');
  if(typeof id!=='string'||!/^[0-9a-f]{64}$/.test(id))throw new AccessError(400,'Choose one of your devices.');
  const device=await db.prepare('SELECT d.* '+ownDevices+' AND d.id=?')
    .bind(member.id,member.auth_version,id).first<Device>();
  if(!device)throw new AccessError(404,'Device not found.');
  await rateLimit(db,'push-test:'+member.id,3,60000);
  const subscription=await validateSubscription(JSON.parse(device.subscription));
  const testId=crypto.randomUUID();
  await ensureTests(db);
  await db.prepare('DELETE FROM hsc_push_tests WHERE expires<=?').bind(Date.now()).run();
  await db.prepare('INSERT OR REPLACE INTO hsc_push_tests(test_id,device_id,expires) VALUES(?,?,?)')
    .bind(testId,id,Date.now()+3600000).run();
  const state=await sendPush(subscription,adminPreview(device.lang,testId));
  if(state==='expired'){
    await db.prepare('DELETE FROM hsc_push_devices WHERE id=? AND member_id=? AND version=? AND enabled=?')
      .bind(id,member.id,member.auth_version,device.enabled).run();
    throw new AccessError(410,'Subscription expired.');
  }
  if(state!=='accepted')throw new AccessError(503,'Push service unavailable.');
  return {accepted:true,testId};
}
