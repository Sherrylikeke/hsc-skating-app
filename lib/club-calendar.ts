import type {ClubEvent,ClubSkater} from './club-types';

export type Notice={
  id:string;
  kind:'test'|'show'|'other';
  title:string;
  start:string;
  end:string;
  time:string;
  location:string;
  details:string;
};

function validDay(value:string){
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0,10)===value;
}

export function parseNotice(value:Partial<Notice>):Notice|null{
  if(!value || !['test','show','other'].includes(value.kind||'')) return null;
  const clean=(v:unknown)=>typeof v==='string'?v.trim():'';
  const title=clean(value.title), start=clean(value.start), end=clean(value.end)||start;
  const time=clean(value.time), location=clean(value.location), details=clean(value.details);
  if(!title || title.length>100 || location.length>120 || details.length>500) return null;
  if(!validDay(start)||!validDay(end)||end<start) return null;
  if(time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  return {id:clean(value.id),kind:value.kind!,title,start,end,time,location,details};
}

// Club-confirmed participation pending the official individual entry list.
export function pendingTrophy(event:Pick<ClubEvent,'id'|'start'|'participants'>){
  return event.id==='SC-2027-skate-canada-trophy'&&event.start==='2027-02-03'&&!event.participants.length;
}

export function clubAgenda(events:ClubEvent[],skaters:ClubSkater[],notices:Notice[],today:string){
  const roster=new Set(skaters.filter(s=>!s.archived).map(s=>s.id));
  const competitions=events.filter(event=>pendingTrophy(event)||
    event.participants.some(row=>row.skaterIds.some(id=>roster.has(id)) ||
      (/synchro/i.test(row.category) && /^hamilton (?:s\s*c|skating club)$/i.test((row.club||'').replace(/\./g,'').trim()))) ||
    event.startingOrders?.some(row=>row.skaterIds.some(id=>roster.has(id)))
  ).map(event=>({
    id:event.id,kind:'competition' as const,pending:pendingTrophy(event),title:event.name,start:event.start,end:event.end||event.start,
    location:event.venue||event.city,time:'',details:''
  }));
  return [...notices,...competitions].filter(item=>item.start && item.end>=today)
    .sort((a,b)=>a.start.localeCompare(b.start)||a.time.localeCompare(b.time)||a.title.localeCompare(b.title));
}

export function calendarWeeks(month:string){
  const first=new Date(month+'-01T00:00:00Z');
  const offset=first.getUTCDay();
  const last=new Date(first);
  last.setUTCMonth(first.getUTCMonth()+1,0);
  const days=last.getUTCDate();
  return Array.from({length:Math.ceil((offset+days)/7)*7},(_,index)=>{
    const number=index-offset+1;
    return number<1||number>days?'':month+'-'+String(number).padStart(2,'0');
  });
}

export function shiftMonth(month:string,step:number){
  const date=new Date(month+'-01T00:00:00Z');
  date.setUTCMonth(date.getUTCMonth()+step);
  return date.toISOString().slice(0,7);
}
