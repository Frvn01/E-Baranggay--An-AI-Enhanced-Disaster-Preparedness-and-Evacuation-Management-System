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
  open: { label: 'Open', color: '#1B4332', bg: '#ECFDF5', hint: 'Accepting evacuees' },
  partial: { label: 'Filling up', color: '#996300', bg: '#FFFBEB', hint: 'Limited space left' },
  full: { label: 'Full', color: '#B91C1C', bg: '#FFF1F2', hint: 'Not accepting evacuees: go to another center' },
  closed: { label: 'Closed', color: '#495057', bg: '#F1F3F5', hint: 'Not in use at the moment' }
};

/** @param {string} status */
export const centerStatus = (status) => CENTER_STATUS[status] ?? CENTER_STATUS.open;

/**
 * Incident workflow, in order. 'ongoing' is the stored value for a new report.
 * @type {Record<string, { label: string, color: string, bg: string, next: string | null, action: string }>}
 */
export const INCIDENT_STATUS = {
  ongoing: { label: 'Reported', color: '#B91C1C', bg: '#FFF1F2', next: 'verified', action: 'Mark verified' },
  verified: { label: 'Verified', color: '#996300', bg: '#FFFBEB', next: 'responding', action: 'Start response' },
  responding: { label: 'Responding', color: '#1D3557', bg: '#EEF2F6', next: 'resolved', action: 'Mark resolved' },
  resolved: { label: 'Resolved', color: '#1B4332', bg: '#ECFDF5', next: null, action: '' }
};

/** @param {string} status */
export const incidentStatus = (status) => INCIDENT_STATUS[status] ?? INCIDENT_STATUS.ongoing;

/** An incident still needs attention until it is resolved. @param {{ status: string }} i */
export const isOpenIncident = (i) => i.status !== 'resolved';
