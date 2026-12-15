import type {LiveEvent} from './club-types.ts';
import {outboxStatement} from './member-messages.ts';
import {nowISO} from './member-access.ts';
import {announcedStartingOrders,officialSkaterOrders,officialUpdate} from './official-updates.ts';
import {categoryCompatible,groupOf} from './official-parser.ts';
import {discardOtherNationalEvents} from './national-events.ts';

export function officialSnapshot(event: LiveEvent | null, skaterId: string) {
  if (!event) return null;
  const entries = event.participants.filter(row => row.skaterIds.includes(skaterId)).map(row => ({name: row.name, category: row.category, club: row.club})).sort((first, second) => JSON.stringify(first).localeCompare(JSON.stringify(second)));
  const orders = officialSkaterOrders(event,skaterId);
  if (!entries.length && !orders.length) return null;
  const blocks = event.blocks.filter(block => {
    return entries.some(entry=>categoryCompatible(entry.category,block.category)&&(groupOf(entry.category)===null||block.group==null||groupOf(entry.category)===block.group||new RegExp('\\bGROUPS?\\s*\\d+\\s*(?:&|AND)\\s*'+groupOf(entry.category)+'\\b','i').test(block.category)));
  }).map(block => ({date: block.date, start: block.start, end: block.end, rink: block.rink, category: block.category, activity: block.activity})).sort((first, second) => JSON.stringify(first).localeCompare(JSON.stringify(second)));
  return {event: event.name, start: event.start, end: event.end, venue: event.venue, timezone: event.timezone, officialNotice: event.updateText, startingOrdersPublished:announcedStartingOrders(event), entries, blocks, orders};
}
export function eventWriteStatements(database: D1Database, event: LiveEvent, previous: LiveEvent | null) {
  const time = nowISO();
  const statements = [database.prepare('INSERT INTO live_events (id,payload,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at').bind(event.id, JSON.stringify(event), time)];
  const documents = event.documents.flatMap(document => [document, ...(document.entryFiles || [])]).filter(document => document.hash && !document.error);
  const interim=event.savedInterimEntry;
  if(interim?.hash&&!interim.error&&!documents.some(document=>document.url===interim.url))documents.push(interim);
  for (const document of documents) statements.push(database.prepare('INSERT INTO source_revisions (id,event_id,kind,url,hash,checked_at) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(`${event.id}|${document.kind}|${document.url}|${document.hash}`, event.id, document.kind, document.url, document.hash!, document.checkedAt || time));
  const lastValid=previous&&discardOtherNationalEvents(previous);
  const skaterIds=(value:LiveEvent|null)=>[...(value?.participants||[]),...(value?.startingOrders||[])].flatMap(row=>row.skaterIds);
  const ids=new Set([...skaterIds(lastValid),...skaterIds(event)]);
  if(lastValid!==previous){
    const excluded=[...new Set(skaterIds(previous))].filter(id=>!ids.has(id));
    if(excluded.length){
      const changes='SELECT id FROM hsc_changes WHERE event_id=? AND skater_id IN (SELECT value FROM json_each(?))';
      const scope=[event.id,JSON.stringify(excluded)];
      statements.push(database.prepare(`UPDATE hsc_outbox SET state='cancelled',lease_until=NULL WHERE kind IN ('schedule','official-update') AND state IN ('pending','processing') AND subject_id IN (${changes})`).bind(...scope));
      statements.push(database.prepare(`DELETE FROM hsc_notifications WHERE kind IN ('schedule','official-update') AND subject_id IN (${changes})`).bind(...scope));
    }
  }
  for (const skaterId of ids) {
    const before = officialSnapshot(lastValid, skaterId), after = officialSnapshot(event, skaterId);
    if (JSON.stringify(before) === JSON.stringify(after)) continue;
    const id = crypto.randomUUID();
    const payload = {changeId:id,eventId: event.id, eventName: event.name, before, after, action: !before ? '新增官方安排' : !after ? '已从官方名单移除，请核对' : '官方安排有实质修订', source: event.url, documents: documents.map(document => ({url: document.url, hash: document.hash, checkedAt: document.checkedAt})), checkedAt: event.detailCheckedAt || event.checkedAt || time};
    statements.push(database.prepare('INSERT INTO hsc_changes (id,event_id,skater_id,payload,created_at) VALUES (?,?,?,?,?)').bind(id, event.id, skaterId, JSON.stringify(payload), time));
    statements.push(outboxStatement(database, {id: `schedule|${id}`, kind: 'schedule', subjectId: id, skaterId, payload}));
    statements.push(outboxStatement(database,{id:`updates|${id}`,kind:'official-update',subjectId:id,skaterId,payload:officialUpdate(event,lastValid,skaterId,id)}));
  }
  return statements;
}
