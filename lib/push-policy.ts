import type {OfficialUpdate} from './official-updates';
import type {Member} from './member-access';
import {isScheduleCoach} from './coach-identity.ts';

export const labels={
  entry:['Entry list','报名名单'],schedule:['Schedule','赛程'],order:['Starting order','出场顺序'],
  result:['Results','成绩'],registration:['Registration closing','报名截止提醒'],
  club:['Club calendar','俱乐部日历'],failure:['Sync problems','同步异常'],
} as const;
export type Topic=keyof typeof labels;
export type Language='en'|'zh';
export type Alert={title:string;body:string;tag:string};
export type Change={seq:number;skater_id:string;payload:string};

export function allowedTopics(member:Member):Topic[]{
  const competition:Topic[]=['entry','schedule','order','result'];
  if(isScheduleCoach(member))return competition;
  return [...competition,'registration','club',...(member.role==='admin'&&member.status==='active'?['failure' as const]:[])];
}

export function groupChanges(rows:Change[],scope:Set<string>,topics:Topic[],lang:Language){
  const events=new Map<string,{name:string;seq:number;topics:Set<Topic>}>();
  for(const row of rows){
    if(!scope.has(row.skater_id))continue;
    const u=JSON.parse(row.payload) as OfficialUpdate;
    if(!u.eventId)continue;
    const kinds:Topic[]=[];
    if(u.result)kinds.push('result');
    if(u.entryChanged||u.removed&&!u.result)kinds.push('entry');
    if(u.scheduleChanged)kinds.push('schedule');
    if(u.startingOrderChanged||u.startingOrderPublished)kinds.push('order');
    const matched=kinds.filter(t=>topics.includes(t));
    if(!matched.length)continue;
    const group=events.get(u.eventId)??{name:u.eventName,seq:row.seq,topics:new Set<Topic>()};
    group.seq=Math.max(group.seq,row.seq);
    for(const kind of matched)group.topics.add(kind);
    events.set(u.eventId,group);
  }
  return Array.from(events,([id,group])=>{
    const list=[...group.topics].map(t=>labels[t][lang==='zh'?1:0]).join(' · ');
    return {key:'event:'+id+':'+group.seq,alert:{tag:'event:'+id,title:group.name.slice(0,130),body:lang==='zh'?'HSC 更新 · '+list:'HSC update · '+list}};
  });
}
