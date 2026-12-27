import type {OfficialDocument,Participant} from './club-types';
import type {PdfItem} from './official-parser';
import {discoverDocuments,parseEntries,normalizeName,categoryCompatible} from './official-parser.ts';
import {parseEntryPdf} from './entry-pdf.ts';
import {ENTRY_PDF_VERSION} from './club-types.ts';
import {resolvedSourceUrl} from './event-document-sync.ts';

const ENTRY_HTML_VERSION='entry-html-1';
const batchSize=4;
const hashBytes=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes as BufferSource))).map(value=>value.toString(16).padStart(2,'0')).join('');
type Roster=Array<{id:string;name:string;identityPending?:boolean}>;
type ReadBytes=(url:string,maxBytes?:number)=>Promise<Uint8Array>;
type ReadPdf=(bytes:Uint8Array)=>Promise<PdfItem[][]>;

export async function importEntries(document:OfficialDocument,previous:Participant[],roster:Roster,rosterHash:string,now:string,readBytes:ReadBytes,readPdf:ReadPdf,options:{registered?:boolean}={}){
  const state={...document,attemptedAt:now};
  const bytes=await readBytes(state.url,8_000_000),hash=await hashBytes(bytes);
  if(/\.pdf$/i.test(new URL(state.url).pathname)){
    const participants=state.hash===hash&&state.parserVersion===ENTRY_PDF_VERSION&&state.matchingRosterHash===rosterHash?previous:parseEntryPdf(await readPdf(bytes),state.url,roster);
    return {document:{...state,hash,parserVersion:ENTRY_PDF_VERSION,matchingRosterHash:rosterHash,checkedAt:now,entryCount:participants.length,error:undefined},participants,errors:[] as string[],status:'已读取官方报名 PDF'};
  }
  const html=new TextDecoder().decode(bytes),direct=parseEntries(html,state.url,roster);
  if(direct.length)return {document:{...state,hash,parserVersion:ENTRY_HTML_VERSION,matchingRosterHash:rosterHash,checkedAt:now,entryCount:direct.length,entryFiles:undefined,error:undefined},participants:direct,errors:[] as string[],status:'已读取官方名单'};
  const directory=new URL(resolvedSourceUrl(bytes,state.url));
  // Follow the actual directory redirect, preserving the saved www/non-www
  // spelling so existing file hashes and batch progress keep the same keys.
  const discovered=discoverDocuments(html,directory.href).filter(file=>file.kind==='entries'&&/\.pdf$/i.test(new URL(file.url).pathname)&&new URL(file.url).origin===directory.origin);
  if(!discovered.length||discovered.length>160)throw new Error('报名目录中没有已支持的同源 PDF 或文件数量超出范围，保留上次有效名单');
  const old=new Map((state.entryFiles||[]).map(file=>[file.url,file]));
  const files=discovered.map(file=>({...old.get(file.url),...file,removedFromDirectory:undefined}));
  const current=new Set(files.map(file=>file.url));
  const removed=(state.entryFiles||[]).filter(file=>!current.has(file.url)&&(file.checkedAt||file.hash||previous.some(row=>row.sourceUrl===file.url))).map(file=>({...file,removedFromDirectory:true as const,error:'官网目录不再列出此文件，保留旧资料待核对'}));
  // A profile change does not invalidate the published PDF. Re-match its saved
  // rows locally, but re-parse incomplete legacy category headings from source.
  const splitTitle=new Set(previous.filter(p=>/^STAR\s*\d+$/i.test(p.category)&&/artistic/i.test(p.sourceUrl)).map(p=>p.sourceUrl));
  const index=new Map<string,string[]>();
  for(const profile of roster)if(!profile.identityPending){
    const key=normalizeName(profile.name);
    index.set(key,[...(index.get(key)||[]),profile.id]);
  }
  const rematch=new Set<string>();
  for(const file of files){
    if(file.checkedAt&&!file.error&&file.hash&&file.parserVersion===ENTRY_PDF_VERSION&&file.matchingRosterHash!==rosterHash&&file.entryCount===previous.filter(p=>p.sourceUrl===file.url).length){
      rematch.add(file.url);file.matchingRosterHash=rosterHash;
    }
  }
  const priority=(f:typeof files[number])=>splitTitle.has(f.url)?-1:!f.attemptedAt&&!f.checkedAt?0:f.error&&Date.parse(now)-Date.parse(f.attemptedAt||now)>30*60000?1:2;
  const selected=[...files].sort((first,second)=>priority(first)-priority(second)||(first.attemptedAt||first.checkedAt||'').localeCompare(second.attemptedAt||second.checkedAt||'')).slice(0,options.registered?12:batchSize);
  let participants=previous.map(row=>{
    if(!rematch.has(row.sourceUrl))return row;
    const ids=row.name.split(/\s*\/\s*/).flatMap(name=>{
      const matches=index.get(normalizeName(name))||[];
      return matches.length===1?matches:[];
    });
    return {...row,skaterIds:[...new Set(ids)],matchStatus:ids.length?'官方名单同名匹配，身份待核对':'其他参赛者'};
  });
  for(const file of selected){
    file.attemptedAt=now;
    try{
      const payload=await readBytes(file.url,8_000_000),fileHash=await hashBytes(payload);
      if(splitTitle.has(file.url)||file.hash!==fileHash||file.parserVersion!==ENTRY_PDF_VERSION||file.matchingRosterHash!==rosterHash){
        const parsed=parseEntryPdf(await readPdf(payload),file.url,roster);
        // Replace the same entrant's older Interim/general row when its final
        // category/group is verified; untouched categories stay until checked.
        participants=[...participants.filter(row=>row.sourceUrl!==file.url&&!(!current.has(row.sourceUrl)&&!removed.some(old=>old.url===row.sourceUrl)&&parsed.some(entry=>normalizeName(entry.name)===normalizeName(row.name)&&normalizeName(entry.club)===normalizeName(row.club)&&categoryCompatible(entry.category,row.category)))),...parsed];file.entryCount=parsed.length;
      }
      file.hash=fileHash;file.parserVersion=ENTRY_PDF_VERSION;file.matchingRosterHash=rosterHash;file.checkedAt=now;delete file.error;
    }catch(failure){file.error=failure instanceof Error?failure.message:'报名 PDF 读取失败';}
  }
  const checked=files.filter(file=>file.checkedAt&&!file.error&&file.parserVersion===ENTRY_PDF_VERSION&&file.matchingRosterHash===rosterHash).length;
  const pending=files.length-checked;
  if(!pending)participants=participants.filter(row=>current.has(row.sourceUrl)||removed.some(file=>file.url===row.sourceUrl));
  const errors=files.filter(file=>file.error).map(file=>new URL(file.url).pathname.split('/').pop()+': '+file.error);
  if(pending)errors.push(`报名 PDF 已核对 ${checked}/${files.length} 份，剩余 ${pending} 份等待后续批次或人工核对`);
  if(removed.length)errors.push(`目录移除了 ${removed.length} 份旧文件，旧资料保留待核对`);
  const status=pending?`报名目录部分导入：${checked}/${files.length} 份 PDF 已核对`
    :removed.length?'已读取当前报名目录全部 PDF，旧文件保留待核对':'已读取报名目录全部 PDF';
  return {document:{...state,hash,parserVersion:'entry-index-1',matchingRosterHash:rosterHash,entryFiles:[...files,...removed],entryCount:participants.length,checkedAt:pending?state.checkedAt:now,error:errors.join('；')||undefined},participants,errors,status};
}
