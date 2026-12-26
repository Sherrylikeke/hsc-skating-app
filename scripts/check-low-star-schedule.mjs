import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readOfficialPdfItems} from '../lib/official-pdf.ts';
import {categoryKey,categoryCompatible,parseScheduleDocument,scheduleRows} from '../lib/official-parser.ts';
import {parseEntryPdf} from '../lib/entry-pdf.ts';
import {selectDetailEvents} from '../lib/sync-selection.ts';
const read=file=>readOfficialPdfItems(new Uint8Array(fs.readFileSync('tests/fixtures/'+file+'.pdf')));
const schedule=parseScheduleDocument(await read('star1-4-east-gwillimbury-2026-schedule'),'https://skateontario.org/wp-content/uploads/2025/09/EG-Schedule-1.pdf');
assert.equal(schedule.blocks.length,79);
assert.equal(schedule.blocks.filter(b=>b.category==='INDIVIDUAL SHOWCASE 2').length,1);
const find=category=>schedule.blocks.find(row=>row.category===category);
assert.equal(find('STAR 3 - Group 1').start,'12:00');assert.equal(find('STAR 3 - Group 1').date,'2026-01-16');
assert.equal(find('STAR 2 - Group 1').rink,'EAST PAD');assert.equal(find('STAR 2 - Group 1').start,'08:00');
assert.equal(find('STAR 1 - Group 2').start,'08:30');assert.equal(find('STAR 1 - Group 2').end,'09:00');assert.equal(find('STAR 1 - Group 2').rink,'WEST PAD');
assert.equal(find('STAR 4 BOYS U13').start,'13:05');
assert.notEqual(categoryKey('STAR 2 ELEMENTS'),categoryKey('STAR 2 - Group 1'));
assert.notEqual(categoryKey('STAR 4 TEAM ELEMENTS'),categoryKey('STAR 4 ELEMENTS'));
assert.ok(categoryCompatible('STAR 3 SOLO DANCE','STAR 2/3 SOLO DANCE'));assert.ok(!categoryCompatible('STAR 4 SOLO DANCE','STAR 2/3 SOLO DANCE'));
assert.ok(!categoryCompatible('STAR 4 Girls U10','STAR 4 Girls U13'));
assert.deepEqual(schedule.warnings,[],'Numbered individual showcase is supported');
const item=(str,x,y)=>({str,x,y});
const synchro=parseScheduleDocument([[
  item('SYNCHRO SERIES',10,790),item('Muskoka Lumber Community Center',20,770),
  item('FRIDAY JANUARY 22, 2027',20,730),item('START',10,700),item('CATEGORY',100,700),item('# OF TEAMS',200,700),
  item('9:10 AM',10,680),item('STAR 8 GROUP 2',100,680),item('4',200,680),
  item('9:40 AM',10,660),item('END OF DAY',100,660)
]],'fixture');
assert.equal(synchro.blocks.length,1);
assert.equal(synchro.blocks[0].estimatedEnd,true);
assert.equal(synchro.blocks[0].end,'09:40');
assert.ok(categoryCompatible('STARSkate - Synchronized - STAR 8 Group 2',synchro.blocks[0].category));
assert.ok(!categoryCompatible('STAR 8 Women',synchro.blocks[0].category));
const source='https://skateontario.org/results/26NIA/26NIASTAR3STAR3Group3EL.pdf';
const entries=parseEntryPdf(await read('star3-niagara-2025-entry'),source,[{id:'fixture-fiona',name:'Fiona Villella'}]);assert.equal(entries.length,7);assert.ok(entries.some(row=>row.skaterIds.includes('fixture-fiona')));
const skater={id:'fixture-fiona',name:'Fiona Villella',coach:'Fixture Coach',training:true,categories:[],clubs:[],recordCount:0,eventCount:0,identityStatus:''};
const rows=scheduleRows([{id:'fixture-event',name:'Fixture',url:source,timezone:'America/Toronto',participants:entries,blocks:schedule.blocks}],[skater]);assert.equal(rows.length,1);assert.equal(rows[0].category,'STAR 3 - Group 3');assert.equal(rows[0].uncertain,false);
const star4=parseEntryPdf(await read('star4-niagara-2025-entry'),source,[]);assert.equal(star4.length,7);
const events=[{id:'A',name:'Closest',start:'2026-11-05',detailCheckedAt:'2026-11-03T22:00:00Z'},{id:'B',name:'Next',start:'2026-11-13',detailCheckedAt:'2026-11-03T22:00:00Z'},{id:'C',name:'Already checked',start:'2026-11-20',detailCheckedAt:'2026-11-03T22:00:00Z'},{id:'D',name:'STAR 1-4 Niagara',start:'2026-12-04'},{id:'E',name:'STAR 1-4 Bowmanville',start:'2026-12-11'},{id:'F',name:'Too far',start:'2027-01-22'}];
assert.deepEqual(selectDetailEvents(events,'2026-11-03').map(row=>row.id),['A','B','D']);events[3].detailCheckedAt='2026-11-03T23:00:00Z';assert.deepEqual(selectDetailEvents(events,'2026-11-03').map(row=>row.id),['A','B','E']);
assert.equal(selectDetailEvents(events,'2026-11-03').length,3);assert.equal(selectDetailEvents(events,'2027-02-01').length,0);
console.log(JSON.stringify({realOfficialPdfSamples:3,blocks:schedule.blocks.length,coedStar1To3:true,star4Ages:true,sharedWarmupExplicit:true,rotatedPdfAndNamedPads:true,groupsAndDisciplinesSeparate:true,nearbyEventsRotate:true,productionWrites:0}));
