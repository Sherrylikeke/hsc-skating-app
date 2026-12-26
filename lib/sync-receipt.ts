type Check={id:string;errors?:string[];checkedAt?:string;records?:number};
export type Receipt={started:string;finished?:string;outcome:'running'|'failed'|'partial'|'ok';expected?:number;written?:number;details?:string[];results?:string[];issues?:string[]};
const key='official-calendar-runs-v1';
export async function recentRuns(db:D1Database):Promise<Receipt[]>{
  const row=await db.prepare('SELECT value FROM app_meta WHERE key=?').bind(key).first<{value:string}>();
  return row?JSON.parse(row.value):[];
}
// Under the existing writer lock, replace the in-flight receipt and retain a week of hourly checks.
export async function recordRun(db:D1Database,run:Receipt){
  const previous=await recentRuns(db);
  await db.prepare('INSERT INTO app_meta (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .bind(key,JSON.stringify([run,...previous.filter(item=>item.started!==run.started)].slice(0,168))).run();
}
export async function verifyRun(db:D1Database,started:string,ids:string[],details:Check[],results:Check[],errors:string[]):Promise<Receipt>{
  const {results:rows}=await db.prepare("SELECT id,json_extract(payload,'$.detailCheckedAt') AS checked FROM live_events WHERE updated_at>=? AND id IN (SELECT value FROM json_each(?))")
    .bind(started,JSON.stringify(ids)).all<{id:string;checked:string}>();
  const saved=new Map(rows.map(r=>[r.id,r.checked]));
  const missing=ids.filter(id=>!saved.has(id));
  if(!ids.length||missing.length)errors.push('日历回读缺失 '+missing.join(','));
  for(const check of details)if(check.checkedAt&&saved.get(check.id)!==check.checkedAt)errors.push(check.id+' 详情未写入');
  for(const check of results){
    if(!check.checkedAt)continue;
    const progress=await db.prepare("SELECT json_extract(value,'$.checkedAt') AS checked,(SELECT count(*) FROM history_records WHERE event_id=?) AS records FROM app_meta WHERE key=?")
      .bind(check.id,'official-results:'+check.id).first<{checked:string;records:number}>();
    if(progress?.checked!==check.checkedAt||progress.records!==check.records)errors.push(check.id+' 成绩回读不一致');
  }
  return {started,finished:new Date().toISOString(),outcome:errors.length?'partial':'ok',expected:ids.length,written:saved.size,
    details:details.map(c=>c.id),results:results.map(c=>c.id+'='+String(c.records??'?')),
    issues:[...new Set(errors.map(e=>e.slice(0,140)))].slice(0,8)};
}
