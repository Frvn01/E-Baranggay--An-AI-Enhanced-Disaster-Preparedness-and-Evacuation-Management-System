// Admin: emergency contacts and preparedness guides. Admin & official only (enforced in isAuthorizedForPath).
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';

const CONTACT_ID = /^CNT-\d{3,6}$/;
const GUIDE_ID = /^PG-\d{3,6}$/;

/** @param {FormData} fd */
function readContact(fd) {
  const name = sanitizeText(fd.get('name'), 120);
  const number = sanitizeText(fd.get('number'), 40);
  const category = sanitizeText(fd.get('category'), 40);
  const available = sanitizeText(fd.get('available'), 40) || '24/7';
  const sortOrder = parseInt(String(fd.get('sortOrder') ?? '0'), 10);
  if (name.length < 3) return { error: 'Enter the office or person name.' };
  if (!/^[0-9()+\-\s]{3,40}$/.test(number)) return { error: 'Enter a phone number using digits, spaces, ( ), + or - only.' };
  if (category.length < 2) return { error: 'Enter a category, e.g. Barangay, Medical or Police.' };
  return { contact: { name, number, category, available, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 } };
}

/** One step per line; blank lines dropped. @param {FormDataEntryValue | null} v */
function readSteps(v) {
  return String(v ?? '')
    .split(/\r?\n/)
    .map((s) => sanitizeText(s, 300))
    .filter(Boolean)
    .slice(0, 20);
}

/** @param {App.Locals} locals */
const canManage = (locals) => Boolean(locals.user && ['admin', 'official'].includes(locals.user.role));

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const [contacts, guides] = await Promise.all([serverDb.getContacts(), serverDb.getGuides()]);
  return { user: locals.user, contacts, guides };
}

/** @type {import('./$types').Actions} */
export const actions = {
  addContact: async ({ request, locals }) => {
    if (!canManage(locals)) return fail(403, { error: 'Not allowed.', target: 'new' });
    const parsed = readContact(await request.formData());
    if (!parsed.contact) return fail(400, { error: parsed.error, target: 'new' });
    await serverDb.addContact(parsed.contact, locals.user?.username ?? 'unknown');
    return { success: 'Contact added', target: 'new' };
  },

  updateContact: async ({ request, locals }) => {
    if (!canManage(locals)) return fail(403, { error: 'Not allowed.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    if (!CONTACT_ID.test(id)) return fail(400, { error: 'Invalid contact ID.' });
    const parsed = readContact(fd);
    if (!parsed.contact) return fail(400, { error: parsed.error, target: id });
    const ok = await serverDb.updateContact(id, parsed.contact, locals.user?.username ?? 'unknown');
    if (!ok) return fail(404, { error: 'Contact not found.', target: id });
    return { success: 'Contact saved', target: id };
  },

  deleteContact: async ({ request, locals }) => {
    if (!canManage(locals)) return fail(403, { error: 'Not allowed.' });
    const id = sanitizeText((await request.formData()).get('id'), 20);
    if (!CONTACT_ID.test(id)) return fail(400, { error: 'Invalid contact ID.' });
    const ok = await serverDb.deleteContact(id, locals.user?.username ?? 'unknown');
    if (!ok) return fail(404, { error: 'Contact not found.', target: id });
    return { success: 'Contact removed', target: 'new' };
  },

  updateGuide: async ({ request, locals }) => {
    if (!canManage(locals)) return fail(403, { error: 'Not allowed.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 20);
    if (!GUIDE_ID.test(id)) return fail(400, { error: 'Invalid guide ID.' });
    const summary = sanitizeText(fd.get('summary'), 300);
    const before = readSteps(fd.get('before'));
    const during = readSteps(fd.get('during'));
    const after = readSteps(fd.get('after'));
    if (summary.length < 5) return fail(400, { error: 'Write a short summary.', target: id });
    if (!before.length || !during.length || !after.length) {
      return fail(400, { error: 'Each of Before, During and After needs at least one step.', target: id });
    }
    const ok = await serverDb.updateGuide(id, { summary, before, during, after }, locals.user?.username ?? 'unknown');
    if (!ok) return fail(404, { error: 'Guide not found.', target: id });
    return { success: 'Guide saved', target: id };
  }
};
