-- E-Baranggay: Phase 2 privacy safeguards
-- Run once in the Supabase SQL Editor after 0001_init.sql. Safe to re-run.
-- The app already enforces this rule; the constraint is a second line of defence
-- so no other tool or script can add a real household record without consent.

-- Every real (non-sample) household record must have a recorded consent date.
-- Sample rows are exempt so the demo dataset keeps working.
alter table residents drop constraint if exists residents_consent_required;
alter table residents
  add constraint residents_consent_required
  check (is_sample or consent_given_at is not null);
