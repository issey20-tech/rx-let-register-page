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
