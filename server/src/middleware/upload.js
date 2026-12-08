const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const ALLOWED = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.pdf': 'application/pdf',
};

const make = (subdir) => {
  const dir = path.join(__dirname, '..', '..', 'uploads', subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, dir),
      // Random name; extension comes from our allowlist, never from user input
      filename: (_req, file, cb) =>
        cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname).toLowerCase()),
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: 10, fields: 30, parts: 45 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (ALLOWED[ext] === file.mimetype) return cb(null, true);
      cb(new Error('UNSUPPORTED_FILE'));
    },
  });
};

module.exports = { patientUpload: make('patients'), activityUpload: make('activities') };
