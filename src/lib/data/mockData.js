// Complete Barangay 87, Tacloban City, Leyte Dataset (6 Disaster Types + Adaptable Barangay Config)

export const defaultBarangayConfig = {
  barangayName: 'Barangay 87 (Manlurip)',
  municipality: 'Tacloban City',
  province: 'Leyte',
  region: 'Region VIII (Eastern Visayas)',
  population2024: 2997,
  officialsCount: 10,
  bhertCount: 4,
  hotline: '(053) 321-8700',
  drrmoHotline: '(053) 321-2365',
  activeAlertLevel: 'Signal No. 2 — Preparedness & Coastal Watch',
  coastalZoneFlag: true
};

export const announcements = [
  {
    id: 'ANN-2026-001',
    title: 'Typhoon Signal No. 2 Raised Over Tacloban City — Coastal Watch Active',
    type: 'typhoon',
    severity: 'high',
    date: '2026-11-28',
    time: '14:30',
    content:
      'PAGASA has raised Tropical Cyclone Wind Signal No. 2 over Leyte. Residents along Baybay coastal zone and low-lying sections of Manlurip Road in Barangay 87 are advised to finalize 72-hour emergency kits, secure roofs, and prepare for pre-emptive evacuation to Barangay 87 Multi-Purpose Hall.',
    issuedBy: 'Barangay 87 DRRM Office',
    affectedZones: ['Zone A (Manlurip)', 'Zone B (Baybay Coast)']
  },
  {
    id: 'ANN-2026-002',
    title: 'Flood & Drainage Advisory for Manlurip Road and Cogon Junction',
    type: 'flood',
    severity: 'medium',
    date: '2026-11-25',
    time: '09:00',
    content:
      'Heavy to intense rainfall is expected over Tacloban City for the next 48 hours. Residents near Cogon Road drainage channels and low-lying interiors should elevate appliances, clear household drains, and monitor barangay advisories for street flooding.',
    issuedBy: 'Barangay 87 DRRM Office',
    affectedZones: ['Zone A (Manlurip)', 'Zone C (Cogon)']
  },
  {
    id: 'ANN-2026-003',
    title: 'Barangay 87 Community Evacuation Drill Scheduled on December 5',
    type: 'preparedness',
    severity: 'info',
    date: '2026-11-20',
    time: '08:00',
    content:
      'The Barangay Disaster Risk Reduction and Management Committee (BDRRMC) and BHERT will hold a synchronized evacuation walk along Manlurip Road on December 5, 2026 at 07:00. Priority lanes for senior citizens, PWDs, and pregnant women will be tested.',
    issuedBy: 'Barangay 87 BDRRMC',
    affectedZones: ['All Zones']
  },
  {
    id: 'ANN-2026-004',
    title: 'All-Clear Issued: Storm Surge Watch Lifted for San Jose Coastal Strip',
    type: 'storm-surge',
    severity: 'low',
    date: '2026-11-15',
    time: '16:45',
    content:
      'The Tacloban City DRRMO has lifted the storm surge watch for Barangay 87 and neighboring Barangay 89 and 90. Evacuated families may return safely after checking electrical lines and home structures.',
    issuedBy: 'Barangay 87 DRRM Office',
    affectedZones: ['Zone B (Baybay Coast)']
  }
];

export const evacuationCenters = [
  {
    id: 'EC-001',
    name: 'Barangay 87 Multi-Purpose Hall',
    address: 'Manlurip Road, Barangay 87, Tacloban City',
    lat: 11.2485,
    lng: 125.0008,
    capacity: 250,
    current: 84,
    status: 'open',
    contact: '(053) 321-8701',
    facilities: ['Potable water', 'Restrooms', 'BHERT first aid', 'Generator backup'],
    hazardTypes: ['Typhoon', 'Flood', 'Fire'],
    distance: '0.3 km · Central Manlurip',
    elevationNote: 'Elevated concrete hall along Manlurip Road'
  },
  {
    id: 'EC-002',
    name: 'Barangay 86 Elementary School',
    address: 'Cogon Road, Barangay 86, Tacloban City',
    lat: 11.2535,
    lng: 125.0012,
    capacity: 400,
    current: 165,
    status: 'open',
    contact: '(053) 321-8602',
    facilities: ['Potable water', 'Restrooms', 'First aid desk', 'Community kitchen', 'Generator backup'],
    hazardTypes: ['Typhoon', 'Flood', 'Storm Surge', 'Fire'],
    distance: '0.7 km · North via Manlurip Rd',
    elevationNote: 'Inland school campus north of Barangay 87 boundary'
  },
  {
    id: 'EC-003',
    name: 'San Jose Central Inland Shelter (Tacloban South)',
    address: 'Inland Cogon-San Jose Corridor, Tacloban City',
    lat: 11.2452,
    lng: 124.9942,
    capacity: 1200,
    current: 210,
    status: 'open',
    contact: '(053) 321-2365',
    facilities: ['Potable water', 'Medical station', 'Kitchen area', 'Generator backup', 'Relief hub'],
    hazardTypes: ['Typhoon', 'Flood', 'Storm Surge', 'Earthquake', 'Landslide', 'Fire'],
    distance: '1.2 km · West inland corridor',
    elevationNote: 'Primary storm-surge fallback outside coastal inundation zone'
  }
];

export const preparednessGuides = [
  {
    id: 'PG-001',
    hazard: 'Typhoon',
    icon: 'wind',
    summary: 'High winds, heavy rainfall, and power disruptions common along Leyte coast.',
    beforeTitle: 'Before a Typhoon',
    before: [
      'Pack a 72-hour go-bag with drinking water, ready-to-eat food, flashlights, medicines, and sealed IDs.',
      'Trim weak tree branches near power lines and reinforce roof fasteners or window shutters.',
      'Charge mobile phones, power banks, and battery radios ahead of scheduled power cutoffs.',
      'Review your nearest evacuation route along Manlurip Road or Cogon Road.',
      'Coordinate with BHERT if a household member is elderly, pregnant, or has a disability.'
    ],
    duringTitle: 'During a Typhoon',
    during: [
      'Stay indoors away from glass windows and unsecured exterior doors.',
      'Evacuate immediately once Barangay 87 officials or City DRRMO issue a mandatory evacuation order.',
      'Never wade through moving floodwaters or drive past downed electrical poles.',
      'Monitor official PAGASA and Barangay 87 bulletins on battery radio or mobile.'
    ],
    afterTitle: 'After a Typhoon',
    after: [
      'Wait for the official all-clear announcement before leaving the evacuation center.',
      'Inspect walls, ceilings, and electrical breakers before reconnecting power.',
      'Report fallen trees, blocked roads, or damaged wires via Submit Incident Report.'
    ]
  },
  {
    id: 'PG-002',
    hazard: 'Flood',
    icon: 'water',
    summary: 'Surface runoff and drainage overflow in low-lying residential blocks.',
    beforeTitle: 'Before a Flood',
    before: [
      'Confirm whether your residence is near low-lying drainage channels along Cogon Road or Baybay.',
      'Elevate electrical appliances, important documents, and food supplies above floor level.',
      'Keep waterproof bags, rain gear, and disinfectant ready in your go-bag.',
      'Verify your household registration in Barangay 87 evacuation records.'
    ],
    duringTitle: 'During a Flood',
    during: [
      'Switch off the main electrical breaker if water begins entering your home.',
      'Move promptly to higher ground or Barangay 86 Elementary School.',
      'Avoid walking through knee-deep or fast-moving water due to open drains and contamination.',
      'Keep children and vulnerable family members within visual reach at all times.'
    ],
    afterTitle: 'After a Flood',
    after: [
      'Boil drinking water or use sealed potable water until lines are cleared.',
      'Clean and disinfect floors and surfaces touched by floodwater.',
      'Seek BHERT medical checkups for any cuts exposed to floodwater.'
    ]
  },
  {
    id: 'PG-003',
    hazard: 'Storm Surge',
    icon: 'alert',
    summary: 'Rapid coastal seawater rise along Baybay shoreline during severe cyclones.',
    beforeTitle: 'Before a Storm Surge',
    before: [
      'Know if your home lies within the Baybay coastal strip east of Manlurip Road.',
      'Do not wait to see rising seawater before evacuating — surges arrive faster than walking pace.',
      'Carry light essentials only so your household can move swiftly toward Cogon Road or Inland Shelter.',
      'Help alert coastal neighbors immediately when Signal No. 2 or higher is posted.'
    ],
    duringTitle: 'During a Storm Surge',
    during: [
      'Proceed straight west/inland away from the Baybay shoreline toward designated inland shelters.',
      'Do not return to coastal homes during the calm eye of a storm.',
      'Stay inside concrete multi-story or inland evacuation centers until officials clear the coast.'
    ],
    afterTitle: 'After a Storm Surge',
    after: [
      'Wait for Barangay 87 and City DRRMO clearance before entering coastal zones.',
      'Watch for sharp debris, displaced seawall stones, and exposed power lines.',
      'Report missing persons or stranded residents immediately to BHERT or 911.'
    ]
  },
  {
    id: 'PG-004',
    hazard: 'Earthquake',
    icon: 'bolt',
    summary: 'Sudden ground shaking with potential secondary tsunami threat along the coast.',
    beforeTitle: 'Before an Earthquake',
    before: [
      'Anchor tall cabinets, water tanks, and heavy appliances to structural walls.',
      'Identify safe spots inside each room away from windows and heavy ceiling fixtures.',
      'Keep sturdy shoes and a flashlight beside every bed.',
      'Practice Drop, Cover, and Hold On with every member of the household.'
    ],
    duringTitle: 'During an Earthquake',
    during: [
      'Drop to your hands and knees, Cover your head and neck under a sturdy table, and Hold On.',
      'If outdoors, move into open ground clear of buildings, concrete fences, and power lines.',
      'Do not run out of buildings while strong shaking is still occurring.'
    ],
    afterTitle: 'After an Earthquake',
    after: [
      'If near the Baybay shoreline and shaking lasted over 20 seconds, move inland immediately for tsunami safety.',
      'Check for gas leaks, cracked load-bearing walls, and electrical sparks.',
      'Expect aftershocks and report structural damage to Barangay 87 officials.'
    ]
  },
  {
    id: 'PG-005',
    hazard: 'Landslide',
    icon: 'mountain',
    summary: 'Slope instability triggered by saturated soil after prolonged rainfall or earthquakes.',
    beforeTitle: 'Before a Landslide',
    before: [
      'Watch for tilting trees, new cracks in soil or concrete retaining walls, and muddy spring runoff.',
      'Keep drainage ditches clear so rainwater does not pool on sloped ground.',
      'Plan an evacuation path perpendicular to any nearby steep bank or embankment.'
    ],
    duringTitle: 'During a Landslide',
    during: [
      'Evacuate immediately if you hear rumbling, cracking timber, or rushing mud.',
      'Move away from the slide path toward high, stable, flat ground.',
      'Alert neighbors quickly while moving to safety.'
    ],
    afterTitle: 'After a Landslide',
    after: [
      'Stay clear of the slide edge as secondary slope failures often follow.',
      'Check for broken water mains or downed electrical cables before approaching.',
      'Report blocked roads and unstable slopes to Barangay 87 DRRM Office.'
    ]
  },
  {
    id: 'PG-006',
    hazard: 'Fire',
    icon: 'fire',
    summary: 'Residential or electrical fires in dense housing blocks.',
    beforeTitle: 'Before a Fire',
    before: [
      'Inspect extension cords, outlets, and LPG hoses regularly for wear or leaks.',
      'Never leave cooking stoves, candles, or mosquito coils unattended.',
      'Keep a bucket of sand, dry chemical extinguisher, and clear exit doorway accessible.'
    ],
    duringTitle: 'During a Fire',
    during: [
      'Alert everyone inside immediately and exit via the safest clear doorway.',
      'Stay low under smoke where air is cooler and clearer.',
      'Call Tacloban City Fire Station (053) 325-6565 or 911 once outside.',
      'Never re-enter a burning structure for belongings.'
    ],
    afterTitle: 'After a Fire',
    after: [
      'Wait for Bureau of Fire Protection (BFP) clearance before returning.',
      'Check in at Barangay 87 Multi-Purpose Hall for emergency relief and shelter registration.',
      'Seek immediate medical help for burns or smoke inhalation.'
    ]
  }
];

export const emergencyContacts = [
  { id: 'CNT-001', name: 'Barangay 87 Emergency Hotline', number: '(053) 321-8700', category: 'Barangay', available: '24/7' },
  { id: 'CNT-002', name: 'Office of the Punong Barangay (Brgy. 87)', number: '0917-123-4567', category: 'Barangay', available: '08:00–17:00' },
  { id: 'CNT-003', name: 'Barangay 87 BDRRMC / BHERT Desk', number: '0918-234-5678', category: 'Disaster Response', available: '24/7' },
  { id: 'CNT-004', name: 'Tacloban City DRRMO (Operation Center)', number: '(053) 321-2365', category: 'Disaster Response', available: '24/7' },
  { id: 'CNT-005', name: 'Bureau of Fire Protection — Tacloban', number: '(053) 325-6565', category: 'Fire', available: '24/7' },
  { id: 'CNT-006', name: 'Tacloban City Police Station (San Jose)', number: '(053) 321-2024', category: 'Police', available: '24/7' },
  { id: 'CNT-007', name: 'Eastern Visayas Medical Center (EVMC)', number: '(053) 832-2057', category: 'Medical', available: '24/7' },
  { id: 'CNT-008', name: 'Philippine Red Cross — Leyte Chapter', number: '(053) 321-3435', category: 'Medical', available: '24/7' },
  { id: 'CNT-009', name: 'NDRRMC / National Emergency', number: '911', category: 'National', available: '24/7' },
  { id: 'CNT-010', name: 'PAGASA Tacloban Weather Station', number: '(053) 321-3028', category: 'Weather', available: '24/7' }
];

