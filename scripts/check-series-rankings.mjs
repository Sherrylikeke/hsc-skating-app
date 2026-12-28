import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {homeRankings,rankingPosts,rankingSource,refreshRankings} from '../lib/series-rankings.ts';

const sql=new DatabaseSync(':memory:');
sql.exec('CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT); CREATE TABLE history_records(payload TEXT)');
const db={prepare(query){
  const stmt=sql.prepare(query);
  return {bind(...args){return {first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),run:()=>stmt.run(...args)}}};
}};
const today='2026-12-28';
const skaters=['a','b','c','d','e','f','g','h'].map(id=>({id,name:id.toUpperCase(),archived:id==='h'}));
const ids=['a','b','c','d','e','f','h'];
const entry=(id,category)=>({skaterIds:[id],category});
const events=[
 {start:'2027-01-15',name:'Provincial Series #9',participants:[entry('a','STAR 5'),entry('g','STAR 7'),entry('h','STAR 8')]},
 {start:'2026-10-15',name:'Sectional Series October',participants:[entry('b','Senior Women'),entry('f','STAR 9')],startingOrders:[entry('c','Pre-Novice Men')]},
 {start:'2026-03-02',name:'Provincial Series',participants:[entry('e','STAR 5')]},
 {start:'2026-12-01',name:'Unrelated Cup',participants:[entry('e','Junior')]}
];
for(const [id,status,start_date] of [['d','result','2026-08-01'],['e','withdrawn','2026-08-01'],['e','result','2026-06-30']])
  sql.prepare('INSERT INTO history_records VALUES (?)').run(JSON.stringify({skater_ids:[id],event_name:'Ontario Sectional Series',category:'Novice',start_date,status}));
const read=(date=today)=>homeRankings(db,date,ids,skaters,events);
const groups=await read();
assert.deepEqual(groups.map(g=>g.names),[['A','C','F'],['B','C','D']]);
assert.deepEqual(groups.map(g=>g.editions[0].asOf),['2026-12-21','2026-11-09']);
assert.deepEqual(groups.map(g=>g.editions.length),[2,3]);
assert.deepEqual(await homeRankings(db,today,[],skaters,events),[]);
assert.deepEqual(await read('2027-07-01'),[]);
const post=groups[0].editions[0];
const link=(file,label='View rankings')=>'<a href="'+file+'">'+label+'</a>';
const pdf='https://skateontario.org/wp-content/uploads/2026/12/Ranking_2026-12-27.pdf';
const bad=link('https://evil.example/fake.pdf')+link(pdf.replace('Ranking','Qualifying-Structure'));
const article={date:post.published+'T12:00:00',link:post.post,title:{rendered:'Provincial Series Rankings – December 2026'},content:{rendered:bad+link(pdf)+link(pdf)}};
const source=async()=>new TextEncoder().encode(JSON.stringify([article]));
assert.equal((await refreshRankings(db,today,source)).updated,true);
assert.equal((await refreshRankings(db,today,source)).updated,false);
const revised=await read();
assert.equal(revised[0].editions.length,2);
assert.deepEqual(revised[0].editions[0].files.map(f=>f.url),[pdf]);
assert.deepEqual(revised[1],groups[1]);
article.content.rendered=bad;
await assert.rejects(refreshRankings(db,today,source),/PDF/);
await assert.rejects(refreshRankings(db,today,async()=>new Uint8Array()));
assert.deepEqual(await read(),revised);
const january={...article,date:'2027-01-08T10:00:00',link:article.link+'january/',content:{rendered:link(pdf.replace('2026-12-27','2027-01-07'))}};
await assert.rejects(refreshRankings(db,'2027-01-10',async()=>new TextEncoder().encode(JSON.stringify([article,january]))),/PDF/);
assert.equal((await read('2027-01-10'))[0].editions[0].asOf,'2027-01-07');
assert.equal(rankingPosts([{...article,title:{rendered:'Waitlists'}}],today).length,0);
console.log('Ranking scope, current season, history, mixed categories, revisions, safe URLs and outage retention passed.');
if(process.argv.includes('--live')){
  const now=new Date().toLocaleDateString('en-CA',{timeZone:'America/Toronto'});
  const res=await fetch(rankingSource(now).replace('://skateontario.', '://www.skateontario.'),{signal:AbortSignal.timeout(15000)});
  assert.ok(res.ok);
  const bytes=new Uint8Array(await res.arrayBuffer());
  const check=await refreshRankings(db,now,async()=>bytes);
  const actual=await read(now);
  console.log(check,actual.map(g=>[g.series,g.editions[0].asOf,g.editions.length]));
  if(now===today){
    assert.equal(check.posts,5);
    assert.deepEqual(actual.flatMap(g=>g.editions.map(e=>e.files[0].url)),groups.flatMap(g=>g.editions.map(e=>e.files[0].url)));
  }
}
