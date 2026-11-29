// Server-only isolated datastore (prevents resident PII & incident details from leaking to public bundles)
import {
  defaultBarangayConfig,
  announcements as initialAnnouncements,
  evacuationCenters as initialCenters
} from '#lib/data/mockData.js';
import { initialResidents, initialIncidents } from '#lib/server/seedData.js';

let config = structuredClone(defaultBarangayConfig);
let announcements = structuredClone(initialAnnouncements);
let centers = structuredClone(initialCenters);
let residents = structuredClone(initialResidents);
let incidents = structuredClone(initialIncidents);

/** @type {Array<{ id: string, timestamp: string, actor: string, action: string, detail: string }>} */
let auditLogs = [
  {
    id: 'AUD-001',
    timestamp: '2026-11-28 14:30',
    actor: 'official87',
    action: 'PUBLISH_ALERT',
    detail: 'Issued ANN-2026-001 (Typhoon Signal No. 2)'
  }
];

/** @type {Map<string, number[]>} */
const reportRateMap = new Map();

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

/** @param {string} ip */
export function checkReportRateLimit(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10 minutes
  const recent = (reportRateMap.get(ip) ?? []).filter(t => now - t < windowMs);
  if (recent.length >= 6) return false;
  recent.push(now);
  reportRateMap.set(ip, recent);
  return true;
}

/** @param {string} actor @param {string} action @param {string} detail */
export function logAudit(actor, action, detail) {
  const now = new Date();
  const ts = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
  auditLogs = [
    {
      id: `AUD-${String(auditLogs.length + 1).padStart(3, '0')}`,
      timestamp: ts,
      actor,
      action,
      detail: detail.slice(0, 180)
    },
    ...auditLogs.slice(0, 49)
  ];
}

export const serverDb = {
  // Public-safe reads (no resident PII or reporter names)
  getPublicData() {
    return {
      config: structuredClone(config),
      announcements: structuredClone(announcements),
      centers: structuredClone(centers)
    };
  },

  // Admin/Official-only reads
  getAdminSnapshot() {
    return {
      config: structuredClone(config),
      announcements: structuredClone(announcements),
      centers: structuredClone(centers),
      residents: structuredClone(residents),
      incidents: structuredClone(incidents),
      auditLogs: structuredClone(auditLogs)
    };
  },

  /** @param {Partial<typeof defaultBarangayConfig>} patch @param {string} actor */
  updateConfig(patch, actor) {
    config = { ...config, ...patch };
    logAudit(actor, 'UPDATE_CONFIG', `Updated settings for ${config.barangayName}`);
    return config;
  },

  /** @param {{ title: string, type: string, severity: string, content: string, affectedZones: string[] }} draft @param {string} actor */
  addAnnouncement(draft, actor) {
    const now = new Date();
    const item = {
      id: `ANN-2026-${String(announcements.length + 1).padStart(3, '0')}`,
      title: draft.title,
      type: draft.type,
      severity: draft.severity,
      content: draft.content,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
      issuedBy: `${config.barangayName} DRRM Office`,
      affectedZones: draft.affectedZones
    };
    announcements = [item, ...announcements];
    logAudit(actor, 'PUBLISH_ALERT', `Published ${item.id}: ${item.title}`);
    return item;
  },

  /** @param {string} id @param {string} actor */
  deleteAnnouncement(id, actor) {
    announcements = announcements.filter(a => a.id !== id);
    logAudit(actor, 'DELETE_ALERT', `Removed bulletin ${id}`);
  },

  /** @param {string} id @param {number} delta @param {string} actor */
  adjustCenterOccupancy(id, delta, actor) {
    centers = centers.map(c => {
      if (c.id !== id) return c;
      const next = Math.max(0, Math.min(c.capacity, c.current + delta));
      const ratio = next / c.capacity;
      const status = ratio >= 0.95 ? 'full' : ratio >= 0.65 ? 'partial' : 'open';
      return { ...c, current: next, status };
    });
    logAudit(actor, 'UPDATE_CENTER', `Adjusted occupancy on ${id} by ${delta > 0 ? `+${delta}` : delta}`);
  },

  /** @param {string} id @param {'home'|'evacuated'|'unaccounted'} status @param {string|null} centerId @param {string} actor */
  updateResidentStatus(id, status, centerId, actor) {
    residents = residents.map(r =>
      r.id === id
        ? { ...r, status, center: status === 'evacuated' ? (centerId ?? r.center ?? 'EC-001') : null }
        : r
    );
    logAudit(actor, 'UPDATE_RESIDENT', `Set ${id} status to ${status}`);
  },

  /** @param {{ name: string, zone: string, address: string, householdSize: number, phone: string, vulnerable: boolean }} draft @param {string} actor */
  addResident(draft, actor) {
    const item = {
      id: `RES-${String(residents.length + 1).padStart(3, '0')}`,
      ...draft,
      status: 'home',
      center: null
    };
    residents = [item, ...residents];
    logAudit(actor, 'ADD_RESIDENT', `Registered household ${item.id} (${item.zone})`);
    return item;
  },

  /** @param {{ type: string, location: string, severity: string, description: string, reportedBy: string }} draft */
  addIncident(draft) {
    const now = new Date();
    const item = {
      id: `INC-2026-${String(incidents.length + 10).padStart(4, '0')}`,
      type: draft.type,
      location: draft.location,
      severity: draft.severity,
      description: draft.description,
      reportedBy: draft.reportedBy || 'Anonymous',
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
      status: 'ongoing'
    };
    incidents = [item, ...incidents];
    logAudit('public-portal', 'NEW_INCIDENT', `Received ${item.id} (${item.type})`);
    return item;
  },

  /** @param {string} id @param {string} actor */
  resolveIncident(id, actor) {
    incidents = incidents.map(i => (i.id === id ? { ...i, status: 'resolved' } : i));
    logAudit(actor, 'RESOLVE_INCIDENT', `Marked ${id} as resolved`);
  },

  /** @param {string} actor */
  resetDemoData(actor) {
    config = structuredClone(defaultBarangayConfig);
    announcements = structuredClone(initialAnnouncements);
    centers = structuredClone(initialCenters);
    residents = structuredClone(initialResidents);
    incidents = structuredClone(initialIncidents);
    logAudit(actor, 'RESET_DEMO', 'Restored Barangay 87 baseline dataset');
  }
};
