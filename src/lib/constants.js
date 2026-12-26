// Shared lists and labels used by both server and pages, so names stay identical everywhere.

/** Barangay 87 zones (one spelling, used for households and announcements). */
export const ZONES = ['Zone A (Manlurip)', 'Zone B (Baybay)', 'Zone C (Cogon)', 'Zone D (Upland)'];

/** Announcement target zones: all zones plus the individual ones. */
export const ANNOUNCEMENT_ZONES = ['All Zones', ...ZONES];

/** The six hazards covered by the study. */
export const HAZARDS = ['Typhoon', 'Flood', 'Storm Surge', 'Earthquake', 'Landslide', 'Fire'];

/**
 * Evacuation center status, set by staff (not calculated from occupancy).
 * @type {Record<string, { label: string, color: string, bg: string, hint: string }>}
 */
export const CENTER_STATUS = {
  open: { label: 'Open', color: '#166534', bg: '#E9F7EF', hint: 'Accepting evacuees' },
  partial: { label: 'Filling up', color: '#92400E', bg: '#FEF6E7', hint: 'Limited space left' },
  full: { label: 'Full', color: '#B91C1C', bg: '#FDEEEE', hint: 'Not accepting evacuees: go to another center' },
  closed: { label: 'Closed', color: '#475569', bg: '#EEF2F6', hint: 'Not in use at the moment' }
};

/** @param {string} status */
export const centerStatus = (status) => CENTER_STATUS[status] ?? CENTER_STATUS.open;

/**
 * Incident workflow, in order. 'ongoing' is the stored value for a new report.
 * @type {Record<string, { label: string, color: string, bg: string, next: string | null, action: string }>}
 */
export const INCIDENT_STATUS = {
  ongoing: { label: 'Reported', color: '#B91C1C', bg: '#FDEEEE', next: 'verified', action: 'Mark verified' },
  verified: { label: 'Verified', color: '#92400E', bg: '#FEF6E7', next: 'responding', action: 'Start response' },
  responding: { label: 'Responding', color: '#1D4ED8', bg: '#EEF4FF', next: 'resolved', action: 'Mark resolved' },
  resolved: { label: 'Resolved', color: '#166534', bg: '#E9F7EF', next: null, action: '' }
};

/** @param {string} status */
export const incidentStatus = (status) => INCIDENT_STATUS[status] ?? INCIDENT_STATUS.ongoing;

/** An incident still needs attention until it is resolved. @param {{ status: string }} i */
export const isOpenIncident = (i) => i.status !== 'resolved';

/**
 * Announcement severity, shared by the public pages and the dashboard.
 * @type {Record<string, { label: string, color: string, bg: string, border: string }>}
 */
export const ALERT_SEVERITY = {
  high: { label: 'High alert', color: '#b91c1c', bg: '#fdeeee', border: '#f3c4c4' },
  medium: { label: 'Advisory', color: '#92400e', bg: '#fef6e7', border: '#f5d9a8' },
  low: { label: 'All clear', color: '#166534', bg: '#e9f7ef', border: '#bfe5cd' },
  info: { label: 'Notice', color: '#1d4ed8', bg: '#eef4ff', border: '#c7d7fe' }
};

/** @param {string} severity */
export const alertSeverity = (severity) => ALERT_SEVERITY[severity] ?? ALERT_SEVERITY.info;
