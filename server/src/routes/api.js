const express = require('express');
const mongoose = require('mongoose');
const { Patient, Student, Therapist, Category, Activity, Goal } = require('../models');
const { patientUpload, activityUpload } = require('../middleware/upload');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const str = (v) => (typeof v === 'string' ? v : undefined); // blocks NoSQL operator objects

router.param('id', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ message: 'Invalid id' }));
router.param('studentId', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ message: 'Invalid id' }));

const PATIENT_FIELDS = ['firstName', 'lastName', 'gender', 'age', 'email', 'address',
  'contactNumber', 'appointTo', 'appointBy', 'category', 'problem', 'status'];

router.post('/addpatient',
  patientUpload.fields([{ name: 'image', maxCount: 5 }, { name: 'additionalImage', maxCount: 1 }]),
  wrap(async (req, res) => {
    const data = {};
    for (const f of PATIENT_FIELDS) { // allowlist: no mass assignment
      const v = str(req.body[f]);
      if (v !== undefined) data[f] = f === 'age' ? Number(v) : v;
    }
    const files = req.files || {};
    data.image = (files.image || []).map((f) => `/uploads/${f.filename}`);
    data.additionalImage = files.additionalImage ? `/uploads/${files.additionalImage[0].filename}` : '';
    const patient = await Patient.create(data);
    res.status(201).json(patient);
  }));

router.get('/patients/:id', wrap(async (req, res) => {
  const p = await Patient.findById(req.params.id);
  return p ? res.json(p) : res.status(404).json({ message: 'Patient not found' });
}));
router.get('/students/:id', wrap(async (req, res) => {
  const s = await Student.findById(req.params.id);
  return s ? res.json(s) : res.status(404).json({ message: 'Student not found' });
}));

router.get('/patients', wrap(async (_req, res) => res.json(await Patient.find().limit(500))));
router.get('/students', wrap(async (_req, res) => res.json(await Student.find().limit(500))));
router.get('/therapists', wrap(async (_req, res) => res.json(await Therapist.find().limit(500))));
router.get('/category', wrap(async (_req, res) => res.json(await Category.find().limit(500))));

router.post('/activities', activityUpload.array('attachments', 10), wrap(async (req, res) => {
  const { studentId, activity1, activity2 } = req.body;
  if (!mongoose.isValidObjectId(studentId) || !str(activity1) || !str(activity2))
    return res.status(400).json({ message: 'Missing or invalid fields' });
  const attachments = (req.files || []).map((f) => `/uploads/activities/${f.filename}`);
  res.status(201).json(await Activity.create({ studentId, activity1, activity2, attachments }));
}));
router.get('/activities/:studentId', wrap(async (req, res) =>
  res.json(await Activity.find({ studentId: req.params.studentId }))));

router.post('/goals', wrap(async (req, res) => {
  const { studentId, progress, expectation } = req.body;
  if (!mongoose.isValidObjectId(studentId) || !str(progress) || !str(expectation))
    return res.status(400).json({ message: 'Missing or invalid fields' });
  res.status(201).json(await Goal.create({ studentId, progress, expectation }));
}));
router.get('/goals/:studentId', wrap(async (req, res) =>
  res.json(await Goal.find({ studentId: req.params.studentId }))));

module.exports = router;
