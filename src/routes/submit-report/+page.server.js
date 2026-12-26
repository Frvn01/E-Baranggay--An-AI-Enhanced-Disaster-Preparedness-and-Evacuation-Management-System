// Public Incident Report Submission Server Action (validated, spam-trapped and rate-limited)
import { fail } from '@sveltejs/kit';
import { checkReportRateLimit, logAuditThrottled, sanitizeText, serverDb } from '#lib/server/db.js';

const ALLOWED_TYPES = new Set([
  'Flooding', 'Storm Surge', 'Fire', 'Power Outage',
  'Tree Fall', 'Landslide', 'Road Damage', 'Medical Emergency', 'Missing Person'
]);
const ALLOWED_SEVERITIES = new Set(['low', 'medium', 'high']);

/** @type {import('./$types').Actions} */
export const actions = {
  default: async ({ request, getClientAddress }) => {
    const ip = getClientAddress();
    const fd = await request.formData();

    // Spam trap: people never see the "website" field. If it is filled in, pretend success and save nothing,
    // so the bot gets no signal to adapt to.
    if (sanitizeText(fd.get('website'), 200)) {
      await logAuditThrottled('public-portal', 'SPAM_BLOCKED', 'Dropped an automated report submission (spam trap)', 10 * 60 * 1000);
      return { success: true, incidentId: 'Received' };
    }

    if (!(await checkReportRateLimit(ip))) {
      return fail(429, {
        error: 'Too many reports submitted from this connection. Please wait a few minutes or call 911 for urgent help.'
      });
    }

    const anonymous = fd.get('anonymous') === 'on';
    const name = anonymous ? 'Anonymous' : sanitizeText(fd.get('name'), 80);
    const type = sanitizeText(fd.get('type'), 40);
    const location = sanitizeText(fd.get('location'), 140);
    const severity = sanitizeText(fd.get('severity'), 16);
    const description = sanitizeText(fd.get('description'), 600);

    if (!ALLOWED_TYPES.has(type)) {
      return fail(400, { error: 'Please select a valid incident type.' });
    }
    if (!ALLOWED_SEVERITIES.has(severity)) {
      return fail(400, { error: 'Please select a valid severity level.' });
    }
    if (location.length < 4) {
      return fail(400, { error: 'Please provide a specific location in Barangay 87.' });
    }
    if (description.length < 8) {
      return fail(400, { error: 'Please provide at least a brief description of the situation.' });
    }
    if (!anonymous && name.length < 2) {
      return fail(400, { error: 'Please enter your name or choose anonymous submission.' });
    }

    const created = await serverDb.addIncident({
      type,
      location,
      severity,
      description,
      reportedBy: name
    });

    return { success: true, incidentId: created.id };
  }
};
