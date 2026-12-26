// Server-only datastore backed by Supabase Postgres.
// Public reads never include resident PII or reporter names.
// Every method is async and returns the same camelCase shapes the pages used with the old in-memory store.
import { getSupabase } from '#lib/server/supabase.js';

const TIME_ZONE = 'Asia/Manila';
const REPORT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const REPORT_MAX_PER_WINDOW = 6;

// ---------------------------------------------------------------
// Input helpers (unchanged)
// ---------------------------------------------------------------

/**
 * Neutralize CSV/Spreadsheet formula injection (CWE-1236)
 * @param {string | number | boolean | null | undefined} val
 * @returns {string}
 */
export function safeCsvCell(val) {
  const raw = String(val ?? '');
  const trimmed = raw.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/**
 * Strip control chars and enforce max length on user input
 * @param {FormDataEntryValue | null} input
 * @param {number} maxLen
 * @returns {string}
 */
export function sanitizeText(input, maxLen = 250) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

// ---------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------

/**
 * Unwrap a Supabase result or throw a readable error.
 * @template T
 * @param {{ data: T, error: { message: string, code?: string } | null }} result
 * @param {string} what
 * @returns {T}
 */
function must(result, what) {
  if (result.error) {
    const err = new Error(`Database error while ${what}: ${result.error.message}`);
    /** @type {any} */ (err).code = result.error.code;
    throw err;
  }
  return result.data;
}

/**
 * Like must(), for queries that return a list: null becomes [].
 * @template T
 * @param {{ data: T[] | null, error: { message: string, code?: string } | null }} result
 * @param {string} what
 * @returns {T[]}
 */
function mustList(result, what) {
  return must(result, what) ?? [];
}

/**
 * Date and time in Manila, as 'YYYY-MM-DD' and 'HH:MM'.
 * @param {string | number | Date} [value]
 */
function manilaParts(value = Date.now()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date(value));
  /** @param {string} type */
  const get = (type) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${get('hour')}:${get('minute')}`,
    year: get('year')
  };
}

/**
 * Insert a row whose text id is the next number after the highest existing id with the prefix.
 * Retries if two inserts pick the same id at the same moment.
 * @param {string} table
 * @param {string} prefix  e.g. 'RES-' or 'INC-2026-'
 * @param {number} width   zero padding
 * @param {(id: string) => Record<string, unknown>} buildRow
 */
async function insertWithNextId(table, prefix, width, buildRow) {
  const sb = getSupabase();
  for (let attempt = 0; attempt < 3; attempt++) {
    const rows = mustList(await sb.from(table).select('id').like('id', `${prefix}%`), `reading ${table} ids`);
    const max = rows.reduce((m, r) => {
      const n = parseInt(String(r.id).slice(prefix.length), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    const id = `${prefix}${String(max + 1 + attempt).padStart(width, '0')}`;
    const result = await sb.from(table).insert(buildRow(id)).select().single();
    if (result.error?.code === '23505') continue; // duplicate id: try the next number
    return must(result, `adding to ${table}`);
  }
  throw new Error(`Could not allocate a new id in ${table}; please try again.`);
}

// ---------------------------------------------------------------
// Row mappers: database snake_case -> page camelCase
// ---------------------------------------------------------------

/** @param {any} r */
function toConfig(r) {
  return {
    barangayName: r.barangay_name,
    municipality: r.municipality,
    province: r.province,
    region: r.region,
    population2024: r.population_2024,
    officialsCount: r.officials_count,
    bhertCount: r.bhert_count,
    hotline: r.hotline ?? '',
    drrmoHotline: r.drrmo_hotline ?? '',
    activeAlertLevel: r.active_alert_level ?? '',
    coastalZoneFlag: r.coastal_zone_flag
  };
}

/** @param {any} r */
function toAnnouncement(r) {
  const { date, time } = manilaParts(r.created_at);
  return {
    id: r.id,
    title: r.title,
    type: r.type,
    severity: r.severity,
    content: r.content,
    date,
    time,
    issuedBy: r.issued_by,
    affectedZones: r.affected_zones ?? [],
    isSample: r.is_sample
  };
}

/** @param {any} r */
function toCenter(r) {
  return {
    id: r.id,
    name: r.name,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    mapX: r.map_x,
    mapY: r.map_y,
    capacity: r.capacity,
    current: r.current_count,
    status: r.status,
    contact: r.contact ?? '',
    facilities: r.facilities ?? [],
    hazardTypes: r.hazard_types ?? [],
    distance: r.distance ?? '',
    elevationNote: r.elevation_note ?? '',
    occupancyUpdatedBy: r.occupancy_updated_by,
    occupancyUpdatedAt: r.occupancy_updated_at,
    isSample: r.is_sample
  };
}

/** @param {any} r */
function toResident(r) {
  return {
    id: r.id,
    name: r.name,
    zone: r.zone,
    address: r.address,
    householdSize: r.household_size,
    status: /** @type {'home'|'evacuated'|'unaccounted'} */ (r.status),
    center: r.center_id,
    phone: r.phone ?? '',
    vulnerable: r.vulnerable,
    isSample: r.is_sample,
    isActive: r.is_active,
    consentGivenAt: r.consent_given_at ? manilaParts(r.consent_given_at).date : null,
    updatedBy: r.updated_by ?? null,
    updatedAt: r.updated_at ? `${manilaParts(r.updated_at).date} ${manilaParts(r.updated_at).time}` : null
  };
}

/** @param {any} r */
function toIncident(r) {
  return {
    id: r.id,
    type: r.type,
    location: r.location,
    severity: r.severity,
    description: r.description,
    reportedBy: r.reported_by,
    date: r.incident_date,
    time: String(r.incident_time ?? '').slice(0, 5),
    status: r.status,
    isSample: r.is_sample
  };
}

/** @param {any} r */
function toAudit(r) {
  const { date, time } = manilaParts(r.created_at);
  return {
    id: `AUD-${String(r.id).padStart(3, '0')}`,
    timestamp: `${date} ${time}`,
    actor: r.actor,
    action: r.action,
    detail: r.detail
  };
}

// ---------------------------------------------------------------
// Rate limiting and audit log
// ---------------------------------------------------------------

/**
 * Allow at most 6 public reports per connection every 10 minutes.
 * Stored in the database so the limit survives serverless cold starts.
 * @param {string} ip
 * @returns {Promise<boolean>}
 */
export async function checkReportRateLimit(ip) {
  const sb = getSupabase();
  const bucket = `report:${ip}`;
  const now = Date.now();
  const row = must(
    await sb.from('rate_limits').select('hits, window_start').eq('bucket', bucket).maybeSingle(),
    'reading report rate limit'
  );

  if (!row || now - new Date(row.window_start).getTime() >= REPORT_WINDOW_MS) {
    must(
      await sb
        .from('rate_limits')
        .upsert({ bucket, hits: 1, window_start: new Date(now).toISOString(), locked_until: null }),
      'starting report rate limit window'
    );
    return true;
  }
  if (row.hits >= REPORT_MAX_PER_WINDOW) return false;

  must(
    await sb.from('rate_limits').update({ hits: row.hits + 1 }).eq('bucket', bucket),
    'updating report rate limit'
  );
  return true;
}

/**
 * Record an audit entry. Never throws: a failed audit write is logged to the server console
 * so it cannot block a login or an emergency update.
 * @param {string} actor @param {string} action @param {string} detail
 */
export async function logAudit(actor, action, detail) {
  try {
    const { error } = await getSupabase()
      .from('audit_logs')
      .insert({ actor, action, detail: detail.slice(0, 180) });
    if (error) console.error(`[audit] failed to record ${action}: ${error.message}`);
  } catch (err) {
    console.error(`[audit] failed to record ${action}:`, err);
  }
}

/**
 * Record an audit entry at most once per actor per window (default 30 minutes).
 * Used for page views, which reload after every form submission and would otherwise flood the log.
 * @param {string} actor @param {string} action @param {string} detail @param {number} [windowMs]
 */
export async function logAuditThrottled(actor, action, detail, windowMs = 30 * 60 * 1000) {
  try {
    const sb = getSupabase();
    const bucket = `audit:${action}:${actor}`;
    const { data } = await sb.from('rate_limits').select('window_start').eq('bucket', bucket).maybeSingle();
    if (data && Date.now() - new Date(data.window_start).getTime() < windowMs) return;
    await sb.from('rate_limits').upsert({ bucket, hits: 1, window_start: new Date().toISOString(), locked_until: null });
    await logAudit(actor, action, detail);
  } catch (err) {
    console.error(`[audit] failed to record ${action}:`, err);
  }
}

// ---------------------------------------------------------------
// Data access
// ---------------------------------------------------------------

async function readConfig() {
  const row = must(
    await getSupabase().from('barangay_config').select('*').eq('id', 1).maybeSingle(),
    'reading barangay settings'
  );
  if (!row) throw new Error('Barangay settings are missing: run supabase/seed.sql first.');
  return toConfig(row);
}

async function readAnnouncements() {
  const rows = mustList(
    await getSupabase().from('announcements').select('*').order('created_at', { ascending: false }),
    'reading announcements'
  );
  return rows.map(toAnnouncement);
}

async function readCenters() {
  const rows = mustList(
    await getSupabase().from('evacuation_centers').select('*').order('id'),
    'reading evacuation centers'
  );
  return rows.map(toCenter);
}

export const serverDb = {
  // Public-safe reads (no resident PII or reporter names)
  async getPublicData() {
    const [config, announcements, centers] = await Promise.all([
      readConfig(),
      readAnnouncements(),
      readCenters()
    ]);
    return { config, announcements, centers };
  },

  // Admin/Official-only reads
  async getAdminSnapshot() {
    const sb = getSupabase();
    const [config, announcements, centers, residentRows, incidentRows, auditRows] = await Promise.all([
      readConfig(),
      readAnnouncements(),
      readCenters(),
      sb
        .from('residents')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .order('id')
        .then((r) => mustList(r, 'reading residents')),
      sb
        .from('incidents')
        .select('*')
        .order('incident_date', { ascending: false })
        .order('incident_time', { ascending: false })
        .then((r) => mustList(r, 'reading incidents')),
      sb
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)
        .then((r) => mustList(r, 'reading audit log'))
    ]);
    return {
      config,
      announcements,
      centers,
      residents: residentRows.map(toResident),
      incidents: incidentRows.map(toIncident),
      auditLogs: auditRows.map(toAudit)
    };
  },

  /**
   * @param {{ barangayName: string, municipality: string, province: string, population2024: number,
   *   officialsCount: number, bhertCount: number, hotline: string, drrmoHotline: string, activeAlertLevel: string }} patch
   * @param {string} actor
   */
  async updateConfig(patch, actor) {
    const row = must(
      await getSupabase()
        .from('barangay_config')
        .update({
          barangay_name: patch.barangayName,
          municipality: patch.municipality,
          province: patch.province,
          population_2024: patch.population2024,
          officials_count: patch.officialsCount,
          bhert_count: patch.bhertCount,
          hotline: patch.hotline,
          drrmo_hotline: patch.drrmoHotline,
          active_alert_level: patch.activeAlertLevel,
          updated_at: new Date().toISOString()
        })
        .eq('id', 1)
        .select()
        .single(),
      'saving barangay settings'
    );
    const config = toConfig(row);
    await logAudit(actor, 'UPDATE_CONFIG', `Updated settings for ${config.barangayName}`);
    return config;
  },

  /** @param {{ title: string, type: string, severity: string, content: string, affectedZones: string[] }} draft @param {string} actor */
  async addAnnouncement(draft, actor) {
    const config = await readConfig();
    const { year } = manilaParts();
    const row = await insertWithNextId('announcements', `ANN-${year}-`, 3, (id) => ({
      id,
      title: draft.title,
      type: draft.type,
      severity: draft.severity,
      content: draft.content,
      issued_by: `${config.barangayName} DRRM Office`,
      affected_zones: draft.affectedZones,
      created_by: actor
    }));
    const item = toAnnouncement(row);
    await logAudit(actor, 'PUBLISH_ALERT', `Published ${item.id}: ${item.title}`);
    return item;
  },

  /** @param {string} id @param {string} actor */
  async deleteAnnouncement(id, actor) {
    must(await getSupabase().from('announcements').delete().eq('id', id), 'deleting announcement');
    await logAudit(actor, 'DELETE_ALERT', `Removed bulletin ${id}`);
  },

  /** @param {string} id @param {number} delta @param {string} actor */
  async adjustCenterOccupancy(id, delta, actor) {
    const sb = getSupabase();
    const c = must(
      await sb.from('evacuation_centers').select('capacity, current_count, status').eq('id', id).maybeSingle(),
      'reading evacuation center'
    );
    if (!c) return;
    const next = Math.max(0, Math.min(c.capacity, c.current_count + delta));
    const ratio = next / c.capacity;
    // A center closed by staff stays closed; otherwise status follows the recorded headcount.
    const status = c.status === 'closed' ? 'closed' : ratio >= 0.95 ? 'full' : ratio >= 0.65 ? 'partial' : 'open';
    must(
      await sb
        .from('evacuation_centers')
        .update({
          current_count: next,
          status,
          occupancy_updated_by: actor,
          occupancy_updated_at: new Date().toISOString()
        })
        .eq('id', id),
      'updating evacuation center occupancy'
    );
    await logAudit(actor, 'UPDATE_CENTER', `Adjusted occupancy on ${id} by ${delta > 0 ? `+${delta}` : delta}`);
  },

  /** @param {string} id @param {'home'|'evacuated'|'unaccounted'} status @param {string|null} centerId @param {string} actor */
  async updateResidentStatus(id, status, centerId, actor) {
    const sb = getSupabase();
    const existing = must(
      await sb.from('residents').select('center_id').eq('id', id).maybeSingle(),
      'reading resident'
    );
    if (!existing) return;
    const center = status === 'evacuated' ? (centerId ?? existing.center_id ?? 'EC-001') : null;
    must(
      await sb
        .from('residents')
        .update({ status, center_id: center, updated_by: actor, updated_at: new Date().toISOString() })
        .eq('id', id),
      'updating resident status'
    );
    await logAudit(actor, 'UPDATE_RESIDENT', `Set ${id} status to ${status}`);
  },

  /**
   * Residents for the registry page. Deactivated records are included only when asked for.
   * @param {{ includeInactive?: boolean }} [opts]
   */
  async listResidents(opts = {}) {
    let query = getSupabase().from('residents').select('*');
    if (!opts.includeInactive) query = query.eq('is_active', true);
    const rows = mustList(
      await query.order('is_active', { ascending: false }).order('created_at', { ascending: false }).order('id'),
      'reading residents'
    );
    return rows.map(toResident);
  },

  /**
   * Register a household. Consent is required: the caller must confirm the household head agreed
   * to the privacy notice, and the date is stored with the record.
   * @param {{ name: string, zone: string, address: string, householdSize: number, phone: string, vulnerable: boolean, consentGiven: boolean }} draft
   * @param {string} actor
   */
  async addResident(draft, actor) {
    if (!draft.consentGiven) throw new Error('Consent is required before a household can be registered.');
    const now = new Date().toISOString();
    const row = await insertWithNextId('residents', 'RES-', 3, (id) => ({
      id,
      name: draft.name,
      zone: draft.zone,
      address: draft.address,
      household_size: draft.householdSize,
      phone: draft.phone,
      vulnerable: draft.vulnerable,
      status: 'home',
      consent_given_at: now,
      created_by: actor,
      updated_by: actor
    }));
    const item = toResident(row);
    await logAudit(actor, 'ADD_RESIDENT', `Registered household ${item.id} (${item.zone}) with consent`);
    return item;
  },

  /**
   * Correct a household's details. The audit entry lists which fields changed, never their values.
   * @param {string} id
   * @param {{ name: string, zone: string, address: string, householdSize: number, phone: string, vulnerable: boolean }} patch
   * @param {string} actor
   * @returns {Promise<boolean>} false if no such record
   */
  async updateResident(id, patch, actor) {
    const sb = getSupabase();
    const before = must(await sb.from('residents').select('*').eq('id', id).maybeSingle(), 'reading resident');
    if (!before) return false;
    /** @type {Record<string, unknown>} */
    const next = {
      name: patch.name,
      zone: patch.zone,
      address: patch.address,
      household_size: patch.householdSize,
      phone: patch.phone,
      vulnerable: patch.vulnerable
    };
    const changed = Object.keys(next).filter((k) => before[k] !== next[k]);
    if (changed.length === 0) return true;
    must(
      await sb.from('residents').update({ ...next, updated_by: actor, updated_at: new Date().toISOString() }).eq('id', id),
      'updating resident'
    );
    await logAudit(actor, 'EDIT_RESIDENT', `Edited ${id}: ${changed.join(', ')}`);
    return true;
  },

  /**
   * Deactivate (hide from lists, counts and AI context) or reactivate a household record.
   * @param {string} id @param {boolean} active @param {string} actor
   * @returns {Promise<boolean>} false if no such record
   */
  async setResidentActive(id, active, actor) {
    const result = must(
      await getSupabase()
        .from('residents')
        .update({ is_active: active, updated_by: actor, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('id'),
      active ? 'reactivating resident' : 'deactivating resident'
    );
    if (!result || result.length === 0) return false;
    await logAudit(actor, active ? 'REACTIVATE_RESIDENT' : 'DEACTIVATE_RESIDENT', `${active ? 'Reactivated' : 'Deactivated'} ${id}`);
    return true;
  },

  /**
   * Permanently erase a household record (for example, on the resident's request under RA 10173).
   * The audit entry keeps only the record id, not the person's details.
   * @param {string} id @param {string} actor
   * @returns {Promise<boolean>} false if no such record
   */
  async deleteResident(id, actor) {
    const result = must(
      await getSupabase().from('residents').delete().eq('id', id).select('id'),
      'deleting resident'
    );
    if (!result || result.length === 0) return false;
    await logAudit(actor, 'DELETE_RESIDENT', `Permanently deleted household record ${id}`);
    return true;
  },

  /** @param {{ type: string, location: string, severity: string, description: string, reportedBy: string }} draft */
  async addIncident(draft) {
    const { date, time, year } = manilaParts();
    const row = await insertWithNextId('incidents', `INC-${year}-`, 4, (id) => ({
      id,
      type: draft.type,
      location: draft.location,
      severity: draft.severity,
      description: draft.description,
      reported_by: draft.reportedBy || 'Anonymous',
      incident_date: date,
      incident_time: time,
      status: 'ongoing'
    }));
    const item = toIncident(row);
    await logAudit('public-portal', 'NEW_INCIDENT', `Received ${item.id} (${item.type})`);
    return item;
  },

  /** @param {string} id @param {string} actor */
  async resolveIncident(id, actor) {
    must(
      await getSupabase()
        .from('incidents')
        .update({ status: 'resolved', resolved_by: actor, resolved_at: new Date().toISOString() })
        .eq('id', id),
      'resolving incident'
    );
    await logAudit(actor, 'RESOLVE_INCIDENT', `Marked ${id} as resolved`);
  },

  /**
   * The old in-memory "reset demo data" cannot work against a real database without
   * risking real records. Re-run supabase/seed.sql in the Supabase SQL Editor instead.
   * @param {string} _actor
   * @returns {Promise<never>}
   */
  async resetDemoData(_actor) {
    throw new Error('Reset is disabled now that data is stored in Supabase. Re-run supabase/seed.sql in the SQL Editor instead.');
  }
};
