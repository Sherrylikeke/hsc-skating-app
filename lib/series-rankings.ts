import type {LiveEvent,ClubSkater} from './club-types';

type Series='Provincial'|'Sectional';
type Edition={series:Series;post:string;published:string;asOf:string;files:{url:string;label:string}[]};
export type RankingGroup={series:Series;names:string[];editions:Edition[]};
const origin='https://skateontario.org';
const key='skate-ontario-series-rankings';
function seasonStart(date:string){
  return (Number(date.slice(0,4))-(date.slice(5,7)<'07'?1:0))+'-07-01';
}
export function rankingSource(today:string){
  return origin+'/wp-json/wp/v2/posts?search=ranking&per_page=50&after='+seasonStart(today)+'T00:00:00&_fields=date,link,title,content';
}

function officialLink(raw:string){
  try{
    const u=new URL(raw.replace(/&amp;/gi,'&'),origin);
    if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/^(www\.)?skateontario\.org$/.test(u.hostname))return u;
  }catch{/* Ignore malformed links in a post. */}
}
type Post={date:string;link:string;title:{rendered:string};content:{rendered:string}};
export function rankingPosts(posts:Post[],today:string,issues:string[]=[]){
  const editions:Edition[]=[];
  for(const item of posts){
    const title=item.title.rendered,post=officialLink(item.link),published=item.date.slice(0,10);
    if(!post||!item.link||seasonStart(published)!==seasonStart(today)||published>today||
      !/\b(?:rankings?|standings?)\b/i.test(title))continue;
    const series:Series|null=/\bprovincial\b/i.test(title)?'Provincial':/\bsectional\b/i.test(title)?'Sectional':null;
    if(!series)continue;
    const files:Edition['files']=[];
    for(const [,href,html] of item.content.rendered.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
      const file=officialLink(href);
      if(!file||!/^\/wp-content\/uploads\/.+\.pdf$/i.test(file.pathname))continue;
      const label=html.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim().slice(0,120);
      const name=file.pathname.split('/').pop()!;
      if(!/ranking|standing|seriestracking/i.test(name+' '+label)||/qualifying|structure|declaration|QMS/i.test(name))continue;
      if(!files.some(f=>f.url===file.href))files.push({url:file.href,label:label||name});
    }
    if(!files.length){issues.push('未识别排名 PDF：'+post.pathname);continue;}
    const asOf=files[0].url.match(/(20\d\d-\d\d-\d\d)\.pdf/i)?.[1]||'';
    editions.push({series,post:post.href,published,asOf,files});
  }
  return editions;
}

// Verified first-load links. A revised post replaces its entire set of PDFs.
const initial:Edition[]=[
  ['Provincial','2026-12-10','2026-12-21','provincial-series-rankings-december-2026','Sport_Rankings_ProvincialSeries_2026-12-21'],
  ['Sectional','2026-11-10','2026-11-09','sectional-series-rankings-as-of-november-9-2026','Sport_Results_SectionalSeriesTracking_2026-11-09'],
  ['Sectional','2026-10-20','2026-10-19','october-sectional-series-rankings','Sport_Results_SectionalSeriesTracking_2026-10-19'],
  ['Provincial','2026-10-08','','provincial-series-rankings-october-2026','Provincial-Series-Rankings-1-October-2026'],
  ['Sectional','2026-09-25','2026-09-24','sectional-series-rankings-september-2026','Sport_Results_SectionalSeriesTracking_2026-09-24']
].map(([series,published,asOf,slug,file])=>({series:series as Series,published,asOf,post:origin+'/'+slug+'/',
  files:[{url:origin+'/wp-content/uploads/'+published.slice(0,7).replace('-','/')+'/'+file+'.pdf',label:series+' Series'}]}));

function merge(today:string,editions:Edition[]){
  const current=new Map<string,Edition>();
  for(const item of editions)if(seasonStart(item.published)===seasonStart(today)&&item.published<=today)
    current.set(item.post,item);
  return [...current.values()].sort((a,b)=>(b.asOf||b.published).localeCompare(a.asOf||a.published)||b.published.localeCompare(a.published));
}
async function saved(db:D1Database,today:string){
  const row=await db.prepare('SELECT value FROM app_meta WHERE key=?').bind(key).first<{value:string}>();
  return merge(today,[...initial,...(row?JSON.parse(row.value):[])]);
}
export async function refreshRankings(db:D1Database,today:string,source:(url:string)=>Promise<Uint8Array>){
  const bytes=await source(rankingSource(today));
  const issues:string[]=[];
  const found=rankingPosts(JSON.parse(new TextDecoder().decode(bytes)),today,issues);
  const previous=await saved(db,today);
  if(!issues.length&&!found.length&&previous.length)throw new Error('未找到本赛季排名公告，保留已有文件');
  const next=merge(today,[...previous,...found]);
  const value=JSON.stringify(next);
  if(value!==JSON.stringify(previous)){
    await db.prepare('INSERT INTO app_meta (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key,value).run();
    if(JSON.stringify(await saved(db,today))!==value)throw new Error('排名文件写入核对失败');
  }
  if(issues.length)throw new Error(issues.join('；'));
  return {posts:found.length,updated:value!==JSON.stringify(previous)};
}

type Entry={id:string;event:string;category:string};
export function groupRankings(skaters:ClubSkater[],ids:string[],events:LiveEvent[],history:Entry[],editions:Edition[],today:string){
  const mine=skaters.filter(s=>!s.archived&&ids.includes(s.id));
  const matches={Provincial:new Set<string>(),Sectional:new Set<string>()};
  function add({id,event,category}:Entry){
    if(!mine.some(s=>s.id===id)||/\b(adult|special olympics)\b/i.test(category))return;
    const provincial=/\bprovincial\b/i.test(event),sectional=/\bsectional(?:s)?\b/i.test(event);
    if(!provincial&&!sectional&&!/synchro series/i.test(event))return;
    // Sectional competitions also host Provincial categories. Pre-Novice overlaps.
    if(/\bstar\s*[1-4]\b/i.test(category))return;
    const lower=/\bstar\s*(?:[5-9]|10)\b|gold|juvenile/i.test(category);
    const preNovice=/pre[\s–-]*novice/i.test(category);
    if(provincial||lower||preNovice||/synchro series/i.test(event))matches.Provincial.add(id);
    if(sectional&&!lower)matches.Sectional.add(id);
  }
  history.forEach(add);
  for(const event of events){
    if(seasonStart(event.start)!==seasonStart(today))continue;
    for(const row of [...event.participants,...(event.startingOrders||[])])
      for(const id of row.skaterIds)add({id,event:event.name,category:row.category});
  }
  const groups:RankingGroup[]=[];
  for(const series of ['Provincial','Sectional'] as const){
    const names=mine.filter(s=>matches[series].has(s.id)).map(s=>s.name);
    const files=editions.filter(e=>e.series===series);
    if(names.length&&files.length)groups.push({series,names,editions:files});
  }
  return groups;
}

export async function homeRankings(db:D1Database,today:string,ids:string[],skaters:ClubSkater[],events:LiveEvent[]){
  if(!ids.length)return [];
  const [editions,history]=await Promise.all([saved(db,today),db.prepare(
    "SELECT DISTINCT s.value AS id,json_extract(h.payload,'$.event_name') AS event,json_extract(h.payload,'$.category') AS category "+
    "FROM history_records h,json_each(h.payload,'$.skater_ids') s WHERE json_extract(h.payload,'$.start_date') BETWEEN ? AND ? "+
    "AND json_extract(h.payload,'$.status') IN ('entry_list_only','start_order_only','result') AND s.value IN (SELECT value FROM json_each(?))"
  ).bind(seasonStart(today),today,JSON.stringify(ids)).all<Entry>()]);
  return groupRankings(skaters,ids,events,history.results,editions,today);
}
