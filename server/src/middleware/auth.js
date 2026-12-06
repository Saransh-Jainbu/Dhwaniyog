const admin = require('firebase-admin');
const { firebaseProjectId } = require('../config/env');

// Verifies Firebase ID tokens using Google's public keys (no service account needed).
admin.initializeApp({ projectId: firebaseProjectId });

module.exports = async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const match = /^Bearer (.+)$/.exec(header);
  if (!match) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.user = await admin.auth().verifyIdToken(match[1]);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
