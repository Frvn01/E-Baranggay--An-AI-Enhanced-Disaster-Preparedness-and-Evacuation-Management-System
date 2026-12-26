// Public: emergency contacts are maintained by staff in Admin → Contacts & Guides.
import { serverDb } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load() {
  return { contacts: await serverDb.getContacts() };
}
