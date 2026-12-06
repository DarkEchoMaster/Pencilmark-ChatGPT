# Pencilmark

A classroom and school workspace for students, teachers, administrators, and (planned) guardians.

## Current state

The existing student, teacher, and administrator workspaces still include local-only demo data. The connected backend foundation is being introduced separately so the prototype workflows are not mistaken for production school records.

## Cloudflare Pages setup

1. Create a Cloudflare D1 database named `pencilmark-db`.
2. In the Pages project settings, add a D1 binding named **DB** pointing to that database.
3. Run `migrations/0001_school_platform.sql` against the database using Wrangler or the Cloudflare dashboard.
4. Deploy this repository to Cloudflare Pages. The API is served from `/api/*`.
5. Open `/api/health`; it should return `{"ok":true,"service":"Pencilmark API","database":"connected"}`.
6. Open `/account.html` to register the first school administrator or teacher account.

### Local migration command

```bash
npx wrangler d1 execute pencilmark-db --remote --file=migrations/0001_school_platform.sql
```

### Optional file storage

Create an R2 bucket named `pencilmark-school-files` and add a Pages R2 binding named **FILES**. The database already has resource metadata tables; authenticated upload/download endpoints and retention controls must be completed before storing real student work.

## API currently included

- `GET /api/health`
- `POST /api/auth/register` — creates a school and its first administrator or teacher
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/school/overview` — administrator and teacher access
- `GET|POST /api/classes`
- `GET|POST /api/assignments`
- `GET|POST /api/announcements`

Sessions use HttpOnly, Secure, SameSite=Lax cookies. Passwords are hashed with PBKDF2-SHA-256. The API uses school-scoped queries and role checks. This is an initial backend foundation, not yet a complete school information system.

## Planned integration phases

- Complete roster invitations, student/guardian onboarding, class enrollment, submissions, grading, attendance, calendar, notifications, curriculum, and audit review APIs.
- Connect the current workspace UI to the authenticated API and replace sample/local data with school-scoped records.
- Add R2 file upload/download with strict type/size limits, private object access, and retention controls.
- Add Google Workspace and Microsoft 365 OAuth, OneRoster, and LTI 1.3 integrations.
- Add accessible AI teaching/study tools with educator controls, content provenance, and school privacy settings.
- Complete privacy, accessibility, security, backup, and school deployment reviews before real student data is used.

Never place API secrets or service credentials in frontend JavaScript. Configure secrets and bindings in Cloudflare.
