import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registrationDetails,registrationLink,homeEventCards,announcementLinks,mergeRegistrations,REGISTRATION_PORTAL} from '../lib/event-registration.ts';
import {calendarEvent,discoverDocuments,scheduleRows} from '../lib/official-parser.ts';
import {parseEntryPdf} from '../lib/entry-pdf.ts';
import {readOfficialPdfItems} from '../lib/official-pdf.ts';
import {selectDetailEvents} from '../lib/sync-selection.ts';
import {attachRegistrationHistory,homeRegistrationCategories,registrationYearStart} from '../lib/registration-categories.ts';
import {upcomingCompetitionCards,upcomingGroupWindows} from '../lib/home-schedule.ts';

const source='https://skateontario.org/event/test/',checks=[];
const description=`<p>Advanced Registration: Registration for assigned athletes will open at 10:00 AM ET Monday, November 9, 2026 and will close at 11:59 PM ET Wednesday, November 11, 2026.</p>
<p>Public Registration: The public registration waitlist will open at 12:00 PM ET Thursday, November 12, 2026, and will close at 11:59 PM ET Monday, November 16, 2026.</p>
<p>Music registration closes December 16, 2026.</p>`;
const info=registrationDetails(description,'STAR 1-4 Test',source);
assert.deepEqual(info.registrations.map(({kind,opens,closes})=>({kind,opens,closes})),[{kind:'assigned',opens:'2026-11-09',closes:'2026-11-11'},{kind:'public',opens:'2026-11-12',closes:'2026-11-16'}]);
assert.equal(info.registrations[0].url,REGISTRATION_PORTAL);assert.deepEqual(info.offeredCategories,['STAR 1','STAR 2','STAR 3','STAR 4']);
checks.push('official prose separates assigned/public windows and excludes music deadlines');
assert.deepEqual(info.registrations.map(({opensTime,closesTime,timezone})=>({opensTime,closesTime,timezone})),[{opensTime:'10:00',closesTime:'23:59',timezone:'America/Toronto'},{opensTime:'12:00',closesTime:'23:59',timezone:'America/Toronto'}]);
const table=registrationDetails('ASSIGNED ATHLETE REGISTRATION OPENS: 10:00 AM ET November 9, 2026\nASSIGNED ATHLETE REGISTRATION CLOSES: 11:59 PM ET November 11, 2026\nREGISTRATION OPENS: 12:00 PM ET November 12, 2026\nREGISTRATION CLOSES: 11:59 PM ET November 16, 2026\nMUSIC REGISTRATION CLOSES: December 16, 2026','STAR 1-4 Test',source);
assert.deepEqual(table.registrations,info.registrations);
assert.equal(registrationDetails('REGISTRATION OPENS: February 30, 2027','Test',source).registrations.length,0);
assert.equal(registrationDetails('REGISTRATION OPENS: November 12','Test',source).registrations.length,0);
checks.push('announcement tables agree with prose; invalid or year-less dates stay unconfirmed');
const prose=registrationDetails('Advanced Registration for this event will open at 10:00AM ET Thursday November 12, 2026, and will close Monday November 16, 2026 at 11:59 PM ET.\nPublic registration opens at 1:00 PM ET November 17, 2026 and closes November 19, 2026 at 11:59 PM ET.','Milton',source);
assert.deepEqual(prose.registrations.map(({kind,opens,closes,opensTime,closesTime})=>({kind,opens,closes,opensTime,closesTime})),[{kind:'assigned',opens:'2026-11-12',closes:'2026-11-16',opensTime:'10:00',closesTime:'23:59'},{kind:'public',opens:'2026-11-17',closes:'2026-11-19',opensTime:'13:00',closesTime:'23:59'}]);
const oldAnnouncement=[{...prose.registrations[1],closes:'2026-11-18',opensTime:'12:00',sourceUrl:source+'old.pdf'}];
assert.equal(mergeRegistrations(prose.registrations,oldAnnouncement)[1].closes,'2026-11-19');
assert.equal(mergeRegistrations(prose.registrations,oldAnnouncement)[1].opensTime,'13:00');
const missingTimes={...prose.registrations[1],opensTime:undefined,closesTime:undefined};
assert.equal(mergeRegistrations([missingTimes],oldAnnouncement)[0].opensTime,'12:00');
assert.equal(mergeRegistrations([missingTimes],oldAnnouncement)[0].closesTime,undefined,'Clock must not transfer from a different closing date');
assert.equal(registrationDetails('REGISTRATION OPENS: 13:70 PM ET November 12, 2026\nREGISTRATION CLOSES: November 16, 2026','Test',source).registrations[0].opensTime,undefined);
checks.push('AM/PM and date-before-clock prose retain official phase times; current page dates/times override conflicting PDFs');
const categoryAnnouncement=registrationDetails('CATEGORIES\nThe following categories are to be held at Test:\nSTAR 2 Freeskate Must not have passed STAR 6 assessment.\nSTAR 2/3 Solo Dance Each skater must have passed the STAR 1 assessment.\nMUSIC REQUIREMENTS\nSTAR 9 Women','Test',source);
assert.deepEqual(categoryAnnouncement.offeredCategories,['STAR 2 Freeskate','STAR 2/3 Solo Dance']);
checks.push('announcement categories span lines and exclude assessment thresholds and later unrelated sections');
const event=calendarEvent({id:1,title:'STAR 1-4 Test',url:source,start_date:'2027-01-15',end_date:'2027-01-17',description},'2026-11-11T00:00:00Z');
const skater={id:'mine',name:'Fixture Skater',categories:['STAR 2'],registrationHistory:[{date:'2026-09-01',category:'STAR 2'}],recordCount:1,coach:'',identityPending:false};
const cards=(today,events=[event],ids=['mine'],skaters=[skater])=>homeEventCards(events,skaters,ids,today);
assert.equal(cards('2026-11-01').length,0);assert.equal(cards('2026-11-02').length,1);
assert.deepEqual(cards('2026-11-02')[0].windows.map(window=>window.kind),['assigned','public']);
assert.deepEqual(cards('2026-11-12')[0].windows.map(window=>window.kind),['assigned','public']);
assert.equal(cards('2026-11-16').length,1);assert.equal(cards('2026-11-17').length,0);
checks.push('reminders start 7 calendar days before the first assigned/public phase and stop at public close; both phases remain visible');
const unknownClose={...event,registrations:[{...info.registrations[1],closes:undefined}]};
assert.equal(cards('2026-11-11',[unknownClose]).length,0);
const invalidClose={...event,registrations:[{...info.registrations[1],closes:'2026-11-31'}]};assert.equal(cards('2026-11-11',[invalidClose]).length,0);
const closedPublic={...event,registrations:[{...info.registrations[1],closes:'2026-11-12'},{...info.registrations[0],closes:'2026-12-31'}]};
assert.equal(cards('2026-11-13',[closedPublic]).length,0);
const merged=mergeRegistrations(unknownClose.registrations,info.registrations);assert.equal(merged[0].closes,'2026-11-16');
assert.equal(mergeRegistrations(info.registrations,[{...info.registrations[1],url:'https://uplifterfigureskating.com/#!/events/fixture-cup'}]).find(window=>window.kind==='public').url,'https://uplifterfigureskating.com/#!/events/fixture-cup');
assert.equal(mergeRegistrations(unknownClose.registrations,[{...info.registrations[1],opens:'2026-11-01'}])[0].closes,undefined);
checks.push('closed, missing and invalid public deadlines never fall back to event day; matching announcement dates fill only the same phase');
assert.equal(cards('2026-11-11',[event],[]).length,0);
assert.equal(cards('2026-11-11',[event],['other']).length,0);
assert.equal(cards('2026-11-11',[event],['mine'],[{...skater,categories:['Pre-Novice Men'],registrationHistory:[{date:'2026-09-01',category:'Pre-Novice Men'}]}]).length,0);
assert.equal(cards('2026-11-11',[event],['mine'],[{...skater,categories:['STAR 2 Elements'],registrationHistory:[{date:'2026-09-01',category:'STAR 2 Elements'}]}]).length,0);
assert.equal(cards('2026-11-11',[event],['mine'],[{...skater,identityPending:true}]).length,0);
checks.push('My Skaters preferences, level/discipline and unresolved identities cannot produce unrelated reminders');
const recent=(category,date='2026-10-01')=>({date,category});
const reminderFor=(id,name,offeredCategories)=>({...event,id,name,offeredCategories});
const senior=reminderFor('senior','Sectional Series Senior Cup',['Senior Women']);
const provincial=reminderFor('provincial','Provincial Series Cup',['STAR 5 Women','Pre-Juvenile Women','Women']);
const vague=reminderFor('vague','Unconfirmed Women Cup',['Women']);
const meta=JSON.parse(fs.readFileSync('data/history-meta.json','utf8')).skaters.find(row=>row.name==='Breken Brezden');
const history=JSON.parse(fs.readFileSync('data/history-records.json','utf8'));
const breken=attachRegistrationHistory([{...skater,id:meta.skater_id,name:meta.name,categories:meta.categories,recordCount:meta.record_count}],history.map(row=>({skaterIds:row.skater_ids,date:row.start_date,category:row.category,status:row.status})),'2026-11-11')[0];
assert.deepEqual(homeRegistrationCategories(breken,[],'2026-11-11').categories,['Senior Women / Singles']);
assert.deepEqual(cards('2026-11-11',[provincial,event,vague,senior],[breken.id],[breken]).map(card=>card.event.id),['senior']);
checks.push('actual Breken history recommends Senior Women only; unlevelled Women cannot match provincial or STAR 1–4');
const avaMeta=JSON.parse(fs.readFileSync('data/history-meta.json','utf8')).skaters.find(row=>row.name==='Ava Medeiros');
const ava=attachRegistrationHistory([{...skater,id:avaMeta.skater_id,name:avaMeta.name,categories:avaMeta.categories,recordCount:avaMeta.record_count}],history.map(row=>({skaterIds:row.skater_ids,date:row.start_date,category:row.category,status:row.status})),'2026-11-11')[0];
const lake=JSON.parse(fs.readFileSync('tests/fixtures/lake-superior-2027-registration.json','utf8')).event;
assert.deepEqual(homeRegistrationCategories(ava,[],'2026-11-11').categories,['Juvenile / Singles Women U14']);
assert.deepEqual(cards('2026-11-11',[lake],[ava.id],[ava]).map(card=>card.event.id),[lake.id]);
assert.equal(cards('2026-11-12',[lake],[ava.id],[ava]).length,1);assert.equal(cards('2026-11-13',[lake],[ava.id],[ava]).length,0);
assert.equal(cards('2026-11-11',[{...lake,offeredCategories:['Juvenile Women U14']}],[ava.id],[ava]).length,1);
for(const category of ['Juvenile Men U14','Juvenile Women U12','Pre-Juvenile Women U13','Senior Women','Juvenile Pair'])assert.equal(cards('2026-11-11',[{...lake,offeredCategories:[category]}],[ava.id],[ava]).length,0,category);
assert.equal(cards('2026-11-11',[lake],[breken.id],[breken]).length,0);
const genericJuvenile={...skater,registrationHistory:[recent('Juvenile / Singles')]};
assert.equal(cards('2026-11-11',[lake],['mine'],[genericJuvenile]).length,1,'Known gender-neutral level matches a published gender-neutral singles category');
assert.equal(cards('2026-11-11',[{...lake,offeredCategories:['Juvenile Women']}],['mine'],[genericJuvenile]).length,0,'No gender inferred without a same-skater record');
const conflicting={...genericJuvenile,registrationHistory:[recent('Juvenile / Singles','2026-10-15'),recent('Juvenile Women','2026-10-01'),recent('Juvenile Men','2026-09-01')]};
assert.deepEqual(homeRegistrationCategories(conflicting,[],'2026-11-11').categories,['Juvenile / Singles']);
const changedSeason={...genericJuvenile,registrationHistory:[recent('Juvenile / Singles','2026-10-15'),recent('Juvenile Women U12','2026-06-01')]};
assert.deepEqual(homeRegistrationCategories(changedSeason,[],'2026-11-11').categories,['Juvenile / Singles Women'],'Age band is not borrowed across the season boundary');
const otherLevel={...genericJuvenile,registrationHistory:[recent('Juvenile / Singles','2026-10-15'),recent('Pre-Juvenile Women U13','2026-09-01')]};
assert.deepEqual(homeRegistrationCategories(otherLevel,[],'2026-11-11').categories,['Juvenile / Singles'],'An older level does not supply missing Juvenile details');
const nqJuvenile={...skater,registrationHistory:[recent('Juvenile Women U14 NQ')]};
assert.equal(cards('2026-11-11',[lake],['mine'],[nqJuvenile]).length,0,'Generic qualifying offering must not authorize NQ');
assert.equal(homeRegistrationCategories(ava,[],'2026-11-11').categories.some(category=>/STAR 7|STAR 9|Pre-Juvenile/i.test(category)),false);
checks.push('actual Ava records match open generic Juvenile offerings; same-level detail recovery preserves gender, age, NQ, discipline and season boundaries');
const progressing={...skater,categories:['STAR 2','STAR 3','STAR 5 Women'],registrationHistory:[recent('STAR 2','2025-01-01'),recent('STAR 3','2026-02-01'),recent('STAR 5 Women Free Group 2'),recent('STAR 2/3 Solo Dance','2026-09-01')]};
const star3=reminderFor('star3','STAR 3 Cup',['STAR 3']);
const star5=reminderFor('star5','Provincial Series STAR 5 Cup',['STAR 5 Women']);
const dance=reminderFor('dance','Dance Cup',['STAR 2/3 Solo Dance']);
assert.equal(cards('2026-11-11',[{...dance,offeredCategories:['STAR 3 Solo Dance']}],['mine'],[progressing]).length,1,'Combined dance levels can match either explicitly offered level');
assert.deepEqual(homeRegistrationCategories(progressing,[],'2026-11-11').categories,['STAR 5 Women','STAR 2/3 Solo Dance']);
assert.deepEqual(cards('2026-11-11',[star3,star5,dance],['mine'],[progressing]).map(card=>card.event.id),['dance','star5']);
checks.push('most recent level in each discipline replaces older levels while retaining a separate dance registration');
const beginner={...skater,categories:[],recordCount:0,registrationHistory:[],hasRegistrationHistory:false};
const misleading=reminderFor('misleading','Sectional Series Cup',['STAR 2']);
assert.deepEqual(cards('2026-11-11',[senior,provincial,event,misleading],['mine'],[beginner]).map(card=>card.event.id),[event.id]);
const old=attachRegistrationHistory([beginner],[{skaterIds:['mine'],date:'2025-11-10',category:'Senior Women',status:'result'}],'2026-11-11')[0];
assert.equal(old.hasRegistrationHistory,true);assert.deepEqual(old.registrationHistory,[]);
assert.equal(cards('2026-11-11',[event,senior],['mine'],[old]).length,0);
assert.deepEqual(homeRegistrationCategories({...beginner,registrationHistory:[recent('Women')]},[],'2026-11-11').categories,[]);
assert.deepEqual(homeRegistrationCategories({...beginner,registrationHistory:[recent('STAR 3','2026-02-30'),recent('Senior Women','2027-01-01')]},[],'2026-11-11').categories,[]);
assert.equal(registrationYearStart('2024-02-29'),'2023-02-28');
assert.deepEqual(homeRegistrationCategories({...skater,registrationHistory:[recent('STAR 3','2025-11-11')]},[],'2026-11-11').categories,['STAR 3']);
checks.push('only never-registered skaters default to STAR 1–4; stale, incomplete and invalid history do not invent a current level');
const phasesFixture=JSON.parse(fs.readFileSync('tests/fixtures/registration-phases-2027.json','utf8'));
assert.equal(cards('2026-11-08',[phasesFixture.waterloo],['mine'],[beginner]).length,0);
assert.equal(cards('2026-11-09',[phasesFixture.waterloo],['mine'],[beginner]).length,1,'Assigned opening triggers reminder before the public-only seven-day window');
assert.equal(cards('2026-11-12',[phasesFixture.waterloo],['mine'],[beginner])[0].windows.length,2);
assert.equal(cards('2026-11-12',[phasesFixture.milton],[ava.id],[ava]).length,1);
assert.equal(cards('2026-11-12',[phasesFixture.milton],[breken.id],[breken]).length,0);
assert.equal(cards('2026-11-12',[phasesFixture.milton],['mine'],[beginner]).length,0);
assert.equal(homeEventCards([phasesFixture.milton],[ava],[ava.id],'2026-11-19',Date.parse('2026-11-20T04:58:59Z')).length,1);
assert.equal(homeEventCards([phasesFixture.milton],[ava],[ava.id],'2026-11-19',Date.parse('2026-11-20T04:59:00Z')).length,0,'Known Eastern closing minute expires the prompt');
assert.equal(cards('2026-11-20',[phasesFixture.milton],[ava.id],[ava]).length,0);
checks.push('Milton Juvenile and Waterloo first-time skaters receive both phase details before assigned opening; closure and unrelated levels stay protected');
const entry={id:'p',name:skater.name,category:'Pre-Novice Men',skaterIds:['mine'],sourceUrl:source+'interim.pdf'};
const interim={...event,id:'interim',name:'Interim Cup',start:'2026-12-04',end:'2026-12-06',registrations:[],participants:[entry],blocks:[]};
assert.equal(cards('2026-11-11',[interim]).length,1);assert.equal(cards('2026-12-07',[interim]).length,0);
assert.equal(cards('2026-11-11',[event,interim]).length,1,'Current official categories supersede older profile categories');
assert.ok(scheduleRows([interim],[skater]).every(row=>!row.start&&!row.end),'Interim lists do not manufacture times');
checks.push('interim-only entries appear without schedules; newer official categories take priority over historical levels');
const registered={...closedPublic,participants:[{...entry,category:'STAR 2'}]};
assert.equal(cards('2026-11-17',[registered]).length,1);assert.equal(cards('2026-11-11',[registered])[0].windows.length,0);
const sibling={...skater,id:'sibling',name:'Fixture Sibling'};
const mixed=cards('2026-11-11',[registered],['mine','sibling'],[skater,sibling])[0];
assert.deepEqual(mixed.entered.map(s=>s.id),['mine']);assert.deepEqual(mixed.matching.map(s=>s.id),['sibling']);assert.equal(mixed.windows.length,2);
const scheduled={...registered,blocks:[{id:'official-slot',date:'2027-01-15',start:'10:00',end:'10:30',category:'STAR 2',categoryKey:'STAR 2:FREESKATE',rink:'BLUE RINK',group:null,range:null,activity:'competition',page:2,sourceUrl:'https://skateontario.org/schedule.pdf'}]};
assert.equal(cards('2026-11-17',[scheduled])[0].rows[0].start,'10:00');assert.equal(cards('2026-11-17',[scheduled])[0].rows[0].uncertain,false);
const uncertain={...scheduled,blocks:[{...scheduled.blocks[0],category:'STAR 2 Group 1',group:1}]};
assert.equal(cards('2026-11-17',[uncertain])[0].rows[0].uncertain,true);
checks.push('registered skaters keep their event after closure, receive no repeat registration prompt, and retain published schedule certainty');
const earlier={...interim,id:'earlier',start:'2026-12-01',end:'2026-12-02'};
assert.deepEqual(cards('2026-11-11',[event,interim,earlier],['mine'],[{...skater,categories:['Pre-Novice Men']}]).map(card=>card.event.id),['earlier','interim']);
const datedReminder={...event,offeredCategories:['Pre-Novice Men']};
assert.deepEqual(cards('2026-11-11',[datedReminder,interim,earlier]).map(card=>card.event.id),['earlier','interim',event.id]);
checks.push('competition date orders entered and registration-reminder cards together, independently of registration opening date');
const january={...event,registrations:[{kind:'public',opens:'2027-01-04',closes:'2027-01-07',url:REGISTRATION_PORTAL,sourceUrl:source}]};
assert.equal(cards('2026-12-27',[january]).length,0);assert.equal(cards('2026-12-28',[january]).length,1);
assert.equal(registrationLink('javascript:alert(1)'),null);assert.equal(registrationLink('https://skatereg.ca.attacker.test/'),null);
assert.equal(cards('2026-11-11',[{...event,registrations:[{...info.registrations[0],url:'https://other.test/'}]}]).length,0);
assert.equal(announcementLinks('<a href="/announcement.pdf">Announcement</a><a href="https://other.test/announcement.pdf">Announcement</a>',source).length,1);
assert.equal(registrationDetails('<a href="https://skatereg.ca/#!/events/test-cup">Register</a>'+description,'Test',source).registrations[0].url,'https://skatereg.ca/#!/events/test-cup');
checks.push('year rollover and official platform links are bounded; external announcement sources are not fetched');
assert.equal(discoverDocuments('<a href="/interim.pdf">Interim List</a>',source)[0].kind,'entries');
assert.equal(discoverDocuments('<a href="/interim.pdf">Interim Entry Lists</a>',source)[0].kind,'entries');
const item=(str,x,y)=>({str,x,y});
const pages=[[
 item('Interim Entry Lists',230,750),item('STAR 2',280,710),
 item('Fixture',55,690),item('Skater',170,690),item('Hamilton SC',288,690),
], [item('Second',55,720),item('Athlete',170,720),item('Hamilton SC',288,720),item('STAR 3',280,690),item('Third',55,670),item('Athlete',170,670),item('Hamilton SC',288,670)]];
const parsed=parseEntryPdf(pages,source,[skater]);assert.equal(parsed.length,3);assert.equal(parsed[1].category,'STAR 2');assert.equal(parsed[2].category,'STAR 3');assert.deepEqual(parsed[0].skaterIds,['mine']);
assert.deepEqual(parseEntryPdf(pages,source,[{...skater,identityPending:true}])[0].skaterIds,[]);
assert.deepEqual(parseEntryPdf(pages,source,[skater,{...skater,id:'duplicate'}])[0].skaterIds,[]);
const broken=structuredClone(pages);broken[1][1].x=200;assert.throws(()=>parseEntryPdf(broken,source,[skater]),/分列/);
const categoryColumn=[[item('Interim Entry Lists by Category',200,750),item('Creative Improv 1',55,700),item('Fixture',194,700),item('Skater',282,700),item('Hamilton SC',374,700),item('STAR 2 Elements',55,680),item('Second',194,680),item('Athlete',282,680),item('Hamilton SC',374,680)],[item('Third',194,720),item('Athlete',282,720),item('Hamilton SC',374,720)]];
const columnEntries=parseEntryPdf(categoryColumn,source,[skater]);assert.equal(columnEntries.length,3);assert.equal(columnEntries[0].category,'Creative Improv 1');assert.equal(columnEntries[2].category,'STAR 2 Elements');assert.deepEqual(columnEntries[0].skaterIds,['mine']);
const parisLayout=[
  [item('Interim Entry Lists by Category',213,693),item('FREE SKATE',53,664),item('STAR 4 U13 GIRLS',53,648),
    item('Second',53,633),item('Athlete',196,633),item('Hamilton SC',346,633)],
  [item('Fixture',53,712),item('Skater',196,712),item('Hamilton SC',346,712),item('ICE DANCE',53,698),
    item('STAR 2/3 COUPLES DANCE',53,682),item('Third',53,668),item('Athlete',196,668),item('Hamilton SC',346,668)],
];
const parisEntries=parseEntryPdf(parisLayout,source,[skater]);
assert.deepEqual(parisEntries.map(row=>row.category),['STAR 4 U13 GIRLS','STAR 4 U13 GIRLS','STAR 2/3 COUPLES DANCE']);
const parisCard=upcomingCompetitionCards([{...event,participants:parisEntries,blocks:[]}],[],[skater],[skater.id],'mine',Date.parse('2026-11-30T21:00:00Z'),'2026-11-30').cards[0];
assert.deepEqual(parisCard.waiting.map(({id})=>id),[skater.id]);
assert.equal(parisCard.sessions.length,0);
const invalidParisLayout=structuredClone(parisLayout);
invalidParisLayout[1].splice(4,1);
assert.throws(()=>parseEntryPdf(invalidParisLayout,source,[skater]),/缺少类别/);
checks.push('interim spreadsheet columns, page continuation and category boundaries preserve exact-name safeguards');
for(const [file,count,category] of [['niagara-2026-interim-entry',547,'STAR 2/3 Solo Dance'],['bowmanville-2026-interim-entry',372,'STAR 3 Team Elements']]){
 const pages=await readOfficialPdfItems(new Uint8Array(fs.readFileSync('tests/fixtures/'+file+'.pdf'))),rows=parseEntryPdf(pages,source,[]);
 assert.equal(rows.length,count);assert.ok(rows.some(row=>row.category===category));
}
checks.push('two current official interim PDF exports preserve all 547 / 372 aligned records');
const future=[{id:'near1',name:'Near',start:'2026-11-15'},{id:'near2',name:'Near',start:'2026-11-20'},{id:'later',name:'January',start:'2027-01-15'},{id:'outside',name:'Outside',start:'2027-08-01'}];
assert.deepEqual(selectDetailEvents(future,'2026-11-11').map(event=>event.id),['near1','near2','later']);
const dueEvents=[...future.slice(0,2),{id:'other',name:'Other',start:'2026-12-15'}, {...phasesFixture.milton,offeredCategories:undefined}, {...phasesFixture.waterloo,offeredCategories:undefined}];
assert.deepEqual(selectDetailEvents(dueEvents,'2026-11-12').map(event=>event.id),['near1','near2',phasesFixture.milton.id]);
dueEvents[3].detailCheckedAt='2026-11-12T10:00:00Z';
assert.equal(selectDetailEvents(dueEvents,'2026-11-12')[2].id,phasesFixture.waterloo.id,'A failed attempt must not starve the next imminent registration');
const app=fs.readFileSync('app/club-app.tsx','utf8');assert.ok(!app.includes('className="club-metrics"'));assert.ok(app.includes("documents.filter(document=>document.kind!=='start-order')"));assert.ok(app.includes('Skate Ontario event details'));
checks.push('distant registration announcements rotate into three-event sync; stats and duplicate order links removed');
const groupSlots = ['09:00','10:00','11:00'].map((start,index)=>({
  id:String(index),slotKey:String(index),eventId:'fixture',skaterId:skater.id,date:'2026-12-04',
  category:'STAR 4 GIRLS U12 GROUP '+(index+1),start,end:start.slice(0,2)+':40',
  rink:'A',activity:'competition',uncertain:true,
}));
const firstWindow=upcomingGroupWindows([groupSlots[2],groupSlots[0],groupSlots[1]]).windows[0];
assert.deepEqual([firstWindow.category,firstWindow.start,firstWindow.end,firstWindow.uncertain,firstWindow.candidates.length],
  ['STAR 4 GIRLS U12','09:00','11:40',true,3]);
const secondDay={...groupSlots[2],date:'2026-12-05'};
assert.equal(upcomingGroupWindows([groupSlots[0],secondDay]).windows.length,2);
assert.equal(upcomingGroupWindows([{...groupSlots[0],activity:'practice'}]).pending.length,1);
checks.push('unknown group shows its full candidate time window without combining dates or practices');

const secondSkater={...skater,id:'second',name:'Second Skater'};
const entriesFor=(...ids)=>ids.map(id=>({skaterIds:[id]}));
const nextCompetitions=[
  {id:'later',name:'Later',start:'2026-12-10',end:'2026-12-10',participants:entriesFor('mine')},
  {id:'fixture',name:'Sooner',start:'2026-12-04',end:'2026-12-05',participants:entriesFor('mine','second')},
  {id:'past',name:'Past',start:'2026-11-20',end:'2026-11-20',participants:entriesFor('mine')},
];
const nearRows=[
  {...groupSlots[2],skaterId:'second',skaterName:secondSkater.name,timezone:'America/Toronto',uncertain:false},
  ...groupSlots.map(row=>({...row,skaterName:skater.name,timezone:'America/Toronto'})),
];
const upcoming=(scope,rows=nearRows)=>upcomingCompetitionCards(nextCompetitions,rows,[skater,secondSkater],['mine','second'],scope,Date.parse('2026-12-01T15:00:00Z'),'2026-12-01').cards;
const byCompetition=upcoming('mine');
assert.deepEqual(byCompetition.map(card=>card.event.id),['fixture','later']);
assert.deepEqual(byCompetition[0].sessions.map(row=>[row.skaterId,row.start,row.end]),[['mine','09:00','11:40'],['second','11:00','11:40']]);
assert.deepEqual(byCompetition[1].waiting.map(row=>row.id),['mine']);
assert.deepEqual(upcoming('skater:second').map(card=>card.sessions.map(row=>row.skaterId)),[['second']]);
assert.deepEqual(upcoming('team',[])[0].waiting.map(row=>row.id),['mine','second']);
checks.push('upcoming groups both skaters by competition date and retains unscheduled entries, including when filtering');

console.log(JSON.stringify({passed:checks.length,checks,fixtureOnly:true,productionWrites:0},null,2));
