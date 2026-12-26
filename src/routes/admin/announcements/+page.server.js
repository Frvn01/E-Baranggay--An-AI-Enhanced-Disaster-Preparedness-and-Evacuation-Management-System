// Admin Announcements Server Load & Actions — admin/official only
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';

const ANNOUNCEMENT_TYPES = ['typhoon', 'flood', 'storm-surge', 'earthquake', 'landslide', 'fire', 'preparedness'];
const ANNOUNCEMENT_SEVERITIES = ['high', 'medium', 'low', 'info'];
const ZONES = ['All Zones', 'Zone A (Manlurip)', 'Zone B (Baybay Coast)', 'Zone C (Cogon)', 'Zone D (Upland)'];

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    announcements: snap.announcements
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  add: async ({ request, locals }) => {
    if (!locals.user || !['admin', 'official'].includes(locals.user.role)) {
      return fail(403, { addError: 'Unauthorized role.' });
    }
    const actor = locals.user.username;
    const fd = await request.formData();

    const title = sanitizeText(fd.get('title'), 120);
    const type = sanitizeText(fd.get('type'), 24);
    const severity = sanitizeText(fd.get('severity'), 20);
    const content = sanitizeText(fd.get('content'), 1000);
    const zonesRaw = fd.getAll('affectedZones');
    const affectedZones = zonesRaw
      .map((z) => sanitizeText(z, 40))
      .filter((z) => ZONES.includes(z));

    if (!title) return fail(400, { addError: 'Title is required.' });
    if (!ANNOUNCEMENT_TYPES.includes(type)) return fail(400, { addError: 'Invalid hazard type.' });
    if (!ANNOUNCEMENT_SEVERITIES.includes(severity)) return fail(400, { addError: 'Invalid severity.' });
    if (!content) return fail(400, { addError: 'Content is required.' });
    if (affectedZones.length === 0) return fail(400, { addError: 'Select at least one affected zone.' });

    await serverDb.addAnnouncement({ title, type, severity, content, affectedZones }, actor);
    return { addSuccess: true };
  },

  delete: async ({ request, locals }) => {
    if (!locals.user || !['admin', 'official'].includes(locals.user.role)) {
      return fail(403, { deleteError: 'Unauthorized role.' });
    }
    const actor = locals.user.username;
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 30);
    if (!id) return fail(400, { deleteError: 'Missing ID.' });
    await serverDb.deleteAnnouncement(id, actor);
    return { deleteSuccess: true };
  }
};
