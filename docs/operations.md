# E-Baranggay operations guide

How to run, maintain and back up the system. Commands are typed in a terminal opened in the project folder
(in VS Code: **Terminal → New Terminal**).

## 1. Run it on your own computer

**First time only**

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. Install the project's packages:
   ```
   npm install
   ```
3. Create `.env.local` in the project folder (copy `.env.example`) and fill in:
   - `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` — from Supabase → Project Settings → API Keys
   - `AUTH_SECRET` — generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

   `.env.local` is gitignored. Never commit it or paste its values into chat.
4. In the Supabase SQL Editor, run these files once, in order:
   `supabase/migrations/0001_init.sql`, `supabase/migrations/0002_privacy.sql`,
   `supabase/migrations/0003_one_zone_spelling.sql`, then `supabase/seed.sql` (sample data).
   When a new migration file appears later, run just that file.

**Every time**

```
npm run dev
```

Then open **http://localhost:5173** in your browser. Staff pages are at **http://localhost:5173/admin/login**.
Stop the server with **Ctrl+C** in the terminal.

To try the production build locally: `npm run build`, then `npm run preview` (opens on http://localhost:4173).

## 2. Staff accounts

Each staff member has their own login. Roles:

| Role | Can open |
|---|---|
| `admin` | everything, including Settings (barangay profile, staff passwords, audit log) and permanent deletion of records |
| `official` | dashboard, residents (including deactivate/reactivate), incidents, centers (including adding and editing centers), contacts & guides, announcements, reports, AI assessment |
| `bhert` | dashboard, residents (register, edit, status), incidents (status and notes), centers (headcount and status) |

## 2a. Keeping public information current

- **Evacuation centers** (Admin → Evacuation Centers): staff record the headcount and set the status
  (Open, Filling up, Full, Closed) by hand; residents see the time of the last update. Admins and officials add
  centers and edit their details, including latitude/longitude (real map) and X/Y position (drawn offline map).
- **Contacts & guides** (Admin → Contacts & Guides): the hotlines and preparedness checklists residents see.
  Verify every phone number with the barangay before the pilot; some sample numbers are placeholders.
- **Incidents** (Admin → Incident Reports): move each report through Reported → Verified → Responding → Resolved and
  add field notes. Every change is in the audit log.
- **Evacuation map**: online, residents see a street map (Leaflet + OpenStreetMap tiles) with a pin per center and
  a "Nearest open center" button (the location is used only on the phone, never sent to the server). Offline, or if
  the tiles fail to load, the page switches to the drawn barangay map with routes and hazard zones. A center appears
  on the street map only when it has latitude/longitude, and on the drawn map when it has X/Y.
  OpenStreetMap's free tile server is fine for a barangay pilot (attribution is shown); for city-wide or heavy use,
  switch to a paid tile provider and add its domain to `img-src` in `src/hooks.server.js`.
- **AI risk assessment**: every run is saved under "Recent Assessments". Gemini-written text is labelled
  "AI-generated" and is for review by authorized officials.

Create an account:

```
npm run staff:create -- --username jdelacruz --role official --name "Juan Dela Cruz"
```

A random password is printed once; give it to the person privately. An admin can set a new password for anyone
from **Settings → Staff Access Password Rotation**. To remove someone's access, set `is_active` to `false` for
their row in the `staff_profiles` table (Supabase → Table Editor); they are signed out on their next page load.

## 3. Personal data rules (RA 10173)

- Register a household only after the household head has seen or been read the privacy notice (`/privacy`) and agreed.
  The consent box is required, and the database rejects real records without a consent date.
- Correct details with **Edit** on the residents page. **Deactivate** hides a household that moved away (reversible).
  **Delete permanently** (admin only) erases a record, for example when the resident asks.
- Opening the resident registry, exporting reports, and editing or deleting records are recorded in the audit log
  (Settings page).
- The privacy notice is a **draft**: the barangay must confirm the Data Protection Officer, data location, retention
  and sharing before real data is collected.
- Sample records are flagged `is_sample`. Remove them before real use:
  `delete from residents where is_sample;` (and the same for `incidents`, `announcements`, `evacuation_centers`).

## 4. Backups

```
npm run backup
```

This writes `backups/ebarangay-backup-<date>.json` with every table. **The file contains personal data**: keep it
on an encrypted drive or the barangay's secure storage, and delete copies you no longer need. The `backups/` folder
is gitignored. Suggested schedule: weekly, plus before any big change.

Also check what your Supabase plan includes under **Database → Backups** in the dashboard.

Restore (dry run first, then apply):

```
npm run restore -- --file backups/ebarangay-backup-<date>.json
npm run restore -- --file backups/ebarangay-backup-<date>.json --yes
```

A restore inserts or overwrites the rows in the backup and deletes nothing. Staff passwords are not in backups;
recreate missing logins with `npm run staff:create`. Logs (audit log, incident notes, AI history) are restored only
with `--include-logs` and only into empty tables.

## 5. Deploying on Vercel

1. In Vercel → your project → **Settings → Environment Variables**, add `PUBLIC_SUPABASE_URL`,
   `PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, and a **new** `AUTH_SECRET` (not the local one).
   Optional: `GEMINI_API_KEY`.
2. Push to the branch Vercel deploys from (usually `main`). Vercel builds it automatically.
3. Open the deployed site and sign in to confirm the database connection works.
