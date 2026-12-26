import type {Participant} from './club-types.ts';
import type {PdfItem} from './official-parser.ts';
import {categoryKey,normalizeName} from './official-parser.ts';

const provincialCategory=/^(?:(?:LEVEL\s+\d+\s+SOLO DANCE|(?:MEN|WOMEN)\s+LEVEL\s+\d+\s+FREE SKATE)|(?:STAR\s*(?:10|[1-9]|ELITE)(?:\s*\/\s*(?:[1-9]|GOLD))?|PRE[- ]?JUVENILE|JUVENILE|PRE[- ]?NOVICE|NOVICE|JUNIOR|SENIOR|INTRO(?:DUCTORY| OPEN)|BRONZE|SILVER|GOLD|ELITE|MASTERS(?: ELITE)?)(?:\s+[UO][0-9]{1,2})?(?:\s+(?:MEN|WOMEN))?(?:\s+(?:ARTISTIC|FREE SKATE|PAIR|(?:SOLO (?:FREE )?|COUPLES |FREE )?DANCE))?(?:\s*[-–]\s*NON-QUALIFYING)?)$/i;
const provincialSection=/^(?:SPECIAL OLYMPICS|ARTISTIC|FREE SKATE|PAIR|ICE DANCE|ADULT(?:\s*\(.*Official Entry Lists\))?)$/i;
const sectionalTitle=/^SS December & Pre-Novice\/Novice Championships$/i;
const sectionalCategory=/^(?:PRE[- ]?JUVENILE|JUVENILE|PRE[- ]?NOVICE|NOVICE|JUNIOR|SENIOR)(?:\s+[UO]\d{1,2})?\s+(?:MEN|WOMEN|PAIR|(?:SOLO )?DANCE)(?:\s*[-–]\s*CHAMPIONSHIPS)?$/i;

// Verified spreadsheet export: centered category headings and aligned first / last / club columns.
// Unlike the final DSTools format, this official interim list has no total or column headers.
export function parseInterimEntryPdf(pages:PdfItem[][],sourceUrl:string,roster:Array<{id:string;name:string;identityPending?:boolean}>):Participant[]{
  if(!pages[0]?.some(item=>/^Interim Entry Lists?(?: by Category)?$/i.test(item.str.trim())))throw Error('临时名单缺少官方标题');
  const provincial=pages[0].some(item=>/^Provincial Series\s*#\d+\s*[-–]/i.test(item.str.trim()));
  const sectional=pages[0].some(item=>sectionalTitle.test(item.str.trim()));
  const byCategoryTitle=!sectional&&pages[0].some(item=>/^Interim Entry Lists? by Category$/i.test(item.str.trim()));
  let categoryColumn=byCategoryTitle;
  const validCategory=(text:string)=>{
    if(provincial)return provincialCategory.test(text.replace(/^(?:Adult|Special Olympics)\s+/i,'').replace(/Freeskate$/i,'Free Skate').replace(/\b(MEN|WOMEN)\s+([UO]\d{1,2})\b/i,'$2 $1'))||
      /^STAR\s*[1-4]\s+(?:Girls|Boys)\s+[UO]\d{1,2}$/i.test(text)||
      /^(?:ADULT )?(?:(?:STAR \d+(?:\s*\/\s*(?:\d+|GOLD))?|GOLD) (?:SOLO )?(?:FREE )?DANCE|(?:INTRO(?:DUCTORY| OPEN)|BRONZE|SILVER|GOLD|ELITE|MASTERS(?: ELITE)?) (?:WOMEN|MEN)(?: (?:ARTISTIC|FREE\s*SKATE))?)$/i.test(text);
    return /^(?:STAR\s*(?:10|[1-9])(?:\s*\/\s*[1-9])?(?:\s+(?:(?:Girls|Boys)\s+[UO]\d+|[UO]\d+\s+(?:Girls|Boys)|(?:(?:Individual|Team)\s+)?Elements|(?:[UO]\d+\s+)?Synchro|(?:Solo|Couples) Dance(?: \([\p{L} .'-]+\))?))?|(?:Creative Improv|(?:Group|Individual) Showcase)\s*\d+)$/iu.test(text);
  };
  const names=new Map<string,string[]>();
  for(const skater of roster)if(!skater.identityPending){const key=normalizeName(skater.name);names.set(key,[...(names.get(key)||[]),skater.id]);}
  const rows:Participant[]=[];const rowIds=new Set<string>();let category='',section='',columns:number[]|undefined,categoryX:number|undefined;
  for(const [page,items] of pages.entries()){
    const lines:Array<{y:number;items:PdfItem[]}>=[];
    for(const item of [...items].filter(item=>item.str.trim()).sort((a,b)=>b.y-a.y||a.x-b.x)){
      let line=lines.find(line=>Math.abs(line.y-item.y)<2.5);if(!line){line={y:item.y,items:[]};lines.push(line);}line.items.push(item);
    }
    for(const line of lines){
      let cells=line.items.sort((a,b)=>a.x-b.x);const text=cells.map(item=>item.str).join(' ').trim();
      if(/^STATISTICS FOR THIS REPORT$/i.test(text))continue;
      if(sectional&&cells.length===1&&sectionalCategory.test(text)&&cells[0].x>150){category=text;continue;}
      if(provincial){
        const atHeading=(!columns||Math.abs(cells[0].x-columns[0])<4);
        if(atHeading&&cells.length<=2&&provincialSection.test(text)){section=text.split(' (')[0].toUpperCase();category='';continue;}
        if(cells.length===1&&validCategory(text)){
          category=section==='ADULT'&&!/^ADULT\b/i.test(text)?`Adult ${text}`:text;
          categoryColumn=false;
          continue;
        }
      }
      // “By Category” can use standalone headings or a fourth column on the first entrant row.
      if(!provincial&&!sectional&&cells.length===1&&validCategory(text)&&categoryKey(text)&&(!categoryColumn||!category)){
        if(byCategoryTitle&&categoryX!==undefined&&Math.abs(categoryX-cells[0].x)>=4)throw Error('临时名单类别列位置待核对');
        categoryColumn=false;categoryX=cells[0].x;category=text;continue;
      }
      if(byCategoryTitle&&cells.length===1&&(!columns||Math.abs(cells[0].x-columns[0])<4)&&/^(?:FREE\s*SKATE|ICE DANCE|SUPPLEMENTARY CATEGORIES|SYNCHRO)$/i.test(text)){
        category='';continue;
      }
      if(byCategoryTitle&&columns&&cells.length===1&&Math.abs(cells[0].x-columns[1])<4&&/^Each name represents 1 entry\. Names listed from same team are$/i.test(text))continue;
      if(byCategoryTitle&&columns&&cells.length===2&&Math.abs(cells[0].x-columns[0])<4&&/^STAR\s*[1-4] TEAM ELEMENTS$/i.test(cells[0].str)&&/^(?:Each name represents 1 entry\.|duplicate entries$)/i.test(cells[1].str)){
        category=cells[0].str;continue;
      }
      if(byCategoryTitle&&/TEAM ELEMENTS/i.test(category)&&cells.length===1&&/^team is listed, there is a duplicate entry\.?$/i.test(text))continue;
      if(categoryColumn){
        if(!category&&page===0&&!(cells.length===4&&validCategory(cells[0].str)))continue;
        if(cells.length===4&&validCategory(cells[0].str)&&(!columns||cells[0].x<columns[0]-20)){
          if(categoryX!==undefined&&Math.abs(categoryX-cells[0].x)>4)throw Error('临时名单类别列位置待核对');
          categoryX=cells[0].x;category=cells[0].str;cells=cells.slice(1);
        }
      }
      if(!category&&page===0&&(!provincial||!section))continue;
      if(!category)throw Error('临时名单缺少类别');
      if(!columns){
        if(cells.length!==3||!/(?:\b[FS]SC\b|\bSC\b|Skating|Academy|Club|School)/i.test(cells[2].str)||cells[1].x-cells[0].x<40||cells[2].x-cells[1].x<40||
          (byCategoryTitle&&!categoryColumn&&categoryX!==undefined&&Math.abs(categoryX-cells[0].x)>=4))throw Error('临时名单分列格式待核对');
        columns=cells.map(item=>item.x);
      }
      const values=columns.map(x=>cells.filter(item=>Math.abs(item.x-x)<4).map(item=>item.str).join(' ').trim());
      // Two columns may be one PDF text run for a long surname. Split only at a
      // club also printed independently at the verified club column.
      if(values[0]&&values[1]&&!values[2]&&cells.length===2){
        const clubs=new Set(pages.flat().filter(i=>Math.abs(i.x-columns![2])<4&&/(?:FSC|SC|Skating Club)$/i.test(i.str.trim())&&values[1].endsWith(' '+i.str.trim())).map(i=>i.str.trim()));
        if(clubs.size===1){values[2]=[...clubs][0];values[1]=values[1].slice(0,-values[2].length).trim();}
      }
      const team=/\bSYNCHRO\b/i.test(category)&&!values[1]&&Boolean(values[0]&&values[2]);
      if(cells.some(item=>!columns!.some(x=>Math.abs(item.x-x)<4))||(!team&&values.some(value=>!value))||values.length!==3)throw Error(`临时名单第 ${page+1} 页存在无法可靠分列的报名行`);
      const firstNames=values[0].split(/\s*\/\s*/),lastNames=values[1].split(/\s*\/\s*/);
      const dancePair=/COUPLES? DANCE/i.test(category)&&values.slice(0,2).every(value=>value.includes(' '));
      const name=team?values[0]:dancePair?values[0]+' / '+values[1]:firstNames.length>1&&firstNames.length===lastNames.length
        ?firstNames.map((first,index)=>first+' '+lastNames[index]).join(' / '):values[0]+' '+values[1];
      const skaterIds=team?[]:[...new Set(name.split(/\s*\/\s*/).flatMap(part=>{const matches=names.get(normalizeName(part))||[];return matches.length===1?matches:[];}))];
      const id=category+'|'+normalizeName(name)+'|'+values[2];if(rowIds.has(id))throw Error('临时名单存在重复报名行，待核对');rowIds.add(id);
      rows.push({id,name,category,club:values[2],section:'',skaterIds,matchStatus:skaterIds.length?'官方临时名单同名匹配，身份待核对':'其他参赛者',sourceUrl});
    }
  }
  if(!rows.length)throw Error('临时名单没有可确认的报名行');
  return rows;
}
