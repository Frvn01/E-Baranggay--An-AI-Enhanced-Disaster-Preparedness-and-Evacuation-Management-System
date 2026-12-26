// Admin layout server load — provides user + config to all admin pages so layout can show name & logout
import { serverDb } from '#lib/server/db.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ locals }) {
  // locals.user is already populated by hooks.server.js
  // provide config for sidebar barangay name
  const pub = await serverDb.getPublicData();
  return {
    user: locals.user,
    config: pub.config
  };
}
