const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { databaseUrl } = require('../config/env');

// Works with Neon (use the pooled connection string) or any other Postgres.
const pool = new Pool({ connectionString: databaseUrl, max: 10 });

const one = async (text, params) => (await pool.query(text, params)).rows[0] || null;
const many = async (text, params) => (await pool.query(text, params)).rows;

const migrate = () => pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// Staff member as embedded in API responses: { _id, name, email, role }
const person = (alias) =>
  `CASE WHEN ${alias}.id IS NULL THEN NULL ELSE json_build_object('_id', ${alias}.id, 'name', ${alias}.name, 'email', ${alias}.email, 'role', ${alias}.role) END`;

module.exports = { pool, one, many, migrate, person };
