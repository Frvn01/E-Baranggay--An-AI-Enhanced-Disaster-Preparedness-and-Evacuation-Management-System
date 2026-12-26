// Admin Incidents Server Load & Actions — all roles allowed
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    incidents: snap.incidents
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  resolve: async ({ request, locals }) => {
    const actor = locals.user?.username ?? 'unknown';
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 25);
    if (!id) return fail(400, { error: 'Missing incident ID.' });
    await serverDb.resolveIncident(id, actor);
    return { success: true };
  }
};
