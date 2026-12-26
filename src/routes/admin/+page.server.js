// Admin Dashboard Server Load — requires authenticated user (enforced by hooks.server.js)
import { serverDb } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const snap = await serverDb.getAdminSnapshot();
  return {
    user: locals.user,
    config: snap.config,
    announcements: snap.announcements,
    centers: snap.centers,
    residents: snap.residents,
    incidents: snap.incidents
  };
}
