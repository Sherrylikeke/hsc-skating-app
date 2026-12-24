'use client';
import {useState} from 'react';
import type {ClubEvent,ClubSkater} from '../lib/club-types';
import {todayToronto} from '../lib/club-types';
import {clubAgenda,type Notice} from '../lib/club-calendar';
import {text,currentLocale} from '../lib/i18n';
import './club-calendar.css';

type Props={
  events:ClubEvent[];
  skaters:ClubSkater[];
  notices:Notice[]|null;
  admin:boolean;
  onEvent:(id:string)=>void;
  reload:()=>Promise<unknown>;
};

export default function ClubCalendar({events,skaters,notices,admin,onEvent,reload}:Props){
  const [draft,setDraft]=useState<Notice|null>(null);
  const [expanded,setExpanded]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const today=todayToronto();
  const items=clubAgenda(events,skaters,notices||[],today);
  const labels={
    test:text('Test Day','测试日'),show:text('Ice Show','冰演'),
    other:text('Club event','俱乐部活动'),competition:text('Competition','比赛')
  };
  const day=new Intl.DateTimeFormat(currentLocale(),{month:'short',day:'numeric',timeZone:'UTC'});
  const format=(date:string)=>day.format(new Date(date+'T12:00:00Z'));
  function edit(value:Notice|null){
    setError(false);
    setDraft(value);
  }
  async function save(action:'save'|'remove'){
    if(!draft || busy)return;
    if(action==='remove'&&!window.confirm(text('Remove this event from the club calendar?','确认从俱乐部日历撤下这项活动？')))return;
    setBusy(true);
    setError(false);
    try{
      const response=await fetch('/api/club/calendar',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,id:draft.id,notice:draft})});
      if(!response.ok)throw new Error();
      setDraft(null);
      await reload();
    }catch{setError(true);}
    finally{setBusy(false);}
  }
  return <section className="hsc-agenda" aria-labelledby="hsc-agenda-title">
    <header>
      <h2 id="hsc-agenda-title">{text('Club Calendar','俱乐部日历')}</h2>
      {admin&&!draft&&<button onClick={()=>edit({id:'',title:'',kind:'test',start:today,end:'',time:'',location:'',details:''})}>
        {text('+ Add event','＋ 新增活动')}</button>}
    </header>
    {admin&&draft&&<form onSubmit={e=>{e.preventDefault();void save('save');}}>
      <fieldset disabled={busy}>
        <label>{text('Type','类型')}<select value={draft.kind} onChange={e=>setDraft({...draft,kind:e.target.value as Notice['kind']})}>
          <option value="test">{labels.test}</option><option value="show">{labels.show}</option><option value="other">{labels.other}</option>
        </select></label>
        <label>{text('Event name','活动名称')}<input required maxLength={100} pattern=".*\\S.*" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
        <label>{text('Start date','开始日期')}<input required type="date" value={draft.start} onChange={e=>setDraft({...draft,start:e.target.value})}/></label>
        <label>{text('End date (optional)','结束日期（选填）')}<input type="date" min={draft.start} value={draft.end} onChange={e=>setDraft({...draft,end:e.target.value})}/></label>
        <label>{text('Start time (ET)','开始时间（多伦多）')}<input type="time" value={draft.time} onChange={e=>setDraft({...draft,time:e.target.value})}/></label>
        <label>{text('Location','地点')}<input maxLength={120} value={draft.location} onChange={e=>setDraft({...draft,location:e.target.value})}/></label>
        <label className="agenda-wide">{text('Announcement','通知内容')}<textarea maxLength={500} value={draft.details} onChange={e=>setDraft({...draft,details:e.target.value})}/></label>
        <div className="agenda-wide">
          <button type="submit">{text('Save event','保存活动')}</button>
          <button type="button" onClick={()=>edit(null)}>{text('Cancel','取消')}</button>
          {draft.id&&<button type="button" onClick={()=>void save('remove')}>{text('Remove','撤下')}</button>}
        </div>
      </fieldset>
    </form>}
    {error&&<p role="alert">{text('Save failed. Check the event and try again.','保存失败，请检查活动信息并重试。')}</p>}
    {notices===null&&<p role="alert">{text('Club announcements unavailable.','俱乐部通知加载失败。')} <button onClick={()=>void reload()}>{text('Retry','重试')}</button></p>}
    {!items.length&&notices!==null&&<p>{text('No upcoming club events.','近期暂无俱乐部活动。')}</p>}
    {items.slice(0,expanded?items.length:3).map(item=>{
      const live=item.start<=today;
      const content=<>
        <span className="agenda-date">{format(item.start)}{item.end!==item.start&&' – '+format(item.end)}
          {item.time&&<small>{item.time} ET</small>}</span>
        <span className="agenda-body"><span className="agenda-kind">{live&&text('Today · ','今天 · ')}{labels[item.kind]}</span>
          <strong>{item.title}</strong>{item.location&&<small>{item.location}</small>}
          {item.details&&<small>{item.details}</small>}
        </span>
      </>;
      return item.kind==='competition'?
        <button className="agenda-row" key={'event-'+item.id} onClick={()=>onEvent(item.id)}>{content}<span aria-hidden="true">›</span></button>:
        <div className="agenda-row agenda-highlight" key={'notice-'+item.id}>{content}
          {admin&&!draft&&<button aria-label={text('Edit ','编辑')+item.title} onClick={()=>edit({...item,end:item.end===item.start?'':item.end})}>{text('Edit','编辑')}</button>}
        </div>;
    })}
    {items.length>3&&<button className="agenda-more" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded}>
      {expanded?text('Show less','收起'):text('View all events','查看全部活动')+' ('+items.length+')'}</button>}
  </section>;
}
