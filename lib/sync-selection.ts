import {entryDocumentFor,eventLinkSignature,isInterimEntry} from './event-document-sync.ts';
import {ENTRY_PDF_VERSION,type LiveEvent,type OfficialDocument} from './club-types.ts';
import {hasPendingClubDraw} from './starting-order-selection.ts';
type Event={id:string;name:string;start:string;end?:string;source?:LiveEvent['source'];detailCheckedAt?:string;detailLinksSignature?:string;detailError?:string;documents?:OfficialDocument[];savedInterimEntry?:OfficialDocument;participants?:Array<{skaterIds:string[];sourceUrl?:string;category?:string}>;offeredCategories?:string[];registrations?:Array<{opens:string;closes?:string;opensTime?:string;closesTime?:string}>};
export function retainOngoingEvents<T extends Pick<Event,'id'|'start'|'end'>>(incoming:T[],saved:Iterable<T>,today:string):T[]{
  const current=incoming.filter(event=>(event.end||event.start)>=today);
  const known=new Set(incoming.map(event=>event.id));
  return [...current,...Array.from(saved).filter(event=>event.start<today&&!!event.end&&event.end>=today&&!known.has(event.id))];
}
// Two imminent events stay frequent; the last slot prevents other nearby levels from starving.
export function selectDetailEvents<T extends Event>(events:T[],today:string,now?:number):T[]{
  const cutoff=new Date(today+'T12:00:00Z');cutoff.setUTCDate(cutoff.getUTCDate()+183);
  const available=events.filter(event=>(event.end||event.start)>=today&&event.start<=cutoff.toISOString().slice(0,10)).sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id));
  const nextWeek=new Date(today+'T12:00:00Z');nextWeek.setUTCDate(nextWeek.getUTCDate()+7);
  const due=(event:Event)=>{
    // Reserve the rotating slot for incomplete registration metadata when a phase
    // is opening soon/already open. An attempted event cools down until tomorrow.
    if(event.detailCheckedAt?.slice(0,10)===today)return false;
    const windows=event.registrations||[];
    return windows.some(window=>window.opens<=nextWeek.toISOString().slice(0,10)&&(window.closes||window.opens)>=today)&&(!event.offeredCategories?.length||windows.some(window=>!window.opensTime||window.closes&&!window.closesTime));
  };
  const oldest=(a:Event,b:Event)=>(a.detailCheckedAt||'').localeCompare(b.detailCheckedAt||'')||a.start.localeCompare(b.start)||a.id.localeCompare(b.id);
  const inProgress=available.filter(event=>event.start<=today&&event.participants?.some(entry=>entry.skaterIds.length)).sort(oldest).slice(0,2);
  const nationalDue=available.filter(event=>event.source&&event.source!=='Skate Ontario'&&
    (!event.detailCheckedAt||now!==undefined&&now-Date.parse(event.detailCheckedAt)>=6*60*60_000)).sort(oldest)[0];
  const select=(candidates:T[])=>[...new Set([...inProgress,...(nationalDue?[nationalDue]:[]),...candidates])].slice(0,3);
  const newInterim=available.filter(event=>{
    const entry=entryDocumentFor({documents:event.documents||[],savedInterimEntry:event.savedInterimEntry,participants:event.participants||[]});
    return entry&&isInterimEntry(entry)&&!entry.attemptedAt&&!entry.checkedAt;
  });
  // Published/revised documents and unfinished imports must reach the parser,
  // even while nearer competitions are being checked every hour.
  const drawDue=available.filter(event=>hasPendingClubDraw(event.documents||[],event.participants||[])&&
    (!now||!event.detailCheckedAt||now-Date.parse(event.detailCheckedAt)>=45*60_000||
      event.documents?.some(doc=>doc.kind==='start-order'&&!doc.sourceDirectoryUrl&&!doc.attemptedAt&&!doc.checkedAt)));
  const actionable=available.filter(event=>event.documents?.some(d=>d.kind==='entries'||d.kind==='schedule')&&
    (!now||!event.detailCheckedAt||now-Date.parse(event.detailCheckedAt)>=45*60_000)&&
    (event.detailLinksSignature!==eventLinkSignature({documents:event.documents})||event.detailError==='官网页面有修订，名单与赛程等待复核'||event.documents.some(d=>d.error)));
  const urgentDraw=drawDue.sort(oldest)[0];
  const pendingEntry=actionable.filter(event=>{
    const entry=entryDocumentFor({documents:event.documents||[],savedInterimEntry:event.savedInterimEntry,participants:event.participants||[]});
    if(!entry)return false;
    if(event.detailLinksSignature!==eventLinkSignature({documents:event.documents||[]}))return true;
    if(entry.entryFiles?.some(file=>!file.removedFromDirectory&&!file.checkedAt&&!file.error))return true;
    return Boolean(isInterimEntry(entry)&&(entry.parserVersion!==ENTRY_PDF_VERSION||entry.error)&&
      (!now||!entry.attemptedAt||now-Date.parse(entry.attemptedAt)>=8*60*60_000));
  }).sort(oldest)[0];
  if(newInterim.length||pendingEntry)return select([...(urgentDraw?[urgentDraw]:[]),...newInterim,...(pendingEntry?[pendingEntry]:[]),...available]);
  const urgent=urgentDraw??actionable.sort((a,b)=>Number(!!b.participants?.some(p=>p.skaterIds.length))-Number(!!a.participants?.some(p=>p.skaterIds.length))||oldest(a,b))[0];
  if(urgent){const rest=available.filter(event=>event.id!==urgent.id),near=rest[0];return select([urgent,...(near?[near]:[]),...rest.filter(event=>event.id!==near?.id).sort(oldest)]);}
  const fixed=available.slice(0,2),others=available.slice(2).sort((a,b)=>Number(due(b))-Number(due(a))||oldest(a,b));
  return select([...fixed,...others]);
}

/** Preserve the existing rotation while reserving work for club competitions.
 * Re-check unchanged URLs, since organizers often replace files in place. */
export function hourlyDetails<T extends Event>(events:T[],today:string,now:number){
  const primary=selectDetailEvents(events,today,now);
  const cutoff=new Date(today+'T12:00:00Z');
  cutoff.setUTCDate(cutoff.getUTCDate()+45);
  const watched=events.filter(e=>(e.end||e.start)>=today&&e.start<=cutoff.toISOString().slice(0,10)&&
    e.participants?.some(p=>p.skaterIds.length)&&(!e.detailCheckedAt||now-Date.parse(e.detailCheckedAt)>40*60_000))
    .sort((a,b)=>Number(b.start<=today)-Number(a.start<=today)||
      (a.detailCheckedAt||'').localeCompare(b.detailCheckedAt||'')||a.start.localeCompare(b.start));
  return [...new Set([...primary,...watched])].slice(0,8);
}
