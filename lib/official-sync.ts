import {refreshRankings} from './series-rankings';
import {deliverPush} from './push-delivery';
import {recentRuns,recordRun,verifyRun} from './sync-receipt';
import {nationalSchedule} from './national-schedule';
import {filterEventRoster} from './club-representation';
import {readOfficialPdfItems} from './official-pdf';
import {retainOngoingEvents,hourlyDetails} from './sync-selection';
import {selectLinkEvents,refreshEventLinks,eventLinkSignature,resolvedSourceUrl,discoverEventDocuments,entryDocumentFor,isInterimEntry} from './event-document-sync';
import {db,putLiveEvent,readLiveEvents,readLiveEvent,putSyncStatus,readSyncStatus,profiles} from './club-store';
import {calendarEvent,parseScheduleDocument,competitionSchedule,scheduleRows} from './official-parser';
import {importEntries} from './entry-import';
import {parseStartingOrderPdf,parseStartingOrderHtml} from './starting-order';
import {importNationalEntries,importStartingOrderApp,startingOrderApp} from './starting-order-api';
import {selectStartingOrderDocuments,startingOrdersInDirectory} from './starting-order-selection';
import {coachTimingEstimate} from './coach-timing';
import {announcementLinks,registrationDetails,mergeRegistrations} from './event-registration';
import {todayToronto,ENTRY_PDF_VERSION,STARTING_DRAW_READER_VERSION,STARTING_DRAW_VERSION} from './club-types';
import type {LiveEvent} from './club-types';
import {drainOutbox} from './member-messages';
import {eventNeedsReview} from './club-response';
import {historyImportStatus,importHistory,selectHistoryImports} from './history-import';
import {reconcileOfficialRoster} from './official-roster';
import {canadaWinterGames,discardOtherNationalEvents,isEventScoringSource,mergeNationalEvents,skateCanadaCalendar,skateCanadaEvents,teamOntarioAnnouncement,teamOntarioEntries} from './national-events';
const allowedHosts=new Set(['skateontario.org','www.skateontario.org','dstools.ca','www.dstools.ca','skatingresults.ca','www.skatingresults.ca',
  'skatecanada.ca','www.skatecanada.ca','noticeboard.skatecanada.ca','canadagames.ca','www.canadagames.ca','jeuxducanada2027.ca','www.jeuxducanada2027.ca']);
async function source(url:string,maxBytes=3_000_000):Promise<Uint8Array>{
  let target=new URL(url);if(!allowedHosts.has(target.hostname)||target.protocol!=='https:')throw new Error('来源不在已接入的官方名单中');
  if(target.hostname==='skateontario.org')target.hostname='www.skateontario.org';
  for(let redirects=0;redirects<4;redirects++){
    const response=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Mozilla/5.0 (compatible; HSCClubPortal/0.2)','Accept':'text/html,application/json,application/pdf;q=0.9,*/*;q=0.8'}});
    if([301,302,303,307,308].includes(response.status)){target=new URL(response.headers.get('location')||'',target);if(!allowedHosts.has(target.hostname)||target.protocol!=='https:')throw new Error('官方链接跳转到尚未接入的来源');continue;}
    if(!response.ok)throw new Error(`官网暂时无法读取（HTTP ${response.status}）`);
    if(Number(response.headers.get('content-length')||0)>maxBytes)throw new Error('官网文件超出本轮读取范围');
    const reader=response.body?.getReader();if(!reader)throw new Error('官网返回空文件');const parts:Uint8Array[]=[];let size=0;
    while(true){const result=await reader.read();if(result.done)break;size+=result.value.byteLength;if(size>maxBytes){await reader.cancel();throw new Error('官网文件超出本轮读取范围');}parts.push(result.value);}
    const output=new Uint8Array(size);let position=0;for(const part of parts){output.set(part,position);position+=part.byteLength;}return Object.assign(output,{resolvedUrl:target.href});
  }
  throw new Error('官网链接跳转次数过多');
}
const hashBytes=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes as BufferSource))).map(n=>n.toString(16).padStart(2,'0')).join('');
const message=(error:unknown)=>error instanceof Error?error.message:'官网读取失败';
const SCHEDULE_VERSION='schedule-bands-10';
const readPdfItems=readOfficialPdfItems;
function entryProgress(event:LiveEvent){const files=event.documents.flatMap(document=>(document.entryFiles||[]).filter(file=>!file.removedFromDirectory).map(file=>({file,rosterHash:document.matchingRosterHash})));const verified=files.filter(({file,rosterHash})=>file.checkedAt&&!file.error&&file.parserVersion===ENTRY_PDF_VERSION&&file.matchingRosterHash===rosterHash).length;return {total:files.length,verified,pending:files.length-verified};}
function startingOrderProgress(event:LiveEvent){const documents=event.documents.filter(document=>document.kind==='start-order');const verified=documents.filter(document=>document.checkedAt&&!document.error&&(document.parserVersion===STARTING_DRAW_VERSION||document.parserVersion==='starting-api-1')).length;return {total:documents.length,verified,pending:documents.length-verified};}
async function syncCalendarBody(){
  const now=new Date().toISOString();await recordRun(db(),{started:now,outcome:'running'});await putSyncStatus({lastAttempt:now,error:null});
  try{
    const start=todayToronto();const endDate=new Date(start+'T12:00:00Z');endDate.setUTCDate(endDate.getUTCDate()+183);const end=endDate.toISOString().slice(0,10);
    let url=`https://skateontario.org/wp-json/tribe/events/v1/events?start_date=${start}&end_date=${end}&per_page=50`;const gathered:Record<string,unknown>[]=[];
    for(let page=0;url&&page<3;page++){
      const raw=JSON.parse(new TextDecoder().decode(await source(url))) as {events?:Record<string,unknown>[];next_rest_url?:string};if(!Array.isArray(raw.events))throw new Error('官网日历格式发生变化，保留已有数据');
      gathered.push(...raw.events);url=raw.next_rest_url||'';
    }
    const existing=new Map((await readLiveEvents()).map(event=>[event.id,event]));const fromCalendar:LiveEvent[]=[];
    const errors:string[]=[];
    let national=[...existing.values()].filter(event=>event.source==='Skate Canada');
    try{
      const parsed=skateCanadaEvents(new TextDecoder().decode(await source(skateCanadaCalendar,5_000_000)),now);
      if(!parsed.length)throw Error('全国赛事日历格式发生变化，保留已有数据');
      national=parsed;
    }catch(error){errors.push('Skate Canada 日历：'+message(error));}
    const ontario=gathered.map(raw=>calendarEvent(raw,now)).filter(item=>item.name&&/^20\d\d-\d\d-\d\d$/.test(item.start)&&allowedHosts.has(new URL(item.url).hostname));
    for(const item of mergeNationalEvents(ontario,[...national,canadaWinterGames(now)])){
      if(item.end<start||item.start>end)continue;
      const previous=existing.get(item.id);
      if(previous){fromCalendar.push({...previous,...item,registrations:mergeRegistrations(item.registrations||[],previous.registrations||[]),offeredCategories:[...new Set([...(previous.offeredCategories||[]),...(item.offeredCategories||[])])],documents:previous.documents,participants:previous.participants,blocks:previous.blocks,entryStatus:previous.entryStatus,scheduleStatus:previous.scheduleStatus,detailCheckedAt:previous.detailCheckedAt,detailError:previous.officialModified!==item.officialModified?'官网页面有修订，名单与赛程等待复核':previous.detailError});}else fromCalendar.push(item);
    }
    // The upstream calendar filters by first day, so later days of a live meet can be absent.
    const incoming=retainOngoingEvents(fromCalendar,existing.values(),start).map(discardOtherNationalEvents);
    const linkChecks=[];
    for(const candidate of selectLinkEvents(incoming,start)){
      const refreshed=await refreshEventLinks(candidate,now,async url=>new TextDecoder().decode(await source(url)));
      incoming[incoming.indexOf(candidate)]=refreshed;
      linkChecks.push({id:refreshed.id,checkedAt:refreshed.linksCheckedAt,error:refreshed.linksError,documents:refreshed.documents.map(({url,label,kind})=>({url,label,kind}))});
    }
    for(const event of incoming)await putLiveEvent(event);
    errors.push(...linkChecks.filter(check=>check.error).map(check=>check.id+': '+check.error));
    await putSyncStatus({lastCalendarSuccess:now,events:incoming.length,error:errors.join('；')||null});
    const detailChecks=[];
    for(const target of hourlyDetails(incoming,start,Date.now())){
      if(Date.now()-Date.parse(now)>195_000){errors.push(target.id+' 同步超时，本轮详情未检查');continue;}
      try{const result=await syncEventBody(target.id);detailChecks.push({id:target.id,checkedAt:result.checkedAt,errors:result.errors});
        errors.push(...result.errors.filter(error=>!/^报名 PDF 已核对/.test(error)).map(error=>target.id+': '+error));}
      catch(error){const detail=message(error);detailChecks.push({id:target.id,errors:[detail]});errors.push(target.id+': '+detail);}
    }
    const resultChecks:Awaited<ReturnType<typeof importHistory>>[]=[];
    try{
      const current=new Map([...existing,...incoming.map(event=>[event.id,event] as const)]);
      const targets=await selectHistoryImports(db(),[...current.values()],start,Date.now());
      const roster=targets.length?await profiles({forSync:true}):[];
      for(const target of targets){
        try{
          const result=await importHistory(db(),await readLiveEvent(target.id)??target,roster,new Date().toISOString(),source,readPdfItems);
          resultChecks.push(result);
          errors.push(...result.errors.map(error=>target.id+' 成绩：'+error));
        }catch(error){errors.push(target.id+' 成绩：'+message(error));}
      }
    }catch(error){errors.push('成绩：'+message(error));}
    const rankingCheck=await refreshRankings(db(),start,source).catch(error=>{
      errors.push('排名：'+message(error));return null;
    });
    const receipt=await verifyRun(db(),now,incoming.map(e=>e.id),detailChecks,resultChecks,errors);
    await recordRun(db(),receipt);
    const finished=receipt.finished!;
    await putSyncStatus({lastFinishedAt:finished,lastSuccess:errors.length?undefined:finished,error:errors.join('；')||null});
    // The server owns the complete bounded round; callers must not repeat it.
    return {receipt,events:incoming.length,checkedAt:now,source:'https://skateontario.org/events/',linkChecks,detailChecks,
      rankingCheck,resultCheck:resultChecks[0],resultChecks,checkedEvents:detailChecks.length,errors,nextEvents:[]};
  }catch(error){await recordRun(db(),{started:now,finished:new Date().toISOString(),outcome:'failed',issues:[message(error).slice(0,180)]});await putSyncStatus({error:message(error)});throw error;}
}
async function syncEventBody(id:string){
  const stored=await readLiveEvent(id);if(!stored)throw new Error('请先同步官网日历');
  const existing=discardOtherNationalEvents(stored);
  let roster=await profiles({forSync:true});
  let rosterProfilesAdded=0;
  const matchingRosterHash=await hashBytes(new TextEncoder().encode(JSON.stringify(roster.map(row=>({id:row.id,name:row.name,identityPending:row.identityPending===true})).sort((first,second)=>first.id.localeCompare(second.id)))));
  const now=new Date().toISOString();let event={...existing,detailSuccessAt:existing.detailSuccessAt||(!eventNeedsReview(existing)?existing.detailCheckedAt:undefined),detailCheckedAt:now};const errors:string[]=[];let changed=0;
  try{
    const html=new TextDecoder().decode(await source(event.url));
    const {documents:discovered,savedInterimEntry}=discoverEventDocuments(event,html);
    event.linksAttemptedAt=now;event.linksCheckedAt=now;event.detailLinksSignature=eventLinkSignature({documents:discovered});delete event.linksError;
    const details=registrationDetails(html,event.name,event.url);
    // Page updates take priority; announcements fill missing windows and offered categories.
    for(const url of announcementLinks(html,event.url))try{
      const pages=await readPdfItems(await source(url,8_000_000));
      const text=pages.map(items=>{
        const lines:Array<{y:number;items:typeof items}>=[];
        for(const item of [...items].sort((a,b)=>b.y-a.y||a.x-b.x)){let line=lines.find(line=>Math.abs(line.y-item.y)<3);if(!line){line={y:item.y,items:[]};lines.push(line);}line.items.push(item);}
        return lines.map(line=>line.items.sort((a,b)=>a.x-b.x).map(item=>item.str).join(' ')).join('\n');
      }).join('\n');
      const announcement=registrationDetails(text,event.name,url);
      details.registrations=mergeRegistrations(details.registrations,announcement.registrations);
      details.offeredCategories.push(...announcement.offeredCategories);
    }catch(error){errors.push('报名公告：'+message(error));}
    event.registrations=details.registrations.length?details.registrations:existing.registrations;
    event.offeredCategories=[...new Set(details.offeredCategories.length?details.offeredCategories:existing.offeredCategories||[])];
    for(const hub of discovered.filter(d=>(d.kind==='results'||d.kind==='start-order')&&!/\.pdf(?:$|\?)/i.test(d.url)).slice(0,2)){
      try{
        const hubBytes=await source(hub.url);
        const linked=startingOrdersInDirectory(new TextDecoder().decode(hubBytes),resolvedSourceUrl(hubBytes,hub.url),hub.url);
        if(linked.length&&hub.kind==='start-order')discovered.splice(discovered.indexOf(hub),1);
        for(const doc of linked)if(isEventScoringSource(event,doc.url)&&!discovered.some(d=>d.url===doc.url))discovered.push(doc);
      }catch(error){errors.push('出场资料页面：'+message(error));}
    }
    // National scoring can publish entries before the event page links to results.
    const slug=new URL(event.url).pathname.split('/').filter(Boolean).at(-1);
    if(event.source==='Skate Canada'&&slug&&/^20\d\d-[a-z0-9-]+$/.test(slug)){
      const url='https://skatingresults.ca/skatecanada/'+slug+'/results';
      if(!discovered.some(doc=>doc.kind==='start-order'&&doc.url.replace(/\/$/,'')===url)){
        try{
          const page=await source(url);
          const target=resolvedSourceUrl(page,url);
          if(isEventScoringSource(event,target)&&startingOrderApp(new TextDecoder().decode(page),target)){
            discovered.push({kind:'start-order',url,label:'Skate Canada entries and starting orders'});
          }
        }catch(error){
          if(!message(error).includes('HTTP 404'))errors.push('全国赛事计分页：'+message(error));
        }
      }
    }
    const documents=discovered.map(document=>({...existing.documents.find(old=>old.url===document.url),...document}));
    for(const document of documents)if(document.kind==='schedule'&&/AWARDS?/i.test(document.label+document.url))delete document.error;
    event={...event,documents,savedInterimEntry:documents.find(isInterimEntry)||savedInterimEntry};
    const entries=entryDocumentFor(event);
    const interim=entries&&isInterimEntry(entries);
    const schedule=competitionSchedule(documents);
    if(event.source==='Canada Games'&&!entries){
      try{
        const year=event.start.slice(0,4);
        const searchUrl='https://skateontario.org/wp-json/wp/v2/search?per_page=20&search='+encodeURIComponent(year+' Canada Winter Games');
        const posts=JSON.parse(new TextDecoder().decode(await source(searchUrl)));
        const announcement=teamOntarioAnnouncement(posts,year);
        if(announcement){
          const bytes=await source('https://skateontario.org/wp-json/wp/v2/posts/'+announcement.id+'?_fields=content');
          const payload=JSON.parse(new TextDecoder().decode(bytes));
          const entries=teamOntarioEntries(String(payload.content?.rendered??''),announcement.url);
          if(!entries.length)throw Error('Team Ontario 公告未发现可确认的参赛名单');
          const entryDoc={kind:'entries' as const,label:'Team Ontario figure skating roster',url:announcement.url,
            hash:await hashBytes(bytes),checkedAt:now,entryCount:entries.length};
          const updated=await reconcileOfficialRoster(db(),roster,entries,entryDoc,now);
          event.participants=updated.participants;
          documents.push(entryDoc);
          rosterProfilesAdded+=updated.added;
          if(updated.refreshRoster)roster=await profiles({forSync:true});
          if(JSON.stringify(event.participants)!==JSON.stringify(existing.participants))changed++;
          event.entryStatus='已读取 Team Ontario 官方花滑名单';
        }else event.entryStatus=existing.participants.length?'保留已读取的 Team Ontario 名单':'等待 Team Ontario 公布花滑名单';
      }catch(error){errors.push('Team Ontario 名单：'+message(error));}
    }
    if(entries){
      try{
        const imported=await importEntries(entries,existing.participants,roster,matchingRosterHash,now,source,interim?bytes=>readPdfItems(bytes,40):readPdfItems,{registered:existing.participants.some(entry=>entry.skaterIds.length>0)});
        event.participants=imported.participants;
        try{
          const reconciled=await reconcileOfficialRoster(db(),roster,event.participants,imported.document,now);
          event.participants=reconciled.participants;
          rosterProfilesAdded=reconciled.added;
          if(reconciled.refreshRoster)roster=await profiles({forSync:true});
        }catch(error){errors.push('官方报名档案：'+message(error));}
        if(JSON.stringify(event.participants)!==JSON.stringify(existing.participants))changed++;
        Object.assign(entries,imported.document);errors.push(...imported.errors);
        event.entryStatus=interim&&!imported.errors.length?'已读取官方临时名单，等待正式分组':imported.status;
      }catch(error){entries.error=message(error);entries.attemptedAt=now;errors.push(entries.error);event.entryStatus=existing.participants.length?'名单更新待核对，显示上次有效版本':'名单待核对';}
    }else if(event.source==='Canada Games'){
      event.entryStatus=event.entryStatus||'等待 Team Ontario 公布花滑名单';
    }else if(event.savedInterimEntry&&existing.participants.some(row=>row.sourceUrl===event.savedInterimEntry?.url)){
      event.entryStatus='官网当前未列出名单链接，沿用已读取的临时名单，等待正式分组';
    }else event.entryStatus=existing.participants.length?'官网当前未列出名单链接，保留已读取版本':'官网尚未公布名单链接';
    if(schedule&&event.timezone){
      try{
        const bytes=await source(schedule.url,8_000_000),hash=await hashBytes(bytes),previous=existing.documents.find(document=>document.url===schedule.url);
        if(previous?.hash!==hash||!existing.blocks.length||previous.parserVersion!==SCHEDULE_VERSION||previous.error){
          const pages=await readPdfItems(bytes);
          const parsed=event.source==='Skate Canada'&&pages.length===1&&
            (slug==='2027-canadian-national-skating-championships'||slug==='2027-skate-canada-trophy')
            ?nationalSchedule(pages[0],schedule.url):parseScheduleDocument(pages,schedule.url);
          if(!parsed.blocks.length)throw new Error(parsed.warnings.join('；')||'赛程表格格式待核对，保留上次有效时间');
          event.blocks=parsed.blocks;if(JSON.stringify(event.blocks)!==JSON.stringify(existing.blocks))changed++;
          schedule.error=parsed.warnings.join('；')||undefined;
        }
        schedule.hash=hash;schedule.parserVersion=SCHEDULE_VERSION;schedule.checkedAt=now;event.scheduleRetained=false;
        if(schedule.error){errors.push(schedule.error);event.scheduleStatus='赛程部分导入，未识别行待核对';}else event.scheduleStatus='已读取官方组别赛程';
      }catch(error){schedule.error=message(error);errors.push(schedule.error);event.scheduleRetained=existing.blocks.length>0;event.scheduleStatus=existing.blocks.length?'赛程更新待核对，显示上次有效版本':'赛程待核对';}
    }else {event.scheduleRetained=existing.blocks.length>0;event.scheduleStatus=existing.blocks.length?'官网当前未列出赛程链接，保留已读取版本':'官网尚未公布赛程链接';}
    const orderDocs=documents.filter(d=>d.kind==='start-order');
    if(orderDocs.length){
      const selected=selectStartingOrderDocuments(orderDocs,event.participants);let orders=[...(existing.startingOrders||[])];
      for(const doc of selected){doc.attemptedAt=now;doc.attemptedParserVersion=STARTING_DRAW_READER_VERSION;try{const bytes=await source(doc.url,8_000_000);const hash=await hashBytes(bytes);const previous=existing.documents.find(d=>d.url===doc.url);
        const html=/\.pdf(?:$|\?)/i.test(doc.url)?'':new TextDecoder().decode(bytes);
        if(startingOrderApp(html,doc.url)){
          if(event.source!=='Skate Ontario'&&!entries){
            const national=await importNationalEntries(html,doc.url,roster,source);
            if(national?.participants.length){
              const confirmed=new Set(national.participants.map(entry=>entry.category));
              const saved=event.participants.filter(entry=>entry.sourceUrl!==doc.url||national.errors.length&&!confirmed.has(entry.category));
              const external=[...saved,...national.participants];
              const reconciled=await reconcileOfficialRoster(db(),roster,external,{...doc,hash,checkedAt:now,error:undefined},now);
              event.participants=reconciled.participants;
              rosterProfilesAdded+=reconciled.added;
              if(reconciled.refreshRoster)roster=await profiles({forSync:true});
              if(JSON.stringify(event.participants)!==JSON.stringify(existing.participants))changed++;
              event.entryStatus=national.errors.length?'全国赛事名单部分导入':'已读取全国赛事官方名单';
            }
            if(national?.errors.length)errors.push(...national.errors);
          }
          const previousOrders=orders.filter(o=>(o.sourceDocumentUrl||o.sourceUrl)===doc.url);
          // Both Wasaga announcements explicitly specify reverse short-program results.
          const imported=await importStartingOrderApp(html,doc.url,roster,event.participants,previousOrders,source,event.id==='SO-325458');
          if(!imported)throw Error('动态出场资料待核对');
          if(JSON.stringify(imported.orders)!==JSON.stringify(previousOrders))changed++;
          orders=[...orders.filter(o=>(o.sourceDocumentUrl||o.sourceUrl)!==doc.url),...imported.orders];
          doc.hash=await hashBytes(new TextEncoder().encode(JSON.stringify(imported.orders)));doc.parserVersion='starting-api-1';doc.matchingRosterHash=matchingRosterHash;doc.checkedAt=now;doc.entryCount=imported.orders.length;
          if(imported.errors.length){doc.error=imported.errors.join('；');errors.push(doc.error);}else delete doc.error;
          continue;
        }
        if(previous?.hash!==hash||previous.parserVersion!==STARTING_DRAW_VERSION||previous.attemptedParserVersion!==STARTING_DRAW_READER_VERSION||!orders.some(o=>o.sourceUrl===doc.url)||previous.matchingRosterHash!==matchingRosterHash){
          let parsed;if(/\.pdf(?:$|\?)/i.test(doc.url)){parsed=parseStartingOrderPdf(await readPdfItems(bytes),doc.url,roster);}else parsed=parseStartingOrderHtml(new TextDecoder().decode(bytes),doc.url,roster);
          if(!parsed.length)throw new Error('出场顺序格式待核对，保留上次有效资料');if(previous?.hash!==hash||JSON.stringify(parsed)!==JSON.stringify(orders.filter(order=>order.sourceUrl===doc.url)))changed++;orders=[...orders.filter(o=>o.sourceUrl!==doc.url),...parsed];
        }doc.hash=hash;doc.parserVersion=STARTING_DRAW_VERSION;doc.matchingRosterHash=matchingRosterHash;doc.checkedAt=now;delete doc.error;
      }catch(error){doc.error=message(error);errors.push(doc.error);}}
      const failed=orderDocs.filter(d=>d.error).length;
      if(failed)errors.push(failed+' 份官方出场文件读取失败');
      event.startingOrders=orders;const estimated=orders.filter(order=>order.estimatedFromShort).length;const pending=orderDocs.filter(d=>!d.checkedAt||d.error||(d.parserVersion!==STARTING_DRAW_VERSION&&d.parserVersion!=='starting-api-1')).length;event.startingOrderStatus=`已读取 ${orders.length-estimated} 条官方出场信息`+(estimated?`，另有 ${estimated} 条预计出场信息`:'')+(pending?`，${pending} 份文件待核对`:'');
    }else event.startingOrderStatus=existing.startingOrders?.length?'官网当前未列出出场链接，保留已读取版本':'官网尚未发现 Starting Order 链接';
    Object.assign(event,filterEventRoster(event,roster));
    event.detailError=errors.join('；')||undefined;if(!eventNeedsReview(event))event.detailSuccessAt=now;await putLiveEvent(event);await putSyncStatus({lastAttempt:now,error:errors.join('；')||null,entries:event.participants.filter(row=>row.skaterIds.length).length,blocks:event.blocks.length});
    const previews=scheduleRows([event],roster);
    const preview=(row:typeof previews[number])=>({name:row.skaterName,category:row.category,date:row.date,start:row.start,end:row.end,rink:row.rink,uncertain:row.uncertain,startNumber:row.startingOrder?.startNumber,estimatedFromShort:row.startingOrder?.estimatedFromShort,warmupGroup:row.startingOrder?.warmupGroup,individualTime:row.startingOrder?.individualTime,estimatedSkateStart:!row.startingOrder?.individualTime?coachTimingEstimate(row,event)?.start:undefined,sourceUrl:row.startingOrder?.sourceUrl});
    return {id:event.id,name:event.name,changed,rosterProfilesAdded,registrationPreview:event.registrations,participants:event.participants.length,matchedSkaters:new Set(event.participants.flatMap(row=>row.skaterIds)).size,blocks:event.blocks.length,entryFiles:entryProgress(event),startingOrderFiles:startingOrderProgress(event),startingOrderStatus:event.startingOrderStatus,entryStatus:event.entryStatus,scheduleStatus:event.scheduleStatus,scheduleSource:schedule?{url:schedule.url,hash:schedule.hash,parserVersion:schedule.parserVersion}:undefined,scheduleBlocksPreview:event.blocks.map(block=>({date:block.date,start:block.start,end:block.end,category:block.category,rink:block.rink})),clubEntriesPreview:event.participants.filter(entry=>entry.skaterIds.length).slice(0,80).map(entry=>({name:entry.name,category:entry.category,skaterIds:entry.skaterIds})),schedulePreview:previews.filter(row=>row.activity==='competition').slice(0,40).map(preview),practicePreview:previews.filter(row=>row.activity==='practice').slice(0,40).map(preview),checkedAt:now,errors};
  }catch(error){event.detailError=message(error);if(event.linksCheckedAt!==now){event.linksAttemptedAt=now;event.linksError=message(error);}event.scheduleRetained=existing.blocks.length>0;await putLiveEvent(event);await putSyncStatus({lastAttempt:now,error:message(error)});throw error;}
}
export async function syncStatus(){return {runs:(await recentRuns(db())).slice(0,25),status:await readSyncStatus(),resultChecks:await historyImportStatus(db()),events:(await readLiveEvents()).map(event=>({id:event.id,name:event.name,start:event.start,end:event.end,linksAttemptedAt:event.linksAttemptedAt,linksCheckedAt:event.linksCheckedAt,linksError:event.linksError,documents:event.documents.filter(document=>document.kind==='schedule'||document.kind==='entries'||document.kind==='start-order').map(({kind,url,label})=>({kind,url,label})),detailCheckedAt:event.detailCheckedAt,detailSuccessAt:event.detailSuccessAt,error:event.detailError,matched:event.participants.filter(row=>row.skaterIds.length).length,participants:event.participants.length,blocks:event.blocks.length,entryFiles:entryProgress(event),startingOrderFiles:startingOrderProgress(event),startingOrderStatus:event.startingOrderStatus,entryStatus:event.entryStatus,scheduleStatus:event.scheduleStatus})),scope:'Skate Ontario 官方日历与网页／Announcement报名日期；DSTools HTML 名单；已验证的三列Interim PDF；同源目录内 Name/Club/Section 与总人数可核对的报名 PDF，目录默认每轮四份，已有HSC关联选手的赛事每轮最多十二份；明确日期分区、START/END 与 RINK 表头的赛程 PDF。其他格式或未完成批次保留链接并提示核对。',instructions:'先核对 runs 最新轮次、结果状态与 expected/written；仅 outcome=ok 表示该轮无错误。日历每轮已独立轮换最多三场官网链接，并优先检查未来21天最多三场有HSC选手的赛事，不依赖 PDF 导入；lastCalendarSuccess不代表文件导入成功，逐场核对linksCheckedAt、detailSuccessAt及error。每小时仅调用一次sync_hsc_calendar：服务器已完成日历、链接轮换和最多八场详情导入（含未来45天有本俱乐部报名的比赛）并返回detailChecks/checkedEvents/errors；nextEvents为空时不要额外重复导入。新发布的出场顺序及有HSC选手的待导入出场资料优先，兼顾修订名单、赛程与未完成批次，失败保留旧资料；检查每场detailChecks和errors而非仅HTTP状态（未来183天，最近两场加一场报名资料优先轮换：优先7日内开放或仍开放且类别/时分不完整的赛事，当天已尝试者冷却；基础轮换三场，另补本俱乐部赛事，包含 STAR 1–4）。PDF 名单分批轮转，待处理不等于全量成功。读取失败不删除旧数据。官方时段是组别时间，不推算个人时间；教练集合与备注独立保存。'};}
async function pushAfterSync(){
  // Push service outages must not roll back successful imports or block Bell.
  const stats=await deliverPush().catch(()=>({accepted:0,expired:0,retry:1}));
  if(stats.retry)console.warn('HSC push pending retry',stats.retry);
  return stats;
}
async function withSyncLock<T extends object>(operation:()=>Promise<T>){
  const lock=JSON.stringify({token:crypto.randomUUID(),expiresAt:Date.now()+300000});
  const acquired=await db().prepare("INSERT INTO app_meta (key,value) VALUES ('official-source-lock',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value WHERE CAST(json_extract(app_meta.value,'$.expiresAt') AS INTEGER) <= ? RETURNING value").bind(lock,Date.now()).first();
  if(!acquired)throw new Error('官网资料正在同步中，请稍后重试');
  // The transactional outbox has its own per-item leases. Do not hold the
  // source lock during notification delivery or let a response timeout block retries.
  let result:T;
  try{result=await operation();}
  catch(error){await pushAfterSync();throw error;}
  finally{await db().prepare("DELETE FROM app_meta WHERE key='official-source-lock' AND value=?").bind(lock).run();}
  const [delivery,push]=await Promise.all([drainOutbox(db(),20),pushAfterSync()]);
  if(delivery.retried)throw Error('赛事数据已保存，'+delivery.retried+' 条站内通知投递失败，已排队重试');
  return {...result,push};
}
export const syncCalendar=()=>withSyncLock(syncCalendarBody);
export const syncEvent=(id:string)=>withSyncLock(async()=>{
  const event=await readLiveEvent(id);
  const today=todayToronto();
  if(event&&event.end&&event.end<today&&event.participants.length&&!event.documents.some(d=>d.kind==='entries'&&d.entryFiles?.some(f=>!f.checkedAt||f.error))&&(event.documents.some(d=>d.kind==='results'||d.kind==='start-order')||!event.documents.some(d=>d.kind==='entries'))){
    const resultCheck=await importHistory(db(),event,await profiles({forSync:true}),new Date().toISOString(),source,readPdfItems);
    await putSyncStatus({lastFinishedAt:new Date().toISOString()});
    return {id,name:event.name,checkedAt:resultCheck.checkedAt,resultCheck,errors:resultCheck.errors};
  }
  const result=await syncEventBody(id);
  await putSyncStatus({lastFinishedAt:new Date().toISOString()});
  const updated=event?.start&&event.start<=today?await readLiveEvent(id):null;
  if(!updated)return result;
  const resultCheck=await importHistory(db(),updated,await profiles({forSync:true}),new Date().toISOString(),source,readPdfItems);
  await putSyncStatus({lastFinishedAt:new Date().toISOString()});
  return {...result,resultCheck,errors:[...result.errors,...resultCheck.errors]};
});
