require('dotenv').config();

const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);

const required = ['DATABASE_URL', 'NEON_AUTH_URL', 'ALLOWED_ORIGINS'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  // Postgres connection string, e.g. from the Neon console (Connect > pooled connection)
  databaseUrl: process.env.DATABASE_URL,
  // Neon Auth base URL (the same value as the client's VITE_NEON_AUTH_URL)
  neonAuthUrl: process.env.NEON_AUTH_URL.replace(/\/$/, ''),
  // Comma separated list of allowed browser origins
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  // Emails that become supervisors the first time they sign in (bootstraps an empty database)
  bootstrapSupervisors: list(process.env.BOOTSTRAP_SUPERVISOR_EMAILS).map((e) => e.toLowerCase()),
  isProd: process.env.NODE_ENV === 'production',
};
