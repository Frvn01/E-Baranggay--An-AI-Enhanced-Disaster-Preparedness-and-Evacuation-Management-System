// Admin Residents Server Load & Actions — all roles allowed (RBAC in hooks.server.js)
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';

const VALID_STATUSES = ['home', 'evacuated', 'unaccounted'];
const ZONES = ['Zone A (Manlurip)', 'Zone B (Baybay)', 'Zone C (Cogon)', 'Zone D (Upland)'];

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    residents: snap.residents,
    centers: snap.centers
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  add: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { addError: 'Authentication required.' });
    const actor = locals.user.username;
    const fd = await request.formData();

    const name = sanitizeText(fd.get('name'), 80);
    const zone = sanitizeText(fd.get('zone'), 30);
    const address = sanitizeText(fd.get('address'), 120);
    const phone = sanitizeText(fd.get('phone'), 20).replace(/[^0-9+\-\s]/g, '');
    const householdSizeRaw = parseInt(String(fd.get('householdSize') ?? '1'), 10);
    const householdSize = isNaN(householdSizeRaw) || householdSizeRaw < 1 ? 1 : Math.min(householdSizeRaw, 50);
    const vulnerable = fd.get('vulnerable') === 'on';

    if (!name) return fail(400, { addError: 'Household name is required.' });
    if (!ZONES.includes(zone)) return fail(400, { addError: 'Invalid zone.' });
    if (!address) return fail(400, { addError: 'Address is required.' });

    await serverDb.addResident({ name, zone, address, householdSize, phone, vulnerable }, actor);
    return { addSuccess: true };
  },

  updateStatus: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { statusError: 'Authentication required.' });
    const actor = locals.user.username;
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    const status = sanitizeText(fd.get('status'), 20);
    const centerId = sanitizeText(fd.get('centerId'), 20) || null;

    if (!id) return fail(400, { statusError: 'Missing resident ID.' });
    if (!VALID_STATUSES.includes(status)) return fail(400, { statusError: 'Invalid status.' });

    await serverDb.updateResidentStatus(id, /** @type {'home'|'evacuated'|'unaccounted'} */ (status), centerId, actor);
    return { statusSuccess: true };
  }
};
