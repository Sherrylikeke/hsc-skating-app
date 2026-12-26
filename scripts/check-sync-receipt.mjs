import assert from 'node:assert/strict';
import {verifyRun,recordRun,recentRuns} from '../lib/sync-receipt.ts';
let data='[]';
const db={prepare:()=>({bind:(...args)=>({
 all:async()=>({results:[{id:'A',checked:'t'}]}),
 first:async()=>({value:data,checked:'t',records:2}),
 run:async()=>{data=args[1]}
})})};
let run=await verifyRun(db,'start',['A'],[{id:'A',checkedAt:'t'}],[{id:'A',checkedAt:'t',records:2}],[]);
assert.equal(run.outcome,'ok');
await recordRun(db,{started:'start',outcome:'running'});
await recordRun(db,run);
assert.deepEqual(await recentRuns(db),[run]);
for(const [ids,details,results,errors] of [
  [['A','B'],[],[],[]],[['A'],[{id:'A',checkedAt:'old'}],[],[]],
  [['A'],[],[{id:'A',checkedAt:'t',records:3}],[]],[['A'],[],[],['parse failed']]
])assert.equal((await verifyRun(db,'start',ids,details,results,errors)).outcome,'partial');
console.log('Sync receipt checks passed');

import {hourlyDetails} from '../lib/sync-selection.ts';
const meets=Array.from({length:9},(_,i)=>({id:String(i),name:'Meet',start:'2027-01-10',participants:i>=3?[{skaterIds:['S']}]:[]}));
const selected=hourlyDetails(meets,'2026-12-26',Date.parse('2026-12-26T20:00:00Z'));
assert.equal(selected.length,8);
assert.ok(selected.some(e=>e.id==='7'));
assert.equal(new Set(selected).size,8);
