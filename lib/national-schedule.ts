import {categoryKey,groupOf,type PdfItem} from './official-parser.ts';
import type {ScheduleBlock} from './club-types.ts';

// The national grids label a day once above multiple rink columns.
const layouts=[
  {dates:['January 12','January 13','January 14','January 15','January 16','January 17'],
    rinks:['Competition Rink','Competition Rink','Practice Rink','Competition Rink','Practice Rink','Competition Rink','Practice Rink','Competition Rink','Practice Rink','Competition Rink'],
    days:[12,13,13,14,14,15,15,16,16,17],month:'2027-01'},
  {dates:['February 3','February 4','February 5','February 6','February 7'],
    rinks:'BCBCABCABCABC'.split('').map(letter=>'Rink '+letter),
    days:[3,3,4,4,4,5,5,5,6,6,6,7,7],month:'2027-02'}
];
const levels:Record<string,string>={PN:'Pre-Novice',N:'Novice',J:'Junior',S:'Senior'};
function session(label:string){
  const practice=label.match(/^(PN|N|J|S)(W|M|P|D|SD) (S\/F|R\/F|PD\/F|S|F|R|PD|P)\s*-/);
  if(practice){
    const disciplines:Record<string,string>={W:'Women',M:'Men',P:'Pair',D:'Ice Dance',SD:'Solo Dance'};
    const programs:Record<string,string>={S:'Short',F:'Free',R:'Rhythm',PD:'Pattern',P:'Pattern'};
    const category=[levels[practice[1]],disciplines[practice[2]],programs[practice[3]]].filter(Boolean).join(' ');
    return {category,activity:'practice' as const};
  }
  const competition=label.match(/^(Pre-Novice|Novice|Junior|Senior) ((?:(?:Women|Men|Pairs?) (?:Short|Free)|(?:Solo )?(?:Free|Rhythm|Pattern) Dance)(?: Groups? \d+(?: & \d+)?)?)\b/i);
  if(competition)return {category:competition[0],activity:'competition' as const};
}

export function nationalSchedule(items:PdfItem[],url:string){
  const byX=(a:PdfItem,b:PdfItem)=>a.x-b.x;
  const headers=items.filter(item=>/^(?:Competition Rink|Practice Rink|Rink [ABC])$/.test(item.str.trim())).sort(byX);
  const dates=items.filter(item=>/day, (January|February) \d+$/.test(item.str.trim())).sort(byX);
  const layout=layouts.find(candidate=>candidate.rinks.length===headers.length&&candidate.dates.length===dates.length&&
    candidate.rinks.every((rink,i)=>headers[i].str.trim()===rink)&&
    candidate.dates.every((date,i)=>dates[i].str.trim().endsWith(', '+date)));
  if(!layout)return {blocks:[],warnings:['全国赛事日期和冰场列需要核对']};
  const blocks:ScheduleBlock[]=[];
  const warnings:string[]=[];
  for(const [i,header] of headers.entries()){
    const date=layout.month+'-'+String(layout.days[i]).padStart(2,'0');
    const rink=header.str.trim();
    const column=items.filter(t=>t.x>=header.x-24&&t.x<header.x+6&&t.y<header.y&&t.y>110&&t.str.trim())
      .sort((a,b)=>b.y-a.y);
    const times=column.flatMap((item,index)=>{
      const m=item.str.trim().match(/^(\d{1,2}:\d{2})(?:\s|$)/);
      return m?[{index,time:m[1].padStart(5,'0')}]:[];
    });
    for(const [j,point] of times.entries()){
      const next=times[j+1];
      const label=column.slice(point.index,next?.index).map(t=>t.str.trim()).join(' ').replace(/^\d{1,2}:\d{2}\s*/,'');
      const slot=session(label);
      if(!slot)continue;
      if(!next||next.time<=point.time){warnings.push(date+' '+slot.category+' 结束时间待核对');continue;}
      blocks.push({...slot,id:[date,rink,point.time].join('|'),date,rink,start:point.time,end:next.time,
        categoryKey:categoryKey(slot.category),group:groupOf(slot.category),range:null,page:1,sourceUrl:url});
    }
  }
  return {blocks,warnings};
}
