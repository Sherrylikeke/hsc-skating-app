'use client';
import {useEffect,useState} from 'react';
import {Smartphone,Send} from 'lucide-react';
import {apiFetch} from '../lib/client-platform';
import {currentLocale,text,useLanguage} from '../lib/i18n';
import {labels,type Topic} from '../lib/push-policy';
import type {Preferences} from '../lib/push-store';
import './push-panel.css';

const ownerKey='hsc.push.owner';
const worker='/hsc-push.js';
function homeScreenRequired(){
  const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  return apple&&!matchMedia('(display-mode: standalone)').matches&&!(navigator as Navigator & {standalone?:boolean}).standalone;
}
async function pushRequest<T>(body:Record<string,unknown>){
  const response=await apiFetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...body,lang:currentLocale()}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new Error(String(response.status));
  return await response.json() as T;
}
function request(action:'save'|'disable'|'status',subscription:PushSubscription|null,topics?:Topic[]){
  return pushRequest<Preferences>({action,subscription,topics});
}
async function existing(){
  const reg=await navigator.serviceWorker?.getRegistration('/');
  if(reg?.active?.scriptURL!==location.origin+worker)return null;
  return await reg.pushManager.getSubscription();
}
export async function detachPush(){
  const sub=await existing();
  if(sub){
    const result=await Promise.allSettled([request('disable',sub),sub.unsubscribe()]);
    if(result.every(r=>r.status==='rejected'))throw new Error('Unable to disconnect device.');
  }
  localStorage.removeItem(ownerKey);
}
export function checkPushOwner(id:string){
  try{
    const previous=localStorage.getItem(ownerKey);
    if(previous&&previous!==id)void detachPush().catch(()=>{});
  }catch{}
}
export default function PushPanel({memberId,admin}:{memberId:string;admin:boolean}){
  const [revision,setRevision]=useState(0);
  const locale=useLanguage();
  const [prefs,setPrefs]=useState<Preferences>(),[topics,setTopics]=useState<Topic[]>([]);
  const [busy,setBusy]=useState(true),[notice,setNotice]=useState(''),[reload,setReload]=useState(0);
  const [blocked,setBlocked]=useState(false);
  function update(data:Preferences){setPrefs(data);setTopics(data.topics);}
  useEffect(()=>{
    let cancelled=false;
    async function prepare(){
      setBusy(true);setNotice('');setBlocked(false);
      if(homeScreenRequired()){
        setBlocked(true);
        setNotice(text('On iPhone or iPad, open HSC from your Home Screen. To add it, use Share → Add to Home Screen in Safari (iOS 16.4 or later).','请从主屏幕打开 HSC。如果尚未添加，在 Safari 点分享 → 添加到主屏幕（iOS 16.4 或更高版本）。'));
        return;
      }
      if(!isSecureContext||!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){
        setBlocked(true);setNotice(text('This browser does not support push notifications. Your Bell still works.','此浏览器不支持推送，仍可使用站内铃铛。'));return;
      }
      if(Notification.permission==='denied'){
        setBlocked(true);setNotice(text('Allow notifications for HSC in device or browser settings, then reopen this page.','请在设备或浏览器设置中允许 HSC 通知，然后重新打开此页。'));return;
      }
      const sub=await existing();
      if(sub&&admin){
        const reg=await navigator.serviceWorker.getRegistration('/');
        if(reg?.active?.scriptURL===location.origin+worker)void reg.update().catch(()=>{});
      }
      const data=await request('status',sub);
      if(!cancelled)update({...data,enabled:data.enabled&&Notification.permission==='granted'});
    }
    prepare().catch(()=>{if(!cancelled)setNotice(text('Could not load notification settings.','无法载入推送设置。'));})
      .finally(()=>{if(!cancelled)setBusy(false);});
    return ()=>{cancelled=true;};
  },[reload,locale]);
  async function perform(action:'save'|'disable'){
    if(busy||!prefs)return;
    setBusy(true);setNotice('');
    try{
      if(action==='disable'){
        await detachPush();setRevision(n=>n+1);update({...prefs,enabled:false});setNotice(text('Notifications are off on this device.','已关闭此设备上的推送。'));return;
      }
      if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){
        setNotice(text('Allow notifications in device settings to enable push.','请在设备设置中允许通知后再开启推送。'));return;
      }
      await navigator.serviceWorker.register(worker,{scope:'/',updateViaCache:'none'});
      const reg=await navigator.serviceWorker.ready;
      let sub=await reg.pushManager.getSubscription();
      if(sub&&!prefs.enabled){await sub.unsubscribe();sub=null;}
      const key=Uint8Array.from(atob(prefs.publicKey.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
      sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
      const result=await request('save',sub,topics);
      update(result);setRevision(n=>n+1);
      try{localStorage.setItem(ownerKey,memberId);}catch{}
      setNotice(text('Saved for this device.','已保存此设备的设置。'));
    }catch(error){
      const code=error instanceof Error?error.message:'';
      if(code==='410'||code==='409')update({...prefs,enabled:false});
      setNotice(code==='429'?text('Please wait a minute before trying again.','请等待一分钟再试。'):
        code==='410'||code==='409'?text('Please enable notifications again.','请重新开启通知。'):
        text('Could not complete this request. Check your connection and notification permissions.','操作未完成，请检查网络和通知权限。'));
    }finally{setBusy(false);}
  }
  const changed=prefs?.topics.some(t=>!topics.includes(t))||prefs?.topics.length!==topics.length;
  return <section className="push-panel" aria-labelledby="push-title">
    <div className="push-heading"><Smartphone size={20} aria-hidden/><h2 id="push-title">{text('Mobile notifications','手机推送')}</h2>
      {prefs&&!blocked&&<span className={prefs.enabled?'on':''}>{prefs.enabled?text('On','已开启'):text('Off','已关闭')}</span>}
    </div>
    {prefs&&!blocked&&<>
      <p>{prefs.coach?text('Only competitions involving your assigned skaters. One notification per competition per sync.','只通知你负责的选手参加的比赛。每轮同步，每场比赛最多一条。'):
        text('Competition updates follow My Skaters. Choose what to receive on this device.','赛事更新按「我的选手」筛选。请选择此设备接收的通知。')}</p>
      <p>{text('Notifications may show skater names and competition details on your lock screen.','锁屏通知可能显示选手姓名和比赛详情。')}</p>
      <fieldset disabled={busy}><legend>{text('Updates','更新类型')}</legend>
        {prefs.allowed.map(topic=><label key={topic}><input type="checkbox" checked={topics.includes(topic)}
          onChange={e=>setTopics(e.target.checked?[...topics,topic]:topics.filter(t=>t!==topic))}/>{labels[topic][locale==='zh'?1:0]}</label>)}
      </fieldset>
      {!topics.length&&<p>{text('Select at least one update type.','请至少选择一项。')}</p>}
      <div className="push-actions">
        {(!prefs.enabled||changed)&&<button type="button" className="primary" disabled={busy||!topics.length} onClick={()=>void perform('save')}>
          {prefs.enabled?text('Save changes','保存更改'):text('Enable on this device','在此设备开启')}</button>}
        {prefs.enabled&&<button type="button" disabled={busy} onClick={()=>void perform('disable')}>{text('Turn off','关闭推送')}</button>}
      </div>
    </>}
    <div role="status">{busy?text('Please wait…','请稍候…'):notice}</div>
    {!prefs&&!busy&&!blocked&&<button type="button" onClick={()=>setReload(x=>x+1)}>{text('Retry','重试')}</button>}
    {admin&&<AdminPushTest refresh={revision}/>}
  </section>;
}

type Target={id:string;enabled:string;service:string};
function AdminPushTest({refresh}:{refresh:number}){
  const locale=useLanguage();
  const [devices,setDevices]=useState<Target[]>([]),[target,setTarget]=useState('');
  const [loading,setLoading]=useState(true),[sending,setSending]=useState(false);
  const [notice,setNotice]=useState(''),[reload,setReload]=useState(0);
  useEffect(()=>{
    let cancelled=false;
    setLoading(true);setNotice('');
    void pushRequest<{devices:Target[]}>({action:'test-devices'}).then(({devices})=>{
      if(cancelled)return;
      setDevices(devices);setTarget(devices.length===1?devices[0].id:'');
    }).catch(()=>{
      if(cancelled)return;
      setDevices([]);setTarget('');
      setNotice(text('Could not load your devices. Please refresh.','无法获取设备列表，请刷新。'));
    }).finally(()=>{if(!cancelled)setLoading(false);});
    return ()=>{cancelled=true;};
  },[refresh,reload,locale]);
  const [lastTest,setLastTest]=useState('');
  useEffect(()=>{
    if(!lastTest)return;
    let cancelled=false,attempts=0;
    const code=lastTest.slice(0,6).toUpperCase();
    let timer=setTimeout(poll,2000);
    async function poll(){
      const result=await pushRequest<{displayed:boolean}>({action:'test-status',testId:lastTest}).catch(()=>null);
      if(cancelled)return;
      if(result?.displayed){
        setNotice(text('Device confirmed the notification display request. Check the notification tray.','设备已确认调用显示通知成功，请查看通知栏。')+' #'+code);
      }else if(++attempts<9){
        timer=setTimeout(poll,3500);
      }else{
        setNotice(text('No device confirmation yet. Check your phone and open HSC Account there to update notification support.','暂未收到设备回执。请检查手机通知栏，并在手机上打开 HSC 账号页更新推送组件。')+' #'+code);
      }
    }
    return ()=>{cancelled=true;clearTimeout(timer);};
  },[lastTest]);
  async function send(){
    if(!target||sending||loading)return;
    setSending(true);setNotice('');setLastTest('');
    try{
      const {testId}=await pushRequest<{testId:string}>({action:'test',deviceId:target});
      setNotice(text('Push service accepted the test. Waiting for the device…','推送服务已接受测试，正在等待设备回执…')+' #'+testId.slice(0,6).toUpperCase());
      setLastTest(testId);
    }catch(error){
      const code=error instanceof Error?error.message:'';
      if(['404','410'].includes(code)){
        setDevices(items=>items.filter(item=>item.id!==target));setTarget('');
        setNotice(text('Subscription expired. Enable notifications again on that device.','订阅已失效，请在该设备上重新开启通知。'));
      }else setNotice(code==='429'?text('Please wait a minute before sending another test.','请等待一分钟再试。'):
        text('Test could not be sent. Refresh your devices and try again.','测试未能发送，请刷新设备列表后重试。'));
    }finally{setSending(false);}
  }
  function description(device:Target){
    return device.service+' · '+new Date(device.enabled).toLocaleString(locale==='zh'?'zh-CN':'en-CA',{dateStyle:'medium',timeStyle:'short'});
  }
  return <section className="push-admin-test" aria-labelledby="push-admin-title">
    <h3 id="push-admin-title">{text('Admin remote test','管理员远程测试')}</h3>
    <p>{text('Send one test to a device on your account. This browser does not need notification permission.','仅向自己账号下的一台设备发送测试。当前浏览器无需开启通知。')}</p>
    {!loading&&devices.length>0&&<label className="push-target">
      {text('Device and subscription date','设备及订阅时间')}
      <select disabled={sending} value={target} onChange={e=>{setTarget(e.target.value);setNotice('');}}>
        {!target&&<option value="">{text('Choose a device','请选择设备')}</option>}
        {devices.map(device=><option key={device.id} value={device.id}>{description(device)}</option>)}
      </select>
    </label>}
    {!loading&&!devices.length&&!notice&&<p>{text('Enable notifications on your phone first, then refresh this list.','请先在手机上开启通知，再刷新设备列表。')}</p>}
    <div className="push-actions">
      <button className="primary" type="button" disabled={!target||sending||loading} onClick={()=>void send()}><Send size={16} aria-hidden/>{text('Send test notification','发送测试通知')}</button>
      <button type="button" disabled={sending||loading} onClick={()=>setReload(n=>n+1)}>{text('Refresh devices','刷新设备')}</button>
    </div>
    <div role="status">{loading?text('Loading devices…','正在获取设备…'):sending?text('Sending…','发送中…'):notice}</div>
  </section>;
}
