const fs = require('fs');
const express = require('express');
const { one, many, person } = require('../db');
const { requireRole } = require('../middleware/auth');
const { patientUpload, activityUpload } = require('../middleware/upload');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const str = (v) => (typeof v === 'string' ? v.trim() : undefined); // rejects objects/arrays from JSON bodies
const bad = (res, message) => res.status(400).json({ message });
const notFound = (res, what = 'Not found') => res.status(404).json({ message: what });
// Drop files multer already saved when the request is then rejected
const discardUploads = (req) => (req.files || []).forEach((f) => fs.unlink(f.path, () => {}));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = (v) => typeof v === 'string' && UUID.test(v);
const ROLES = ['therapist', 'supervisor'];
const STATUSES = ['pending', 'completed'];
const supervisor = requireRole('supervisor');
const therapist = requireRole('therapist');

router.param('id', (req, res, next, id) => (isId(id) ? next() : bad(res, 'Invalid id')));

const STAFF_COLS = 'id AS "_id", name, email, role, created_at AS "createdAt"';
const isTherapist = async (id) => isId(id) && !!(await one("SELECT 1 FROM staff WHERE id = $1 AND role = 'therapist'", [id]));

const PATIENT_SELECT = `
  SELECT p.id AS "_id", p.first_name AS "firstName", p.last_name AS "lastName", p.gender, p.age, p.email,
         p.address, p.contact_number AS "contactNumber", p.category, p.problem, p.sessions, p.status,
         p.documents, p.created_at AS "createdAt", p.updated_at AS "updatedAt",
         ${person('t')} AS therapist, ${person('s')} AS supervisor,
         (SELECT count(*) FROM activities x WHERE x.patient_id = p.id AND x.reviewed_at IS NULL)::int
           + (SELECT count(*) FROM goals x WHERE x.patient_id = p.id AND x.reviewed_at IS NULL)::int AS "pendingReviews",
         GREATEST(p.updated_at,
           (SELECT max(GREATEST(x.created_at, x.reviewed_at)) FROM activities x WHERE x.patient_id = p.id),
           (SELECT max(GREATEST(x.created_at, x.reviewed_at)) FROM goals x WHERE x.patient_id = p.id)) AS "lastActivityAt"
  FROM patients p
  LEFT JOIN staff t ON t.id = p.therapist_id
  LEFT JOIN staff s ON s.id = p.supervisor_id`;
const getPatient = (id) => one(`${PATIENT_SELECT} WHERE p.id = $1`, [id]);

// Loads :id patient and checks the caller may see it (supervisors: all; therapists: their own).
const loadPatient = wrap(async (req, res, next) => {
  const patient = await getPatient(req.params.id);
  if (!patient || (req.staff.role === 'therapist' && patient.therapist?._id !== req.staff._id))
    return notFound(res, 'Patient not found');
  req.patient = patient;
  next();
});

/* ---- Current user ---- */
router.get('/me', (req, res) => res.json(req.staff));

/* ---- Staff (supervisors manage) ---- */
router.get('/staff', supervisor, wrap(async (req, res) => {
  const role = ROLES.includes(req.query.role) ? req.query.role : null;
  res.json(await many(`SELECT ${STAFF_COLS} FROM staff WHERE $1::text IS NULL OR role = $1 ORDER BY name`, [role]));
}));
router.post('/staff', supervisor, wrap(async (req, res) => {
  const name = str(req.body.name), email = str(req.body.email)?.toLowerCase(), role = str(req.body.role);
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !ROLES.includes(role))
    return bad(res, 'Name, a valid email and a role are required');
  res.status(201).json(await one(`INSERT INTO staff (name, email, role) VALUES ($1, $2, $3) RETURNING ${STAFF_COLS}`, [name, email, role]));
}));
router.patch('/staff/:id', supervisor, wrap(async (req, res) => {
  const name = req.body.name === undefined ? undefined : str(req.body.name);
  const role = req.body.role === undefined ? undefined : str(req.body.role);
  if (req.body.name !== undefined && !name) return bad(res, 'Name cannot be empty');
  if (role !== undefined && !ROLES.includes(role)) return bad(res, 'Invalid role');
  if (role && req.staff._id === req.params.id && role !== req.staff.role) return bad(res, 'You cannot change your own role');
  if (role === 'supervisor' && await one("SELECT 1 FROM patients WHERE therapist_id = $1 AND status = 'pending'", [req.params.id]))
    return res.status(409).json({ message: 'Reassign this therapist\'s open cases first' });
  const row = await one(`UPDATE staff SET name = COALESCE($2, name), role = COALESCE($3, role) WHERE id = $1 RETURNING ${STAFF_COLS}`,
    [req.params.id, name ?? null, role ?? null]);
  return row ? res.json(row) : notFound(res);
}));
router.delete('/staff/:id', supervisor, wrap(async (req, res) => {
  if (req.staff._id === req.params.id) return bad(res, 'You cannot remove yourself');
  if (await one("SELECT 1 FROM patients WHERE therapist_id = $1 AND status = 'pending'", [req.params.id]))
    return res.status(409).json({ message: 'Reassign this therapist\'s open cases first' });
  const gone = await one('DELETE FROM staff WHERE id = $1 RETURNING id', [req.params.id]);
  return gone ? res.status(204).end() : notFound(res);
}));

/* ---- Categories ---- */
const CATEGORY_COLS = 'id AS "_id", name';
router.get('/categories', wrap(async (_req, res) => res.json(await many(`SELECT ${CATEGORY_COLS} FROM categories ORDER BY name`))));
router.post('/categories', supervisor, wrap(async (req, res) => {
  const name = str(req.body.name);
  if (!name) return bad(res, 'Name is required');
  res.status(201).json(await one(`INSERT INTO categories (name) VALUES ($1) RETURNING ${CATEGORY_COLS}`, [name]));
}));
router.delete('/categories/:id', supervisor, wrap(async (req, res) => {
  const gone = await one('DELETE FROM categories WHERE id = $1 RETURNING id', [req.params.id]);
  return gone ? res.status(204).end() : notFound(res);
}));

/* ---- Patients ---- */
// request field -> column (allowlist: no mass assignment)
const PATIENT_FIELDS = {
  firstName: 'first_name', lastName: 'last_name', gender: 'gender', age: 'age', email: 'email',
  address: 'address', contactNumber: 'contact_number', category: 'category', problem: 'problem',
};

router.get('/patients', wrap(async (req, res) => {
  const mine = req.staff.role === 'therapist' ? req.staff._id : null;
  res.json(await many(`${PATIENT_SELECT} WHERE $1::uuid IS NULL OR p.therapist_id = $1 ORDER BY p.created_at DESC LIMIT 1000`, [mine]));
}));

router.post('/patients', supervisor, patientUpload.array('documents', 5), wrap(async (req, res) => {
  const cols = [], vals = [];
  for (const [field, col] of Object.entries(PATIENT_FIELDS)) {
    const v = str(req.body[field]);
    if (!v) continue;
    if (field === 'age' && !/^\d{1,3}$/.test(v)) { discardUploads(req); return bad(res, 'Age must be a number'); }
    cols.push(col); vals.push(field === 'age' ? Number(v) : field === 'email' ? v.toLowerCase() : v);
  }
  if (!cols.includes('first_name') || !cols.includes('last_name')) { discardUploads(req); return bad(res, 'First and last name are required'); }
  const therapistId = str(req.body.therapist);
  if (therapistId) {
    if (!(await isTherapist(therapistId))) { discardUploads(req); return bad(res, 'Unknown therapist'); }
    cols.push('therapist_id'); vals.push(therapistId);
  }
  cols.push('supervisor_id', 'documents');
  vals.push(req.staff._id, (req.files || []).map((f) => `/uploads/patients/${f.filename}`));
  const { id } = await one(
    `INSERT INTO patients (${cols.join(', ')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`, vals);
  res.status(201).json(await getPatient(id));
}));

router.get('/patients/:id', loadPatient, (req, res) => res.json(req.patient));

// Supervisor edits details, status or assignment. Only the fields sent are changed; "" clears an optional field.
router.patch('/patients/:id', supervisor, loadPatient, wrap(async (req, res) => {
  const sets = [], vals = [req.patient._id];
  const set = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
  for (const [field, col] of Object.entries(PATIENT_FIELDS)) {
    if (req.body[field] === undefined) continue;
    const v = field === 'age' && typeof req.body.age === 'number' ? String(req.body.age) : str(req.body[field]);
    if (v === undefined) return bad(res, `Invalid ${field}`);
    if (!v && (field === 'firstName' || field === 'lastName')) return bad(res, 'First and last name are required');
    if (field === 'age' && v && !/^\d{1,3}$/.test(v)) return bad(res, 'Age must be a number');
    set(col, !v ? null : field === 'age' ? Number(v) : field === 'email' ? v.toLowerCase() : v);
  }
  const { status, therapist: therapistId } = req.body;
  if (status !== undefined) {
    if (!STATUSES.includes(status)) return bad(res, 'Invalid status');
    set('status', status);
  }
  if (therapistId !== undefined) {
    if (!(await isTherapist(therapistId))) return bad(res, 'Unknown therapist');
    set('therapist_id', therapistId);
  }
  if (!sets.length) return bad(res, 'Nothing to update');
  await one(`UPDATE patients SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 RETURNING id`, vals);
  res.json(await getPatient(req.patient._id));
}));

const MAX_DOCUMENTS = 20;
router.post('/patients/:id/documents', supervisor, loadPatient, patientUpload.array('documents', 5), wrap(async (req, res) => {
  const added = (req.files || []).map((f) => `/uploads/patients/${f.filename}`);
  if (!added.length) return bad(res, 'Choose at least one file');
  if (req.patient.documents.length + added.length > MAX_DOCUMENTS) {
    discardUploads(req);
    return bad(res, `A patient can have at most ${MAX_DOCUMENTS} documents`);
  }
  await one('UPDATE patients SET documents = documents || $2::text[], updated_at = now() WHERE id = $1 RETURNING id',
    [req.patient._id, added]);
  res.status(201).json(await getPatient(req.patient._id));
}));

// Therapist logs a completed session
router.post('/patients/:id/sessions', therapist, loadPatient, wrap(async (req, res) => {
  res.json(await one(
    'UPDATE patients SET sessions = sessions + 1, updated_at = now() WHERE id = $1 RETURNING id AS "_id", sessions',
    [req.patient._id]));
}));

/* ---- Activity plans and goals ---- */
const REVIEWED = (x) => `${person('a')} AS author, ${person('r')} AS "reviewedBy", ${x}.reviewed_at AS "reviewedAt", ${x}.created_at AS "createdAt"`;
const ACTIVITY_SELECT = `
  SELECT x.id AS "_id", x.patient_id AS patient, x.activity1, x.activity2, x.attachments, x.remarks, ${REVIEWED('x')}
  FROM activities x LEFT JOIN staff a ON a.id = x.author_id LEFT JOIN staff r ON r.id = x.reviewed_by`;
const GOAL_SELECT = `
  SELECT x.id AS "_id", x.patient_id AS patient, x.progress, x.expectation, x.feedback, x.rating, ${REVIEWED('x')}
  FROM goals x LEFT JOIN staff a ON a.id = x.author_id LEFT JOIN staff r ON r.id = x.reviewed_by`;

router.get('/patients/:id/activities', loadPatient, wrap(async (req, res) =>
  res.json(await many(`${ACTIVITY_SELECT} WHERE x.patient_id = $1 ORDER BY x.created_at DESC`, [req.patient._id]))));

router.post('/patients/:id/activities', therapist, loadPatient, activityUpload.array('attachments', 10), wrap(async (req, res) => {
  const activity1 = str(req.body.activity1), activity2 = str(req.body.activity2);
  if (!activity1 || !activity2) { discardUploads(req); return bad(res, 'Both activities are required'); }
  const attachments = (req.files || []).map((f) => `/uploads/activities/${f.filename}`);
  const { id } = await one(
    'INSERT INTO activities (patient_id, author_id, activity1, activity2, attachments) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [req.patient._id, req.staff._id, activity1, activity2, attachments]);
  res.status(201).json(await one(`${ACTIVITY_SELECT} WHERE x.id = $1`, [id]));
}));

router.post('/activities/:id/review', supervisor, wrap(async (req, res) => {
  const remarks = str(req.body.remarks);
  if (!remarks) return bad(res, 'Remarks are required');
  const row = await one('UPDATE activities SET remarks = $2, reviewed_by = $3, reviewed_at = now() WHERE id = $1 RETURNING id',
    [req.params.id, remarks, req.staff._id]);
  return row ? res.json(await one(`${ACTIVITY_SELECT} WHERE x.id = $1`, [row.id])) : notFound(res);
}));

router.get('/patients/:id/goals', loadPatient, wrap(async (req, res) =>
  res.json(await many(`${GOAL_SELECT} WHERE x.patient_id = $1 ORDER BY x.created_at DESC`, [req.patient._id]))));

router.post('/patients/:id/goals', therapist, loadPatient, wrap(async (req, res) => {
  const progress = str(req.body.progress), expectation = str(req.body.expectation);
  if (!progress || !expectation) return bad(res, 'Progress and expectation are required');
  const { id } = await one(
    'INSERT INTO goals (patient_id, author_id, progress, expectation) VALUES ($1, $2, $3, $4) RETURNING id',
    [req.patient._id, req.staff._id, progress, expectation]);
  res.status(201).json(await one(`${GOAL_SELECT} WHERE x.id = $1`, [id]));
}));

router.post('/goals/:id/review', supervisor, wrap(async (req, res) => {
  const feedback = str(req.body.feedback), rating = Number(req.body.rating);
  if (!feedback || !Number.isInteger(rating) || rating < 1 || rating > 10)
    return bad(res, 'Feedback and a rating from 1 to 10 are required');
  const row = await one('UPDATE goals SET feedback = $2, rating = $3, reviewed_by = $4, reviewed_at = now() WHERE id = $1 RETURNING id',
    [req.params.id, feedback, rating, req.staff._id]);
  return row ? res.json(await one(`${GOAL_SELECT} WHERE x.id = $1`, [row.id])) : notFound(res);
}));

module.exports = router;
