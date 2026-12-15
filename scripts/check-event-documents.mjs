import assert from 'node:assert/strict';
import {selectLinkEvents,refreshEventLinks,entryDocumentFor} from '../lib/event-document-sync.ts';
import {retainOngoingEvents,selectDetailEvents} from '../lib/sync-selection.ts';
import {clubEventResponse} from '../lib/club-response.ts';
import {officialEventId} from '../lib/club-types.ts';
import {canadaWinterGames,discardOtherNationalEvents,mergeNationalEvents,skateCanadaEvents,teamOntarioAnnouncement,teamOntarioEntries} from '../lib/national-events.ts';
const checks=[];
const officialNational=skateCanadaEvents(`
  <img alt="2027 Canadian National Skating Championships" src="/photo.jpg">
  <div>2027 Canadian National Skating Championships</div><div>January 12-17, 2027</div>
  <a href="https://skatecanada.ca/event/2027-canadian-national-skating-championships/">Event details</a>
  <img alt="2027 Skate Canada Trophy" src="/trophy.jpg"><div>2027 Skate Canada Trophy</div>
  <div>February 3 – 7, 2027</div><a href="https://skatecanada.ca/event/2027-skate-canada-trophy/">Event details</a>
`,'2026-12-15T14:00:00Z');
assert.deepEqual(officialNational.map(event=>[event.start,event.end]),[['2027-01-12','2027-01-17'],['2027-02-03','2027-02-07']]);
assert.equal(officialNational[1].timezone,'America/Halifax');
const priorOntario=[{...officialNational[0],id:'SO-326985',url:'https://skateontario.org/event/2027-canadian-national-skating-championships/'}];
const combined=mergeNationalEvents(priorOntario,[...officialNational,canadaWinterGames('2026-12-15T14:00:00Z')]);
assert.equal(combined.length,3);
assert.deepEqual(combined.map(event=>event.source),['Skate Canada','Skate Canada','Canada Games']);
assert.equal(combined[0].id,'SO-326985');
assert.ok(combined.every(event=>officialEventId.test(event.id)));
assert.ok(!officialEventId.test('SC-2027/../../not-an-event'));
const nationalDraw=await refreshEventLinks(combined[0],'2027-01-02',async()=>
  '<a href="https://skatecanada.ca/events/results/">Results</a>'+
  '<a href="https://skatingresults.ca/skatecanada/2026-2027-skate-canada-challenge/results">Another event</a>'+
  '<a href="https://skatingresults.ca/skatecanada/2027-canadian-national-skating-championships/results"></a>');
assert.equal(nationalDraw.documents.length,1);
assert.equal(nationalDraw.documents[0].kind,'start-order');
const wrong='https://skatingresults.ca/skatecanada/2026-2027-skate-canada-challenge/results';
const right=nationalDraw.documents[0].url;
const mislabelled={...nationalDraw,participants:[{id:'wrong',sourceUrl:wrong},{id:'right',sourceUrl:right}],
  startingOrders:[{id:'wrong',sourceUrl:wrong+'#/draw'},{id:'right',sourceUrl:right+'#/draw'}]};
const cleaned=discardOtherNationalEvents(mislabelled);
assert.deepEqual(cleaned.participants.map(entry=>entry.id),['right']);
assert.deepEqual(cleaned.startingOrders.map(order=>order.id),['right']);
const announcementUrl='https://skateontario.org/team-ontario-2027-canada-winter-games/';
assert.equal(teamOntarioAnnouncement([
  {id:4,type:'post',subtype:'post',url:announcementUrl,title:'2027 Canada Winter Games Coaching team – Call of Interest'},
  {id:5,type:'post',subtype:'post',url:announcementUrl,title:'Team Ontario &#8211; 2027 Canada Winter Games'}
],'2027')?.id,5);
const team=teamOntarioEntries(`<p><strong><u>Pre-Novice Pair</u></strong></p>
  <ul><li>Fixture One &amp; Fixture Two – Hamilton SC</li><li>Alternates: Fixture Three &amp; Fixture Four – Hamilton SC</li></ul>
  <p><strong>Team Coaches &amp; Manager</strong></p><ul><li>Coach – Hamilton SC</li></ul>`,announcementUrl);
assert.deepEqual(team.map(row=>[row.name,row.club]),[['Fixture One / Fixture Two','Hamilton SC']]);
const event={id:'SO-325865',name:'STAR 1-4 Niagara',url:'https://skateontario.org/event/star-1-4-niagara-2/',start:'2026-12-04',end:'2026-12-06',timezone:'America/Toronto',venue:'Fixture',city:'Fixture',updateText:'',officialModified:'2026-11-12',checkedAt:'2026-11-16T15:00:00Z',detailCheckedAt:'2026-11-11T14:24:06Z',detailError:'PDF date layout needs review',scheduleStatus:'Needs review',entryStatus:'Interim only',documents:[{kind:'entries',url:'https://skateontario.org/interim.pdf',label:'Interim List',hash:'entry-hash',checkedAt:'2026-11-11T14:00:00Z'}],participants:[{id:'fixture',name:'Fixture Skater',category:'STAR 2',skaterIds:['fixture']}],blocks:[]};
// Link text and URL from the official Niagara page checked on 2026-11-16.
const schedule='https://skateontario.org/wp-content/uploads/2026/08/Schedule.pdf';
const page='<a href="/interim.pdf">Interim Entry Lists as of Nov. 4</a><a href="'+schedule+'">Schedule as of Nov. 11</a><a href="'+schedule+'">Schedule</a>';
const before=structuredClone(event),now='2026-11-16T16:00:00Z';
const refreshed=await refreshEventLinks(event,now,async()=>page);
assert.deepEqual(event,before);
assert.equal(refreshed.documents.find(d=>d.kind==='schedule').url,schedule);
assert.equal(refreshed.documents.find(d=>d.kind==='schedule').label,'Schedule as of Nov. 11');
assert.equal(refreshed.documents.find(d=>d.kind==='schedule').checkedAt,undefined);
assert.equal(refreshed.documents.find(d=>d.kind==='entries').hash,'entry-hash');
assert.equal(refreshed.linksCheckedAt,now);assert.equal(refreshed.linksAttemptedAt,now);
assert.equal(refreshed.detailCheckedAt,event.detailCheckedAt);assert.equal(refreshed.detailSuccessAt,undefined);
assert.equal(refreshed.detailError,event.detailError);assert.deepEqual(refreshed.participants,event.participants);assert.deepEqual(refreshed.blocks,[]);
checks.push('Niagara schedule link is saved without a final entry list or supported PDF, keeping its dated label and prior import metadata');
const failed=await refreshEventLinks(refreshed,'2026-11-16T17:00:00Z',async()=>{throw Error('Official page unavailable');});
assert.equal(failed.linksCheckedAt,now);assert.equal(failed.linksAttemptedAt,'2026-11-16T17:00:00Z');
assert.match(failed.linksError,/unavailable/);assert.deepEqual(failed.documents,refreshed.documents);assert.deepEqual(failed.participants,event.participants);
assert.equal((await refreshEventLinks(failed,'2026-11-16T18:00:00Z',async()=>page)).linksError,undefined);
checks.push('page failure retains saved links and data, records only an attempt, and recovery clears only the page error');
const waiting=await refreshEventLinks({...event,documents:[],participants:[]},now,async()=>page);
const scheduleOnly=await refreshEventLinks(waiting,now,async()=>'<a href="'+schedule+'">Schedule</a>');
assert.equal(scheduleOnly.documents.length,1);
assert.equal(entryDocumentFor(scheduleOnly).url,'https://skateontario.org/interim.pdf');
assert.equal(entryDocumentFor({...scheduleOnly,participants:event.participants}),undefined);
const final=await refreshEventLinks(scheduleOnly,now,async()=>page+'<a href="/final.pdf">Official Entry Lists</a>');
assert.equal(entryDocumentFor(final).url,'https://skateontario.org/final.pdf');
const recent=Date.parse(now);
assert.equal(selectDetailEvents([{...event,id:'nearer',start:'2026-11-21'}, {...scheduleOnly,detailCheckedAt:now}],'2026-11-16',recent)[0].id,event.id);
checks.push('new Interim links keep their first import priority through page removal, and a live official list replaces the fallback');
const stratford={...event,id:'SO-325466',url:'https://skateontario.org/event/provincial-series-7-stratford/',start:'2026-12-17',end:'2026-12-20',documents:[],participants:[]};
const archived=await refreshEventLinks(stratford,now,async()=>'');
assert.match(entryDocumentFor(archived).url,/Stratford-Interim-Entry-Lists_v2_\.pdf$/);
assert.equal(entryDocumentFor(await refreshEventLinks({...stratford,start:'2025-12-18'},now,async()=>'')),undefined);
checks.push('the verified Stratford backfill is scoped to the matching event and season');
const events=Array.from({length:37},(_,index)=>({...event,id:'SO-'+index,start:'2027-01-01',end:'2027-01-02',detailCheckedAt:undefined}));
for(let round=0;round<13;round++){
  const selected=selectLinkEvents(events,'2026-11-16');assert.equal(selected.length,3);
  for(const candidate of selected)candidate.linksAttemptedAt='2026-11-16T'+String(round).padStart(2,'0')+':00:00Z';
}
assert.ok(events.every(e=>e.linksAttemptedAt));
const expired={...event,id:'expired',end:'2026-11-15'},distant={...event,id:'distant',start:'2027-12-01',end:'2027-12-02'};
assert.deepEqual(selectLinkEvents([expired,distant,event],'2026-11-16').map(e=>e.id),[event.id]);
const directory='https://skateontario.org/results/27STRAT/';
const drawPdf={kind:'start-order',url:directory+'star2.pdf',label:'Starting Order',category:'STAR 2 Group 1',sourceDirectoryUrl:directory,checkedAt:now};
const drawPage='<a href="'+directory+'">Start Orders</a>';
const cached=await refreshEventLinks({...event,documents:[drawPdf]},now,async()=>drawPage);
assert.deepEqual(cached.documents,[drawPdf],'Link discovery retains verified directory documents and progress');
const watched={...event,id:'watched',linksAttemptedAt:now};
const ordinarySites=events.slice(0,4);
assert.equal(selectLinkEvents([...ordinarySites,watched],'2026-11-16')[0].id,'watched');
assert.equal(selectLinkEvents([...ordinarySites,watched],'2026-11-16').length,4);
const queued={...event,id:'new-draw',start:'2026-12-14',end:'2026-12-15',detailCheckedAt:now,documents:[{kind:'start-order',url:directory,label:'Start Orders'}]};
assert.equal(selectDetailEvents([event,{...event,id:'second',start:'2026-12-12'},queued],'2026-11-16',recent)[0].id,queued.id);
const ongoing={...event,id:'wasaga',start:'2026-12-03',end:'2026-12-06',documents:[drawPdf]};
const incoming=retainOngoingEvents([queued], [ongoing,{...ongoing,id:'ended',end:'2026-12-04'}], '2026-12-05');
assert.deepEqual(incoming.map(e=>e.id),[queued.id,ongoing.id]);
assert.equal(selectDetailEvents(incoming,'2026-12-05')[0].id,ongoing.id);
assert.deepEqual(retainOngoingEvents([{...ongoing,end:'2026-12-04'}],[ongoing],'2026-12-05'),[]);
checks.push('37 active events rotate within 13 successful rounds; failed attempts move on and ended/out-of-window events do not consume slots');
const ordinary=clubEventResponse({...refreshed,linksError:'internal-source-error'},false),admin=clubEventResponse(refreshed,true);
assert.ok(ordinary.documents.some(d=>d.url===schedule));assert.equal(ordinary.needsReview,true);
for(const field of ['linksCheckedAt','linksAttemptedAt','linksError','detailCheckedAt','detailSuccessAt','detailError'])assert.equal(ordinary[field],undefined,field);
assert.equal(admin.linksCheckedAt,now);
checks.push('ordinary members receive the schedule link without raw diagnostics; administrators retain independent link and import timestamps');
console.log(JSON.stringify({passed:checks.length,checks,fixtureOnly:true,productionWrites:0},null,2));
