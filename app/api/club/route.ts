import {homeRankings} from '../../../lib/series-rankings';
import {ensureHistory,profiles,profilesWithRegistrationHistory,readLiveEvents,readPlans,readSyncStatus,recordsFor,historyMeta,historyEventList,recentRecords} from '../../../lib/club-store';
import {readNotices} from '../../../lib/club-notices';
import {todayToronto} from '../../../lib/club-types';
import {requestMember} from '../../../lib/member-runtime';
import {accessibleSkaters,schedulePreferences,failure,json} from '../../../lib/member-access';
import {db} from '../../../lib/club-store';
import {clubEventResponse,clubSyncResponse} from '../../../lib/club-response';
import {scheduleCoachProfile} from '../../../lib/coach-profile';
export const dynamic='force-dynamic';
export async function GET(request:Request){
  try{
    const member=await requestMember(request);const admin=member.role==='admin'&&member.status==='active';const ids=await accessibleSkaters(db(),member);
    const {preferredSkaterIds:pinned,membershipClaimStatus}=await schedulePreferences(db(),member,ids);
    await ensureHistory();const params=new URL(request.url).searchParams;
    if(params.has('skater')){if(!(await profiles({includeArchived:admin})).some(skater=>skater.id===params.get('skater')))return json({error:'Skater not found.'},404);return json({records:await recordsFor({skater:params.get('skater')!})});}
    if(params.has('event'))return json({records:await recordsFor({event:params.get('event')!})});
    const live=readLiveEvents();
    const [allSkaters,events,plans,sync,recent,historyEvents,notices]=await Promise.all([profiles({includeArchived:true,events:live}),live,readPlans(),readSyncStatus(),recentRecords(pinned),historyEventList(),readNotices(todayToronto()).catch(()=>null)]);
    const archivedSkaters=allSkaters.filter(skater=>skater.archived);
    const archivedIds=new Set(archivedSkaters.map(skater=>skater.id));
    const skaters=await profilesWithRegistrationHistory(allSkaters.filter(skater=>!skater.archived),todayToronto());
    const asOf=historyEvents.reduce((latest,event)=>(event.end||event.start)>latest?(event.end||event.start):latest,historyMeta.asOf);
    const rankings=await homeRankings(db(),todayToronto(),pinned,skaters,events).catch(()=>{
      console.warn('Series rankings unavailable');return [];
    });
    return json({member,notices,rankings,membershipClaimStatus,scheduleCoachName:(await scheduleCoachProfile(db(),member)).name,parentEditableSkaterIds:member.role==='parent'&&member.status==='active'?ids:[],ownSkaterIds:pinned,writableSkaterIds:admin?skaters.map(skater=>skater.id):member.role==='coach'?ids:[],skaters:skaters.sort((first,second)=>Number(pinned.includes(second.id))-Number(pinned.includes(first.id))),...(admin?{archivedSkaters}:{}),events:events.map(event=>clubEventResponse(event,admin,archivedIds)),plans:plans.filter(row=>!archivedIds.has(row.skaterId)&&(admin||ids.includes(row.skaterId))),sync:clubSyncResponse(sync,admin),recent,historyEvents,summary:historyMeta.summary,asOf,window:historyMeta.window,reviews:admin?historyMeta.reviews:[],limitations:historyMeta.limitations});
  }catch(error){return failure(error);}
}
