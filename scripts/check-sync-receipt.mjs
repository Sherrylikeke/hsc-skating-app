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
