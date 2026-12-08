# DHWANIYOG

## Project Overview

This project aims to digitize the clinical services for speech language therapy to streamline operations and improve efficiency. The current manual system faces challenges due to high therapy case loads and a limited number of therapy supervisors, leading to delays in service provision. Our solution will automate the entire workflow from patient allocation to clinical evaluation.

## Features

- **Patient Allocation**: Automatically assign patients to available therapists.
- **Therapy Plan Documentation**: Therapists can create and document therapy plans with goals and activities.
- **Supervisor Review**: Supervisors review and provide inputs on therapy plans.
- **Progress Reports**: Therapists write progress reports after at least ten therapy sessions.
- **Evaluation and Feedback**: Supervisors evaluate progress reports and provide feedback.
- **Clinical Ratings**: Supervisors give clinical ratings based on the overall handling of therapy sessions.
- **Continuous Improvement**: The system supports ongoing management of therapy cases until completion or discontinuation.

## Workflow

1. **Patient Allocation**: Patients are assigned to therapists based on availability.
2. **Therapy Plan Creation**: Therapists prepare detailed therapy plans including goals and activities.
3. **Supervisor Review**: Supervisors review the therapy plans and provide feedback for further action.
4. **Progress Reporting**: After a minimum of ten sessions, therapists write progress reports.
5. **Progress Evaluation**: Supervisors evaluate the progress reports and provide additional feedback.
6. **Clinical Ratings**: Supervisors assess the overall management of therapy cases and assign clinical ratings.
7. **Continuous Cycle**: The process continues until the therapy case is either resolved or discontinued.

## Benefits

- **Efficiency**: Reduces manual paperwork and accelerates the therapy process.
- **Accuracy**: Minimizes errors in documentation and reporting.
- **Accessibility**: Provides easy access to patient records and therapy plans.
- **Feedback Loop**: Enhances communication between therapists and supervisors.

## Project structure

```
client/   React + Vite + Tailwind front end
  src/landing/          Landing page and WebGL shader background
  src/pages/therapist/  Therapist workspace (their own patients, plans, goals, sessions)
  src/pages/supervisor/ Supervisor workspace (all patients, reviews, staff & categories)
  src/components/       Shared UI, sign-in gate, role gate
  src/auth/             Neon Auth client
  src/lib/              API client (attaches the Neon Auth token)
server/   Express + Postgres (Neon) API (all routes under /api)
  src/db/schema.sql     Tables; applied automatically on server start
  src/config|middleware|routes
  test/                 End-to-end API test
```

## Setup

1. Create a [Neon](https://neon.tech) project (AWS region). It provides both the database and sign-in.
   In the Neon Console open **Auth** and click **Enable Auth**, then under its settings:
   - keep **Sign-up and Sign-in with Email** on,
   - turn on **Verify at sign-up** and choose **Verification code**,
   - copy the **Base URL** from **Project Info**.

   `localhost` is allowed by default; add your production origin under **Domains** before deploying.
   For production also set up custom SMTP (see Neon's Auth production checklist).
2. Configure and start the server:
   ```bash
   cp server/.env.example server/.env
   # set DATABASE_URL (Neon pooled connection string), NEON_AUTH_URL (the Base URL), ALLOWED_ORIGINS
   # and BOOTSTRAP_SUPERVISOR_EMAILS (your email). Tables are created on first start.
   (cd server && npm i && npm run dev)
   ```
3. Configure and start the client:
   ```bash
   cp client/.env.example client/.env   # VITE_NEON_AUTH_URL (the Base URL) + VITE_API_URL
   (cd client && npm i && npm run dev)
   ```
4. Open the app, **Create account** with the email you put in `BOOTSTRAP_SUPERVISOR_EMAILS`, and enter
   the code emailed to you.
   You'll sign in as a supervisor. Under **Staff & categories**, add therapists (and other supervisors)
   by email, plus the patient categories your clinic uses. Each person then creates an account with
   that email.

There is no fixed data in the code: staff, categories and patients all live in Postgres.

## How roles work

Everyone signs in on the same page (Neon Auth). The server verifies the Neon Auth JWT against the
auth URL's public keys (JWKS), requires a verified
email, and looks the email up in the staff list to get the role:

- **Supervisor**: sees all patients, adds patients and assigns them to therapists, reviews activity
  plans and goals (remarks, feedback, 1–10 rating), reassigns or closes cases, manages staff and categories.
- **Therapist**: sees only patients assigned to them, logs sessions, submits activity plans
  (with attachments) and goals, and reads the supervisor's feedback.

## Tests

```bash
cd server
TEST_DATABASE_URL='postgresql://…' npm test   # drops and recreates the app's tables there
```

The test drives the whole workflow through the API with a local stand-in for Neon Auth that signs
real Ed25519 tokens, so it needs no auth setup, only a throwaway Postgres database. On Neon, create a `test` branch
(Branches > New branch) and use its connection string, so tests never touch your real data.

## Security notes

- Every API route requires a Neon Auth JWT (`Authorization: Bearer`, EdDSA, checked against the JWKS) with a verified email that is on the staff list; roles are checked per route.
- CORS restricted to `ALLOWED_ORIGINS`; helmet headers, rate limiting, 100kb JSON limit.
- Parameterised SQL only, input allowlisting and UUID validation (no SQL injection / mass assignment).
- Uploads: type allowlist (jpg/png/webp/pdf), 5MB cap, random filenames, served with `nosniff` + sandbox CSP.
- Error responses no longer leak internals. `npm audit` reports 0 vulnerabilities in both packages.
