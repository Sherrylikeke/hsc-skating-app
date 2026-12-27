import type {OfficialDocument,Participant} from './club-types';
import {STARTING_DRAW_READER_VERSION,STARTING_DRAW_VERSION} from './club-types.ts';
import {categoryCompatible,discoverDocuments,groupOf,plain} from './official-parser.ts';

function documentKey(value:string){
  try{const url=new URL(value);return url.origin.replace('://www.','://')+decodeURIComponent(url.pathname).replace(/(?:EL|[A-Z]{2}\d+SO)\.pdf$/i,'').toLowerCase();}catch{return '';}
}
export function startingOrdersInDirectory(html:string,baseUrl:string,directoryUrl:string){
  const headings=[...html.matchAll(/<span\b[^>]*class=["'][^"']*\bcategory-name\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi)];
  const categories=new Map<string,string>();
  for(const [index,heading] of headings.entries()){
    const category=plain(heading[1]);
    for(const doc of discoverDocuments(html.slice(heading.index+heading[0].length,headings[index+1]?.index),baseUrl)){
      if(doc.kind==='start-order')categories.set(doc.url,category);
    }
  }
  return discoverDocuments(html,baseUrl).filter(doc=>doc.kind==='start-order'&&doc.url!==directoryUrl)
    .map(doc=>({...doc,category:categories.get(doc.url),sourceDirectoryUrl:directoryUrl}));
}

type EntryHint=Pick<Participant,'skaterIds'>&Partial<Pick<Participant,'sourceUrl'|'category'>>;
function clubDrawMatcher(participants:readonly EntryHint[]){
  const club=participants.filter(row=>row.skaterIds.length);
  const entrySources=new Set(club.map(row=>row.sourceUrl?documentKey(row.sourceUrl):'').filter(Boolean));
  return (doc:OfficialDocument)=>{
    const category=doc.category;
    return entrySources.has(documentKey(doc.url))||!!(category&&club.some(row=>row.category&&categoryCompatible(row.category,category)&&
      (groupOf(row.category)===null||groupOf(category)===groupOf(row.category))));
  };
}

const unprocessed=(doc:OfficialDocument)=>!doc.checkedAt&&!doc.attemptedAt;
export function hasPendingClubDraw(documents:OfficialDocument[],participants:readonly EntryHint[]){
  if(!participants.some(row=>row.skaterIds.length))return false;
  const matches=clubDrawMatcher(participants);
  return documents.some(doc=>doc.kind==='start-order'&&
    (unprocessed(doc)||(!!doc.error&&doc.attemptedParserVersion!==STARTING_DRAW_READER_VERSION))&&
    (matches(doc)||(!doc.sourceDirectoryUrl&&!/\.pdf(?:$|\?)/i.test(doc.url))));
}

export function selectStartingOrderDocuments(documents:OfficialDocument[],participants:Participant[]){
  const draws=documents.filter(doc=>doc.kind==='start-order');
  const related=new Set(draws.filter(clubDrawMatcher(participants)));
  const outdated=(doc:OfficialDocument)=>doc.parserVersion!==STARTING_DRAW_VERSION&&doc.parserVersion!=='starting-api-1';
  const pendingClub=new Set([...related].filter(doc=>(!doc.checkedAt||outdated(doc))&&
    (!doc.error||doc.attemptedParserVersion!==STARTING_DRAW_READER_VERSION)));
  const priority=(document:OfficialDocument)=>{
    if(pendingClub.has(document))return 0;
    return document.error&&document.attemptedParserVersion!==STARTING_DRAW_READER_VERSION?1:unprocessed(document)||(outdated(document)&&!document.error)?1:2;
  };
  const oldest=(first:OfficialDocument,second:OfficialDocument)=>(first.attemptedAt||first.checkedAt||'').localeCompare(second.attemptedAt||second.checkedAt||'');
  const previouslyVerified=pendingClub.size?undefined:[...related].filter(doc=>doc.checkedAt&&!doc.error).sort(oldest)[0];
  const selected=draws.filter(doc=>doc!==previouslyVerified).sort((a,b)=>priority(a)-priority(b)||oldest(a,b));
  const limit=Math.max(4,Math.min(12,pendingClub.size+draws.filter(d=>(draws.length>24&&unprocessed(d))||d.error&&d.attemptedParserVersion!==STARTING_DRAW_READER_VERSION).length));
  return previouslyVerified?[previouslyVerified,...selected.slice(0,limit-1)]:selected.slice(0,limit);
}
