import Database from 'better-sqlite3';
import path from 'path';
import { DDL } from './schema';

const dbPath = process.env.DB_PATH ?? path.join(process.cwd(), 'janetclaw.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(DDL);

export default db;
