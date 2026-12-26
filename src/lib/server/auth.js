// Server-only authentication: Supabase Auth checks passwords; this module signs our own session cookie,
// enforces role-based access, and keeps the login lockout in the database.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { dev } from '$app/env';
import { AUTH_SECRET, PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/private';
import { getSupabase } from '#lib/server/supabase.js';

export const SESSION_COOKIE_NAME = 'ebarangay_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
export const MIN_PASSWORD_LENGTH = 10;
export const ROLES = /** @type {const} */ (['admin', 'official', 'bhert']);

/** @typedef {'admin' | 'official' | 'bhert'} UserRole */
/** @typedef {{ id: string, username: string, displayName: string, role: UserRole }} SessionUser */

// Local development only: a random key that changes on every restart (sessions end on restart).
const EPHEMERAL_DEV_SECRET = randomBytes(32).toString('hex');

/** @returns {string} */
function getSecret() {
  if (AUTH_SECRET) return AUTH_SECRET;
  if (dev) return EPHEMERAL_DEV_SECRET;
  // In production a missing secret would give every server instance a different key,
  // so nobody could stay signed in. Refuse instead of failing silently.
  throw new Error('AUTH_SECRET is not set. Add a random value of 32+ characters in the Vercel project settings.');
}

export function getSecurityStatus() {
  return { missingSecret: !AUTH_SECRET };
}

// ---------------------------------------------------------------
// Login lockout (database-backed so it survives restarts)
// ---------------------------------------------------------------

/**
 * @param {string} key
 * @returns {Promise<{ blocked: boolean, remainingSeconds: number }>}
 */
export async function checkRateLimit(key) {
  const sb = getSupabase();
  const bucket = `login:${key}`;
  const { data, error } = await sb.from('rate_limits').select('locked_until').eq('bucket', bucket).maybeSingle();
  if (error) throw new Error(`Database error while checking login lockout: ${error.message}`);
  const lockedUntil = data?.locked_until ? new Date(data.locked_until).getTime() : 0;
  const now = Date.now();
  if (lockedUntil > now) {
    return { blocked: true, remainingSeconds: Math.ceil((lockedUntil - now) / 1000) };
  }
  if (lockedUntil) await sb.from('rate_limits').delete().eq('bucket', bucket); // lock expired: start over
  return { blocked: false, remainingSeconds: 0 };
}

/** @param {string} key */
export async function recordFailedLogin(key) {
  const sb = getSupabase();
  const bucket = `login:${key}`;
  const { data } = await sb.from('rate_limits').select('hits').eq('bucket', bucket).maybeSingle();
  const hits = (data?.hits ?? 0) + 1;
  const { error } = await sb.from('rate_limits').upsert({
    bucket,
    hits,
    window_start: new Date().toISOString(),
    locked_until: hits >= MAX_LOGIN_ATTEMPTS ? new Date(Date.now() + LOCKOUT_MS).toISOString() : null
  });
  if (error) console.error(`[auth] could not record failed login: ${error.message}`);
}

/** @param {string} key */
export async function clearFailedLogins(key) {
  await getSupabase().from('rate_limits').delete().eq('bucket', `login:${key}`);
}

// ---------------------------------------------------------------
// Staff accounts
// ---------------------------------------------------------------

/** @param {any} row @returns {SessionUser} */
function toSessionUser(row) {
  return { id: row.user_id, username: row.username, displayName: row.display_name, role: row.role };
}

/** A throwaway client for password checks, so the shared server client never takes on a user session. */
function createAuthClient() {
  if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error('Supabase is not configured: set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
  }
  return createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

/**
 * Check a staff username and password. Returns the staff member, or null.
 * @param {string} username
 * @param {string} password
 * @returns {Promise<SessionUser | null>}
 */
export async function authenticateUser(username, password) {
  const sb = getSupabase();
  const normalized = username.trim().toLowerCase();
  const { data: profile, error } = await sb
    .from('staff_profiles')
    .select('user_id, username, display_name, role, is_active')
    .eq('username', normalized)
    .maybeSingle();
  if (error) throw new Error(`Database error while looking up staff account: ${error.message}`);

  let email = 'no-such-staff@invalid.example';
  if (profile?.is_active) {
    const { data: authUser } = await sb.auth.admin.getUserById(profile.user_id);
    if (authUser?.user?.email) email = authUser.user.email;
  }

  // Always ask Supabase Auth, even for unknown usernames, so response time does not reveal which usernames exist.
  const authClient = createAuthClient();
  const { data: signIn, error: signInError } = await authClient.auth.signInWithPassword({ email, password });
  if (signInError || !signIn.user || !profile?.is_active || signIn.user.id !== profile.user_id) return null;

  // We keep our own session cookie, so end the Supabase session straight away.
  await authClient.auth.signOut({ scope: 'local' });
  return toSessionUser(profile);
}

/**
 * Re-read a signed-in user's account so deactivation or a role change applies at once.
 * @param {SessionUser} user
 * @returns {Promise<SessionUser | null>}
 */
export async function refreshSessionUser(user) {
  const { data, error } = await getSupabase()
    .from('staff_profiles')
    .select('user_id, username, display_name, role, is_active')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw new Error(`Database error while checking staff session: ${error.message}`);
  if (!data?.is_active) return null;
  return toSessionUser(data);
}

/** @returns {Promise<Array<{ username: string, displayName: string, role: UserRole, isActive: boolean }>>} */
export async function listStaff() {
  const { data, error } = await getSupabase()
    .from('staff_profiles')
    .select('username, display_name, role, is_active')
    .order('role')
    .order('username');
  if (error) throw new Error(`Database error while listing staff: ${error.message}`);
  return (data ?? []).map((r) => ({ username: r.username, displayName: r.display_name, role: r.role, isActive: r.is_active }));
}

/**
 * Set a new password for a staff account (admin only; checked by the caller).
 * @param {string} username
 * @param {string} newPassword
 * @returns {Promise<{ ok: true } | { ok: false, reason: string }>}
 */
export async function updateAccountPassword(username, newPassword) {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  const sb = getSupabase();
  const { data: profile } = await sb.from('staff_profiles').select('user_id').eq('username', username).maybeSingle();
  if (!profile) return { ok: false, reason: 'Account not found.' };
  const { error } = await sb.auth.admin.updateUserById(profile.user_id, { password: newPassword });
  if (error) return { ok: false, reason: error.message };
  return { ok: true };
}

// ---------------------------------------------------------------
// Session cookie (HMAC-SHA256 signed)
// ---------------------------------------------------------------

/**
 * @param {SessionUser} user
 * @returns {string}
 */
export function createSessionToken(user) {
  const payload = { i: user.id, u: user.username, d: user.displayName, r: user.role, exp: Date.now() + SESSION_TTL_MS };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

/**
 * @param {string | undefined} token
 * @returns {SessionUser | null}
 */
export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  let secret;
  try {
    secret = getSecret();
  } catch {
    return null;
  }
  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (typeof parsed.i !== 'string' || !parsed.i) return null; // sessions from the old shared accounts
    if (!ROLES.includes(parsed.r)) return null;
    return { id: parsed.i, username: String(parsed.u), displayName: String(parsed.d), role: parsed.r };
  } catch {
    return null;
  }
}

/**
 * @param {import('@sveltejs/kit').Cookies} cookies
 * @param {SessionUser} user
 * @param {boolean} [isHttps]
 */
export function setSessionCookie(cookies, user, isHttps = false) {
  cookies.set(SESSION_COOKIE_NAME, createSessionToken(user), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    maxAge: SESSION_TTL_MS / 1000
  });
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export function clearSessionCookie(cookies) {
  cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
}

/**
 * RBAC check for admin panel routes
 * @param {UserRole | undefined} role
 * @param {string} pathname
 * @returns {boolean}
 */
export function isAuthorizedForPath(role, pathname) {
  if (!role) return false;
  if (pathname === '/admin/login' || pathname === '/admin/logout') return true;
  if (pathname.startsWith('/admin/settings')) {
    return role === 'admin';
  }
  if (
    pathname.startsWith('/admin/announcements') ||
    pathname.startsWith('/admin/content') ||
    pathname.startsWith('/admin/ai-assessment') ||
    pathname.startsWith('/admin/reports')
  ) {
    return role === 'admin' || role === 'official';
  }
  // /admin, /admin/residents, /admin/evacuation-centers, /admin/incidents
  return role === 'admin' || role === 'official' || role === 'bhert';
}
