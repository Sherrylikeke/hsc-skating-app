import {adminDevices,adminTest} from '../../lib/admin-push';
import {pushDB} from '../../lib/push-store';
import {syncCalendar,syncEvent,syncStatus} from '../../lib/official-sync';
import {syncOperator} from '../../lib/member-runtime';
import {failure} from '../../lib/member-access';
import {officialEventId} from '../../lib/club-types';
const tools=[
  {name:'test_hsc_admin_push',description:'仅在管理员明确要求测试手机推送时，向当前管理员自己唯一已订阅的设备发送一次 HSC 测试。多台设备请在 Account 选择。',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'sync_hsc_calendar',description:'完成一次自动更新：同步日历、轮换官网链接，并在服务器导入最多八场俱乐部、修订或未完成的名单与赛程；自动任务每小时只调用本工具一次，检查detailChecks/errors，不再自行取最近三场。保留旧有效资料和教练备注。',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'sync_hsc_event',description:'读取一场已在日历内的比赛的官方名单与赛程，识别同链接文件修订。失败保留旧数据。',inputSchema:{type:'object',properties:{event_id:{type:'string',pattern:officialEventId.source}},required:['event_id'],additionalProperties:false}},
  {name:'get_hsc_sync_status',description:'查看最近成功同步、异常、未来比赛和无人值守同步规则。',inputSchema:{type:'object',properties:{},additionalProperties:false}},
];
export async function POST(request:Request){
  let operator;
  try{operator=await syncOperator();}catch(error){return failure(error);}
  let body:{id?:string|number;method?:string;params?:{name?:string;arguments?:{event_id?:string}}};
  try{body=await request.json() as typeof body;}catch{return Response.json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});}
  const result=(value:unknown)=>Response.json({jsonrpc:'2.0',id:body.id??null,result:value});
  if(body.method==='server/discover')return result({supportedVersions:['2026-07-28'],capabilities:{tools:{}}});
  if(body.method==='initialize')return result({protocolVersion:'2026-07-28',serverInfo:{name:'HSC Club Portal',version:'0.2.0'},capabilities:{tools:{}}});
  if(body.method==='notifications/initialized')return new Response(null,{status:204});
  if(body.method==='tools/list')return result({tools});
  if(body.method!=='tools/call')return Response.json({jsonrpc:'2.0',id:body.id??null,error:{code:-32601,message:'Method not found'}});
  try{
    const name=body.params?.name;let value:unknown;
    if(name==='test_hsc_admin_push'){
      if(!operator)throw new Error('请先完成管理员账户设置');
      const database=await pushDB(),devices=await adminDevices(database,operator);
      if(devices.length!==1)throw new Error('请在 Account 选择一台自己的已订阅设备');
      value=await adminTest(database,operator,devices[0].id);
    }
    else if(name==='sync_hsc_calendar'){
      const round=await syncCalendar();
      // The detailed source catalog remains available via the status tool.
      value={...round,linkChecks:round.linkChecks.map(({documents,...check})=>({...check,documentCount:documents.length}))};
    }
    else if(name==='get_hsc_sync_status')value=await syncStatus();
    else if(name==='sync_hsc_event'){const id=body.params?.arguments?.event_id;if(!id||!officialEventId.test(id))throw new Error('比赛标识无效');value=await syncEvent(id);}
    else throw new Error('未知工具');
    return result({content:[{type:'text',text:JSON.stringify(value)}],isError:false});
  }catch(error){return result({content:[{type:'text',text:error instanceof Error?error.message:'同步失败，保留旧数据'}],isError:true});}
}
