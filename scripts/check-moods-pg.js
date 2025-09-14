require("dotenv").config();
const { Pool } = require("pg");

const cs = process.env.DATABASE_URL;
if (!cs) {
  console.error("DATABASE_URL missing in .env");
  process.exit(1);
}

const pool = new Pool({ connectionString: cs, ssl: { rejectUnauthorized: false } });

(async () => {
  try {
    const userId = process.argv[2] || "test-user-1";
    const res = await pool.query(
      `SELECT id, user_id, mood_text, sentiment, credits, created_at
       FROM mood_entries
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [userId]
    );
    console.log("rows:", res.rows);
  } catch (e) {
    console.error("DB query error:", e);
  } finally {
    await pool.end();
  }
})();
