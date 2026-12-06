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
  src/landing/      Landing page and WebGL shader background
  src/pages/        Route-level pages (lazy loaded)
  src/components/   Shared UI
  src/firebase/     Firebase auth + axios token interceptor
server/   Express + MongoDB API
  src/config|middleware|models|routes
```

## Setup

```bash
cp server/.env.example server/.env   # set MONGO_URI, FIREBASE_PROJECT_ID, ALLOWED_ORIGINS
cp client/.env.example client/.env   # Firebase web config + VITE_API_URL
(cd server && npm i && npm run dev)
(cd client && npm i && npm run dev)
```

## Security notes

- Every API route requires a Firebase ID token (`Authorization: Bearer`), verified server-side.
- CORS restricted to `ALLOWED_ORIGINS`; helmet headers, rate limiting, 100kb JSON limit.
- Input allowlisting and ObjectId validation (no NoSQL operator injection / mass assignment).
- Uploads: type allowlist (jpg/png/webp/pdf), 5MB cap, random filenames, served with `nosniff` + sandbox CSP.
- Error responses no longer leak internals. `npm audit` reports 0 vulnerabilities in both packages.
