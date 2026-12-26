import {categoryCompatible,categoryKey,groupOf,normalizeName} from './official-parser.ts';
import {programOf} from './starting-order.ts';
import type {StartingOrder,Participant} from './club-types';
type Roster=Array<{id:string;name:string;identityPending?:boolean}>;
type ReadBytes=(url:string,maxBytes?:number)=>Promise<Uint8Array>;
type ApiCategory={categoryId:string;categoryDescription?:string;categoryGivenName?:string;categoryName?:string;disciplineName?:string;categoryLabels?:Array<{categoryLabelDefinition?:{categoryLabelDefinitionName?:string}}>;skatingcategorydefinitions?:{name?:string}};
type ApiSegment={segmentId:string;segmentName:string;patternDance?:string;warmUpTime?:number;warmUpGroupMaxSize?:number;performanceOrder?:number;resultsAuthorized?:boolean;resultsVisible?:boolean;segmentStatus?:string};
type ApiEntry=Record<string,unknown>;
const positiveInteger=(value:unknown):value is number=>typeof value==='number'&&Number.isSafeInteger(value)&&value>0;
const withdrawn=(entry:ApiEntry)=>/WITHDRAW|DNS|DISQUAL/i.test(String(entry.competitorStatus||''));
function apiEntries(payload:unknown){
  const entries=(payload as {CompetitorEntries?:ApiEntry[]})?.CompetitorEntries;
  if(!Array.isArray(entries)||entries.length>500)throw Error('官方出场接口格式待核对');
  return entries;
}
const uuid=(value:unknown)=>typeof value==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
export function startingOrderApp(html:string,url:string){
  const origin=new URL(url);if(origin.protocol!=='https:'||!['skatingresults.ca','www.skatingresults.ca'].includes(origin.hostname))return null;
  const id=html.match(/\b(?:var|const|let)\s+EVENT_ID\s*=\s*["']([^"']+)["']/)?.[1];
  const api=html.match(/\b(?:var|const|let)\s+API\s*=\s*["']([^"']+)["']/)?.[1];
  return uuid(id)&&api==='/api/results'?{eventId:id!,api:origin.origin+api}:null;
}
export function startingCategory(category:ApiCategory){
  let label=category.categoryDescription||category.categoryGivenName||category.skatingcategorydefinitions?.name||'';
  if((category.disciplineName==='Singles'||category.disciplineName==='Free Skating')&&!categoryKey(label)){
    const divisions=new Set(category.categoryLabels?.map(item=>item.categoryLabelDefinition?.categoryLabelDefinitionName).filter(name=>name==='Men'||name==='Women'));
    if(divisions.size===1)label+=' '+[...divisions][0];
  }
  if(!categoryKey(label)&&category.disciplineName)label+=' '+category.disciplineName;
  if(category.categoryName&&normalizeName(category.categoryName)!==normalizeName(label))label+=' · '+category.categoryName;
  return label.trim();
}
export function parseApiStartingOrder(payload:unknown,category:string,segment:ApiSegment,documentUrl:string,roster:Roster):StartingOrder[]{
  const entries=apiEntries(payload);
  const fullCategory=category+' - '+segment.segmentName+(segment.patternDance?' - '+segment.patternDance:'');
  const warmupSeconds=segment.warmUpTime;
  const timing=typeof warmupSeconds==='number'&&Number.isSafeInteger(warmupSeconds)&&warmupSeconds>0?{warmupSeconds}:{};
  const active=entries.filter(entry=>!withdrawn(entry));
  const numbered=entries.map(entry=>entry.sortOrder).filter(positiveInteger);
  const complete=active.length>0&&active.every(entry=>positiveInteger(entry.sortOrder)&&typeof entry.competitorName==='string'&&entry.competitorName.trim())&&
    new Set(numbered).size===numbered.length&&Math.max(...numbered)===numbered.length;
  const draw=complete?{drawComplete:true,withdrawnCount:entries.length-active.length,
    withdrawnStartNumbers:entries.filter(withdrawn).map(entry=>entry.sortOrder).filter(positiveInteger)}:{};
  return entries.flatMap(entry=>{
    const number=entry.sortOrder;if(!positiveInteger(number)||withdrawn(entry))return [];
    const name=String(entry.competitorName||'').trim();if(!name)return [];
    const skaterIds=name.split(/\s*\/\s*/).flatMap(part=>{const matches=roster.filter(s=>!s.identityPending&&normalizeName(s.name)===normalizeName(part));return matches.length===1?[matches[0].id]:[];});
    const warmup=entry.warmUpGroup;
    return [{id:documentUrl+'|'+segment.segmentId+'|'+name,name,category:fullCategory,program:programOf(fullCategory),startNumber:number,warmupGroup:positiveInteger(warmup)?warmup:null,...timing,...draw,individualTime:null,sourceUrl:documentUrl.split('#')[0]+'#/seg/'+segment.segmentId+'/start',sourceDocumentUrl:documentUrl,sourceSegmentId:segment.segmentId,page:0,skaterIds}];
  });
}

export function nationalEntryRows(payload:unknown,category:string,sourceUrl:string,roster:Roster):Participant[]{
  const names=new Map<string,string[]>();
  for(const skater of roster){
    if(skater.identityPending)continue;
    const key=normalizeName(skater.name);
    names.set(key,[...(names.get(key)||[]),skater.id]);
  }
  return apiEntries(payload).flatMap(entry=>{
    const name=typeof entry.competitorName==='string'?entry.competitorName.trim():'';
    if(!name||withdrawn(entry))return [];
    const club=typeof entry.competitorClub==='string'?entry.competitorClub.trim():'';
    const section=typeof entry.competitorSection==='string'?entry.competitorSection.trim():'';
    const skaterIds=[...new Set(name.split(/\s*\/\s*/).flatMap(person=>{
      const ids=names.get(normalizeName(person))||[];
      return ids.length===1?ids:[];
    }))];
    return [{id:category+'|'+normalizeName(name),name,category,club,section,skaterIds,sourceUrl,
      matchStatus:skaterIds.length?'官方名单同名匹配，身份待核对':'其他参赛者'}];
  });
}

export async function importNationalEntries(html:string,url:string,roster:Roster,read:ReadBytes){
  const app=startingOrderApp(html,url);
  if(!app)return null;
  const json=async(path:string)=>JSON.parse(new TextDecoder().decode(await read(app.api+'/'+path,3_000_000)));
  const categories=(await json('event/'+app.eventId+'/categories')).Categories as ApiCategory[];
  if(!Array.isArray(categories)||categories.length>40)throw Error('全国赛事类别接口格式待核对');
  const eligible=categories.filter(category=>uuid(category.categoryId)&&/^(?:Singles|Pairs|Ice Dance|Solo Dance)$/i.test(category.disciplineName||''));
  if(eligible.length>18)throw Error('全国赛事报名类别超过本轮读取范围');
  const participants:Participant[]=[],errors:string[]=[];
  for(const category of eligible){
    const label=startingCategory(category);
    try{
      const segments=(await json('category/'+category.categoryId+'/segments')).Segments as ApiSegment[];
      if(!Array.isArray(segments)||segments.length>4)throw Error('项目接口格式待核对');
      const first=segments.find(segment=>uuid(segment.segmentId)&&segment.performanceOrder===1)??segments[0];
      if(first&&uuid(first.segmentId))participants.push(...nationalEntryRows(await json('segment/'+first.segmentId+'/entries'),label,url,roster));
    }catch{errors.push(label+' 的全国赛事名单待核对');}
  }
  return {participants,errors};
}
function estimateFreeOrder(short:ApiSegment,free:ApiSegment,shortEntries:ApiEntry[],freeEntries:ApiEntry[],category:string,documentUrl:string,roster:Roster):StartingOrder[]{
  if(short.performanceOrder!==1||free.performanceOrder!==2||short.resultsAuthorized!==true||short.resultsVisible!==true||
    short.segmentStatus!=='COMPLETE'||free.segmentStatus!=='PENDING'||!positiveInteger(free.warmUpGroupMaxSize)||free.warmUpGroupMaxSize>6)return [];
  const identity=(entry:ApiEntry)=>normalizeName(typeof entry.competitorName==='string'?entry.competitorName:'');
  const shortNames=new Set(shortEntries.map(identity));
  const freeNames=new Set(freeEntries.map(identity));
  if(shortNames.has('')||freeNames.has('')||shortNames.size!==shortEntries.length||freeNames.size!==freeEntries.length||
    shortNames.size!==freeNames.size||[...freeNames].some(name=>!shortNames.has(name)))return [];
  const ranks=new Map<string,number>();
  for(const entry of shortEntries){
    if(withdrawn(entry))continue;
    if(entry.competitorStatus!=='SCORED'||!positiveInteger(entry.segmentRank))return [];
    ranks.set(identity(entry),entry.segmentRank);
  }
  if(new Set(ranks.values()).size!==ranks.size||Math.max(...ranks.values())!==ranks.size)return [];
  const skating=freeEntries.filter(entry=>!withdrawn(entry));
  if(!skating.length||skating.some(entry=>entry.competitorStatus!=='ACTIVE'||entry.sortOrder!=null||entry.warmUpGroup!=null||!ranks.has(identity(entry))))return [];
  skating.sort((first,second)=>ranks.get(identity(second))!-ranks.get(identity(first))!);
  // Rule 3.2: balance the smallest number of heats, with extra skaters in the later heats.
  const groups=Math.ceil(skating.length/free.warmUpGroupMaxSize);
  const smaller=Math.floor(skating.length/groups),largerGroups=skating.length%groups;
  let group=1,groupEnd=smaller;
  const estimated=skating.map((entry,index)=>{
    if(index===groupEnd){group++;groupEnd+=smaller+(group>groups-largerGroups?1:0);}
    return {...entry,sortOrder:index+1,warmUpGroup:group};
  });
  return parseApiStartingOrder({CompetitorEntries:[...estimated,...freeEntries.filter(withdrawn).map(entry=>({...entry,sortOrder:null}))]},category,free,documentUrl,roster)
    .map(order=>({...order,estimatedFromShort:true,sourceUrl:documentUrl.split('#')[0]}));
}

export async function importStartingOrderApp(html:string,documentUrl:string,roster:Roster,participants:Participant[],previous:StartingOrder[],read:ReadBytes,reverseSinglesFreeOrder=false){
  const app=startingOrderApp(html,documentUrl);if(!app)return null;
  const json=async(path:string)=>JSON.parse(new TextDecoder().decode(await read(app.api+'/'+path,3_000_000)));
  const categories=(await json('event/'+app.eventId+'/categories')).Categories as ApiCategory[];
  if(!Array.isArray(categories)||categories.length>80)throw Error('官方类别接口格式待核对');
  const related=participants.filter(p=>p.skaterIds.length);
  const targets=categories.filter(c=>uuid(c.categoryId)&&related.some(p=>categoryCompatible(p.category,startingCategory(c))&&(groupOf(p.category)===null||groupOf(startingCategory(c))===null||groupOf(p.category)===groupOf(startingCategory(c)))));
  if(targets.length>12)throw Error('关联出场类别超过本轮已验证范围，保留旧资料');
  const sources:Array<{category:string;segment:ApiSegment;short?:ApiSegment}>=[];
  for(const category of targets){const segments=(await json('category/'+category.categoryId+'/segments')).Segments as ApiSegment[];
    if(!Array.isArray(segments)||segments.length>4)throw Error('官方项目接口格式待核对');
    const label=startingCategory(category);
    const short=reverseSinglesFreeOrder&&category.disciplineName==='Singles'&&segments.length===2
      ?segments.find(segment=>uuid(segment.segmentId)&&programOf(segment.segmentName)==='short'):undefined;
    for(const segment of segments)if(uuid(segment.segmentId)&&programOf(segment.segmentName))sources.push({category:label,segment,short});
  }
  if(sources.length>24)throw Error('关联出场项目超过本轮已验证范围，保留旧资料');
  let orders=[...previous];const errors:string[]=[];
  const shortResults=new Map<string,ApiEntry[]>();
  const freeLast=(source:typeof sources[number])=>Number(programOf(source.segment.segmentName)==='free');
  for(const source of sources.sort((a,b)=>freeLast(a)-freeLast(b))){try{
    const payload=await json('segment/'+source.segment.segmentId+'/entries');const parsed=parseApiStartingOrder(payload,source.category,source.segment,documentUrl,roster);
    if(source.short?.segmentId===source.segment.segmentId)shortResults.set(source.segment.segmentId,apiEntries(payload));
    if(!parsed.length&&orders.some(o=>o.sourceSegmentId===source.segment.segmentId&&!o.estimatedFromShort))continue;
    if(!parsed.length&&source.short&&freeLast(source)&&!shortResults.has(source.short.segmentId))continue;
    const shortEntries=source.short&&shortResults.get(source.short.segmentId);
    const current=!parsed.length&&source.short&&shortEntries&&freeLast(source)
      ?estimateFreeOrder(source.short,source.segment,shortEntries,apiEntries(payload),source.category,documentUrl,roster):parsed;
    orders=[...orders.filter(o=>o.sourceSegmentId!==source.segment.segmentId),...current];
  }catch{errors.push(source.category+' '+source.segment.segmentName+' 的出场顺序待核对');}}
  return {orders,errors,segments:sources.length};
}
