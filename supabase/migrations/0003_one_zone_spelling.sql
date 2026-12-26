-- Milestone 4: one spelling for Zone B everywhere (src/lib/constants.js ZONES).
-- Announcements used 'Zone B (Baybay Coast)' while households used 'Zone B (Baybay)'.
-- Safe to run more than once.
update announcements
set affected_zones = array_replace(affected_zones, 'Zone B (Baybay Coast)', 'Zone B (Baybay)')
where 'Zone B (Baybay Coast)' = any (affected_zones);
