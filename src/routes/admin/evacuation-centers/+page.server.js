// Admin Evacuation Centers Server Load & Actions — all roles allowed
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    centers: snap.centers
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  adjustOccupancy: async ({ request, locals }) => {
    const actor = locals.user?.username ?? 'unknown';
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    const deltaRaw = parseInt(String(fd.get('delta') ?? '0'));
    const delta = isNaN(deltaRaw) ? 0 : Math.max(-50, Math.min(50, deltaRaw));

    if (!id) return fail(400, { error: 'Missing center ID.' });
    await serverDb.adjustCenterOccupancy(id, delta, actor);
    return { success: true };
  }
};
