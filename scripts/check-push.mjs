import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {registerHooks} from 'node:module';
import {createECDH,randomBytes} from 'node:crypto';
import fs from 'node:fs';
import ts from 'typescript';

const sql=new DatabaseSync(':memory:');
const db={prepare(query){
  const statement=sql.prepare(query);
  return {args:[],bind(...args){this.args=args;return this;},async first(){return statement.get(...this.args);},
    async run(){return {meta:statement.run(...this.args)};},async all(){return {results:statement.all(...this.args)};}};
}};
sql.exec(`
 CREATE TABLE hsc_members(id PRIMARY KEY,role,status,requested_role,name,auth_version INTEGER);
 INSERT INTO hsc_members VALUES ('c','coach','active','coach','Jen Jackson',1),('p','parent','active','parent','P',1);
 CREATE TABLE hsc_outbox(id TEXT PRIMARY KEY,kind,skater_id,payload,state);
 CREATE TABLE hsc_rate_limits(id PRIMARY KEY,count,expires_at);
 CREATE TABLE app_meta(key PRIMARY KEY,value);
 CREATE TABLE hsc_relations(member_id,skater_id,kind,active);
 CREATE TABLE hsc_admissions(skater_id,admitted,payload);
 CREATE TABLE hsc_claims(member_id,kind,payload,status,created_at);
 CREATE TABLE hsc_home_skaters(member_id,skater_id,pinned);
 INSERT INTO hsc_home_skaters VALUES('c','other',1),('p','other',1);`);
function pair(){
  const ec=createECDH('prime256v1');
  const publicKey=ec.generateKeys('base64url');
  return {publicKey,privateKey:ec.getPrivateKey().toString('hex').padStart(64,'0')};
}
const keys=pair();
keys.privateKey=Buffer.from(keys.privateKey,'hex').toString('base64url');
globalThis.pushFixture={db,keys:JSON.stringify(keys),roster:[{id:'a',coach:'Jennifer Jackson'},{id:'b',coach:'Bryce Davison/Jen Jackson'},{id:'other',coach:'Someone Else'}]};
const stubs={
  'cloudflare:workers':'export const env={HSC_WEB_PUSH_KEYS:globalThis.pushFixture.keys};',
  'member-runtime':'export const requestMember=()=>globalThis.pushFixture.member,syncOperator=requestMember;',
  'official-sync':'export const syncCalendar=()=>{},syncEvent=()=>{},syncStatus=()=>{};',
  'club-store':'export const db=()=>globalThis.pushFixture.db,profiles=()=>globalThis.pushFixture.roster,readLiveEvents=()=>[],profilesWithRegistrationHistory=x=>x;',
  'coach-profile':'export const scheduleCoachProfile=(_,member)=>({name:member.name});',
};
const hooks=registerHooks({
 resolve(name,context,next){
  const id=name.split('/').at(-1);
  if(Object.hasOwn(stubs,id))return {url:'push-test:'+id,shortCircuit:true};
  try{return next(name,context);}catch(e){
    if(name.startsWith('.')&&context.parentURL){
      const url=new URL(name+'.ts',context.parentURL);
      if(fs.existsSync(url))return {url:url.href,shortCircuit:true};
    }
    throw e;
  }
 },
 load(url,context,next){
  if(url.startsWith('push-test:'))return {format:'module',source:stubs[url.slice(10)],shortCircuit:true};
  if(url.startsWith('file:')&&url.endsWith('.ts'))return {format:'module',source:ts.transpileModule(fs.readFileSync(new URL(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText,shortCircuit:true};
  return next(url,context);
 }
});
const {POST}=await import('../app/api/push/route.ts');
const {POST:mcp}=await import('../app/mcp/route.ts');
const {deliverPush,closingSoon}=await import('../lib/push-delivery.ts');
const {groupChanges,allowedTopics}=await import('../lib/push-policy.ts');
const {validateSubscription}=await import('../lib/web-push.ts');
const {adminPreview}=await import('../lib/admin-push.ts');
const previewId='abc12345-1111-4111-abcd-000000000000';
assert.deepEqual(adminPreview('en',previewId),{tag:'hsc-test:'+previewId,title:'[TEST ABC123] HSC Winter Classic',
 body:'Jamie Chen — Schedule updated · 2027-01-16 14:30–15:05 Pad A · STAR 5'});
assert.equal(adminPreview('zh',previewId).title,'[测试 ABC123] HSC Winter Classic');
assert.match(adminPreview('zh',previewId).body,/Jamie Chen：赛程已更新/);
const device=id=>({endpoint:'https://web.push.apple.com/'+id,keys:{auth:randomBytes(16).toString('base64url'),p256dh:pair().publicKey}});
const coach=device('coach'),parent=device('parent');
for(const url of ['https://web.push.apple.com.evil.test/q','https://localhost/q','http://web.push.apple.com/q','https://web.push.apple.com:444/q'])
  await assert.rejects(validateSubscription({...coach,endpoint:url}));
assert(!allowedTopics({status:'club-viewer',role:null,requested_role:'coach'}).includes('club'));
assert(!allowedTopics({status:'active',role:'admin'}).includes('failure'));
async function post(id,subscription,action,topics=['entry','schedule','order','result','club','failure'],deviceId){
 globalThis.pushFixture.member=sql.prepare('SELECT * FROM hsc_members WHERE id=?').get(id);
 return POST(new Request('https://hsc.test/api/push',{method:'POST',headers:{origin:'https://hsc.test','content-type':'application/json'},body:JSON.stringify({action,subscription,topics,deviceId})}));
}
function change(skater,eventId,extra){
 const payload=JSON.stringify({skaterName:'Private name',eventId,eventName:'Competition '+eventId,...extra});
 sql.prepare("INSERT INTO hsc_outbox VALUES(?,'official-update',?,?,'pending')").run(crypto.randomUUID(),skater,payload);
 return {seq:1,skater_id:skater,payload};
}
change('a','old',{result:{}});
const saved=await (await post('c',coach,'save')).json();
assert.deepEqual(saved.topics,['entry','schedule','order','result']);
assert.equal((await post('p',coach,'test')).status,403);
assert.equal((await post('p',coach,'save')).status,409);
assert.equal((await post('p',parent,'save')).status,200);
let status=201,calls=[];
const coachTopics=[];
const original=globalThis.fetch;
globalThis.fetch=async (url,options)=>{
 calls.push(url.split('/').at(-1));
 if(url.endsWith('/coach'))coachTopics.push(options.headers.topic);
 assert.equal(options.redirect,'error');
 assert.equal(options.headers['content-encoding'],'aes128gcm');
 assert.match(options.headers.authorization,/^vapid t=/);
 assert.equal(options.body.byteLength,4096);
 return new Response(null,{status});
};
assert.equal((await post('c',coach,'test')).status,403);
assert.equal((await post('p',parent,'test')).status,403);
assert.equal((await post('p',null,'test-devices')).status,403);
sql.exec("INSERT INTO hsc_members VALUES ('admin','admin','active','admin','Admin',1),('second','admin','active','admin','Second',1)");
const phone=device('phone'),tablet=device('tablet');
const list=async()=> (await (await post('admin',null,'test-devices')).json()).devices;
const remote=(user,id)=>post(user,null,'test',undefined,id);
const connector=async()=> (await (await mcp(new Request('https://hsc.test/mcp',{method:'POST',body:JSON.stringify({id:1,method:'tools/call',params:{name:'test_hsc_admin_push'}})}))).json()).result;
assert.deepEqual(await list(),[]);
assert.equal((await post('admin',phone,'save')).status,200);
// Old subscriptions must become quiet immediately, even before reopening Account.
sql.exec(`UPDATE hsc_push_devices SET topics='["entry","failure"]' WHERE member_id='admin'`);
for(const [hour,outcome] of ['partial','partial','failed'].entries()){
 const started='2099-01-01T0'+hour+':00:00Z';
 sql.prepare("INSERT OR REPLACE INTO app_meta VALUES('official-calendar-runs-v1',?)").run(JSON.stringify([{started,finished:started,outcome}]));
 assert.equal((await deliverPush()).accepted,0);
}
const prefs=await (await post('admin',phone,'status')).json();
assert.deepEqual(prefs.topics,['entry']);
assert(!prefs.allowed.includes('failure'));
const [target]=await list();
assert.deepEqual(Object.keys(target).sort(),['enabled','id','service']);
assert.equal((await remote('c',target.id)).status,403);
assert.equal((await remote('second',target.id)).status,404);
assert.equal((await post('admin',parent,'test')).status,404);
assert.deepEqual(calls,[]);
assert.equal((await connector()).isError,false);
assert.equal((await post('admin',tablet,'save')).status,200);
assert.equal((await list()).length,2);
assert.equal((await connector()).isError,true);
const sent=await remote('admin',target.id);
assert.equal(sent.status,200);
const {testId}=await sent.json();
const receipt=(user,action)=>{globalThis.pushFixture.member=sql.prepare('SELECT * FROM hsc_members WHERE id=?').get(user);
 return POST(new Request('https://hsc.test/api/push',{method:'POST',headers:{origin:'https://hsc.test','content-type':'application/json'},body:JSON.stringify({action,testId})}));};
assert.equal((await receipt('p','test-displayed')).status,403);
assert.equal((await receipt('second','test-displayed')).status,404);
assert.equal((await (await receipt('admin','test-status')).json()).displayed,false);
assert.equal((await (await receipt('admin','test-displayed')).json()).displayed,true);
assert.equal((await (await receipt('admin','test-status')).json()).displayed,true);
assert.equal((await post('admin',tablet,'test')).status,200);
assert.equal((await remote('admin',target.id)).status,429);
assert.deepEqual(calls,['phone','phone','tablet']);calls=[];
sql.exec("UPDATE hsc_members SET auth_version=2 WHERE id='admin'");
assert.equal((await remote('admin',target.id)).status,404);
assert.equal((await receipt('admin','test-status')).status,404);
assert.deepEqual(await list(),[]);
assert.equal((await deliverPush()).accepted,0);
const rows=[change('a','one',{result:{}}),change('b','one',{startingOrderChanged:true}),change('other','two',{entryChanged:true})];
const names=new Map([['a','Robin'],['b','Jamie'],['other','Outside']]);
const grouped=groupChanges(rows,new Set(['a','b']),saved.topics,'en',names);
assert.equal(grouped.length,1);
// The next relevant revision must survive both browser replacement and push-service coalescing.
const batchFor=items=>groupChanges(items,new Set(['a','b']),saved.topics,'en',names)[0];
const nextBatch=batchFor([{...rows[0],seq:2},{...rows[1],seq:3}]);
assert.notEqual(grouped[0].alert.tag,nextBatch.alert.tag);
assert.equal(nextBatch.alert.tag,nextBatch.key);
assert.equal(nextBatch.alert.tag,batchFor([{...rows[1],seq:3},{...rows[0],seq:2},{...rows[0],seq:4,skater_id:'other'}]).alert.tag);
assert.equal(grouped[0].alert.title,'Competition one');
assert.equal(grouped[0].alert.body,'Robin — Results posted\nJamie — Starting order updated');
const detail=(extra,id='a')=>({seq:7,skater_id:id,payload:JSON.stringify({eventId:'ice',eventName:'Ice Classic',...extra})});
const updates=[
 detail({scheduleChanged:true,changedSessions:[{date:'2027-01-16',start:'08:00',end:'08:30',rink:'Pad A'}]}),
 detail({startingOrderChanged:true,changedOrders:[{program:'Free',startNumber:4,estimatedFromShort:true}]}),
 detail({result:{rank:2,totalScore:37.25,revised:true},categories:['STAR 5']},'b'),
 detail({entryChanged:true,categories:['Others']},'other')
];
const preview=(lang,topics=saved.topics)=>groupChanges(updates,new Set(['a','b']),topics,lang,names)[0].alert.body;
assert.match(preview('en'),/Robin — Schedule updated · 2027-01-16 08:00–08:30 Pad A .*Estimated starting order · Free · #4\nJamie — Results revised · STAR 5 · Rank 2 · 37.25 pts$/);
assert.equal(preview('zh',['result']),'Jamie：成绩已修订 · STAR 5 · 名次 2 · 37.25 分');
assert(!preview('zh').includes('Outside'));
assert.equal(preview('en',['entry','order']),'Robin — Estimated starting order · Free · #4');
assert.equal(groupChanges([detail({})],new Set(['a']),saved.topics,'en').length,0);
assert(!JSON.stringify(grouped).includes('Outside'));
assert(!JSON.stringify(grouped).includes('Private name'));
assert.equal((await deliverPush()).accepted,2);
assert.deepEqual(calls.sort(),['coach','parent']);
assert.equal(coachTopics.length,1);
assert.ok(coachTopics[0]);
change('a','one',{scheduleChanged:true});
change('b','one',{scheduleChanged:true});
assert.equal((await deliverPush()).accepted,1);
assert.equal(coachTopics.length,2);
assert.notEqual(coachTopics[0],coachTopics[1]);
assert.equal((await deliverPush()).accepted,0);
sql.exec("INSERT INTO hsc_club_notices VALUES ('show','2099-01-01','{\"id\":\"show\",\"start\":\"2099-01-01\",\"title\":\"Ice Show\"}','admin')");
calls=[];await deliverPush();await deliverPush();
assert.deepEqual(calls,['parent']);
change('a','retry',{scheduleChanged:true});status=503;
assert.equal((await deliverPush()).retry,1);
status=201;
const attempts=await Promise.all([deliverPush(),deliverPush()]);
assert.equal(attempts.reduce((n,x)=>n+x.accepted,0),1);
assert.equal(coachTopics.length,4);
assert.equal(coachTopics[2],coachTopics[3],'Retry must reuse the original push topic');
assert.equal((await post('c',coach,'save',['order'])).status,200);
change('b','disabled',{result:{}});
assert.equal((await deliverPush()).accepted,0);
globalThis.pushFixture.roster[0].coach='Other';
change('a','reassigned',{startingOrderChanged:true});
assert.equal((await deliverPush()).accepted,0);
change('b','expired',{startingOrderPublished:true});status=410;
assert.equal((await deliverPush()).expired,1);
assert.equal((await (await post('c',coach,'status')).json()).enabled,false);
sql.exec("UPDATE hsc_members SET auth_version=2");await deliverPush();
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM hsc_push_devices').get().n,0);
assert(closingSoon({kind:'public',opens:'2026-11-01',closes:'2026-11-02',closesTime:'17:00'},'America/Toronto',Date.parse('2026-11-02T18:00Z'),'2026-11-02'));
globalThis.fetch=original;hooks.deregister();
console.log('Push scope, grouping, encrypted test, D1 retries, concurrent delivery and revocation passed.');

// Exercise the browser worker without requesting permission or contacting a device.
const {runInNewContext}=await import('node:vm');
let notification,opened;const receipts=[];
const listeners={};
runInNewContext(fs.readFileSync('public/hsc-push.js','utf8'),{URL,AbortSignal,fetch:async(url,init)=>{
 assert.equal(url,'/api/push');assert.equal(init.credentials,'same-origin');receipts.push(JSON.parse(init.body));
},self:{
  location:{origin:'https://hsc.test'},
  addEventListener:(type,fn)=>{listeners[type]=fn;},
  registration:{showNotification:async (title,options)=>{notification={title,...options};}},
  clients:{openWindow:async href=>{opened=href;}},
}});
assert(!listeners.fetch);
for(const [tag,path] of [['hsc-test','/?tab=account'],['event:111','/workspace'],[grouped[0].alert.tag,'/workspace'],[nextBatch.alert.tag,'/workspace'],['hsc-test:'+previewId,'/?tab=account']]){
  let promise;
  const waitUntil=p=>{promise=p;};
  listeners.push({waitUntil,data:{json:()=>({title:'HSC',tag,url:'https://untrusted.test/'})}});
  await promise;
  assert.equal(notification.tag,tag);
  listeners.notificationclick({waitUntil,notification:{...notification,close(){}}});
  await promise;
  assert.equal(opened,'https://hsc.test'+path);
}
assert.deepEqual(receipts,[{action:'test-displayed',testId:previewId}]);
console.log('Service worker display and same-origin click navigation passed.');
