import {db} from './club-store';
import {readNotices} from './club-notices';
import {todayToronto} from './club-types';
import {digest} from './member-access';
import type {Topic,Language} from './push-policy';

export type Device={
  id:string;member_id:string;version:number;subscription:string;topics:string;lang:Language;
  cursor:number;enabled:string;seen:string;lease:string;
};
export type Preferences={allowed:Topic[];topics:Topic[];enabled:boolean;coach:boolean;publicKey:string};
export async function pushDB(){
  const database=db();
  await database.prepare(`CREATE TABLE IF NOT EXISTS hsc_push_devices (
    id TEXT PRIMARY KEY, member_id TEXT NOT NULL, version INTEGER NOT NULL, subscription TEXT NOT NULL,
    topics TEXT NOT NULL, lang TEXT NOT NULL, cursor INTEGER NOT NULL, enabled TEXT NOT NULL,
    seen TEXT NOT NULL, lease TEXT NOT NULL DEFAULT '', until_ms INTEGER NOT NULL DEFAULT 0
  )`).run();
  return database;
}
export async function calendarItems(){
  return Promise.all((await readNotices(todayToronto())).map(async notice=>({
    key:'club:'+await digest(JSON.stringify(notice)),notice
  })));
}
