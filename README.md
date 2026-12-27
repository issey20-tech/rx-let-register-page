# IslandCare

A healthcare platform starter: a home page, account registration for seven
roles (Patient, Pharmacy, Laboratory, Caregiver, Dispatch, Delivery, Clinic
Provider), sign-in, and a starter dashboard per role.

Built with Next.js, Tailwind CSS and a libSQL (SQLite) database. Passwords are
hashed with bcrypt; sessions use an httpOnly cookie.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Accounts are stored in `local.db` (not committed).

## Production database

Set `DATABASE_URL` (and `DATABASE_AUTH_TOKEN`) to a hosted libSQL/Turso
database. Without them the app uses the local file, which does not persist on
serverless hosts.

## Admin page

Set `ADMIN_EMAILS` to a comma-separated list of email addresses. Accounts
registered with those addresses see every sign-up at `/admin`. Register the
admin address yourself before sharing the site: emails are not verified, so
whoever registers a listed address first gets admin access.

## Verification (KYC / KYB)

Provider accounts stay locked until an admin approves them at `/admin`:

- **KYB** (business check): Pharmacy, Laboratory, Clinic Provider.
- **KYC** (identity check): Caregiver, Dispatch, Delivery.
- Patients need no verification.

Users submit their details at `/verify`. Details are reviewed by a person;
no documents are uploaded and nothing is checked against an official registry.

## Prescriptions

Patients upload a prescription photo at `/prescriptions` and send it to a
verified pharmacy. The pharmacy sees it at `/orders` and can accept, reject
or mark it ready. A photo is visible only to its patient, the pharmacy it was
sent to, and admins.
