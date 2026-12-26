// Admin Evacuation Centers: headcount (all roles), status (all roles), add/edit details (admin & official).
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';
import { CENTER_STATUS, HAZARDS } from '#lib/constants.js';

const CENTER_ID = /^EC-\d{3,6}$/;
const EDIT_ROLES = ['admin', 'official'];

/** @param {FormDataEntryValue | null} v @param {number} min @param {number} max */
function optionalNumber(v, min, max) {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= min && n <= max ? n : NaN;
}

/**
 * Read and check the center details form.
 * @param {FormData} fd
 * @returns {{ draft: import('#lib/server/db.js').CenterDraft } | { error: string }}
 */
function readCenterForm(fd) {
  const name = sanitizeText(fd.get('name'), 120);
  const address = sanitizeText(fd.get('address'), 200);
  const capacity = parseInt(String(fd.get('capacity') ?? ''), 10);
  const lat = optionalNumber(fd.get('lat'), -90, 90);
  const lng = optionalNumber(fd.get('lng'), -180, 180);
  const mapX = optionalNumber(fd.get('mapX'), 0, 800);
  const mapY = optionalNumber(fd.get('mapY'), 0, 560);

  if (name.length < 3) return { error: 'Enter the center name.' };
  if (address.length < 3) return { error: 'Enter the center address.' };
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20000) return { error: 'Capacity must be a whole number from 1 to 20,000.' };
  if ([lat, lng].some((n) => Number.isNaN(n))) return { error: 'Latitude must be -90 to 90 and longitude -180 to 180.' };
  if ((lat === null) !== (lng === null)) return { error: 'Enter both latitude and longitude, or leave both empty.' };
  if ([mapX, mapY].some((n) => Number.isNaN(n))) return { error: 'Drawn-map position must be X 0–800 and Y 0–560.' };

  const facilities = sanitizeText(fd.get('facilities'), 400)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 15);
  const hazardTypes = fd.getAll('hazardTypes').map(String).filter((h) => HAZARDS.includes(h));

  return {
    draft: {
      name,
      address,
      capacity,
      lat,
      lng,
      mapX: mapX === null ? null : Math.round(mapX),
      mapY: mapY === null ? null : Math.round(mapY),
      contact: sanitizeText(fd.get('contact'), 40),
      facilities,
      hazardTypes,
      distance: sanitizeText(fd.get('distance'), 80),
      elevationNote: sanitizeText(fd.get('elevationNote'), 200)
    }
  };
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    centers: snap.centers,
    canEdit: EDIT_ROLES.includes(locals.user?.role ?? '')
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  adjustOccupancy: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Authentication required.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    const deltaRaw = parseInt(String(fd.get('delta') ?? '0'));
    const delta = isNaN(deltaRaw) ? 0 : Math.max(-50, Math.min(50, deltaRaw));
    if (!CENTER_ID.test(id)) return fail(400, { error: 'Missing center ID.' });
    await serverDb.adjustCenterOccupancy(id, delta, locals.user.username);
    return { success: 'Headcount updated', id };
  },

  setStatus: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Authentication required.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    const status = sanitizeText(fd.get('status'), 10);
    if (!CENTER_ID.test(id)) return fail(400, { error: 'Missing center ID.' });
    if (!(status in CENTER_STATUS)) return fail(400, { error: 'Invalid status.', id });
    const ok = await serverDb.setCenterStatus(id, /** @type {'open'|'partial'|'full'|'closed'} */ (status), locals.user.username);
    if (!ok) return fail(404, { error: 'Center not found.', id });
    return { success: `Status set to ${CENTER_STATUS[status].label}`, id };
  },

  add: async ({ request, locals }) => {
    if (!locals.user || !EDIT_ROLES.includes(locals.user.role)) return fail(403, { error: 'Only admins and officials can add centers.' });
    const parsed = readCenterForm(await request.formData());
    if ('error' in parsed) return fail(400, { error: parsed.error, id: 'new' });
    const center = await serverDb.addCenter(parsed.draft, locals.user.username);
    return { success: `Added ${center.id}`, id: center.id };
  },

  update: async ({ request, locals }) => {
    if (!locals.user || !EDIT_ROLES.includes(locals.user.role)) return fail(403, { error: 'Only admins and officials can edit centers.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    if (!CENTER_ID.test(id)) return fail(400, { error: 'Missing center ID.' });
    const parsed = readCenterForm(fd);
    if ('error' in parsed) return fail(400, { error: parsed.error, id });
    const result = await serverDb.updateCenter(id, parsed.draft, locals.user.username);
    if (result === 'not-found') return fail(404, { error: 'Center not found.', id });
    if (result === 'below-occupancy') return fail(400, { error: 'Capacity cannot be lower than the current headcount.', id });
    return { success: 'Center details saved', id };
  }
};
