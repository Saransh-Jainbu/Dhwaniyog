const { createRemoteJWKSet, jwtVerify } = require('jose');
const { neonAuthUrl, bootstrapSupervisors } = require('../config/env');
const { one } = require('../db');

// Neon Auth (Managed Better Auth) signs 15-minute EdDSA JWTs; iss and aud are the auth URL's origin.
const JWKS = createRemoteJWKSet(new URL(`${neonAuthUrl}/.well-known/jwks.json`));
const ORIGIN = new URL(neonAuthUrl).origin;

// Who is calling: a verified Neon Auth user whose email is on the staff list.
async function requireAuth(req, res, next) {
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ message: 'Authentication required' });
  let claims;
  try {
    ({ payload: claims } = await jwtVerify(match[1], JWKS, { algorithms: ['EdDSA'], issuer: ORIGIN, audience: ORIGIN }));
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
  if (claims.banned) return res.status(403).json({ message: 'This account is disabled' });
  const email = typeof claims.email === 'string' ? claims.email.toLowerCase() : '';
  if (!email || claims.emailVerified !== true)
    return res.status(403).json({ code: 'EMAIL_UNVERIFIED', message: 'Verify your email address first' });

  try {
    let staff = await one('SELECT id AS "_id", name, email, role FROM staff WHERE email = $1', [email]);
    if (!staff && bootstrapSupervisors.includes(email)) {
      const name = (typeof claims.name === 'string' && claims.name.trim()) || email.split('@')[0];
      staff = await one(
        `INSERT INTO staff (name, email, role) VALUES ($1, $2, 'supervisor')
         ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING id AS "_id", name, email, role`,
        [name.slice(0, 100), email]);
    }
    if (!staff)
      return res.status(403).json({ code: 'NOT_REGISTERED', message: 'Your email is not on the staff list. Ask a supervisor to add you.' });
    req.staff = staff;
    next();
  } catch (err) { next(err); }
}

const requireRole = (role) => (req, res, next) =>
  req.staff.role === role ? next() : res.status(403).json({ message: `Only a ${role} can do this` });

module.exports = { requireAuth, requireRole };
