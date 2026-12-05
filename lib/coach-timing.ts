import type {ClubEvent, ScheduleRow, StartingOrder} from './club-types';
import {categoryCompatible, categoryKey, groupOf, normalizeName} from './official-parser.ts';
import {championshipDraw,scheduledBlockCategory,scheduledProgram} from './starting-order.ts';

// Skate Canada Competitions §3.9 (2026–27). A published segment duration takes precedence.
// https://info.skatecanada.ca/index.php/en-ca/rules-of-sport/54-competitions.html
function warmupMinutes(category:string, order:StartingOrder) {
  const label=(category+' '+order.category).toUpperCase();
  if (/\b(?:SHARED|ROTATION|ROTATING|ELEMENTS|SYNCHRO\w*|SHOWCASE|IMPROV|SPECIAL OLYMPICS|WARM[ -]?UP)\b/.test(label)) return null;
  if (/\bSTAR\s*\d+\s*\/\s*\d+\b|\/\s*STAR\s*\d+\b/i.test(category) || category.split('/').filter(part=>categoryKey(part)).length>1) return null;
  // Ordinary STAR 1–2 events use elements/stations, not a sequence of individual music programs.
  if (/\bSTAR\s*[12]\b/.test(label) && !/\b(?:DANCE|ARTISTIC)\b/.test(label)) return null;
  if (order.warmupSeconds && order.warmupSeconds>0) return order.warmupSeconds/60;
  if (/\bART(?:ISTIC)?\b/.test(label)) return 4;
  if (/\bPATTERN\b/.test(label)) return 3;
  if (/\bDANCE\b/.test(label)) return /\b(?:SOLO|RHYTHM|FREE)\b/.test(label)?5:null;
  if (/\bPAIRS?\b/.test(label)) {
    if (/\bPRE[ -]?NOVICE|\bNOVICE/.test(label)) return order.program==='short'?5:order.program==='free'?6:null;
    if (/\bJUVENILE\b/.test(label) && order.program==='free') return 5;
    return /\b(?:JUNIOR|SENIOR)\b/.test(label)?6:null;
  }
  if (/\bADULT\b/.test(label)) {
    if (/\bINTRO\b/.test(label)) return 4;
    if (/\bBRONZE\b/.test(label)) return 5;
    return /\b(?:SILVER|GOLD|MASTERS?)\b/.test(label)?6:null;
  }
  const star=label.match(/\bSTAR\s*(10|[3-9])\b/);
  if (star) return Number(star[1])<=4?4:5;
  if (/\b(?:PRE[ -]?)?(?:JUVENILE|NOVICE)\b|\bGOLD\b/.test(label)) return 5;
  return /\b(?:JUNIOR|SENIOR)\b/.test(label)?6:null;
}

function minute(clock:string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock)?Number(clock.slice(0,2))*60+Number(clock.slice(3)):NaN;
}

export function coachTimingEstimate(row:ScheduleRow, event:Pick<ClubEvent,'id'|'startingOrders'|'blocks'|'participants'>) {
  const order=row.startingOrder;
  if (!order || row.uncertain || row.activity!=='competition' || !order.warmupGroup) return null;
  const block=event.blocks.find(b=>row.id===event.id+'|'+row.skaterId+'|'+b.id);
  if (!block) return null;
  const warmup=warmupMinutes(block.category,order);
  if (!warmup) return null;

  // The coach may only see one club member in the table. The denominator is the whole official draw.
  const blockCategory=scheduledBlockCategory(event.id,block);
  const sameCategory=(category:string)=>categoryCompatible(category,blockCategory) &&
    (block.group===null || groupOf(category)===null || groupOf(category)===block.group) &&
    (event.id!=='SO-325458'||groupOf(order.category)!==null||!groupOf(category));
  const program=order.program||scheduledProgram(order.category);
  const draw=(event.startingOrders??[]).filter(o=>(o.program||scheduledProgram(o.category))===program && sameCategory(o.category)&&
    (event.id!=='SO-325458'||championshipDraw(o.category)===championshipDraw(order.category)));
  if (draw.some(o=>o.category!==order.category || o.sourceUrl!==order.sourceUrl)) return null;
  const completeDraw=draw.length>0&&draw.every(o=>o.drawComplete===true&&typeof o.withdrawnCount==='number'&&Number.isSafeInteger(o.withdrawnCount)&&o.withdrawnCount>=0&&o.withdrawnCount===draw[0].withdrawnCount);
  const withdrawals=completeDraw?draw[0].withdrawnCount!:0;
  const otherBlocks=event.blocks.filter(b=>b.id!==block.id && b.activity==='competition');
  if (otherBlocks.some(b=>b.date===block.date && b.rink===block.rink && b.start<block.end && b.end>block.start)) return null;
  // Two sessions claiming the same part of this draw cannot both identify a skater's start.
  const range=block.range;
  if (otherBlocks.some(b=>sameCategory(b.category) && categoryCompatible(order.category,b.category) &&
      scheduledProgram(scheduledBlockCategory(event.id,b))===scheduledProgram(blockCategory) &&
      (!range || !b.range || (b.range[0]<=range[1] && range[0]<=b.range[1])))) return null;

  if (!block.range) {
    // Without an explicit number range, verify that this entire draw belongs to one session.
    const entered=event.participants.filter(p=>sameCategory(p.category));
    const names=new Set(entered.map(p=>normalizeName(p.name)));
    if (entered.length<draw.length || entered.length-draw.length>withdrawals || names.size!==entered.length || !draw.every(o=>names.delete(normalizeName(o.name)))) return null;
  }
  const lastPublished=Math.max(...draw.map(o=>o.startNumber));
  const [first,scheduledLast]=block.range??[1,completeDraw?lastPublished:draw.length];
  // Wasaga's final numbered block can extend beyond the end of the complete official draw.
  const verifiedWasagaDraw=event.id==='SO-325458'&&completeDraw&&!!block.range;
  const last=verifiedWasagaDraw?Math.min(scheduledLast,lastPublished):scheduledLast;
  const entries=draw.filter(o=>o.startNumber>=first && o.startNumber<=last).sort((a,b)=>a.startNumber-b.startNumber);
  if (!entries.length || entries.length>last-first+1 || last-first+1-entries.length>withdrawals) return null;
  if(completeDraw&&order.withdrawnStartNumbers&&last-first+1-entries.length!==order.withdrawnStartNumbers.filter(number=>number>=first&&number<=last).length)return null;
  const targetIndex=entries.findIndex(entry=>entry.id===order.id&&entry.startNumber===order.startNumber);
  const slot=entries[targetIndex];
  if (slot?.id!==order.id || slot.warmupGroup!==order.warmupGroup) return null;
  const groups:number[]=[];
  for (const [index,entry] of entries.entries()) {
    const group=entry.warmupGroup;
    if ((!completeDraw&&entry.startNumber!==first+index) || (index>0&&entry.startNumber<=entries[index-1].startNumber) || !Number.isSafeInteger(group) || !group || group<1) return null;
    if (group===groups.at(-1)) continue;
    if (groups.length && group!==groups[groups.length-1]+1) return null;
    groups.push(group);
  }
  const outside=draw.filter(o=>(o.startNumber<first || o.startNumber>last) && o.warmupGroup!==null && groups.includes(o.warmupGroup));
  if(outside.length&&!verifiedWasagaDraw)return null;
  const targetOutside=outside.filter(o=>o.warmupGroup===order.warmupGroup);
  if(targetOutside.some(o=>!otherBlocks.some(neighbor=>neighbor.date===block.date&&neighbor.rink===block.rink&&
    sameCategory(neighbor.category)&&scheduledProgram(scheduledBlockCategory(event.id,neighbor))===program&&neighbor.range&&
    o.startNumber>=neighbor.range[0]&&o.startNumber<=neighbor.range[1]&&
    ((neighbor.range[1]===first-1&&neighbor.end<=block.start)||(neighbor.range[0]===scheduledLast+1&&neighbor.start>=block.end)))))return null;
  // A previously started warm-up group can continue after a scheduled ice resurfacing.
  const continued=outside.some(o=>o.startNumber<first&&o.warmupGroup===groups[0])?1:0;
  const start=minute(block.start), end=minute(block.end);
  const pauses:Array<{start:number;end:number}>=[];
  for (const interval of [...(block.breaks??[])].sort((a,b)=>a.start.localeCompare(b.start))) {
    const from=Math.max(start,minute(interval.start)), to=Math.min(end,minute(interval.end));
    if (!Number.isFinite(from+to) || from>=to) return null;
    const previous=pauses.at(-1);
    if (previous && from<=previous.end) previous.end=Math.max(previous.end,to);
    else pauses.push({start:from,end:to});
  }
  const pauseMinutes=pauses.reduce((sum,p)=>sum+p.end-p.start,0);
  const perSkater=(end-start-pauseMinutes-(groups.length-continued)*warmup)/entries.length;
  if (!Number.isFinite(perSkater) || perSkater<=0) return null;

  // Calculate on skating time, then put the published pauses back at their wall-clock times.
  function localClock(offset:number) {
    let time=start+offset;
    for (const p of pauses) if (time>=p.start) time+=p.end-p.start;
    const rounded=Math.round(time);
    return String(Math.floor(rounded/60)).padStart(2,'0')+':'+String(rounded%60).padStart(2,'0');
  }
  const firstInGroup=entries.findIndex(o=>o.warmupGroup===order.warmupGroup);
  const groupStart=firstInGroup*perSkater+(groups.indexOf(order.warmupGroup)-continued)*warmup;
  const position=targetIndex-firstInGroup;
  const warmupBeforeBlock=continued>0&&order.warmupGroup===groups[0];
  return {warmup:warmupBeforeBlock?null:localClock(groupStart),start:localClock(groupStart+warmup+position*perSkater)};
}
