import {bodyJSON,failure,json} from '../../../../lib/member-access';
import {requestMember} from '../../../../lib/member-runtime';
import {noticeTable} from '../../../../lib/club-notices';
import {parseNotice} from '../../../../lib/club-calendar';

export async function POST(request:Request){
  try{
    const member=await requestMember(request,['admin']);
    const body=await bodyJSON(request);
    const database=await noticeTable();
    if(body?.action==='remove' && typeof body.id==='string'){
      await database.prepare('DELETE FROM hsc_club_notices WHERE id=?').bind(body.id).run();
      return json({ok:true});
    }
    const notice=parseNotice(body.notice as Parameters<typeof parseNotice>[0]);
    if(!notice || body.action!=='save') return json({error:'Invalid event'},400);
    if(notice.id){
      const result=await database.prepare('UPDATE hsc_club_notices SET end_date=?,payload=?,updated_by=? WHERE id=?')
        .bind(notice.end,JSON.stringify(notice),member.id,notice.id).run();
      if(!result.meta.changes) return json({error:'Event removed'},404);
    }else{
      notice.id=crypto.randomUUID();
      await database.prepare('INSERT INTO hsc_club_notices (id,end_date,payload,updated_by) VALUES (?,?,?,?)')
        .bind(notice.id,notice.end,JSON.stringify(notice),member.id).run();
    }
    return json({ok:true});
  }catch(error){return failure(error);}
}
