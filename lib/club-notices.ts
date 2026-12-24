import {db} from './club-store';
import type {Notice} from './club-calendar';

export async function noticeTable(){
  const database=db();
  await database.prepare(`CREATE TABLE IF NOT EXISTS hsc_club_notices (
    id TEXT PRIMARY KEY, end_date TEXT NOT NULL, payload TEXT NOT NULL, updated_by TEXT NOT NULL
  )`).run();
  return database;
}

export async function readNotices(today:string){
  const database=await noticeTable();
  const rows=await database.prepare('SELECT payload FROM hsc_club_notices WHERE end_date>=?')
    .bind(today).all<{payload:string}>();
  return rows.results.map(row=>JSON.parse(row.payload) as Notice);
}
