// Admin Reports Server Load — admin/official only
import { serverDb, safeCsvCell } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    config: snap.config,
    centers: snap.centers,
    residents: snap.residents,
    incidents: snap.incidents,
    announcements: snap.announcements
  };
}
