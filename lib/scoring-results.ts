import {startingOrderApp,startingCategory} from './starting-order-api.ts';
import {categoryCompatible,groupOf,normalizeName,discoverDocuments} from './official-parser.ts';
import {eligibleEntry,representsHamilton} from './club-representation.ts';
import {isEventScoringSource} from './national-events.ts';
import type {LiveEvent} from './club-types';

type Reader=(url:string,maxBytes?:number)=>Promise<Uint8Array>;
type Segment={segmentId:string;resultsAuthorized?:boolean;resultsVisible?:boolean;segmentStatus?:string};
type Entry={competitorName:string;competitorClub:string;competitorStatus:string;skaterId?:string;skatingCompetitorId?:string;categoryRank:number;score:number};
type Category=Parameters<typeof startingCategory>[0];
type ResultRow={name:string;club:string;status:string;rank:number|null;total:number|null;page:number};
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function scoringHub(event:LiveEvent,html:string){
  const found=[...discoverDocuments(html,event.url),...event.documents].find(doc=>
    /^https:\/\/(?:www\.)?skatingresults\.ca\/(?:on|skatecanada)\/[a-z0-9-]+\/results\/?(?:#.*)?$/i.test(doc.url)&&isEventScoringSource(event,doc.url));
  return found?.url.split('#')[0];
}
export function combinedResults(parts:Entry[][]):ResultRow[]{
  if(!parts.length||parts.some(rows=>!Array.isArray(rows)||rows.length>500))throw Error('官方成绩行格式待核对');
  const all=new Map<string,Entry[]>();
  for(const rows of parts){
    const seen=new Set<string>();
    for(const e of rows){
      const key=e.skaterId||e.skatingCompetitorId||normalizeName(e.competitorName||'');
      if(!key||seen.has(key)||!e.competitorName)throw Error('计分系统选手标识重复或缺失');
      seen.add(key);
      all.set(key,[...(all.get(key)||[]),e]);
    }
  }
  const results:ResultRow[]=[];
  for(const rows of all.values()){
    const first=rows[0],name=first.competitorName.trim(),club=first.competitorClub||'';
    if(rows.some(r=>normalizeName(r.competitorName)!==normalizeName(name)||r.competitorClub!==first.competitorClub))throw Error('分项选手或代表俱乐部不一致');
    if(rows.some(r=>/WITHDRAW|DNS/i.test(r.competitorStatus))){
      results.push({name,club,status:'WD',rank:null,total:null,page:0});continue;
    }
    if(rows.length!==parts.length||rows.some(r=>r.competitorStatus!=='SCORED'||!Number.isFinite(r.score)))continue;
    const ranks=new Set(rows.map(r=>r.categoryRank).filter(v=>Number.isSafeInteger(v)&&v>0));
    if(ranks.size!==1)continue;
    results.push({name,club,status:'result',rank:[...ranks][0],total:rows.reduce((sum,r)=>sum+Math.round(r.score*100),0)/100,page:0});
  }
  return results;
}
export async function scoringCatalog(event:LiveEvent,hub:string,read:Reader,roster:ReadonlyArray<{name:string;id:string;identityPending?:boolean}>=[]){
  const app=startingOrderApp(new TextDecoder().decode(await read(hub)),hub);
  if(!app)throw Error('官方计分系统赛事标识待核对');
  const json=async(path:string)=>JSON.parse(new TextDecoder().decode(await read(app.api+'/'+path,3_000_000)));
  const categories:Category[]=(await json('event/'+app.eventId+'/categories')).Categories;
  if(!Array.isArray(categories)||!categories.length||categories.length>250)throw Error('官方计分类别待核对');
  const focus=event.participants.filter(p=>p.skaterIds.length);
  const other:Array<{category:string;id:string;url:string}>=[];
  const files=categories.flatMap(c=>{
    if(!uuid.test(c.categoryId))throw Error('计分类别标识异常');
    const category=startingCategory(c);
    const file={category,id:c.categoryId,url:hub+'#/cat/'+c.categoryId};
    if(!focus.some(p=>categoryCompatible(p.category,category)&&
      (groupOf(p.category)===null||groupOf(category)===null||groupOf(p.category)===groupOf(category)))){other.push(file);return [];}
    return [file];
  });
  // A revised scoring draw may have no matching entry PDF. Check remaining
  // divisions in bounded batches, including late additions and renamed groups.
  const exceptions=roster.filter(p=>!p.identityPending&&eligibleEntry('',p.id)).map(p=>normalizeName(p.name)).sort();
  const known=new Set([...focus.map(p=>normalizeName(p.name)),...exceptions]);
  const relevant=(row:ResultRow)=>representsHamilton(row.club)||known.has(normalizeName(row.name));
  return {files,other,relevant,exceptions,async rows(id:string){
    const segments:Segment[]=(await json('category/'+id+'/segments')).Segments;
    if(!Array.isArray(segments)||!segments.length||segments.length>6||segments.some(s=>!uuid.test(s.segmentId)))throw Error('计分项目待核对');
    if(segments.some(s=>s.resultsVisible!==true||s.resultsAuthorized!==true||s.segmentStatus!=='COMPLETE'))return null;
    const parts=await Promise.all(segments.map(async s=>(await json('segment/'+s.segmentId+'/entries')).CompetitorEntries as Entry[]));
    return combinedResults(parts);
  }};
}
