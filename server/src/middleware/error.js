const multer = require('multer');
const { isProd } = require('../config/env');

module.exports = function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) return res.status(400).json({ message: `Upload error: ${err.code}` });
  if (err.message === 'UNSUPPORTED_FILE') return res.status(400).json({ message: 'Unsupported file type' });
  if (err.message === 'CORS blocked') return res.status(403).json({ message: 'Origin not allowed' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Payload too large' });
  // Postgres errors: unique violation, bad value / check constraint, foreign key
  if (err.code === '23505') return res.status(409).json({ message: 'That already exists' });
  if (['22P02', '22001', '22003', '23514', '23502'].includes(err.code)) return res.status(400).json({ message: 'Invalid input' });
  if (err.code === '23503') return res.status(409).json({ message: 'Still referenced by other records' });
  if (!isProd) console.error(err);
  else console.error(err.message);
  res.status(500).json({ message: 'Internal server error' });
};
