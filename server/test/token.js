// Test stand-in for Neon Auth: an Ed25519 key pair, its JWKS, and a signer for Neon-shaped JWTs.
const { generateKeyPair, exportJWK, SignJWT } = require('jose');

module.exports = async function makeIssuer() {
  const { publicKey, privateKey } = await generateKeyPair('EdDSA', { crv: 'Ed25519' });
  const jwks = { keys: [{ ...(await exportJWK(publicKey)), alg: 'EdDSA', use: 'sig', kid: 'test' }] };
  const sign = (origin, email, { verified = true, key = privateKey, audience = origin } = {}) =>
    new SignJWT({ email, emailVerified: verified, name: email.split('@')[0], role: 'authenticated', banned: false })
      .setProtectedHeader({ alg: 'EdDSA', kid: 'test' })
      .setSubject(email).setIssuer(origin).setAudience(audience)
      .setIssuedAt().setExpirationTime('15m')
      .sign(key);
  return { jwks, sign };
};
