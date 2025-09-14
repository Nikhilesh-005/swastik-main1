const pg = require('pg');
require('dotenv').config();

(async function run(){
  const cs = process.env.DATABASE_URL;
  if (!cs) {
    console.error('No DATABASE_URL in env');
    process.exit(1);
  }
  const pool = new pg.Pool({ connectionString: cs, ssl: { rejectUnauthorized: false } });
  try {
    console.log('Using DATABASE_URL:', cs.replace(/:[^:]+@/,'://<redacted>@').slice(0,200));
    const token = 'K0QUTgIOtSXpbhcJidLCW5zwKTKAgMBo';
    const res = await pool.query(
      `SELECT id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id
       FROM "session" WHERE token = $1`, [token]
    );
    console.log('Query succeeded. rows:', res.rows.length);
    if (res.rows.length) console.log(res.rows);
  } catch (err) {
    console.error('Query error:', err && err.message ? err.message : err);
    console.error('Full error object:', err);
  } finally {
    await pool.end();
  }
})();
