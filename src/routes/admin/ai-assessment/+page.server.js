// Admin AI Assessment Server Load & Action — admin/official only
import { GEMINI_API_KEY } from '$app/env/private';
import { serverDb, logAudit } from '#lib/server/db.js';
import { buildLiveContext, runHybridRiskAssessment } from '#lib/server/riskEngine.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
  const [snap, history] = await Promise.all([serverDb.getAdminSnapshot(), serverDb.listAssessments(10)]);
  return {
    user: locals.user,
    config: snap.config,
    liveContext: buildLiveContext(snap),
    geminiConfigured: Boolean(GEMINI_API_KEY),
    history
  };
}

/** @type {import('./$types').Actions} */
export const actions = {
  assess: async ({ request, locals }) => {
    const fd = await request.formData();
    const rawInput = {
      hazardType: fd.get('hazardType'),
      signalLevel: fd.get('signalLevel'),
      rainIntensity: fd.get('rainIntensity'),
      coastalProximity: fd.get('coastalProximity'),
      populationDensity: fd.get('populationDensity'),
      previousIncidents: fd.get('previousIncidents'),
      infrastructureCondition: fd.get('infrastructureCondition')
    };

    const snap = await serverDb.getAdminSnapshot();
    const assessment = await runHybridRiskAssessment(rawInput, snap);
    const actor = locals.user?.username ?? 'unknown';

    await serverDb.saveAssessment(assessment, actor);
    await logAudit(
      actor,
      'AI_ASSESSMENT',
      `${assessment.criteria.hazardType} risk computed: ${assessment.score}% (${assessment.level}) via ${assessment.engineMode}`
    );

    return { assessment };
  }
};
