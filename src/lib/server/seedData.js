// Server-only seed data for Resident Households and Field Incident Reports (never exposed to public client bundles)

export const initialResidents = [
  { id: 'RES-001', name: 'Maria Santos', zone: 'Zone A (Manlurip)', address: '12 Manlurip Road', householdSize: 4, status: 'home', center: null, phone: '0917-001-0001', vulnerable: false },
  { id: 'RES-002', name: 'Juan Dela Cruz', zone: 'Zone A (Manlurip)', address: '15 Manlurip Road', householdSize: 5, status: 'evacuated', center: 'EC-001', phone: '0917-001-0002', vulnerable: false },
  { id: 'RES-003', name: 'Lorna Reyes', zone: 'Zone B (Baybay)', address: '8 Baybay Coastal Lane', householdSize: 3, status: 'evacuated', center: 'EC-002', phone: '0917-001-0003', vulnerable: true },
  { id: 'RES-004', name: 'Pedro Gomez', zone: 'Zone B (Baybay)', address: '22 Baybay Coastal Lane', householdSize: 2, status: 'unaccounted', center: null, phone: '0917-001-0004', vulnerable: true },
  { id: 'RES-005', name: 'Ana Villanueva', zone: 'Zone C (Cogon)', address: '5 Cogon Road', householdSize: 6, status: 'home', center: null, phone: '0917-001-0005', vulnerable: true },
  { id: 'RES-006', name: 'Ramon Mendoza', zone: 'Zone A (Manlurip)', address: '44 Manlurip Road', householdSize: 4, status: 'evacuated', center: 'EC-001', phone: '0917-001-0006', vulnerable: false },
  { id: 'RES-007', name: 'Elena Bautista', zone: 'Zone C (Cogon)', address: '19 Cogon Road', householdSize: 3, status: 'home', center: null, phone: '0917-001-0007', vulnerable: false },
  { id: 'RES-008', name: 'Carlos Navarro', zone: 'Zone B (Baybay)', address: '31 Baybay Coastal Lane', householdSize: 5, status: 'unaccounted', center: null, phone: '0917-001-0008', vulnerable: false }
];

export const initialIncidents = [
  {
    id: 'INC-2026-0012',
    type: 'Flooding',
    location: 'Zone B, Baybay Coastal Lane',
    severity: 'high',
    date: '2026-11-28',
    time: '15:30',
    status: 'ongoing',
    description: 'Ankle-deep coastal water accumulation approaching residential walkways near Baybay.',
    reportedBy: 'Juan Dela Cruz'
  },
  {
    id: 'INC-2026-0011',
    type: 'Power Outage',
    location: 'Zone A, Manlurip Road (near Madison Park)',
    severity: 'medium',
    date: '2026-11-28',
    time: '14:00',
    status: 'resolved',
    description: 'Secondary distribution line tripped due to wind gusts; LEYECO crew restored feed.',
    reportedBy: 'Maria Santos'
  },
  {
    id: 'INC-2026-0010',
    type: 'Tree Fall',
    location: 'Zone C, Cogon Road',
    severity: 'low',
    date: '2026-11-25',
    time: '11:20',
    status: 'resolved',
    description: 'Fallen acacia branch cleared by Barangay 87 tanods and BDRRM volunteers.',
    reportedBy: 'Anonymous'
  }
];
