const multer = require('multer');
const { isProd } = require('../config/env');

module.exports = function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) return res.status(400).json({ message: `Upload error: ${err.code}` });
  if (err.message === 'UNSUPPORTED_FILE') return res.status(400).json({ message: 'Unsupported file type' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Payload too large' });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: 'Invalid input' });
  if (!isProd) console.error(err);
  else console.error(err.message);
  res.status(500).json({ message: 'Internal server error' });
};
