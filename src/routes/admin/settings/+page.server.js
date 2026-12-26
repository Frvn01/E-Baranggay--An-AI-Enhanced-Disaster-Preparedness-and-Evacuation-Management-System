// Admin Settings Server Load & Actions — Admin ONLY (enforced by hooks.server.js + explicit action checks)
import { fail } from '@sveltejs/kit';
import { serverDb, sanitizeText, logAudit } from '#lib/server/db.js';
import { MIN_PASSWORD_LENGTH, getSecurityStatus, listStaff, updateAccountPassword } from '#lib/server/auth.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const [snap, staff] = await Promise.all([serverDb.getAdminSnapshot(), listStaff()]);
  return {
    user: locals.user,
    config: snap.config,
    auditLogs: snap.auditLogs,
    staff,
    securityStatus: getSecurityStatus()
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  saveConfig: async ({ request, locals }) => {
    if (locals.user?.role !== 'admin') {
      return fail(403, { configError: 'Only the system administrator can change barangay configuration.' });
    }
    const actor = locals.user.username;
    const fd = await request.formData();

    const barangayName = sanitizeText(fd.get('barangayName'), 80);
    const municipality = sanitizeText(fd.get('municipality'), 80);
    const province = sanitizeText(fd.get('province'), 80);
    const activeAlertLevel = sanitizeText(fd.get('activeAlertLevel'), 120);
    const hotline = sanitizeText(fd.get('hotline'), 24).replace(/[^0-9+\-\s()]/g, '');
    const drrmoHotline = sanitizeText(fd.get('drrmoHotline'), 24).replace(/[^0-9+\-\s()]/g, '');

    const popRaw = parseInt(String(fd.get('population2024') ?? '0'), 10);
    const offRaw = parseInt(String(fd.get('officialsCount') ?? '0'), 10);
    const bhertRaw = parseInt(String(fd.get('bhertCount') ?? '0'), 10);

    const population2024 = isNaN(popRaw) ? 0 : Math.max(0, Math.min(500000, popRaw));
    const officialsCount = isNaN(offRaw) ? 0 : Math.max(0, Math.min(200, offRaw));
    const bhertCount = isNaN(bhertRaw) ? 0 : Math.max(0, Math.min(200, bhertRaw));

    if (!barangayName || !municipality || !province) {
      return fail(400, { configError: 'Barangay, municipality, and province are required.' });
    }

    await serverDb.updateConfig(
      {
        barangayName,
        municipality,
        province,
        population2024,
        officialsCount,
        bhertCount,
        hotline,
        drrmoHotline,
        activeAlertLevel
      },
      actor
    );
    return { configSuccess: true };
  },

  changePassword: async ({ request, locals }) => {
    if (locals.user?.role !== 'admin') {
      return fail(403, { pwError: 'Only the system administrator can change staff passwords.' });
    }
    const fd = await request.formData();
    const targetUser = sanitizeText(fd.get('targetUser'), 40).toLowerCase();
    const newPassword = typeof fd.get('newPassword') === 'string' ? String(fd.get('newPassword')).slice(0, 128) : '';

    const staff = await listStaff();
    if (!staff.some((s) => s.username === targetUser)) {
      return fail(400, { pwError: 'Invalid target account.' });
    }
    if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
      return fail(400, { pwError: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
    }

    const result = await updateAccountPassword(targetUser, newPassword);
    if (!result.ok) return fail(400, { pwError: result.reason });
    await logAudit(locals.user.username, 'UPDATE_PASSWORD', `Set a new password for ${targetUser}`);
    return { pwSuccess: true, pwTarget: targetUser };
  },

  resetDemo: async ({ locals }) => {
    if (locals.user?.role !== 'admin') {
      return fail(403, { configError: 'Only the system administrator can reset data.' });
    }
    try {
      await serverDb.resetDemoData(locals.user.username);
    } catch (err) {
      return fail(409, { configError: err instanceof Error ? err.message : 'Reset is not available.' });
    }
    return { resetSuccess: true };
  }
};
