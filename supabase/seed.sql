-- E-Baranggay: SAMPLE dataset for Barangay 87 (demo and evaluation only)
-- Source: src/lib/data/mockData.js and src/lib/server/seedData.js
-- Every row is flagged is_sample = true. Remove them before real residents are added:
--   delete from residents where is_sample;  (and the same for incidents, announcements, evacuation_centers)
-- Safe to re-run: every insert uses ON CONFLICT DO NOTHING.
-- Known issue kept for now: announcements use 'Zone B (Baybay Coast)' while residents use 'Zone B (Baybay)'.
-- The plan unifies these into one zone list in Phase 3.

insert into barangay_config
  (id, barangay_name, municipality, province, region, population_2024, officials_count, bhert_count,
   hotline, drrmo_hotline, active_alert_level, coastal_zone_flag)
values
  (1, 'Barangay 87 (Manlurip)', 'Tacloban City', 'Leyte', 'Region VIII (Eastern Visayas)', 2997, 10, 4,
   '(053) 321-8700', '(053) 321-2365', 'Signal No. 2 — Preparedness & Coastal Watch', true)
on conflict (id) do nothing;

insert into evacuation_centers
  (id, name, address, lat, lng, map_x, map_y, capacity, current_count, status, contact,
   facilities, hazard_types, distance, elevation_note, is_sample)
values
  ('EC-001', 'Barangay 87 Multi-Purpose Hall', 'Manlurip Road, Barangay 87, Tacloban City',
   11.2485, 125.0008, 465, 245, 250, 84, 'open', '(053) 321-8701',
   array['Potable water','Restrooms','BHERT first aid','Generator backup'],
   array['Typhoon','Flood','Fire'], '0.3 km · Central Manlurip',
   'Elevated concrete hall along Manlurip Road', true),
  ('EC-002', 'Barangay 86 Elementary School', 'Cogon Road, Barangay 86, Tacloban City',
   11.2535, 125.0012, 525, 82, 400, 165, 'open', '(053) 321-8602',
   array['Potable water','Restrooms','First aid desk','Community kitchen','Generator backup'],
   array['Typhoon','Flood','Storm Surge','Fire'], '0.7 km · North via Manlurip Rd',
   'Inland school campus north of Barangay 87 boundary', true),
  ('EC-003', 'San Jose Central Inland Shelter (Tacloban South)', 'Inland Cogon-San Jose Corridor, Tacloban City',
   11.2452, 124.9942, 118, 318, 1200, 210, 'open', '(053) 321-2365',
   array['Potable water','Medical station','Kitchen area','Generator backup','Relief hub'],
   array['Typhoon','Flood','Storm Surge','Earthquake','Landslide','Fire'], '1.2 km · West inland corridor',
   'Primary storm-surge fallback outside coastal inundation zone', true)
on conflict (id) do nothing;

insert into announcements
  (id, title, type, severity, content, issued_by, affected_zones, is_sample, created_at)
values
  ('ANN-2026-001', 'Typhoon Signal No. 2 Raised Over Tacloban City — Coastal Watch Active', 'typhoon', 'high',
   'PAGASA has raised Tropical Cyclone Wind Signal No. 2 over Leyte. Residents along Baybay coastal zone and low-lying sections of Manlurip Road in Barangay 87 are advised to finalize 72-hour emergency kits, secure roofs, and prepare for pre-emptive evacuation to Barangay 87 Multi-Purpose Hall.',
   'Barangay 87 DRRM Office', array['Zone A (Manlurip)','Zone B (Baybay Coast)'], true, '2026-11-28 14:30+08'),
  ('ANN-2026-002', 'Flood & Drainage Advisory for Manlurip Road and Cogon Junction', 'flood', 'medium',
   'Heavy to intense rainfall is expected over Tacloban City for the next 48 hours. Residents near Cogon Road drainage channels and low-lying interiors should elevate appliances, clear household drains, and monitor barangay advisories for street flooding.',
   'Barangay 87 DRRM Office', array['Zone A (Manlurip)','Zone C (Cogon)'], true, '2026-11-25 09:00+08'),
  ('ANN-2026-003', 'Barangay 87 Community Evacuation Drill Scheduled on December 5', 'preparedness', 'info',
   'The Barangay Disaster Risk Reduction and Management Committee (BDRRMC) and BHERT will hold a synchronized evacuation walk along Manlurip Road on December 5, 2026 at 07:00. Priority lanes for senior citizens, PWDs, and pregnant women will be tested.',
   'Barangay 87 BDRRMC', array['All Zones'], true, '2026-11-20 08:00+08'),
  ('ANN-2026-004', 'All-Clear Issued: Storm Surge Watch Lifted for San Jose Coastal Strip', 'storm-surge', 'low',
   'The Tacloban City DRRMO has lifted the storm surge watch for Barangay 87 and neighboring Barangay 89 and 90. Evacuated families may return safely after checking electrical lines and home structures.',
   'Barangay 87 DRRM Office', array['Zone B (Baybay Coast)'], true, '2026-11-15 16:45+08')
on conflict (id) do nothing;

insert into residents
  (id, name, zone, address, household_size, phone, vulnerable, status, center_id, is_sample)
values
  ('RES-001', 'Maria Santos', 'Zone A (Manlurip)', '12 Manlurip Road', 4, '0917-001-0001', false, 'home', null, true),
  ('RES-002', 'Juan Dela Cruz', 'Zone A (Manlurip)', '15 Manlurip Road', 5, '0917-001-0002', false, 'evacuated', 'EC-001', true),
  ('RES-003', 'Lorna Reyes', 'Zone B (Baybay)', '8 Baybay Coastal Lane', 3, '0917-001-0003', true, 'evacuated', 'EC-002', true),
  ('RES-004', 'Pedro Gomez', 'Zone B (Baybay)', '22 Baybay Coastal Lane', 2, '0917-001-0004', true, 'unaccounted', null, true),
  ('RES-005', 'Ana Villanueva', 'Zone C (Cogon)', '5 Cogon Road', 6, '0917-001-0005', true, 'home', null, true),
  ('RES-006', 'Ramon Mendoza', 'Zone A (Manlurip)', '44 Manlurip Road', 4, '0917-001-0006', false, 'evacuated', 'EC-001', true),
  ('RES-007', 'Elena Bautista', 'Zone C (Cogon)', '19 Cogon Road', 3, '0917-001-0007', false, 'home', null, true),
  ('RES-008', 'Carlos Navarro', 'Zone B (Baybay)', '31 Baybay Coastal Lane', 5, '0917-001-0008', false, 'unaccounted', null, true)
on conflict (id) do nothing;

insert into incidents
  (id, type, location, severity, description, reported_by, status, incident_date, incident_time, is_sample)
values
  ('INC-2026-0012', 'Flooding', 'Zone B, Baybay Coastal Lane', 'high',
   'Ankle-deep coastal water accumulation approaching residential walkways near Baybay.',
   'Juan Dela Cruz', 'ongoing', '2026-11-28', '15:30', true),
  ('INC-2026-0011', 'Power Outage', 'Zone A, Manlurip Road (near Madison Park)', 'medium',
   'Secondary distribution line tripped due to wind gusts; LEYECO crew restored feed.',
   'Maria Santos', 'resolved', '2026-11-28', '14:00', true),
  ('INC-2026-0010', 'Tree Fall', 'Zone C, Cogon Road', 'low',
   'Fallen acacia branch cleared by Barangay 87 tanods and BDRRM volunteers.',
   'Anonymous', 'resolved', '2026-11-25', '11:20', true)
on conflict (id) do nothing;

insert into emergency_contacts (id, name, number, category, available, sort_order) values
  ('CNT-001', 'Barangay 87 Emergency Hotline', '(053) 321-8700', 'Barangay', '24/7', 1),
  ('CNT-002', 'Office of the Punong Barangay (Brgy. 87)', '0917-123-4567', 'Barangay', '08:00–17:00', 2),
  ('CNT-003', 'Barangay 87 BDRRMC / BHERT Desk', '0918-234-5678', 'Disaster Response', '24/7', 3),
  ('CNT-004', 'Tacloban City DRRMO (Operation Center)', '(053) 321-2365', 'Disaster Response', '24/7', 4),
  ('CNT-005', 'Bureau of Fire Protection — Tacloban', '(053) 325-6565', 'Fire', '24/7', 5),
  ('CNT-006', 'Tacloban City Police Station (San Jose)', '(053) 321-2024', 'Police', '24/7', 6),
  ('CNT-007', 'Eastern Visayas Medical Center (EVMC)', '(053) 832-2057', 'Medical', '24/7', 7),
  ('CNT-008', 'Philippine Red Cross — Leyte Chapter', '(053) 321-3435', 'Medical', '24/7', 8),
  ('CNT-009', 'NDRRMC / National Emergency', '911', 'National', '24/7', 9),
  ('CNT-010', 'PAGASA Tacloban Weather Station', '(053) 321-3028', 'Weather', '24/7', 10)
on conflict (id) do nothing;

-- Preparedness guides: the six hazards from the paper. Steps are stored as JSON arrays.
insert into preparedness_guides
  (id, hazard, icon, summary, before_title, before_steps, during_title, during_steps, after_title, after_steps, sort_order)
values
  ('PG-001', 'Typhoon', 'wind', 'High winds, heavy rainfall, and power disruptions common along Leyte coast.',
   'Before a Typhoon',
   '["Pack a 72-hour go-bag with drinking water, ready-to-eat food, flashlights, medicines, and sealed IDs.","Trim weak tree branches near power lines and reinforce roof fasteners or window shutters.","Charge mobile phones, power banks, and battery radios ahead of scheduled power cutoffs.","Review your nearest evacuation route along Manlurip Road or Cogon Road.","Coordinate with BHERT if a household member is elderly, pregnant, or has a disability."]'::jsonb,
   'During a Typhoon',
   '["Stay indoors away from glass windows and unsecured exterior doors.","Evacuate immediately once Barangay 87 officials or City DRRMO issue a mandatory evacuation order.","Never wade through moving floodwaters or drive past downed electrical poles.","Monitor official PAGASA and Barangay 87 bulletins on battery radio or mobile."]'::jsonb,
   'After a Typhoon',
   '["Wait for the official all-clear announcement before leaving the evacuation center.","Inspect walls, ceilings, and electrical breakers before reconnecting power.","Report fallen trees, blocked roads, or damaged wires via Submit Incident Report."]'::jsonb, 1),
  ('PG-002', 'Flood', 'water', 'Surface runoff and drainage overflow in low-lying residential blocks.',
   'Before a Flood',
   '["Confirm whether your residence is near low-lying drainage channels along Cogon Road or Baybay.","Elevate electrical appliances, important documents, and food supplies above floor level.","Keep waterproof bags, rain gear, and disinfectant ready in your go-bag.","Verify your household registration in Barangay 87 evacuation records."]'::jsonb,
   'During a Flood',
   '["Switch off the main electrical breaker if water begins entering your home.","Move promptly to higher ground or Barangay 86 Elementary School.","Avoid walking through knee-deep or fast-moving water due to open drains and contamination.","Keep children and vulnerable family members within visual reach at all times."]'::jsonb,
   'After a Flood',
   '["Boil drinking water or use sealed potable water until lines are cleared.","Clean and disinfect floors and surfaces touched by floodwater.","Seek BHERT medical checkups for any cuts exposed to floodwater."]'::jsonb, 2),
  ('PG-003', 'Storm Surge', 'alert', 'Rapid coastal seawater rise along Baybay shoreline during severe cyclones.',
   'Before a Storm Surge',
   '["Know if your home lies within the Baybay coastal strip east of Manlurip Road.","Do not wait to see rising seawater before evacuating — surges arrive faster than walking pace.","Carry light essentials only so your household can move swiftly toward Cogon Road or Inland Shelter.","Help alert coastal neighbors immediately when Signal No. 2 or higher is posted."]'::jsonb,
   'During a Storm Surge',
   '["Proceed straight west/inland away from the Baybay shoreline toward designated inland shelters.","Do not return to coastal homes during the calm eye of a storm.","Stay inside concrete multi-story or inland evacuation centers until officials clear the coast."]'::jsonb,
   'After a Storm Surge',
   '["Wait for Barangay 87 and City DRRMO clearance before entering coastal zones.","Watch for sharp debris, displaced seawall stones, and exposed power lines.","Report missing persons or stranded residents immediately to BHERT or 911."]'::jsonb, 3),
  ('PG-004', 'Earthquake', 'bolt', 'Sudden ground shaking with potential secondary tsunami threat along the coast.',
   'Before an Earthquake',
   '["Anchor tall cabinets, water tanks, and heavy appliances to structural walls.","Identify safe spots inside each room away from windows and heavy ceiling fixtures.","Keep sturdy shoes and a flashlight beside every bed.","Practice Drop, Cover, and Hold On with every member of the household."]'::jsonb,
   'During an Earthquake',
   '["Drop to your hands and knees, Cover your head and neck under a sturdy table, and Hold On.","If outdoors, move into open ground clear of buildings, concrete fences, and power lines.","Do not run out of buildings while strong shaking is still occurring."]'::jsonb,
   'After an Earthquake',
   '["If near the Baybay shoreline and shaking lasted over 20 seconds, move inland immediately for tsunami safety.","Check for gas leaks, cracked load-bearing walls, and electrical sparks.","Expect aftershocks and report structural damage to Barangay 87 officials."]'::jsonb, 4),
  ('PG-005', 'Landslide', 'mountain', 'Slope instability triggered by saturated soil after prolonged rainfall or earthquakes.',
   'Before a Landslide',
   '["Watch for tilting trees, new cracks in soil or concrete retaining walls, and muddy spring runoff.","Keep drainage ditches clear so rainwater does not pool on sloped ground.","Plan an evacuation path perpendicular to any nearby steep bank or embankment."]'::jsonb,
   'During a Landslide',
   '["Evacuate immediately if you hear rumbling, cracking timber, or rushing mud.","Move away from the slide path toward high, stable, flat ground.","Alert neighbors quickly while moving to safety."]'::jsonb,
   'After a Landslide',
   '["Stay clear of the slide edge as secondary slope failures often follow.","Check for broken water mains or downed electrical cables before approaching.","Report blocked roads and unstable slopes to Barangay 87 DRRM Office."]'::jsonb, 5),
  ('PG-006', 'Fire', 'fire', 'Residential or electrical fires in dense housing blocks.',
   'Before a Fire',
   '["Inspect extension cords, outlets, and LPG hoses regularly for wear or leaks.","Never leave cooking stoves, candles, or mosquito coils unattended.","Keep a bucket of sand, dry chemical extinguisher, and clear exit doorway accessible."]'::jsonb,
   'During a Fire',
   '["Alert everyone inside immediately and exit via the safest clear doorway.","Stay low under smoke where air is cooler and clearer.","Call Tacloban City Fire Station (053) 325-6565 or 911 once outside.","Never re-enter a burning structure for belongings."]'::jsonb,
   'After a Fire',
   '["Wait for Bureau of Fire Protection (BFP) clearance before returning.","Check in at Barangay 87 Multi-Purpose Hall for emergency relief and shelter registration.","Seek immediate medical help for burns or smoke inhalation."]'::jsonb, 6)
on conflict (id) do nothing;
