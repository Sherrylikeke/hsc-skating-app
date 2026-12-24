import type {ClubSkater,LiveEvent,Participant} from './club-types.ts';
import {normalizeName} from './official-parser.ts';

// Owner-approved training exceptions. Match stable profile IDs, never a whole outside club.
const exceptions=new Set(['HSC-204DE99B86','HSC-NEW-37675a81-3b40-4802-87b0-bba71ff3b0f4']);

export function representsHamilton(club:string){
  return /^hamilton (?:s\s*c|skating club)$/.test(normalizeName(club||'').replace(/\./g,'').replace(/,?\s+on$/,'').trim());
}

export function eligibleEntry(club:string,id:string){
  return exceptions.has(id)||representsHamilton(club);
}

export function memberClubs(row:Pick<Participant,'name'|'club'>){
  const names=row.name.split(/\s*\/\s*/);
  const clubs=(row.club||'').split(/\s*\/\s*/);
  return names.map((name,i)=>({name:normalizeName(name),club:clubs.length===1?clubs[0]:clubs.length===names.length?clubs[i]:''}));
}

export function filterEventRoster(event:LiveEvent,roster:ClubSkater[]=[]):LiveEvent{
  const eligible=new Set<string>();
  const participants=event.participants.map(row=>{
    const skaterIds=row.skaterIds.filter(id=>{
      if(eligibleEntry(row.club,id))return true;
      if(!row.club?.includes('/'))return false;
      const skater=roster.find(candidate=>candidate.id===id);
      return !!skater && memberClubs(row).some(person=>person.name===normalizeName(skater.name)&&representsHamilton(person.club));
    });
    for(const id of skaterIds)eligible.add(id);
    return skaterIds.length===row.skaterIds.length?row:{...row,skaterIds,matchStatus:skaterIds.length?row.matchStatus:'其他参赛者'};
  });
  const startingOrders=event.startingOrders?.map(row=>({...row,
    skaterIds:row.skaterIds.filter(id=>eligible.has(id)||exceptions.has(id))
  }));
  return {...event,participants,startingOrders};
}

export function visibleRoster(skaters:ClubSkater[],events:LiveEvent[]){
  const ambiguous=new Set<string>();
  const known=new Set<string>();
  for(const skater of skaters){
    const key=normalizeName(skater.name);
    if(known.has(key))ambiguous.add(key);
    known.add(key);
  }
  const latest=new Map<string,{start:string;home:boolean}>();
  for(const event of events){
    for(const row of event.participants){
      if(!row.club||!event.start)continue;
      for(const {name,club} of memberClubs(row)){
        if(!known.has(name)||ambiguous.has(name)||!club||/^(?:tbc|unknown|n\/a|on|mb|qc|can)$/i.test(club))continue;
        const old=latest.get(name);
        const home=representsHamilton(club);
        if(!old||old.start<event.start||(old.start===event.start&&home))latest.set(name,{start:event.start,home});
      }
    }
  }
  return skaters.filter(skater=>skater.archived||exceptions.has(skater.id)||latest.get(normalizeName(skater.name))?.home!==false);
}
