// Admin Reports Server Load — admin/official only.
// Sends only counts and the center table to the browser; resident details are exported by ./export (audited).
import { serverDb } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    config: snap.config,
    centers: snap.centers,
    counts: {
      households: snap.residents.length,
      evacuated: snap.residents.filter((r) => r.status === 'evacuated').length,
      incidents: snap.incidents.length,
      resolvedIncidents: snap.incidents.filter((i) => i.status === 'resolved').length
    }
  };
}
