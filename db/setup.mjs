import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { neon } from '@neondatabase/serverless';

const envPath = resolve(process.cwd(), '.env.local');
const envRaw = readFileSync(envPath, 'utf8');
const match = envRaw.match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);

if (!match) {
  console.error('DATABASE_URL not found in .env.local');
  process.exit(1);
}

const DATABASE_URL = match[1];
const sql = neon(DATABASE_URL);
const schema = readFileSync(resolve(process.cwd(), 'db', 'schema.sql'), 'utf8');

function splitStatements(sqlText) {
  return sqlText
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

try {
  const statements = splitStatements(schema);
  await sql.query('BEGIN');
  for (const statement of statements) {
    await sql.query(statement + ';');
  }
  await sql.query('COMMIT');
  console.log('Database setup complete.');
} catch (err) {
  await sql.query('ROLLBACK').catch(() => {});
  console.error('Database setup failed:', err);
  process.exit(1);
}