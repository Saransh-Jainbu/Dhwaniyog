// Takes the README screenshots with Playwright.
//
//   npm run dev            # in another terminal
//   npm run screenshots    # writes ../docs/screenshots/*.png
//
// Sign-in and API calls are answered inside the browser with made-up sample data, so no real
// account, database or Neon Auth session is used and no patient data ends up in the images.
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, "../../docs/screenshots");
const BASE = process.env.BASE_URL || "http://localhost:5173";

// Read VITE_* settings so we know which requests to answer
const env = { ...process.env };
try {
  for (const line of (await readFile(path.resolve(here, "../.env"), "utf8")).split("\n")) {
    const m = /^\s*([A-Z_]+)=(.*)$/.exec(line);
    if (m && !env[m[1]]) env[m[1]] = m[2].trim();
  }
} catch { /* no .env: rely on process env */ }
const AUTH = (env.VITE_NEON_AUTH_URL || "").replace(/\/$/, "");
const API = `${(env.VITE_API_URL || "").replace(/\/$/, "")}/api/`;
if (!AUTH) throw new Error("Set VITE_NEON_AUTH_URL (client/.env) so sign-in requests can be intercepted.");

/* ------------------------------ sample data ------------------------------ */
const now = Date.now();
const ago = (h) => new Date(now - h * 3600_000).toISOString();
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const staff = [
  { _id: id(1), name: "Dr. Meera Iyer", email: "meera@sample.clinic", role: "supervisor" },
  { _id: id(2), name: "Dr. Kavya Rao", email: "kavya@sample.clinic", role: "supervisor" },
  { _id: id(3), name: "Aarav Mehta", email: "aarav@sample.clinic", role: "therapist" },
  { _id: id(4), name: "Priya Nair", email: "priya@sample.clinic", role: "therapist" },
  { _id: id(5), name: "Rohan Kapoor", email: "rohan@sample.clinic", role: "therapist" },
];
const [meera, , aarav, priya, rohan] = staff;
const ref = ({ _id, name, email, role }) => ({ _id, name, email, role });

const categories = ["Aphasia", "Articulation", "Dysarthria", "Fluency", "Language delay", "Voice"]
  .map((name, i) => ({ _id: id(100 + i), name }));

const patient = (n, firstName, lastName, extra) => ({
  _id: id(200 + n), firstName, lastName, documents: [], status: "pending", supervisor: ref(meera),
  createdAt: ago(400 - n * 20), updatedAt: ago(100 - n), ...extra,
});
const patients = [
  patient(1, "Ananya", "Sharma", { age: 7, gender: "Female", category: "Articulation", sessions: 12, therapist: ref(aarav),
    pendingReviews: 1, lastActivityAt: ago(2), problem: "Substitutes /r/ with /w/ and /s/ with /th/ in conversation.",
    contactNumber: "+91 98xxx xxx10", email: "parent.ananya@example.com", address: "Koramangala, Bengaluru" }),
  patient(2, "Vikram", "Singh", { age: 64, gender: "Male", category: "Aphasia", sessions: 18, therapist: ref(priya), pendingReviews: 2, lastActivityAt: ago(5) }),
  patient(3, "Ishaan", "Verma", { age: 9, gender: "Male", category: "Fluency", sessions: 6, therapist: ref(aarav), pendingReviews: 0, lastActivityAt: ago(20) }),
  patient(4, "Fatima", "Khan", { age: 41, gender: "Female", category: "Voice", sessions: 9, therapist: ref(rohan), pendingReviews: 1, lastActivityAt: ago(30) }),
  patient(5, "Diya", "Patel", { age: 4, gender: "Female", category: "Language delay", sessions: 3, therapist: ref(priya), pendingReviews: 0, lastActivityAt: ago(52) }),
  patient(6, "Rajesh", "Kumar", { age: 58, gender: "Male", category: "Dysarthria", sessions: 24, therapist: ref(rohan), pendingReviews: 0, status: "completed", lastActivityAt: ago(120) }),
  patient(7, "Sneha", "Gupta", { age: 11, gender: "Female", category: "Articulation", sessions: 15, therapist: ref(aarav), pendingReviews: 0, status: "completed", lastActivityAt: ago(200) }),
];
const ananya = patients[0];

const activities = [
  { _id: id(301), patient: ananya._id, author: ref(aarav), createdAt: ago(2),
    activity1: "Minimal pairs for /r/ vs /w/ (red/wed, rake/wake): 20 trials at word level, then in carrier phrases.",
    activity2: "Home practice: 5 minutes a day reading the /r/ picture book with a parent, who marks correct attempts.",
    attachments: ["/uploads/activities/sample.pdf"], remarks: null, reviewedBy: null, reviewedAt: null },
  { _id: id(302), patient: ananya._id, author: ref(aarav), createdAt: ago(170),
    activity1: "Auditory discrimination of /s/ vs /th/ with picture cards.",
    activity2: "Tongue placement drills with a mirror, 3 sets of 10.",
    attachments: [], remarks: "Good structure. Add a short carry-over task in conversation for the next block.",
    reviewedBy: ref(meera), reviewedAt: ago(150) },
];
const goals = [
  { _id: id(401), patient: ananya._id, author: ref(aarav), createdAt: ago(160),
    progress: "Produces /s/ correctly in 60% of single words; /r/ still emerging.",
    expectation: "80% accuracy for /s/ in sentences and 50% for /r/ in words within 6 sessions.",
    feedback: "Realistic targets. Track accuracy per session so the progress report has data.", rating: 8,
    reviewedBy: ref(meera), reviewedAt: ago(140) },
];

/* ---------------------------- request mocking ---------------------------- */
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
let me = meera;
const jwt = () => `${b64({ alg: "none" })}.${b64({ sub: me._id, email: me.email, emailVerified: true, exp: Math.floor(now / 1000) + 3600 })}.sig`;
const session = () => ({
  session: { id: "sample", token: jwt(), userId: me._id, expiresAt: new Date(now + 3600_000).toISOString() },
  user: { id: me._id, name: me.name, email: me.email, emailVerified: true },
});

function apiResponse(method, p) {
  const mine = me.role === "therapist" ? patients.filter((x) => x.therapist?._id === me._id) : patients;
  if (p === "me") return me;
  if (p === "patients") return mine;
  if (p.startsWith("staff")) return p.includes("role=therapist") ? staff.filter((s) => s.role === "therapist") : staff;
  if (p === "categories") return categories;
  let m;
  if ((m = /^patients\/([^/]+)$/.exec(p))) return patients.find((x) => x._id === m[1]);
  if ((m = /^patients\/([^/]+)\/activities$/.exec(p))) return activities.filter((a) => a.patient === m[1]);
  if ((m = /^patients\/([^/]+)\/goals$/.exec(p))) return goals.filter((g) => g.patient === m[1]);
  return method === "GET" ? [] : {};
}

async function mock(page) {
  await page.route((url) => url.href.startsWith(AUTH), (route) => {
    const p = new URL(route.request().url()).pathname;
    const json = p.endsWith("/token") ? { token: jwt() } : p.endsWith("/get-session") ? session() : {};
    return route.fulfill({ json, headers: { "access-control-allow-origin": BASE, "access-control-allow-credentials": "true" } });
  });
  await page.route((url) => url.href.startsWith(API), (route) => {
    const req = route.request();
    const p = req.url().slice(API.length);
    return route.fulfill({ json: apiResponse(req.method(), p), headers: { "access-control-allow-origin": BASE } });
  });
}

/* ------------------------------- screenshots ------------------------------ */
const shots = [
  { name: "landing", path: "/", wait: 2500 },
  { name: "sign-in", path: "/login", wait: 1500 },
  { name: "supervisor-patients", path: "/supervisor", as: meera },
  { name: "supervisor-review", path: `/supervisor/patients/${ananya._id}`, as: meera, scrollTo: "Activity plans" },
  { name: "add-patient", path: "/supervisor/patients/new", as: meera },
  { name: "staff-and-categories", path: "/supervisor/settings", as: meera },
  { name: "therapist-case", path: `/therapist/patients/${ananya._id}`, as: aarav, scrollTo: "Activity plans", offset: 380 },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
for (const shot of shots) {
  if (shot.as) me = shot.as;
  const page = await context.newPage();
  await mock(page);
  await page.goto(BASE + shot.path, { waitUntil: "networkidle" });
  if (shot.as) await page.locator("main h1").first().waitFor();
  if (shot.scrollTo) {
    // Bring a section heading near the top so the interesting part is in frame
    const top = await page.getByRole("heading", { name: shot.scrollTo }).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, top - 120 + (shot.offset || 0)));
  }
  await page.waitForTimeout(shot.wait || 800);
  await page.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
  console.log(`✓ ${shot.name}`);
  await page.close();
}
await browser.close();
