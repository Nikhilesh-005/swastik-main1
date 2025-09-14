require("dotenv").config();
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

(async () => {
  try {
    const userId = process.argv[2] || "test-user-1";
    const res = await pool.query(
      `DELETE FROM mood_entries WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE RETURNING id, created_at, sentiment, credits`,
      [userId]
    );
    console.log("deleted rows:", res.rows);
  } catch (e) {
    console.error("delete error:", e);
  } finally {
    await pool.end();
  }
})();
