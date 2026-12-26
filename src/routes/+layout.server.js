// Public Root Server Load: Exposes ONLY public-safe data (zero resident PII)
import { serverDb } from '#lib/server/db.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals }) {
  const pub = await serverDb.getPublicData();
  return {
    config: pub.config,
    announcements: pub.announcements,
    centers: pub.centers,
    isStaff: Boolean(locals.user),
    staffUser: locals.user
  };
}
