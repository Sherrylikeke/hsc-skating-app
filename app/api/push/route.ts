import {requestMember} from '../../../lib/member-runtime';
import {AccessError,bodyJSON,digest,failure,json,nowISO,rateLimit} from '../../../lib/member-access';
import {isScheduleCoach} from '../../../lib/coach-identity';
import {allowedTopics} from '../../../lib/push-policy';
import {pushDB,calendarItems,type Device,type Preferences} from '../../../lib/push-store';
import {validateSubscription,serverKeys,sendPush} from '../../../lib/web-push';

export async function POST(request:Request){
  try{
    const member=await requestMember(request),body=await bodyJSON(request);
    const database=await pushDB(),allowed=allowedTopics(member),coach=isScheduleCoach(member);
    const lang=body.lang==='zh'?'zh':'en';
    const sub=body.subscription?await validateSubscription(body.subscription):null;
    const id=sub?await digest(sub.endpoint):'';
    const current=id?await database.prepare('SELECT * FROM hsc_push_devices WHERE id=? AND member_id=? AND version=?')
      .bind(id,member.id,member.auth_version).first<Device>():null;
    const active=current&&current.subscription===JSON.stringify(sub);
    function status(enabled:boolean,selected:unknown=allowed){
      const topics=allowed.filter(t=>Array.isArray(selected)&&selected.includes(t));
      return json({enabled,allowed,topics,coach,publicKey:serverKeys().publicKey} satisfies Preferences);
    }
    if(body.action==='status')return status(!!active,active?JSON.parse(current.topics):allowed);
    if(!sub)throw new AccessError(400,'Missing subscription.');
    const remove=()=>database.prepare('DELETE FROM hsc_push_devices WHERE id=? AND member_id=?').bind(id,member.id).run();
    if(body.action==='disable'){await remove();return json({ok:true});}
    if(body.action==='test'){
      if(!active)throw new AccessError(409,'Enable notifications on this device first.');
      await rateLimit(database,'push-test:'+member.id,3,60000);
      const result=await sendPush(sub,{tag:'hsc-test',title:'HSC',body:lang==='zh'?'测试成功，这台设备可以接收推送。':'Test received. Notifications are working on this device.'});
      if(result==='expired'){await remove();throw new AccessError(410,'Subscription expired.');}
      if(result!=='accepted')throw new AccessError(503,'Push service unavailable.');
      return json({accepted:true});
    }
    if(body.action!=='save'||!Array.isArray(body.topics))throw new AccessError(400,'Invalid action.');
    await rateLimit(database,'push-save:'+member.id,30,60000);
    serverKeys();
    const selected=body.topics,topics=allowed.filter(t=>selected.includes(t));
    if(!topics.length)throw new AccessError(400,'Choose an update type.');
    const seen=new Set<string>(current?JSON.parse(current.seen):[]);
    if(topics.includes('club')&&(!current||!JSON.parse(current.topics).includes('club')))
      for(const item of await calendarItems())seen.add(item.key);
    // New or re-authorized subscriptions start at the current Bell high-water mark.
    const saved=await database.prepare(`INSERT INTO hsc_push_devices
      (id,member_id,version,subscription,topics,lang,cursor,enabled,seen)
      VALUES (?,?,?,?,?,?,(SELECT COALESCE(MAX(rowid),0) FROM hsc_outbox),?,?)
      ON CONFLICT(id) DO UPDATE SET subscription=excluded.subscription,version=excluded.version,
        topics=excluded.topics,lang=excluded.lang,lease='',until_ms=0,
        cursor=CASE WHEN version=excluded.version THEN cursor ELSE excluded.cursor END,
        enabled=CASE WHEN version=excluded.version THEN enabled ELSE excluded.enabled END,seen=excluded.seen
      WHERE member_id=excluded.member_id RETURNING id`)
      .bind(id,member.id,member.auth_version,JSON.stringify(sub),JSON.stringify(topics),lang,nowISO(),JSON.stringify([...seen])).first();
    if(!saved)throw new AccessError(409,'Renew subscription on this device.');
    return status(true,topics);
  }catch(error){return failure(error);}
}
