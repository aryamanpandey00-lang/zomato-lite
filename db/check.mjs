import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { neon } from '@neondatabase/serverless';

const envPath = resolve(process.cwd(), '.env.local');
const envRaw = readFileSync(envPath, 'utf8');
const match = envRaw.match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
const sql = neon(match[1]);

const avg = await sql.query(
  "SELECT column_name FROM information_schema.columns WHERE table_name='restaurants' AND column_name='average_rating'"
);
console.log('average_rating column count:', avg.length);

const latest = await sql.query(
  "SELECT column_name FROM information_schema.columns WHERE table_name='reviews' AND column_name='latest_review'"
);
console.log('latest_review column count:', latest.length);
