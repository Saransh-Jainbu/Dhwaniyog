// End-to-end API test. Needs a throwaway Postgres database (e.g. a Neon branch made for testing):
//   TEST_DATABASE_URL=postgresql://... npm test
// WARNING: it drops and recreates the app's tables in that database.
// Neon Auth is replaced by a local JWKS server and test-signed tokens, so no auth setup is needed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const makeIssuer = require('./token');

const dbUrl = process.env.TEST_DATABASE_URL;
let server, authServer, base, db, issuer, authOrigin;
const DROP = 'DROP TABLE IF EXISTS goals, activities, patients, categories, staff CASCADE';

before(async () => {
  if (!dbUrl) return;
  // Stand-in for Neon Auth: serves the JWKS the server fetches to check token signatures.
  issuer = await makeIssuer();
  authServer = http.createServer((req, res) => {
    if (req.url !== '/neondb/auth/.well-known/jwks.json') { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(issuer.jwks));
  });
  await new Promise((r) => authServer.listen(0, '127.0.0.1', r));
  authOrigin = `http://127.0.0.1:${authServer.address().port}`;
  Object.assign(process.env, {
    NEON_AUTH_URL: `${authOrigin}/neondb/auth`,
    DATABASE_URL: dbUrl, ALLOWED_ORIGINS: 'http://localhost:5173',
    BOOTSTRAP_SUPERVISOR_EMAILS: 'boss@clinic.test',
  });
  db = require('../src/db');
  // Safety net: never wipe a database that holds real accounts (test staff all use @clinic.test).
  const { rows: [{ t }] } = await db.pool.query("SELECT to_regclass('public.staff') AS t");
  if (t) {
    const { rows: [{ n }] } = await db.pool.query("SELECT count(*)::int AS n FROM staff WHERE email NOT LIKE '%@clinic.test'");
    if (n > 0) throw new Error(`Refusing to run: TEST_DATABASE_URL has ${n} real staff account(s). Use a separate test branch.`);
  }
  await db.pool.query(DROP);
  await db.migrate();
  await db.migrate(); // must be safe to run twice
  const app = require('../src/app');
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (!dbUrl) return;
  await db.pool.query(DROP);
  await db.pool.end();
  server.close();
  authServer.close();
});

const call = async (email, method, path, body, opts = {}) => {
  const headers = { Authorization: `Bearer ${await issuer.sign(authOrigin, email, opts)}` };
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const res = await fetch(base + path, { method, headers, body: body instanceof FormData ? body : body && JSON.stringify(body) });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

test('full supervisor / therapist workflow', { skip: !dbUrl && 'set TEST_DATABASE_URL' }, async () => {
  const BOSS = 'boss@clinic.test', T1 = 'asha@clinic.test', T2 = 'ravi@clinic.test';

  // Access control at the door
  assert.equal((await fetch(`${base}/me`)).status, 401);
  assert.equal((await call(BOSS, 'GET', '/me', null, { verified: false })).body.code, 'EMAIL_UNVERIFIED');
  assert.equal((await call(T1, 'GET', '/me')).body.code, 'NOT_REGISTERED');
  const { generateKeyPair } = require('jose');
  const { privateKey: forged } = await generateKeyPair('EdDSA', { crv: 'Ed25519' });
  assert.equal((await call(BOSS, 'GET', '/me', null, { key: forged })).status, 401, 'token signed by another key');
  assert.equal((await call(BOSS, 'GET', '/me', null, { audience: 'https://evil.test' })).status, 401, 'wrong audience');

  // Bootstrap supervisor, then set up staff and categories
  const me = await call(BOSS, 'GET', '/me');
  assert.equal(me.status, 200);
  assert.equal(me.body.role, 'supervisor');
  const t1 = (await call(BOSS, 'POST', '/staff', { name: 'Asha', email: T1, role: 'therapist' })).body;
  await call(BOSS, 'POST', '/staff', { name: 'Ravi', email: T2, role: 'therapist' });
  assert.equal((await call(BOSS, 'POST', '/staff', { name: 'Dup', email: T1, role: 'therapist' })).status, 409);
  assert.equal((await call(T1, 'POST', '/staff', { name: 'X', email: 'x@y.z', role: 'supervisor' })).status, 403);
  assert.equal((await call(BOSS, 'POST', '/categories', { name: 'Aphasia' })).status, 201);
  assert.deepEqual((await call(T1, 'GET', '/categories')).body.map((c) => c.name), ['Aphasia']);
  assert.equal((await call(BOSS, 'GET', '/staff?role=therapist')).body.length, 2);

  // Supervisor adds a patient assigned to Asha, with an image
  const form = new FormData();
  for (const [k, v] of Object.entries({ firstName: 'Meera', lastName: 'K', age: '7', category: 'Aphasia', therapist: t1._id }))
    form.append(k, v);
  form.append('documents', new Blob([Buffer.from('89504e470d0a1a0a', 'hex')], { type: 'image/png' }), 'scan.png');
  const created = await call(BOSS, 'POST', '/patients', form);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const pid = created.body._id;
  assert.equal(created.body.therapist.name, 'Asha');
  assert.equal(created.body.supervisor.email, BOSS);
  assert.match(created.body.documents[0], /^\/uploads\/patients\/[0-9a-f]{32}\.png$/);
  assert.equal(created.body.status, 'pending');
  assert.equal((await fetch(base.replace('/api', '') + created.body.documents[0])).status, 200);
  require('node:fs').unlinkSync(require('node:path').join(__dirname, '..', created.body.documents[0]));
  assert.equal((await call(T1, 'POST', '/patients', { firstName: 'x', lastName: 'y' })).status, 403);

  // Therapists only see their own cases
  assert.equal((await call(T1, 'GET', '/patients')).body.length, 1);
  assert.equal((await call(T2, 'GET', '/patients')).body.length, 0);
  assert.equal((await call(T2, 'GET', `/patients/${pid}`)).status, 404);
  assert.equal((await call(T2, 'POST', `/patients/${pid}/goals`, { progress: 'a', expectation: 'b' })).status, 404);

  // Asha logs sessions and submits an activity plan and goals
  await call(T1, 'POST', `/patients/${pid}/sessions`);
  assert.equal((await call(T1, 'POST', `/patients/${pid}/sessions`)).body.sessions, 2);
  const af = new FormData();
  af.append('activity1', 'Picture naming');
  af.append('activity2', 'Sentence repetition');
  const act = await call(T1, 'POST', `/patients/${pid}/activities`, af);
  assert.equal(act.status, 201, JSON.stringify(act.body));
  assert.equal(act.body.author.name, 'Asha');
  const goal = await call(T1, 'POST', `/patients/${pid}/goals`, { progress: 'Names 5 objects', expectation: 'Names 15 objects' });
  assert.equal(goal.status, 201);
  assert.equal((await call(T1, 'POST', `/patients/${pid}/goals`, { progress: { $gt: '' }, expectation: 'x' })).status, 400);

  // Supervisor reviews both, therapist sees the feedback
  assert.equal((await call(T1, 'POST', `/activities/${act.body._id}/review`, { remarks: 'self' })).status, 403);
  assert.equal((await call(BOSS, 'POST', `/activities/${act.body._id}/review`, { remarks: 'Add a home exercise' })).status, 200);
  assert.equal((await call(BOSS, 'POST', `/goals/${goal.body._id}/review`, { feedback: 'Good', rating: 11 })).status, 400);
  assert.equal((await call(BOSS, 'POST', `/goals/${goal.body._id}/review`, { feedback: 'Realistic', rating: 8 })).status, 200);
  const acts = (await call(T1, 'GET', `/patients/${pid}/activities`)).body;
  assert.equal(acts[0].remarks, 'Add a home exercise');
  assert.equal(acts[0].reviewedBy.name, me.body.name);
  const goals = (await call(T1, 'GET', `/patients/${pid}/goals`)).body;
  assert.equal(goals[0].rating, 8);

  // Can't remove a therapist with open cases; reassign, then close the case
  const t2 = (await call(BOSS, 'GET', '/staff?role=therapist')).body.find((s) => s.email === T2);
  assert.equal((await call(BOSS, 'DELETE', `/staff/${t1._id}`)).status, 409);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { therapist: t2._id })).body.therapist.name, 'Ravi');
  assert.equal((await call(T1, 'GET', '/patients')).body.length, 0);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { status: 'done' })).status, 400);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { status: 'completed' })).body.status, 'completed');
  assert.equal((await call(BOSS, 'DELETE', `/staff/${t1._id}`)).status, 204);
  assert.equal((await call(T1, 'GET', '/me')).body.code, 'NOT_REGISTERED');
  assert.equal((await call(BOSS, 'DELETE', `/staff/${me.body._id}`)).status, 400);
});

test('review queue, editing and documents', { skip: !dbUrl && 'set TEST_DATABASE_URL' }, async () => {
  const BOSS = 'boss@clinic.test', T = 'nina@clinic.test';
  const me = (await call(BOSS, 'GET', '/me')).body;
  const t = (await call(BOSS, 'POST', '/staff', { name: 'Nina', email: T, role: 'therapist' })).body;
  const form = new FormData();
  form.append('firstName', 'Arjun'); form.append('lastName', 'S'); form.append('therapist', t._id);
  const pid = (await call(BOSS, 'POST', '/patients', form)).body._id;

  // Unreviewed work shows up as pendingReviews and moves lastActivityAt
  const before = (await call(BOSS, 'GET', `/patients/${pid}`)).body;
  assert.equal(before.pendingReviews, 0);
  const g = (await call(T, 'POST', `/patients/${pid}/goals`, { progress: 'p', expectation: 'e' })).body;
  const af = new FormData(); af.append('activity1', 'a'); af.append('activity2', 'b');
  await call(T, 'POST', `/patients/${pid}/activities`, af);
  const queued = (await call(BOSS, 'GET', '/patients')).body.find((p) => p._id === pid);
  assert.equal(queued.pendingReviews, 2);
  assert.ok(new Date(queued.lastActivityAt) >= new Date(before.lastActivityAt));
  await call(BOSS, 'POST', `/goals/${g._id}/review`, { feedback: 'ok', rating: 7 });
  assert.equal((await call(T, 'GET', `/patients/${pid}`)).body.pendingReviews, 1);

  // Supervisor edits details; therapists cannot; empty optional field clears it
  const edited = await call(BOSS, 'PATCH', `/patients/${pid}`, { lastName: 'Sharma', age: '9', email: 'A@B.CO', problem: 'Stutter' });
  assert.equal(edited.status, 200, JSON.stringify(edited.body));
  assert.deepEqual([edited.body.lastName, edited.body.age, edited.body.email], ['Sharma', 9, 'a@b.co']);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { problem: '' })).body.problem, null);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { firstName: '' })).status, 400);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { age: 'old' })).status, 400);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, { firstName: { $ne: 1 } })).status, 400);
  assert.equal((await call(BOSS, 'PATCH', `/patients/${pid}`, {})).status, 400);
  assert.equal((await call(T, 'PATCH', `/patients/${pid}`, { lastName: 'X' })).status, 403);

  // Add documents to an existing case
  const df = new FormData();
  df.append('documents', new Blob(['%PDF-1.4'], { type: 'application/pdf' }), 'report.pdf');
  const withDoc = await call(BOSS, 'POST', `/patients/${pid}/documents`, df);
  assert.equal(withDoc.status, 201, JSON.stringify(withDoc.body));
  assert.equal(withDoc.body.documents.length, 1);
  assert.match(withDoc.body.documents[0], /\.pdf$/);
  require('node:fs').unlinkSync(require('node:path').join(__dirname, '..', withDoc.body.documents[0]));
  assert.equal((await call(BOSS, 'POST', `/patients/${pid}/documents`, new FormData())).status, 400);
  assert.equal((await call(T, 'POST', `/patients/${pid}/documents`, new FormData())).status, 403);

  // Edit staff: rename, no self role change, no promotion while holding open cases
  assert.equal((await call(BOSS, 'PATCH', `/staff/${t._id}`, { name: 'Nina R' })).body.name, 'Nina R');
  assert.equal((await call(BOSS, 'PATCH', `/staff/${t._id}`, { name: '  ' })).status, 400);
  assert.equal((await call(BOSS, 'PATCH', `/staff/${me._id}`, { role: 'therapist' })).status, 400);
  assert.equal((await call(BOSS, 'PATCH', `/staff/${t._id}`, { role: 'supervisor' })).status, 409);
  await call(BOSS, 'PATCH', `/patients/${pid}`, { status: 'completed' });
  assert.equal((await call(BOSS, 'PATCH', `/staff/${t._id}`, { role: 'supervisor' })).body.role, 'supervisor');
  assert.equal((await call(T, 'GET', '/me')).body.role, 'supervisor');
});
