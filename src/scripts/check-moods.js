// scripts/check-moods.js
require('dotenv').config();
const db = require('../src/db').default;

(async () => {
  try {
    const userId = process.argv[2] || 'test-user-1';
    const r = await db.query('SELECT id, user_id, mood_text, sentiment, credits, created_at FROM mood_entries WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50', [userId]);
    console.log('rows:', r.rows);
  } catch (e) {
    console.error(e);
  }
})();
