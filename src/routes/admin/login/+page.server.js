// Admin Login Server Load & Action (Supabase Auth, database-backed lockout, open-redirect safe)
import { fail, redirect } from '@sveltejs/kit';
import {
  authenticateUser,
  checkRateLimit,
  clearFailedLogins,
  recordFailedLogin,
  setSessionCookie
} from '#lib/server/auth.js';
import { logAudit, sanitizeText } from '#lib/server/db.js';

/** @param {string | null} next */
function safeRedirectTarget(next) {
  if (!next || !next.startsWith('/admin') || next.startsWith('//') || next.startsWith('/admin/login')) {
    return '/admin';
  }
  return next;
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
  if (locals.user) {
    throw redirect(303, safeRedirectTarget(url.searchParams.get('next')));
  }
  return {
    next: safeRedirectTarget(url.searchParams.get('next'))
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ request, cookies, getClientAddress, url }) => {
    const fd = await request.formData();
    const username = sanitizeText(fd.get('username'), 40).toLowerCase();
    const rawPassword = fd.get('password');
    const password = typeof rawPassword === 'string' ? rawPassword.slice(0, 128) : '';
    const next = safeRedirectTarget(sanitizeText(fd.get('next'), 120) || url.searchParams.get('next'));

    const rateKey = `${getClientAddress()}:${username || 'unknown'}`;
    const rate = await checkRateLimit(rateKey);
    if (rate.blocked) {
      await logAudit(username || 'unknown', 'LOGIN_LOCKED', `Rate-limited for ${rate.remainingSeconds}s`);
      return fail(429, {
        username,
        error: `Too many failed login attempts. Try again in ${rate.remainingSeconds} seconds.`
      });
    }

    if (!username || !password) {
      return fail(400, { username, error: 'Username and password are required.' });
    }

    const user = await authenticateUser(username, password);
    if (!user) {
      await recordFailedLogin(rateKey);
      await logAudit(username, 'LOGIN_FAILED', `Invalid credentials from ${getClientAddress()}`);
      return fail(401, { username, error: 'Invalid credentials. Access is restricted to authorized Barangay 87 personnel.' });
    }

    await clearFailedLogins(rateKey);
    const isHttps = url.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
    setSessionCookie(cookies, user, isHttps);
    await logAudit(user.username, 'LOGIN_SUCCESS', `Signed in as ${user.role}`);
    throw redirect(303, next);
  }
};
