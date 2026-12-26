// Back up every E-Baranggay table to a JSON file in backups/ (gitignored).
//
// Usage:  node scripts/backup-data.js
//
// The file contains residents' personal data. Keep it on an encrypted drive or in the barangay's
// secure storage, never in chat, email or a public folder, and delete old copies you no longer need.
// Staff passwords are not included (Supabase Auth never reveals them); staff logins are listed by email
// so they can be recreated with scripts/create-staff-account.js if needed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

export const TABLES = [
  'barangay_config',
  'evacuation_centers',
  'announcements',
  'residents',
  'incidents',
  'incident_notes',
  'emergency_contacts',
  'preparedness_guides',
  'risk_assessments',
  'staff_profiles',
  'audit_logs'
]; // rate_limits is temporary data and is not backed up

export function connect() {
  /** @type {Record<string, string>} */
  const env = {};
  if (existsSync('.env.local')) {
    for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  const url = process.env.PUBLIC_SUPABASE_URL ?? env.PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    console.error('Error: PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set (in .env.local or the environment).');
    process.exit(1);
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Read a whole table, 1000 rows at a time. @param {any} sb @param {string} table */
async function readAll(sb, table) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select('*').range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

async function main() {
  const sb = connect();
  /** @type {Record<string, unknown[]>} */
  const tables = {};
  for (const t of TABLES) tables[t] = await readAll(sb, t);

  const { data: users, error } = await sb.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw new Error(`staff logins: ${error.message}`);
  const staffLogins = users.users.map((u) => ({ id: u.id, email: u.email, created_at: u.created_at }));

  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
  mkdirSync('backups', { recursive: true });
  const file = `backups/ebarangay-backup-${stamp}.json`;
  writeFileSync(
    file,
    JSON.stringify({ format: 'ebarangay-backup-v1', createdAt: new Date().toISOString(), tables, staffLogins }, null, 2)
  );

  console.log(`Backup written to ${file}`);
  for (const t of TABLES) console.log(`  ${t.padEnd(20)} ${tables[t].length} rows`);
  console.log(`  ${'staff logins'.padEnd(20)} ${staffLogins.length} (emails only, no passwords)`);
  console.log('This file contains personal data: store it securely.');
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/backup-data.js')) {
  main().catch((err) => {
    console.error(`Backup failed: ${err.message}`);
    process.exit(1);
  });
}
