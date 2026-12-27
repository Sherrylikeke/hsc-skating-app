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
async function request(action:string,subscription:PushSubscription|null,topics?:Topic[]){
  const response=await apiFetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action,subscription,topics,lang:currentLocale()}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new Error(String(response.status));
  return await response.json() as Preferences;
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
export default function PushPanel({memberId}:{memberId:string}){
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
      const data=await request('status',sub);
      if(!cancelled)update({...data,enabled:data.enabled&&Notification.permission==='granted'});
    }
    prepare().catch(()=>{if(!cancelled)setNotice(text('Could not load notification settings.','无法载入推送设置。'));})
      .finally(()=>{if(!cancelled)setBusy(false);});
    return ()=>{cancelled=true;};
  },[reload,locale]);
  async function perform(action:'save'|'test'|'disable'){
    if(busy||!prefs)return;
    setBusy(true);setNotice('');
    try{
      if(action==='disable'){
        await detachPush();update({...prefs,enabled:false});setNotice(text('Notifications are off on this device.','已关闭此设备上的推送。'));return;
      }
      if(action==='test'){
        const sub=await existing();
        if(!sub)throw new Error('410');
        await request('test',sub);setNotice(text('Test sent. Check this device’s notifications.','测试已发送，请查看本机通知。'));return;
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
      update(result);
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
      <fieldset disabled={busy}><legend>{text('Updates','更新类型')}</legend>
        {prefs.allowed.map(topic=><label key={topic}><input type="checkbox" checked={topics.includes(topic)}
          onChange={e=>setTopics(e.target.checked?[...topics,topic]:topics.filter(t=>t!==topic))}/>{labels[topic][locale==='zh'?1:0]}</label>)}
      </fieldset>
      {!topics.length&&<p>{text('Select at least one update type.','请至少选择一项。')}</p>}
      <div className="push-actions">
        {(!prefs.enabled||changed)&&<button type="button" className="primary" disabled={busy||!topics.length} onClick={()=>void perform('save')}>
          {prefs.enabled?text('Save changes','保存更改'):text('Enable on this device','在此设备开启')}</button>}
        {prefs.enabled&&<><button type="button" disabled={busy} onClick={()=>void perform('test')}><Send size={16} aria-hidden/>{text('Send test notification','发送测试通知')}</button>
          <button type="button" disabled={busy} onClick={()=>void perform('disable')}>{text('Turn off','关闭推送')}</button></>}
      </div>
    </>}
    <div role="status">{busy?text('Please wait…','请稍候…'):notice}</div>
    {!prefs&&!busy&&!blocked&&<button type="button" onClick={()=>setReload(x=>x+1)}>{text('Retry','重试')}</button>}
  </section>;
}
