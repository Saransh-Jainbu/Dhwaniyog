const mongoose = require('mongoose');
const { Schema } = mongoose;

const Patient = mongoose.model('patients', new Schema({
  firstName: { type: String, trim: true, maxlength: 100 },
  lastName: { type: String, trim: true, maxlength: 100 },
  gender: { type: String, maxlength: 30 },
  age: { type: Number, min: 0, max: 130 },
  email: { type: String, trim: true, lowercase: true, maxlength: 200 },
  address: { type: String, maxlength: 500 },
  contactNumber: { type: String, maxlength: 30 },
  appointTo: { type: String, maxlength: 100 },
  appointBy: { type: String, maxlength: 100 },
  category: { type: String, maxlength: 100 },
  problem: { type: String, maxlength: 2000 },
  sessions: { type: Number, default: 0, min: 0 },
  status: { type: String, maxlength: 50 },
  image: [String],
  additionalImage: String,
}, { strict: true }));

const Student = mongoose.model('students', new Schema({
  name: String, email: String, supervisior: String, problem: String,
  sessions: Number, status: String, assignedTo: String, image: [String],
}));

const Therapist = mongoose.model('therapists', new Schema({
  Name: String, email: String, supervisor: String, totalSessions: Number,
}));

const Category = mongoose.model('category', new Schema({ Name: String }));

const Activity = mongoose.model('Activity', new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'students', required: true },
  activity1: { type: String, required: true, maxlength: 5000 },
  activity2: { type: String, required: true, maxlength: 5000 },
  attachments: [String],
  createdAt: { type: Date, default: Date.now },
}));

const Goal = mongoose.model('Goal', new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'students', required: true },
  progress: { type: String, required: true, maxlength: 5000 },
  expectation: { type: String, required: true, maxlength: 5000 },
  createdAt: { type: Date, default: Date.now },
}));

module.exports = { Patient, Student, Therapist, Category, Activity, Goal };
