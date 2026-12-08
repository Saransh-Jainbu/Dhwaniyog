<div align="center">

# Dhwaniयोग

### Every voice, on the record.

A case management workspace for speech-language therapy clinics.<br>
Supervisors assign cases, therapists plan the therapy, and every review, rating and session lives in one shared record.

<br>

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Postgres on Neon](https://img.shields.io/badge/Postgres_on_Neon-00E599?style=for-the-badge&logo=postgresql&logoColor=black)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)

<br>

<img src="docs/screenshots/landing.png" alt="Dhwaniyog landing page" width="100%">

</div>

<br>

## Why

Speech-therapy clinics run on paper and spreadsheets. Caseloads are high and supervisors are few, so therapy plans wait for review, progress notes go missing, and nobody can see at a glance which cases need attention.

Dhwaniyog gives the clinic one place for every case, from the first assignment to the final rating.

<br>

## How a case moves

```mermaid
flowchart LR
    A([Supervisor adds patient]) --> B[Assigns a therapist]
    B --> C[Therapist logs sessions,<br/>writes activity plans and goals]
    C --> D{Supervisor reviews}
    D -- remarks, feedback, 1–10 rating --> C
    D -- case resolved --> E([Marked completed])
    E -. reopen if needed .-> C
```

<br>

## A look inside

> The screenshots use made-up sample data. They're generated with Playwright: see [Screenshots](#screenshots).

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/supervisor-patients.png" alt="Supervisor patient list"></td>
    <td width="50%"><img src="docs/screenshots/supervisor-review.png" alt="Supervisor reviewing an activity plan"></td>
  </tr>
  <tr>
    <td align="center"><b>Patient list</b><br><sub>Counts on every tab, a review queue, filters and sorting</sub></td>
    <td align="center"><b>Review</b><br><sub>Remarks on activity plans, feedback and ratings on goals</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/therapist-case.png" alt="Therapist case page with supervisor feedback"></td>
    <td width="50%"><img src="docs/screenshots/staff-and-categories.png" alt="Staff and categories settings"></td>
  </tr>
  <tr>
    <td align="center"><b>Therapist's case view</b><br><sub>Submit plans and goals, read the supervisor's feedback</sub></td>
    <td align="center"><b>Staff & categories</b><br><sub>Supervisors run the clinic setup from the app</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/add-patient.png" alt="Add patient form"></td>
    <td width="50%"><img src="docs/screenshots/sign-in.png" alt="Sign in page"></td>
  </tr>
  <tr>
    <td align="center"><b>New case</b><br><sub>Patient details, category, therapist and documents</sub></td>
    <td align="center"><b>One sign-in for everyone</b><br><sub>The server works out your role from the staff list</sub></td>
  </tr>
</table>

<br>

## Features

<table>
<tr>
<td valign="top" width="50%">

### Supervisors

- See **every case**, with counts on each tab and a **Needs review** queue
- **Add patients**, attach documents, and **assign or reassign** therapists
- **Review** activity plans with remarks, and goals with feedback and a **1–10 rating**
- **Edit details** and add documents at any time
- **Close or reopen** cases
- Manage **staff** (add, rename, change role) and **categories**

</td>
<td valign="top" width="50%">

### Therapists

- See **only their own patients**
- **Log sessions** with one click
- Submit **activity plans** with attachments, and **goals** (progress and expectation)
- Read the supervisor's **feedback and ratings** next to each submission
- See which submissions are **still waiting for review**

</td>
</tr>
</table>

**For everyone:** search and filter by name, category and status; sort by recent activity, name or sessions; press <kbd>/</kbd> to jump to search; email verification and password reset with emailed codes.

Nothing is hardcoded. Staff, categories and patients all live in the database.

<br>

## Tech stack

| Layer | What it uses |
| --- | --- |
| **Front end** | React 18, React Router 7, Vite, Tailwind CSS, Motion, Lenis |
| **Sign-in** | [Neon Auth](https://neon.com/docs/auth/overview) (Managed Better Auth) through `@neon/auth` |
| **API** | Node.js, Express, Helmet, express-rate-limit, Multer for uploads |
| **Database** | Postgres on [Neon](https://neon.tech), through `pg` |
| **Token checks** | `jose`, which verifies Neon Auth's EdDSA tokens against its public keys (JWKS) |
| **Testing** | Node's built-in test runner (API), Playwright (screenshots) |

<br>

## Quick start

**You'll need** Node.js 20 or newer and a free [Neon](https://neon.tech) account. Neon provides both the database and sign-in.

### 1. Set up Neon

1. Create a Neon project in an **AWS** region.
2. Open **Auth** and click **Enable Auth**. In its settings:
   - keep **Sign-up and Sign-in with Email** on
   - turn on **Verify at sign-up** and choose **Verification code**
   - copy the **Base URL** from **Project Info**
3. Click **Connect** and copy the **pooled** connection string. Its host contains `-pooler`.

### 2. Run the API

```bash
cd server
cp .env.example .env     # fill in the values below
npm install
npm run dev              # creates the tables on first start, then serves http://localhost:5000
```

### 3. Run the app

```bash
cd client
cp .env.example .env     # fill in the values below
npm install
npm run dev              # http://localhost:5173
```

### 4. Sign in

Open the app, choose **Create account** with the email you put in `BOOTSTRAP_SUPERVISOR_EMAILS`, and enter the code from your inbox. You'll land in the supervisor workspace. Add your therapists under **Staff & categories**; each of them then creates an account with that email.

<br>

## Configuration

<details open>
<summary><b><code>server/.env</code></b></summary>

| Variable | Required | Description |
| --- | :---: | --- |
| `DATABASE_URL` | ✅ | Neon **pooled** connection string |
| `NEON_AUTH_URL` | ✅ | Neon Auth Base URL, e.g. `https://ep-….neonauth.….neon.tech/neondb/auth` |
| `ALLOWED_ORIGINS` | ✅ | Comma-separated web addresses allowed to call the API, e.g. `http://localhost:5173` |
| `BOOTSTRAP_SUPERVISOR_EMAILS` | | Emails that become supervisors the first time they sign in. Use it to set up an empty database. |
| `PORT` | | API port (default `5000`) |

</details>

<details open>
<summary><b><code>client/.env</code></b></summary>

| Variable | Required | Description |
| --- | :---: | --- |
| `VITE_NEON_AUTH_URL` | ✅ | The same Neon Auth Base URL |
| `VITE_API_URL` | | Where the API runs, e.g. `http://localhost:5000`. Leave it empty if the app and API share one address. |

</details>

> Both `.env` files are ignored by git. Never commit them.

<br>

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| `server/` | `npm run dev` | API with auto-restart on code changes |
| `server/` | `npm start` | API for production |
| `server/` | `npm test` | End-to-end API tests (see [Testing](#testing)) |
| `client/` | `npm run dev` | App dev server with hot reload |
| `client/` | `npm run build` | Production build into `client/dist` |
| `client/` | `npm run lint` | ESLint |
| `client/` | `npm run screenshots` | Regenerates the README screenshots with Playwright |

<br>

## Testing

The API tests drive the whole workflow over HTTP: sign-in rules, staff and categories, patients and uploads, who can see which cases, sessions, plans, goals, reviews, editing and the review queue. A small local stand-in for Neon Auth signs real Ed25519 tokens, so no auth setup is needed.

```bash
cd server
TEST_DATABASE_URL='postgresql://…' npm test
```

> [!WARNING]
> The tests **drop and recreate the app's tables** in `TEST_DATABASE_URL`. Point it at a separate Neon branch (**Branches → New branch**, e.g. `test`), never at your real database. As a safety net, the tests refuse to run if that database has real staff accounts.

<br>

## Screenshots

The images above come from [`client/scripts/screenshots.mjs`](client/scripts/screenshots.mjs). It opens the running app in headless Chromium and answers sign-in and API requests with built-in sample data, so it never touches a real account or database.

```bash
cd client
npx playwright install chromium   # first time only
npm run dev                       # in one terminal
npm run screenshots               # in another; writes docs/screenshots/*.png
```

<br>

## Project structure

```
client/                      React app
├─ scripts/screenshots.mjs   Playwright screenshot generator
└─ src/
   ├─ landing/               Landing page and the live Chladni-plate background
   ├─ pages/
   │  ├─ supervisor/         Patients, case review, add patient, staff & categories
   │  └─ therapist/          My patients, case page
   ├─ components/            App shell, patient list, sign-in and role gates
   ├─ auth/                  Neon Auth client
   └─ lib/                   API client and patient helpers
server/                      Express API (all routes under /api)
├─ src/
│  ├─ db/schema.sql          Tables; applied automatically on start
│  ├─ middleware/            Token checks, roles, uploads, errors
│  └─ routes/api.js          The API
└─ test/                     End-to-end API tests
docs/screenshots/            README images
```

<br>

## Security

- **Every API route needs a valid Neon Auth token** from a verified email that is on the staff list. Roles are checked on every route, and therapists can only open their own cases.
- **Parameterised SQL only**, an allowlist of accepted fields, and ID validation: no SQL injection or mass assignment.
- **Uploads** are limited to JPG, PNG, WebP and PDF, up to 5 MB each. Files get random names and are served with `nosniff` and a sandboxed content policy.
- **Hardening:** CORS limited to `ALLOWED_ORIGINS`, Helmet headers, rate limiting, a 100 KB JSON limit, and error messages that don't leak internals.

> [!NOTE]
> **Before using it with real patients:** set up custom SMTP for Neon Auth (the shared sender is only for development), add your production address under Neon Auth **Domains** and to `ALLOWED_ORIGINS`, and keep in mind that **anyone with an uploaded file's link can open that file**.

<br>

## Roadmap

- [ ] Progress reports after ten sessions, and supervisor evaluation of them
- [ ] An overall clinical rating per case
- [ ] Uploaded files that only signed-in staff can open
- [ ] Notifications when something is ready for review

<br>

<div align="center">
<sub>Built for speech-language therapy clinics · Dhwani (ध्वनि) means <i>sound</i>, yog (योग) means <i>union</i>.</sub>
</div>
