import type {LiveEvent,Participant} from './club-types';
import {plain} from './official-parser.ts';

export const skateCanadaCalendar='https://skatecanada.ca/events/event-schedule/';
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const month=monthNames.join('|');
const dateRange=new RegExp(`\\b(${month})\\s+(\\d{1,2})(?:\\s*[-–—]\\s*(?:(${month})\\s+)?(\\d{1,2}))?,?\\s+(20\\d{2})\\b`,'i');
const isoDate=(year:number,monthIndex:number,day:number)=>{
  const date=new Date(Date.UTC(year,monthIndex,day));
  return date.getUTCMonth()===monthIndex?date.toISOString().slice(0,10):'';
};
const monthIndex=(name:string)=>monthNames.findIndex(value=>value.toLowerCase()===name.toLowerCase());
const locations:Record<string,{city:string;venue:string;timezone:string}>={
  '2027-canadian-national-skating-championships':{city:'Mississauga, Ontario',venue:'Mississauga Sports and Entertainment Centre',timezone:'America/Toronto'},
  '2027-skate-canada-trophy':{city:'Dartmouth, Nova Scotia',venue:'RBC Centre',timezone:'America/Halifax'},
};

function nationalEvent(metadata:Pick<LiveEvent,'id'|'name'|'url'|'source'|'start'|'end'|'city'|'venue'|'timezone'>,checkedAt:string):LiveEvent{
  return {...metadata,checkedAt,updateText:'',officialModified:'',documents:[],participants:[],blocks:[],
    entryStatus:'尚未读取名单',scheduleStatus:'尚未读取赛程'};
}

export const eventSlug=(url:string)=>new URL(url).pathname.split('/').filter(Boolean).at(-1);

export function isEventScoringSource(event:Pick<LiveEvent,'source'|'url'>,sourceUrl:string):boolean{
  if(event.source!=='Skate Canada')return true;
  const url=new URL(sourceUrl,event.url);
  if(!/^(?:www\.)?skatingresults\.ca$/i.test(url.hostname))return true;
  const path=url.pathname.match(/^\/skatecanada\/([a-z0-9-]+)\/results\/?$/i);
  return path?.[1]===eventSlug(event.url);
}

export function discardOtherNationalEvents(event:LiveEvent):LiveEvent{
  if(event.source!=='Skate Canada')return event;
  const belongs=(url:string)=>isEventScoringSource(event,url);
  const documents=event.documents.filter(doc=>belongs(doc.url));
  const participants=event.participants.filter(entry=>belongs(entry.sourceUrl));
  const startingOrders=event.startingOrders?.filter(order=>belongs(order.sourceDocumentUrl||order.sourceUrl));
  if(documents.length===event.documents.length&&participants.length===event.participants.length&&startingOrders?.length===event.startingOrders?.length)return event;
  return {...event,documents,participants,startingOrders,
    entryStatus:participants.length?event.entryStatus:'等待本场官方名单',
    startingOrderStatus:startingOrders?.length?event.startingOrderStatus:'等待本场官方出场顺序'};
}

export function skateCanadaEvents(html:string,checkedAt:string):LiveEvent[]{
  const cards=[...html.matchAll(/<img\b[^>]*\balt=["'](20\d{2}[^"']+)["'][^>]*>/gi)];
  const events=new Map<string,LiveEvent>();
  for(const [index,card] of cards.entries()){
    const content=html.slice(card.index!+card[0].length,cards[index+1]?.index??card.index!+12000);
    const link=content.match(/\bhref=["'](https:\/\/(?:www\.)?skatecanada\.ca\/event\/([a-z0-9-]+)\/)["']/i);
    if(!link)continue;
    const name=plain(card[1]),text=plain(content.slice(0,link.index));
    if(!text.includes(name))continue;
    const dates=text.match(dateRange);
    if(!dates)continue;
    const [,startMonth,startDay,endMonth,endDay,year]=dates;
    const first=monthIndex(startMonth),last=endMonth?monthIndex(endMonth):first;
    const start=isoDate(Number(year)-Number(last<first),first,Number(startDay));
    const end=isoDate(Number(year),last,Number(endDay||startDay));
    if(!start||!end||end<start)continue;
    const [,url,slug]=link;
    events.set(slug,nationalEvent({id:`SC-${slug}`,source:'Skate Canada',url,name,start,end,
      ...(locations[slug]??{city:'',venue:'',timezone:''})},checkedAt));
  }
  return [...events.values()];
}

export function canadaWinterGames(checkedAt:string):LiveEvent{
  return nationalEvent({id:'CWG-2027',name:'2027 Canada Winter Games – Figure Skating',
    url:'https://www.jeuxducanada2027.ca/en/sports/patinage-artistique',source:'Canada Games',
    start:'2027-02-27',end:'2027-03-14',city:'Québec, Québec',venue:'Centre de glaces Intact Assurance',
    timezone:'America/Toronto'},checkedAt);
}

export function mergeNationalEvents(ontario:LiveEvent[],national:LiveEvent[]):LiveEvent[]{
  const slugs=new Map(national.filter(event=>event.source==='Skate Canada').map(event=>[eventSlug(event.url),event]));
  const combined=ontario.map(event=>{
    const source=slugs.get(eventSlug(event.url));
    if(!source)return event;
    slugs.delete(eventSlug(event.url));
    return {...event,...source,id:event.id,venue:source.venue||event.venue,city:source.city||event.city,timezone:source.timezone||event.timezone};
  });
  return [...combined,...slugs.values(),...national.filter(event=>event.source==='Canada Games')];
}

export function teamOntarioAnnouncement(posts:unknown,year:string){
  if(!Array.isArray(posts))throw Error('Team Ontario 公告目录格式待核对');
  const title=new RegExp(`^(?:Team Ontario\\s*[-–—:]\\s*${year} Canada Winter Games|${year} Canada Winter Games\\s*[-–—:]\\s*Team Ontario)(?:\\s+(?:Roster|Athletes))?$`,'i');
  return posts.find(post=>post?.subtype==='post'&&Number.isSafeInteger(post.id)&&title.test(plain(String(post.title??'')))&&
    /^https:\/\/(?:www\.)?skateontario\.org\/[a-z0-9-]+\/$/i.test(String(post.url??''))) as {id:number;url:string}|undefined;
}

export function teamOntarioEntries(html:string,sourceUrl:string):Participant[]{
  const categoryPattern=/^(?:(?:Pre[- ]?Novice|Novice|Junior|Senior) (?:Women|Men|Ice Dance|Pairs?)|Special Olympics(?: (?:Women|Men))?)$/i;
  const entries:Participant[]=[];
  const sections=html.matchAll(/<(p|h[2-6])\b[^>]*>\s*((?:(?!<\/(?:p|h[2-6])>)[\s\S])*?)<\/\1>\s*<ul\b[^>]*>([\s\S]*?)<\/ul>/gi);
  for(const section of sections){
    const category=plain(section[2]);
    if(!categoryPattern.test(category))continue;
    for(const item of section[3].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)){
      const text=plain(item[1]);
      if(/^(?:Alternate|Reserve|Withdrawn)s?\b/i.test(text))continue;
      const [names,club]=text.split(/\s+[-–—]\s+/,2);
      if(!names||!club)throw Error('Team Ontario 选手或俱乐部字段待核对');
      const name=names.replace(/\s+&\s+/g,' / ');
      entries.push({id:category+'|'+name,name,category,club,section:'ON',skaterIds:[],matchStatus:'其他参赛者',sourceUrl});
    }
  }
  return entries;
}
