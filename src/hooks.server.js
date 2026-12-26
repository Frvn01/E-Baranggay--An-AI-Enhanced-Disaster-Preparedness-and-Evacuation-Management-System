// Global SvelteKit Server Hook: Session Validation, Strict Admin RBAC Guard, and Security Headers
import { error, redirect } from '@sveltejs/kit';
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  isAuthorizedForPath,
  refreshSessionUser,
  verifySessionToken
} from '#lib/server/auth.js';

/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
  const { pathname } = event.url;
  const token = event.cookies.get(SESSION_COOKIE_NAME);
  let user = verifySessionToken(token);

  // On admin pages, re-read the account so a deactivated staff member or a changed role applies immediately.
  if (user && pathname.startsWith('/admin')) {
    user = await refreshSessionUser(user);
    if (!user) clearSessionCookie(event.cookies);
  } else if (!user && token) {
    clearSessionCookie(event.cookies); // expired, tampered, or from the old shared accounts
  }
  event.locals.user = user;

  // Protect every /admin route (except /admin/login and /admin/logout)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && pathname !== '/admin/logout') {
    if (!user) {
      const next = encodeURIComponent(pathname + event.url.search);
      throw redirect(303, `/admin/login?next=${next}`);
    }
    if (!isAuthorizedForPath(user.role, pathname)) {
      throw error(403, 'Access denied: your role does not have permission for this administrative module.');
    }
  }

  const response = await resolve(event);

  // Security headers on all responses
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      // Map tiles for the street map (OpenStreetMap, attribution shown on the map).
      "img-src 'self' data: https://tile.openstreetmap.org",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
  );

  // Prevent caching of sensitive resident/evacuee/admin pages
  if (pathname.startsWith('/admin')) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    response.headers.set('Pragma', 'no-cache');
  }

  return response;
}
