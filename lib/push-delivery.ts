import {profiles,profilesWithRegistrationHistory,readLiveEvents} from './club-store';
import {todayToronto,type EventRegistration} from './club-types';
import {scheduleSkaterIds,type Member} from './member-access';
import {assignedToCoach,isScheduleCoach} from './coach-identity';
import {scheduleCoachProfile} from './coach-profile';
import {homeEventCards} from './event-registration';
import {scheduleInstant} from './schedule-time';
import {recentRuns} from './sync-receipt';
import {pushDB,calendarItems,type Device} from './push-store';
import {allowedTopics,groupChanges,type Change} from './push-policy';
import {sendPush,validateSubscription} from './web-push';

export function closingSoon(window:EventRegistration,zone:string,now:number,today:string){
  if(window.kind!=='public'||!window.closes||window.opens>today)return false;
  if(!window.closesTime)return window.closes===today;
  const time=scheduleInstant(window.closes,window.closesTime,window.timezone||zone);
  return time!==null&&time>now&&time-now<=86400000;
}

// Use a single, complete outbox snapshot, independent of Bell read status and drain batch size.
export async function deliverPush(){
  const db=await pushDB();
  const stats={accepted:0,expired:0,retry:0};
  await db.prepare(`DELETE FROM hsc_push_devices WHERE NOT EXISTS (
    SELECT 1 FROM hsc_members m WHERE m.id=member_id AND m.auth_version=version
    AND (m.status='club-viewer' OR (m.status='active' AND m.role IS NOT NULL)))`).run();
  const {results:devices}=await db.prepare(`SELECT d.*,m.id AS account,m.name,m.role,m.status,m.requested_role,m.auth_version
    FROM hsc_push_devices d JOIN hsc_members m ON m.id=d.member_id AND m.auth_version=d.version
    WHERE d.until_ms<=? ORDER BY d.until_ms`).bind(Date.now()).all<Device & Omit<Member,'id'|'email'>>();
  if(!devices.length)return stats;
  const start=Math.min(...devices.map(d=>d.cursor));
  const {results:changes}=await db.prepare(`SELECT rowid AS seq,skater_id,payload FROM hsc_outbox
    WHERE rowid>? AND kind='official-update' AND state!='cancelled' ORDER BY rowid`).bind(start).all<Change>();
  const end=changes.at(-1)?.seq??start;
  const now=Date.now(),today=todayToronto();
  const runs=await recentRuns(db),last=runs.find(r=>r.finished);
  const notices=devices.some(d=>d.topics.includes('"club"'))?await calendarItems():[];
  const events=devices.some(d=>d.topics.includes('"registration"'))?
    (await readLiveEvents()).map(e=>({...e,needsReview:false})):[];
  const due=events.some(e=>e.registrations?.some(w=>closingSoon(w,e.timezone,now,today)));
  const roster=changes.length||due?await profiles({forSync:true}):[];
  const skaters=due?await profilesWithRegistrationHistory(roster,today):roster;
  const scopes=new Map<string,Set<string>>();
  async function processDevice(device:typeof devices[number]){
    const member:Member={id:device.member_id,email:'',name:device.name,role:device.role,status:device.status,
      requested_role:device.requested_role,auth_version:device.auth_version};
    // Re-evaluate the current account and assignments, including when retrying.
    const selected=JSON.parse(device.topics);
    const topics=allowedTopics(member).filter(t=>selected.includes(t));
    const zh=device.lang==='zh';
    let ids=scopes.get(member.id);
    if(!ids&&(device.cursor<end||due&&topics.includes('registration'))){
      if(isScheduleCoach(member)){
        const {name}=await scheduleCoachProfile(db,member);
        ids=new Set(roster.filter(s=>assignedToCoach(s.coach,name)).map(s=>s.id));
      }else ids=new Set(await scheduleSkaterIds(db,member));
      scopes.set(member.id,ids);
    }
    const scope=ids??new Set<string>();
    const batch=groupChanges(changes.filter(c=>c.seq>device.cursor),scope,topics,device.lang);
    if(topics.includes('registration')&&due&&scope.size){
      for(const {event,windows} of homeEventCards(events,skaters,[...scope],today,now)){
        const closing=windows.find(w=>closingSoon(w,event.timezone,now,today));
        if(closing)batch.push({key:'close:'+event.id+':'+closing.closes,alert:{
          tag:'close:'+event.id,title:event.name.slice(0,130),
          body:(zh?'报名即将截止 · ':'Registration closes soon · ')+[closing.closes,closing.closesTime,closing.timezone||event.timezone].filter(Boolean).join(' ')}});
      }
    }
    if(topics.includes('club'))for(const {key,notice} of notices)
      batch.push({key,alert:{tag:'club:'+notice.id,title:zh?'HSC 俱乐部日历更新':'HSC calendar update',body:notice.start+' · '+notice.title.slice(0,130)}});
    if(topics.includes('failure')&&last&&last.started>=device.enabled&&['failed','partial'].includes(last.outcome))
      batch.push({key:'failure:'+last.started,alert:{tag:'hsc-sync',title:zh?'HSC 同步异常':'HSC sync issue',
        body:zh?'部分赛事资料可能未更新，请检查同步记录。':'Some event data may be out of date. Check the sync report.'}});

    const seen=new Set<string>(JSON.parse(device.seen)),pending=batch.filter(item=>!seen.has(item.key));
    if(!pending.length&&end<=device.cursor)return;
    const lease=crypto.randomUUID();
    const claimed=await db.prepare(`UPDATE hsc_push_devices SET lease=?,until_ms=?
      WHERE id=? AND lease=? AND until_ms<=? AND cursor=? AND version=? AND topics=? AND seen=? AND enabled=?
      AND EXISTS(SELECT 1 FROM hsc_members WHERE id=? AND auth_version=? AND status=? AND role IS ?)`)
      .bind(lease,Date.now()+120000,device.id,device.lease,Date.now(),device.cursor,device.version,device.topics,
        device.seen,device.enabled,member.id,member.auth_version,member.status,member.role).run();
    if(!claimed.meta.changes)return;
    let retry=false;
    if(pending.length){
      const sub=await validateSubscription(JSON.parse(device.subscription));
      for(const item of pending){
        const state=await sendPush(sub,item.alert).catch(()=>'retry');
        if(state==='expired'){
          await db.prepare('DELETE FROM hsc_push_devices WHERE id=? AND lease=?').bind(device.id,lease).run();
          stats.expired++;return;
        }
        if(state!=='accepted'){stats.retry++;retry=true;continue;}
        stats.accepted++;seen.add(item.key);
        const saved=await db.prepare('UPDATE hsc_push_devices SET seen=? WHERE id=? AND lease=?')
          .bind(JSON.stringify([...seen]),device.id,lease).run();
        if(!saved.meta.changes)return;
      }
    }
    const retained=[...seen].filter(k=>!k.startsWith('event:')||retry&&batch.some(item=>item.key===k));
    await db.prepare('UPDATE hsc_push_devices SET seen=?,cursor=?,until_ms=0 WHERE id=? AND lease=?')
      .bind(JSON.stringify(retained.slice(-500)),retry?device.cursor:Math.max(end,device.cursor),device.id,lease).run();
  }
  for(const device of devices){
    try{await processDevice(device);}catch{stats.retry++;}
  }
  return stats;
}
