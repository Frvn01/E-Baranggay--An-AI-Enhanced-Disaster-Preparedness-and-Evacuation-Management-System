// Admin Incidents: workflow (Reported -> Verified -> Responding -> Resolved) with notes. All staff roles.
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText } from '#lib/server/db.js';
import { INCIDENT_STATUS } from '#lib/constants.js';

const INCIDENT_ID = /^INC-\d{4}-\d{4,6}$/;

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const [snap, notes] = await Promise.all([serverDb.getAdminSnapshot(), serverDb.getIncidentNotes()]);
  return {
    user: locals.user,
    incidents: snap.incidents.map((i) => ({ ...i, notes: notes[i.id] ?? [] }))
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  setStatus: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Authentication required.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 25);
    const status = sanitizeText(fd.get('status'), 20);
    const note = sanitizeText(fd.get('note'), 500);
    if (!INCIDENT_ID.test(id)) return fail(400, { error: 'Missing or invalid incident ID.' });
    if (!(status in INCIDENT_STATUS)) return fail(400, { error: 'Invalid status.', id });
    const ok = await serverDb.setIncidentStatus(
      id,
      /** @type {'ongoing'|'verified'|'responding'|'resolved'} */ (status),
      locals.user.username,
      note
    );
    if (!ok) return fail(404, { error: 'Incident not found.', id });
    return { success: `${id} marked ${INCIDENT_STATUS[status].label.toLowerCase()}`, id };
  },

  addNote: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { error: 'Authentication required.' });
    const fd = await request.formData();
    const id = sanitizeText(fd.get('id'), 25);
    const note = sanitizeText(fd.get('note'), 500);
    if (!INCIDENT_ID.test(id)) return fail(400, { error: 'Missing or invalid incident ID.' });
    if (note.length < 2) return fail(400, { error: 'Write a note first.', id });
    const ok = await serverDb.addIncidentNote(id, note, locals.user.username);
    if (!ok) return fail(404, { error: 'Incident not found.', id });
    return { success: 'Note added', id };
  }
};
