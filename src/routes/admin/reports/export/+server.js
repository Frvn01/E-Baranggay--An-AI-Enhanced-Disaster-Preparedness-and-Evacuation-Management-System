// CSV report export (admin and official only: /admin/reports is restricted in hooks.server.js).
// Built on the server so every export is recorded in the audit log, and so resident lists are never
// sent to the browser just to count them.
import { error } from '@sveltejs/kit';
import { logAudit, safeCsvCell, serverDb } from '#lib/server/db.js';

const TYPES = /** @type {const} */ (['evacuation', 'incidents', 'centers', 'comprehensive']);

/**
 * @param {Awaited<ReturnType<typeof serverDb.getAdminSnapshot>>} snap
 * @returns {Record<string, Array<Array<string | number>>>}
 */
function sections(snap) {
  return {
    evacuation: [
      ['ID', 'Name', 'Zone', 'Address', 'HouseholdSize', 'Status', 'Center', 'Vulnerable', 'ConsentDate', 'SampleRecord'],
      ...snap.residents.map((r) => [
        r.id, r.name, r.zone, r.address, r.householdSize, r.status, r.center ?? '',
        r.vulnerable ? 'Yes' : 'No', r.consentGivenAt ?? '', r.isSample ? 'Yes' : 'No'
      ])
    ],
    incidents: [
      ['ID', 'Type', 'Location', 'Severity', 'Status', 'Date', 'Time', 'ReportedBy'],
      ...snap.incidents.map((i) => [i.id, i.type, i.location, i.severity, i.status, i.date, i.time, i.reportedBy])
    ],
    centers: [
      ['CenterID', 'CenterName', 'Address', 'Capacity', 'Occupied', 'Available', 'Status'],
      ...snap.centers.map((c) => [c.id, c.name, c.address, c.capacity, c.current, c.capacity - c.current, c.status])
    ],
    announcements: [
      ['ID', 'Title', 'Type', 'Severity', 'Date', 'Time', 'AffectedZones'],
      ...snap.announcements.map((a) => [a.id, a.title, a.type, a.severity, a.date, a.time, a.affectedZones.join('; ')])
    ]
  };
}

/** @param {Array<Array<string | number>>} rows */
const toCsv = (rows) => rows.map((r) => r.map(safeCsvCell).join(',')).join('\r\n');

/** @type {import('./$types').RequestHandler} */
export async function GET({ url, locals }) {
  if (!locals.user || !['admin', 'official'].includes(locals.user.role)) throw error(403, 'Not allowed');
  const type = /** @type {(typeof TYPES)[number]} */ (url.searchParams.get('type') ?? '');
  if (!TYPES.includes(type)) throw error(400, 'Unknown report type');

  const snap = await serverDb.getAdminSnapshot();
  const all = sections(snap);

  let body;
  if (type === 'comprehensive') {
    body = [
      toCsv([[`${snap.config.barangayName} — Comprehensive BDRRMC Report`]]),
      toCsv([['EVACUATION CENTERS']]), toCsv(all.centers),
      toCsv([['RESIDENT HOUSEHOLDS']]), toCsv(all.evacuation),
      toCsv([['ANNOUNCEMENTS']]), toCsv(all.announcements),
      toCsv([['INCIDENTS']]), toCsv(all.incidents)
    ].join('\r\n\r\n');
  } else {
    body = toCsv(all[type]);
  }

  const includesResidents = type === 'evacuation' || type === 'comprehensive';
  await logAudit(
    locals.user.username,
    'EXPORT_REPORT',
    `Exported ${type} CSV${includesResidents ? ` (includes ${snap.residents.length} household records)` : ''}`
  );

  const dateStamp = new Date().toISOString().slice(0, 10);
  return new Response('\uFEFF' + body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="ebarangay-${type}-${dateStamp}.csv"`,
      'Cache-Control': 'no-store'
    }
  });
}
