import type {OfficialUpdate} from './official-updates';
import type {Member} from './member-access';
import {isScheduleCoach} from './coach-identity.ts';

export const labels={
  entry:['Entry list','报名名单'],schedule:['Schedule','赛程'],order:['Starting order','出场顺序'],
  result:['Results','成绩'],registration:['Registration closing','报名截止提醒'],
  club:['Club calendar','俱乐部日历'],
} as const;
export type Topic=keyof typeof labels;
export type Language='en'|'zh';
export type Alert={title:string;body:string;tag:string};
export type Change={seq:number;skater_id:string;payload:string};

export function allowedTopics(member:Member):Topic[]{
  const competition:Topic[]=['entry','schedule','order','result'];
  if(isScheduleCoach(member))return competition;
  return [...competition,'registration','club'];
}

type UpdateKind='entry'|'order'|'schedule'|'result';
type Person={name:string;details:Map<string,string>};
type EventGroup={name:string;seq:number;people:Map<string,Person>};

function short(value:string,max:number){
  const chars=Array.from(value.replace(/\s+/g,' ').trim());
  return chars.length>max?chars.slice(0,max-1).join('')+'…':chars.join('');
}

function describe(u:OfficialUpdate,kind:UpdateKind,zh:boolean){
  const join=(...parts:(string|undefined)[])=>parts.filter(Boolean).join(' · ');
  if(kind==='result'&&u.result){
    const r=u.result;
    const what=r.withdrawn?(zh?'已退赛':'Withdrawn'):r.revised?(zh?'成绩已修订':'Results revised'):(zh?'成绩已公布':'Results posted');
    return join(what,u.categories?.[0],
      !r.withdrawn&&r.rank!=null&&r.rank!==''?(zh?'名次 '+r.rank:'Rank '+r.rank):undefined,
      !r.withdrawn&&r.totalScore!=null&&r.totalScore!==''?r.totalScore+(zh?' 分':' pts'):undefined);
  }
  if(kind==='order'){
    const order=u.changedOrders?.[0];
    const estimated=order?order.estimatedFromShort:u.estimatedFromShort;
    const what=estimated?(zh?'预计出场顺序':'Estimated starting order'):
      u.startingOrderPublished?(zh?'出场顺序已公布':'Starting order posted'):(zh?'出场顺序已更新':'Starting order updated');
    return join(what,order?.program,order?.startNumber?'#'+order.startNumber:undefined,order?.individualTime||undefined,order?.category,
      (u.changedOrders?.length??0)>1?'+'+(u.changedOrders!.length-1):undefined);
  }
  if(kind==='schedule'){
    const slots=u.changedSessions??(u.sessions?.length===1?u.sessions:[]);
    const slot=slots[0];
    return join(zh?'赛程已更新':'Schedule updated',slot&&[slot.date,[slot.start,slot.end].filter(Boolean).join('–'),slot.rink].filter(Boolean).join(' '),
      slot?.category,slots.length>1?'+'+(slots.length-1):undefined);
  }
  return join(u.removed?(zh?'已移出报名名单':'Removed from entry list'):(zh?'报名名单已更新':'Entry list updated'),
    u.categories?.join(', '));
}

function summary(people:Person[],zh:boolean){
  // Keep the first line useful even on a collapsed lock screen.
  const lines=people.map(p=>p.name+(zh?'：':' — ')+[...p.details.values()].join(' / '));
  const shown:string[]=[];
  for(const line of lines){
    const next=short(line,people.length===1?220:110);
    if(shown.length&&shown.join('\n').length+next.length>220)break;
    shown.push(next);
  }
  const left=people.length-shown.length;
  if(left)shown.push(zh?'另有 '+left+' 位选手':'+'+left+' more skater'+(left===1?'':'s'));
  return shown.join('\n');
}

export function groupChanges(rows:Change[],scope:Set<string>,topics:Topic[],lang:Language,names:Map<string,string>=new Map()){
  const events=new Map<string,EventGroup>(),zh=lang==='zh';
  for(const row of rows){
    if(!scope.has(row.skater_id))continue;
    const u=JSON.parse(row.payload) as OfficialUpdate;
    if(!u.eventId)continue;
    const kinds:UpdateKind[]=[];
    if(u.result)kinds.push('result');
    if(u.startingOrderChanged||u.startingOrderPublished)kinds.push('order');
    if(u.scheduleChanged)kinds.push('schedule');
    if(u.entryChanged||u.removed&&!u.result)kinds.push('entry');
    const matched=kinds.filter(t=>topics.includes(t));
    if(!matched.length)continue;
    const group:EventGroup=events.get(u.eventId)??{name:u.eventName,seq:row.seq,people:new Map()};
    group.seq=Math.max(group.seq,row.seq);
    const person:Person=group.people.get(row.skater_id)??{
      name:short(names.get(row.skater_id)||u.skaterName||(zh?'你的选手':'Your skater'),60),details:new Map()};
    for(const kind of matched){
      const key=kind==='result'?kind+'|'+u.categories?.[0]:kind;
      person.details.set(key,describe(u,kind,zh));
    }
    group.people.set(row.skater_id,person);
    events.set(u.eventId,group);
  }
  return Array.from(events,([id,group])=>{
    // The latest matching change identifies this batch for retries, Web Push Topic and browser tag.
    const key='event:'+id+':'+group.seq;
    return {key,alert:{tag:key,title:short(group.name,130),body:summary([...group.people.values()],zh)}};
  });
}
