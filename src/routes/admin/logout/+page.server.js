// POST-only Logout Route (prevents CSRF logout attacks)
import { redirect } from '@sveltejs/kit';
import { clearSessionCookie } from '#lib/server/auth.js';
import { logAudit } from '#lib/server/db.js';

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ cookies, locals }) => {
    if (locals.user) {
      await logAudit(locals.user.username, 'LOGOUT', 'Signed out of admin operations desk');
    }
    clearSessionCookie(cookies);
    throw redirect(303, '/admin/login');
  }
};
