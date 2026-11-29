// Server-only Authentication, Session Signing, Rate Limiting, and RBAC
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'ebarangay_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

// Ephemeral fallback secret for local dev only; production should set process.env.AUTH_SECRET
const EPHEMERAL_DEV_SECRET = randomBytes(32).toString('hex');

/** @returns {string} */
function getSecret() {
  return process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16
    ? process.env.AUTH_SECRET
    : EPHEMERAL_DEV_SECRET;
}

export function isUsingDefaultSecurityConfig() {
  const missingSecret = !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16;
  const usingDefaultPasswords =
    !process.env.ADMIN_PASSWORD ||
    !process.env.OFFICIAL_PASSWORD ||
    !process.env.BHERT_PASSWORD;
  return { missingSecret, usingDefaultPasswords };
}

/**
 * Hash password with scrypt + random 16-byte salt
 * @param {string} password
 * @returns {string}
 */
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Constant-time password verification
 * @param {string} password
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyPassword(password, storedHash) {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return timingSafeEqual(keyBuf, derivedBuf);
}

/** @typedef {'admin' | 'official' | 'bhert'} UserRole */

/** @type {Array<{ username: string, displayName: string, role: UserRole, passwordHash: string }>} */
const accounts = [
  {
    username: 'admin87',
    displayName: 'Barangay 87 Administrator',
    role: 'admin',
    passwordHash: hashPassword(process.env.ADMIN_PASSWORD || 'Brgy87!Admin2026')
  },
  {
    username: 'official87',
    displayName: 'BDRRMC Barangay Official',
    role: 'official',
    passwordHash: hashPassword(process.env.OFFICIAL_PASSWORD || 'Brgy87!Official2026')
  },
  {
    username: 'bhert87',
    displayName: 'BHERT Disaster Responder',
    role: 'bhert',
    passwordHash: hashPassword(process.env.BHERT_PASSWORD || 'Brgy87!Bhert2026')
  }
];

/** @type {Map<string, { count: number, lockedUntil: number }>} */
const loginAttempts = new Map();

/**
 * @param {string} key
 * @returns {{ blocked: boolean, remainingSeconds: number }}
 */
export function checkRateLimit(key) {
  const entry = loginAttempts.get(key);
  if (!entry) return { blocked: false, remainingSeconds: 0 };
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return { blocked: true, remainingSeconds: Math.ceil((entry.lockedUntil - now) / 1000) };
  }
  if (entry.lockedUntil && entry.lockedUntil <= now) {
    loginAttempts.delete(key);
  }
  return { blocked: false, remainingSeconds: 0 };
}

/** @param {string} key */
export function recordFailedLogin(key) {
  const now = Date.now();
  const prev = loginAttempts.get(key) ?? { count: 0, lockedUntil: 0 };
  const nextCount = prev.count + 1;
  loginAttempts.set(key, {
    count: nextCount,
    lockedUntil: nextCount >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_MS : 0
  });
}

/** @param {string} key */
export function clearFailedLogins(key) {
  loginAttempts.delete(key);
}

/**
 * Authenticate credentials with constant-time check
 * @param {string} username
 * @param {string} password
 */
export function authenticateUser(username, password) {
  const normalized = username.trim().toLowerCase();
  const account = accounts.find(a => a.username === normalized);
  if (!account) {
    // Perform dummy scrypt check to equalize timing for non-existent usernames
    verifyPassword(password, accounts[0].passwordHash);
    return null;
  }
  if (!verifyPassword(password, account.passwordHash)) {
    return null;
  }
  return {
    username: account.username,
    displayName: account.displayName,
    role: account.role
  };
}

/**
 * Update an account password at runtime (Admin only)
 * @param {string} username
 * @param {string} newPassword
 * @returns {boolean}
 */
export function updateAccountPassword(username, newPassword) {
  if (newPassword.length < 10) return false;
  const account = accounts.find(a => a.username === username);
  if (!account) return false;
  account.passwordHash = hashPassword(newPassword);
  return true;
}

/**
 * Sign session payload using HMAC-SHA256
 * @param {{ username: string, displayName: string, role: UserRole }} user
 * @returns {string}
 */
export function createSessionToken(user) {
  const payload = {
    u: user.username,
    d: user.displayName,
    r: user.role,
    exp: Date.now() + SESSION_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

/**
 * Verify signed session cookie token
 * @param {string | undefined} token
 * @returns {App.Locals['user']}
 */
export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (!['admin', 'official', 'bhert'].includes(parsed.r)) return null;
    return {
      username: String(parsed.u),
      displayName: String(parsed.d),
      role: parsed.r
    };
  } catch {
    return null;
  }
}

/**
 * @param {import('@sveltejs/kit').Cookies} cookies
 * @param {{ username: string, displayName: string, role: UserRole }} user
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
    pathname.startsWith('/admin/ai-assessment') ||
    pathname.startsWith('/admin/reports')
  ) {
    return role === 'admin' || role === 'official';
  }
  // /admin, /admin/residents, /admin/evacuation-centers, /admin/incidents
  return role === 'admin' || role === 'official' || role === 'bhert';
}
