// Server-side Hybrid AI Risk Assessment Engine (Defined Criteria + Live Barangay Data + Optional Gemini Synthesis)
import { GEMINI_API_KEY } from '$app/env/private';
import { isOpenIncident } from '#lib/constants.js';

export const HAZARD_TYPES = ['Typhoon', 'Flood', 'Storm Surge', 'Landslide', 'Earthquake', 'Fire'];
export const SIGNAL_LEVELS = ['Signal 1', 'Signal 2', 'Signal 3', 'Signal 4', 'Signal 5', 'N/A'];
export const INTENSITY_OPTIONS = ['Light', 'Moderate', 'Heavy', 'Intense', 'Extreme'];
export const PROXIMITY_OPTIONS = ['< 100m from coast', '100–500m', '500m–1km', '> 1km'];
export const DENSITY_OPTIONS = ['Low (< 100/ha)', 'Medium (100–300/ha)', 'High (> 300/ha)'];
export const INCIDENT_OPTIONS = ['None in past year', '1–3 incidents', '4–10 incidents', '10+ incidents'];
export const INFRA_OPTIONS = ['Good condition', 'Fair condition', 'Poor/damaged', 'Critical'];

/** @type {Record<string, Record<string, number>>} */
const CRITERIA_WEIGHTS = {
  signalLevel: { 'Signal 1': 1, 'Signal 2': 2, 'Signal 3': 3, 'Signal 4': 4, 'Signal 5': 5, 'N/A': 0 },
  rainIntensity: { Light: 1, Moderate: 2, Heavy: 3, Intense: 4, Extreme: 5 },
  coastalProximity: { '< 100m from coast': 5, '100–500m': 3, '500m–1km': 2, '> 1km': 1 },
  populationDensity: { 'Low (< 100/ha)': 1, 'Medium (100–300/ha)': 2, 'High (> 300/ha)': 3 },
  previousIncidents: { 'None in past year': 0, '1–3 incidents': 1, '4–10 incidents': 2, '10+ incidents': 3 },
  infrastructureCondition: { 'Good condition': 0, 'Fair condition': 1, 'Poor/damaged': 2, Critical: 3 }
};

/**
 * Summarize anonymized system-level disaster context from serverDb snapshot.
 * Never includes resident PII (names, phone numbers, addresses).
 * @param {{ config: any, announcements: any[], centers: any[], residents: any[], incidents: any[] }} snap
 */
export function buildLiveContext(snap) {
  // Every incident that is not yet resolved (reported, verified or responding) counts as open.
  const ongoingIncidents = snap.incidents.filter(isOpenIncident);
  const highSeverityIncidents = ongoingIncidents.filter(i => i.severity === 'high');
  const totalCapacity = snap.centers.reduce((s, c) => s + c.capacity, 0);
  const totalOccupied = snap.centers.reduce((s, c) => s + c.current, 0);
  const shelterUtilizationPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const unaccountedCount = snap.residents.filter(r => r.status === 'unaccounted').length;
  const vulnerablePendingCount = snap.residents.filter(r => r.vulnerable && r.status !== 'evacuated').length;
  const activeAlertsCount = snap.announcements.filter(a => a.severity === 'high' || a.severity === 'medium').length;

  return {
    barangayName: snap.config.barangayName,
    activeAlertLevel: snap.config.activeAlertLevel,
    ongoingIncidentsCount: ongoingIncidents.length,
    highSeverityIncidentsCount: highSeverityIncidents.length,
    ongoingIncidentTypes: [...new Set(ongoingIncidents.map(i => String(i.type)))],
    totalCapacity,
    totalOccupied,
    availableSpaces: Math.max(0, totalCapacity - totalOccupied),
    shelterUtilizationPct,
    unaccountedCount,
    vulnerablePendingCount,
    activeAlertsCount,
    registeredHouseholdsCount: snap.residents.length
  };
}

/**
 * Validate and normalize incoming criteria against strict allowlists.
 * @param {Record<string, unknown>} raw
 */
export function normalizeCriteria(raw) {
  /** @param {unknown} val @param {string[]} list @param {string} fallback */
  const pick = (val, list, fallback) => (typeof val === 'string' && list.includes(val) ? val : fallback);
  return {
    hazardType: pick(raw.hazardType, HAZARD_TYPES, HAZARD_TYPES[0]),
    signalLevel: pick(raw.signalLevel, SIGNAL_LEVELS, SIGNAL_LEVELS[1]),
    rainIntensity: pick(raw.rainIntensity, INTENSITY_OPTIONS, INTENSITY_OPTIONS[2]),
    coastalProximity: pick(raw.coastalProximity, PROXIMITY_OPTIONS, PROXIMITY_OPTIONS[0]),
    populationDensity: pick(raw.populationDensity, DENSITY_OPTIONS, DENSITY_OPTIONS[2]),
    previousIncidents: pick(raw.previousIncidents, INCIDENT_OPTIONS, INCIDENT_OPTIONS[1]),
    infrastructureCondition: pick(raw.infrastructureCondition, INFRA_OPTIONS, INFRA_OPTIONS[1])
  };
}

/**
 * Deterministic multi-factor scoring combining defined assessment criteria (80%)
 * and available Barangay 87 system operational indicators (20%).
 * @param {ReturnType<typeof normalizeCriteria>} criteria
 * @param {ReturnType<typeof buildLiveContext>} ctx
 */
function computeWeightedProfile(criteria, ctx) {
  const sigScore = (CRITERIA_WEIGHTS.signalLevel[criteria.signalLevel] ?? 0) * 2;
  const rainScore = (CRITERIA_WEIGHTS.rainIntensity[criteria.rainIntensity] ?? 0) * 1.5;
  const coastScore = (CRITERIA_WEIGHTS.coastalProximity[criteria.coastalProximity] ?? 0) * 2.5;
  const popScore = (CRITERIA_WEIGHTS.populationDensity[criteria.populationDensity] ?? 0) * 1;
  const histScore = (CRITERIA_WEIGHTS.previousIncidents[criteria.previousIncidents] ?? 0) * 1;
  const infraScore = (CRITERIA_WEIGHTS.infrastructureCondition[criteria.infrastructureCondition] ?? 0) * 1.5;

  // For non-cyclone hazards where signal is N/A, evaluate intensity against rain/severity only
  const hazardMax = criteria.signalLevel === 'N/A' ? 7.5 : 17.5;
  const criteriaRaw = sigScore + rainScore + coastScore + popScore + histScore + infraScore;
  const criteriaMax = criteria.signalLevel === 'N/A' ? 27.5 : 37.5;
  const criteriaRatio = Math.min(1, criteriaRaw / criteriaMax);

  // Operational pressure from live barangay records (max 10 pts)
  const matchingIncidentBonus = ctx.ongoingIncidentTypes.some(
    t => t.toLowerCase() === criteria.hazardType.toLowerCase()
  )
    ? 2
    : 0;
  const incidentLoad = Math.min(4, ctx.ongoingIncidentsCount + ctx.highSeverityIncidentsCount * 0.5 + matchingIncidentBonus);
  const residentNeed = Math.min(3, ctx.unaccountedCount * 0.75 + ctx.vulnerablePendingCount * 0.5);
  const shelterPressure = ctx.shelterUtilizationPct >= 85 ? 3 : ctx.shelterUtilizationPct >= 60 ? 2 : 1;
  const systemRaw = incidentLoad + residentNeed + shelterPressure;
  const systemRatio = Math.min(1, systemRaw / 10);

  const compositePct = Math.min(100, Math.round((criteriaRatio * 0.8 + systemRatio * 0.2) * 100));

  const factors = [
    { name: 'Coastal & Geographic Exposure', impact: Math.round((coastScore / 12.5) * 100) },
    { name: 'Hazard & Weather Intensity', impact: Math.min(100, Math.round(((sigScore + rainScore) / hazardMax) * 100)) },
    { name: 'Population & Vulnerability', impact: Math.round((popScore / 3) * 100) },
    { name: 'Infrastructure & Incident History', impact: Math.round(((histScore + infraScore) / 7.5) * 100) },
    { name: 'Live Barangay Operational Pressure', impact: Math.round(systemRatio * 100) }
  ];

  let level = 'Low';
  let color = '#2D6A4F';
  /** @type {string[]} */
  let recommendations = [];
  let narrative = '';

  if (compositePct < 25) {
    level = 'Low';
    color = '#2D6A4F';
    narrative = `Current ${criteria.hazardType.toLowerCase()} risk profile for ${ctx.barangayName} is Low (${compositePct}%), with ${ctx.availableSpaces.toLocaleString()} shelter spaces available and ${ctx.ongoingIncidentsCount} ongoing field incident(s).`;
    recommendations = [
      'Maintain routine barangay weather and Baybay coastal monitoring.',
      'Verify emergency contact availability across Zones A, B, and C.',
      `Keep Barangay 87 Multi-Purpose Hall supplies ready (${ctx.availableSpaces.toLocaleString()} total barangay slots available).`
    ];
  } else if (compositePct < 55) {
    level = 'Moderate';
    color = '#996300';
    narrative = `Moderate ${criteria.hazardType.toLowerCase()} risk (${compositePct}%) driven by ${criteria.coastalProximity} exposure alongside ${ctx.ongoingIncidentsCount} open incident(s) and ${ctx.vulnerablePendingCount} priority household(s) not yet evacuated.`;
    recommendations = [
      'Place BHERT and BDRRMC response volunteers on standby.',
      'Publish a Zone A–C preparedness advisory via E-Baranggay bulletins.',
      'Check generator fuel and potable water stocks at Barangay 87 Multi-Purpose Hall.',
      `Verify priority transport for ${ctx.vulnerablePendingCount} vulnerable household(s) and ${ctx.unaccountedCount} unaccounted record(s).`
    ];
  } else if (compositePct < 75) {
    level = 'High';
    color = '#E63946';
    narrative = `High ${criteria.hazardType.toLowerCase()} risk (${compositePct}%) requiring proactive evacuation coordination along Baybay and Manlurip Road while shelter occupancy is at ${ctx.shelterUtilizationPct}%.`;
    recommendations = [
      'Issue immediate pre-emptive evacuation advisory for Baybay coastal strip.',
      'Open Barangay 87 Multi-Purpose Hall and San Jose Central School intake desks.',
      `Deploy BHERT teams to locate ${ctx.unaccountedCount} unaccounted household(s) and assist ${ctx.vulnerablePendingCount} vulnerable household(s).`,
      `Resolve ${ctx.ongoingIncidentsCount} active incident report(s) and coordinate standby rescue units with Tacloban City DRRMO.`
    ];
  } else {
    level = 'Critical';
    color = '#991B1B';
    narrative = `Critical ${criteria.hazardType.toLowerCase()} risk (${compositePct}%) with severe coastal/hazard pressure and ${ctx.ongoingIncidentsCount} open incident(s); immediate inland redirection is recommended.`;
    recommendations = [
      'Recommend mandatory pre-emptive evacuation for Baybay coastal and flood-prone zones.',
      'Move evacuees from coastal homes to the centers on Manlurip Road and open Barangay 86 Elementary School (EC-003) as overflow.',
      `Dispatch BHERT priority verification immediately for ${ctx.unaccountedCount} unaccounted and ${ctx.vulnerablePendingCount} vulnerable household(s).`,
      'Activate 24/7 BDRRMC command desk and request Tacloban City DRRMO / Coast Guard reinforcement.'
    ];
  }

  return { level, color, score: compositePct, factors, narrative, recommendations, dataNotes: describeData(ctx) };
}

/**
 * Plain statements of what data the score used and what it could not check.
 * Replaces a numeric "confidence", which had no statistical basis.
 * @param {ReturnType<typeof buildLiveContext>} ctx
 * @returns {string[]}
 */
function describeData(ctx) {
  const notes = [
    'Hazard, weather, exposure and infrastructure criteria are entered by staff; they are not checked against PAGASA or PHIVOLCS data.'
  ];
  notes.push(
    ctx.registeredHouseholdsCount > 0
      ? `Resident factors use ${ctx.registeredHouseholdsCount} registered household(s); unregistered households are not counted.`
      : 'No households are registered, so unaccounted and vulnerable-household factors count as zero.'
  );
  notes.push(
    ctx.totalCapacity > 0
      ? `Shelter pressure uses manually recorded occupancy (${ctx.totalOccupied} of ${ctx.totalCapacity}); it is only as current as the last staff update.`
      : 'No evacuation center capacity is recorded, so shelter pressure is estimated at its minimum.'
  );
  notes.push(`Incident load uses ${ctx.ongoingIncidentsCount} open incident report(s) in the system.`);
  return notes;
}

/**
 * Optional server-side Gemini reasoning layer using only anonymized aggregate metrics + defined criteria.
 * Falls back cleanly to null if GEMINI_API_KEY is unset or unreachable.
 * @param {ReturnType<typeof normalizeCriteria>} criteria
 * @param {ReturnType<typeof buildLiveContext>} ctx
 * @param {ReturnType<typeof computeWeightedProfile>} baseline
 */
async function tryGeminiSynthesis(criteria, ctx, baseline) {
  const apiKey = GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = [
    `You are an AI decision-support assistant for Barangay 87 (Manlurip), Tacloban City, Leyte, Philippines.`,
    `Do NOT predict exact disaster occurrence. Provide concise, operational barangay preparedness & evacuation guidance aligned with RA 10121.`,
    `Defined Criteria: hazard=${criteria.hazardType}, signal=${criteria.signalLevel}, rain=${criteria.rainIntensity}, coastal=${criteria.coastalProximity}, density=${criteria.populationDensity}, history=${criteria.previousIncidents}, infrastructure=${criteria.infrastructureCondition}.`,
    `Computed Weighted Score: ${baseline.score}% (${baseline.level} Risk).`,
    `Barangay 87 Live System Snapshot (anonymized aggregates): openIncidents=${ctx.ongoingIncidentsCount} (highSeverity=${ctx.highSeverityIncidentsCount}), shelterUtilization=${ctx.shelterUtilizationPct}% (${ctx.availableSpaces} spaces left), unaccountedHouseholds=${ctx.unaccountedCount}, vulnerableNotEvacuated=${ctx.vulnerablePendingCount}, activeBulletins=${ctx.activeAlertsCount}.`,
    `Designated Shelters: EC-001 Barangay 87 Multi-Purpose Hall (Manlurip Rd), EC-002 San Jose Central School (beside the hall, Manlurip Rd), EC-003 Barangay 86 Elementary School (beside San Jose Central School).`,
    `Respond ONLY with valid JSON matching {"summary": "<2 concise sentences>", "recommendations": ["<action 1>", "<action 2>", "<action 3>", "<action 4>"]}.`
  ].join('\n');

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 600,
            responseMimeType: 'application/json'
          }
        }),
        signal: AbortSignal.timeout(7000)
      }
    );

    if (!res.ok) return null;
    const payload = await res.json();
    const parts = payload?.candidates?.[0]?.content?.parts ?? [];
    const textPart = parts.find((/** @type {any} */ p) => typeof p?.text === 'string' && !p?.thought);
    const rawText = textPart?.text;
    if (typeof rawText !== 'string') return null;

    const parsed = JSON.parse(rawText);
    const summary = typeof parsed.summary === 'string' ? parsed.summary.trim().slice(0, 420) : '';
    const recs = Array.isArray(parsed.recommendations)
      ? parsed.recommendations
          .filter((/** @type {unknown} */ item) => typeof item === 'string' && item.trim().length > 0)
          .slice(0, 5)
          .map((/** @type {string} */ item) => item.trim().slice(0, 220))
      : [];

    if (!summary || recs.length < 2) return null;
    return { summary, recommendations: recs };
  } catch {
    return null;
  }
}

/**
 * Execute full server-side Hybrid AI Risk Assessment.
 * @param {Record<string, unknown>} rawInput
 * @param {{ config: any, announcements: any[], centers: any[], residents: any[], incidents: any[] }} snap
 */
export async function runHybridRiskAssessment(rawInput, snap) {
  const criteria = normalizeCriteria(rawInput);
  const liveContext = buildLiveContext(snap);
  const baseline = computeWeightedProfile(criteria, liveContext);
  const gemini = await tryGeminiSynthesis(criteria, liveContext, baseline);

  return {
    engineMode: gemini ? 'hybrid-gemini' : 'weighted-context',
    criteria,
    liveContext,
    level: baseline.level,
    color: baseline.color,
    score: baseline.score,
    factors: baseline.factors,
    dataNotes: baseline.dataNotes,
    // true when the summary and recommendations were written by Gemini; the page labels them for official review
    aiGenerated: Boolean(gemini),
    narrative: gemini?.summary ?? baseline.narrative,
    recommendations: gemini?.recommendations ?? baseline.recommendations,
    generatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  };
}
