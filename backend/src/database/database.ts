
import Database from 'better-sqlite3';

import fs from 'node:fs';
import path from 'node:path';

import { env } from '../config/env.js';

const databasePath = path.resolve(env.DATABASE_PATH);

fs.mkdirSync(
  path.dirname(databasePath),
  { recursive: true }
);

export const db = new Database(databasePath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

export function initializeDatabase() {
  const schemaPath = path.resolve(
    'src/database/schema.sql'
  );

  const schema = fs.readFileSync(
    schemaPath,
    'utf-8'
  );

  db.transaction(() => {
    db.exec(schema);
  })();

  console.log('[DATABASE] SQLite connected.');
  console.log('[DATABASE] Schema initialized.');
  console.log(`[DATABASE] File: ${databasePath}`);
}

export function closeDatabase() {
  db.close();

  console.log('[DATABASE] Connection closed.');
}
