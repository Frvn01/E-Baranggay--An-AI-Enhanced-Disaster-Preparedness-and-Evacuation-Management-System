// Admin Residents Server Load & Actions
// Who can do what (page access itself is checked in hooks.server.js):
//   all staff roles: view the registry, register a household (with consent), edit details, update status
//   admin, official: deactivate / reactivate a record, see deactivated records
//   admin only:      permanently delete a record
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText, logAuditThrottled } from '#lib/server/db.js';

const VALID_STATUSES = ['home', 'evacuated', 'unaccounted'];
const ZONES = ['Zone A (Manlurip)', 'Zone B (Baybay)', 'Zone C (Cogon)', 'Zone D (Upland)'];
const RECORD_ID = /^RES-\d{3,6}$/;

/** @param {App.Locals['user']} user */
const canDeactivate = (user) => user?.role === 'admin' || user?.role === 'official';
/** @param {App.Locals['user']} user */
const canDelete = (user) => user?.role === 'admin';

/**
 * Read and validate the household fields shared by "add" and "update".
 * @param {FormData} fd
 * @returns {{ ok: true, value: { name: string, zone: string, address: string, householdSize: number, phone: string, vulnerable: boolean } } | { ok: false, error: string }}
 */
function readHousehold(fd) {
  const name = sanitizeText(fd.get('name'), 80);
  const zone = sanitizeText(fd.get('zone'), 30);
  const address = sanitizeText(fd.get('address'), 120);
  const phone = sanitizeText(fd.get('phone'), 20).replace(/[^0-9+\-\s]/g, '');
  const householdSizeRaw = parseInt(String(fd.get('householdSize') ?? '1'), 10);
  const householdSize = isNaN(householdSizeRaw) || householdSizeRaw < 1 ? 1 : Math.min(householdSizeRaw, 50);
  const vulnerable = fd.get('vulnerable') === 'on';

  if (!name) return { ok: false, error: 'Household name is required.' };
  if (!ZONES.includes(zone)) return { ok: false, error: 'Invalid zone.' };
  if (!address) return { ok: false, error: 'Address is required.' };
  return { ok: true, value: { name, zone, address, householdSize, phone, vulnerable } };
}

/** @param {FormData} fd */
function readId(fd) {
  const id = sanitizeText(fd.get('id'), 20);
  return RECORD_ID.test(id) ? id : '';
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, url }) {
  const showInactive = url.searchParams.get('inactive') === '1' && canDeactivate(locals.user);
  const [residents, snap] = await Promise.all([
    serverDb.listResidents({ includeInactive: showInactive }),
    serverDb.getPublicData()
  ]);
  if (locals.user) {
    await logAuditThrottled(
      locals.user.username,
      'VIEW_RESIDENTS',
      `Opened the resident registry (${residents.length} records${showInactive ? ', including deactivated' : ''})`
    );
  }
  return {
    user: locals.user,
    residents,
    centers: snap.centers,
    showInactive,
    permissions: { canDeactivate: canDeactivate(locals.user), canDelete: canDelete(locals.user) }
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  add: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { addError: 'Authentication required.' });
    const fd = await request.formData();
    const parsed = readHousehold(fd);
    if (!parsed.ok) return fail(400, { addError: parsed.error });
    if (fd.get('consent') !== 'on') {
      return fail(400, {
        addError: 'Consent is required. Read the privacy notice to the household head and tick the consent box before saving.'
      });
    }
    await serverDb.addResident({ ...parsed.value, consentGiven: true }, locals.user.username);
    return { addSuccess: true };
  },

  update: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { rowError: 'Authentication required.' });
    const fd = await request.formData();
    const id = readId(fd);
    if (!id) return fail(400, { rowError: 'Missing or invalid resident ID.' });
    const parsed = readHousehold(fd);
    if (!parsed.ok) return fail(400, { rowError: parsed.error, rowId: id });
    const found = await serverDb.updateResident(id, parsed.value, locals.user.username);
    if (!found) return fail(404, { rowError: 'Record not found.', rowId: id });
    return { rowSuccess: 'Details saved', rowId: id };
  },

  updateStatus: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { statusError: 'Authentication required.' });
    const fd = await request.formData();
    const id = readId(fd);
    const status = sanitizeText(fd.get('status'), 20);
    const centerId = sanitizeText(fd.get('centerId'), 20) || null;

    if (!id) return fail(400, { statusError: 'Missing resident ID.' });
    if (!VALID_STATUSES.includes(status)) return fail(400, { statusError: 'Invalid status.' });

    await serverDb.updateResidentStatus(
      id,
      /** @type {'home'|'evacuated'|'unaccounted'} */ (status),
      centerId,
      locals.user.username
    );
    return { statusSuccess: true };
  },

  deactivate: async ({ request, locals }) => {
    if (!canDeactivate(locals.user)) return fail(403, { rowError: 'Only an admin or official can deactivate records.' });
    const id = readId(await request.formData());
    if (!id) return fail(400, { rowError: 'Missing resident ID.' });
    const found = await serverDb.setResidentActive(id, false, /** @type {any} */ (locals.user).username);
    if (!found) return fail(404, { rowError: 'Record not found.', rowId: id });
    return { rowSuccess: 'Record deactivated', rowId: id };
  },

  reactivate: async ({ request, locals }) => {
    if (!canDeactivate(locals.user)) return fail(403, { rowError: 'Only an admin or official can reactivate records.' });
    const id = readId(await request.formData());
    if (!id) return fail(400, { rowError: 'Missing resident ID.' });
    const found = await serverDb.setResidentActive(id, true, /** @type {any} */ (locals.user).username);
    if (!found) return fail(404, { rowError: 'Record not found.', rowId: id });
    return { rowSuccess: 'Record reactivated', rowId: id };
  },

  delete: async ({ request, locals }) => {
    if (!canDelete(locals.user)) return fail(403, { rowError: 'Only the system administrator can permanently delete records.' });
    const fd = await request.formData();
    const id = readId(fd);
    if (!id) return fail(400, { rowError: 'Missing resident ID.' });
    if (sanitizeText(fd.get('confirmId'), 20) !== id) {
      return fail(400, { rowError: `Type the record ID (${id}) to confirm permanent deletion.`, rowId: id });
    }
    const found = await serverDb.deleteResident(id, /** @type {any} */ (locals.user).username);
    if (!found) return fail(404, { rowError: 'Record not found.', rowId: id });
    return { rowSuccess: `Record ${id} permanently deleted` };
  }
};
