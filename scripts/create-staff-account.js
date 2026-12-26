// Create a staff account: a Supabase Auth user plus its staff_profiles row (username, display name, role).
//
// Usage:
//   node scripts/create-staff-account.js --username jdelacruz --role official --name "Juan Dela Cruz" [--email juan@example.com] [--password "..."]
//
// --role is one of: admin, official, bhert
// --email is optional; without it a placeholder address is used (staff log in with the username, not the email).
// --password is optional; without it a strong random password is generated and printed ONCE. Give it to the person
// privately and ask the admin to set a new one for them from Settings if it is ever shared.
//
// Reads PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY from the environment or from .env.local.
import { existsSync, readFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const ROLES = ['admin', 'official', 'bhert'];

function readEnv() {
  /** @type {Record<string, string>} */
  const env = {};
  if (existsSync('.env.local')) {
    for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return { ...env, ...process.env };
}

/** @param {string[]} argv */
function parseArgs(argv) {
  /** @type {Record<string, string>} */
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) out[a.slice(2)] = argv[i + 1] ?? '';
  }
  return out;
}

function generatePassword(length = 16) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#%*-_';
  let out = '';
  for (let i = 0; i < length; i++) out += alphabet[randomInt(alphabet.length)];
  return out;
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));
const username = (args.username ?? '').trim().toLowerCase();
const role = (args.role ?? '').trim().toLowerCase();
const displayName = (args.name ?? '').trim();
const email = (args.email ?? `${username}@staff.ebarangay87.example`).trim().toLowerCase();
const password = args.password || generatePassword();

if (!/^[a-z0-9._-]{3,40}$/.test(username)) fail('--username must be 3-40 characters: letters, numbers, dot, dash or underscore.');
if (!ROLES.includes(role)) fail(`--role must be one of: ${ROLES.join(', ')}`);
if (displayName.length < 2) fail('--name is required, e.g. --name "Juan Dela Cruz"');
if (password.length < 10) fail('--password must be at least 10 characters.');

const env = readEnv();
if (!env.PUBLIC_SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
  fail('PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set (in .env.local or the environment).');
}

const sb = createClient(env.PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const existing = await sb.from('staff_profiles').select('user_id').eq('username', username).maybeSingle();
if (existing.error) fail(existing.error.message);
if (existing.data) fail(`A staff account with username "${username}" already exists.`);

const created = await sb.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { username, display_name: displayName }
});
if (created.error || !created.data.user) fail(`Could not create the login: ${created.error?.message}`);

const profile = await sb
  .from('staff_profiles')
  .insert({ user_id: created.data.user.id, username, display_name: displayName, role });
if (profile.error) {
  await sb.auth.admin.deleteUser(created.data.user.id); // undo, so no half-created account is left behind
  fail(`Could not save the staff profile: ${profile.error.message}`);
}

await sb.from('audit_logs').insert({
  actor: 'setup-script',
  action: 'CREATE_STAFF',
  detail: `Created ${role} account ${username}`
});

console.log(`Created ${role} account`);
console.log(`  username: ${username}`);
console.log(`  name:     ${displayName}`);
if (!args.password) console.log(`  password: ${password}   (shown once: share it privately)`);
