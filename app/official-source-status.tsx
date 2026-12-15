'use client';
import {text,useLanguage} from '../lib/i18n';
import type {SyncStatus} from '../lib/club-types';

export default function OfficialSourceStatus({sync}:{sync:SyncStatus}){
  const locale=useLanguage();
  const format=(value?:string)=>value?new Intl.DateTimeFormat(locale==='en'?'en-CA':'zh-CN',{timeZone:'America/Toronto',dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):text('Not yet recorded','尚无记录');
  return <section className="club-panel club-source-status" aria-label={text('Official data updates','官网数据更新')}>
    <h2>{text('How official updates reach this page','官网更新如何进入此页面')}</h2>
    <p>{text('This page reloads saved records when a server source check finishes. Administrators can start a new check.','服务器完成官网检查后，此页面会重新读取存档。管理员可发起新的检查。')}</p>
    <dl className="club-sync-facts"><div><dt>{text('Last successful calendar check','最近日历读取成功')}</dt><dd>{format(sync.lastCalendarSuccess)}</dd></div><div><dt>{text('Last completed sync','最近完成同步')}</dt><dd>{format(sync.lastFinishedAt)}</dd></div></dl>
    {sync.error&&<p role="status">{text('Some source checks need review. Previous valid records are retained: ','部分来源检查待核对，继续保留上次有效资料：')}{sync.error}</p>}
    <details><summary>{text('Scope and update limits','同步范围与更新限制')}</summary><p>{text('The hourly task checks the Skate Ontario and Skate Canada calendars and tracks Canada Winter Games figure skating. Each run imports up to three events, prioritizing events in progress, published revisions and unfinished entry lists. Individual events are checked on rotation. An import warning appears beside any documents that need review.','小时任务读取 Skate Ontario 和 Skate Canada 日历，并跟踪 Canada Winter Games 花滑。每轮最多导入三场赛事，优先处理正在进行的赛事、新修订资料和未完成的报名名单。逐场检查按轮次进行。待核对文档会显示导入提示。')}</p></details>
  </section>;
}
