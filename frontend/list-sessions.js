const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function listSessions() {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT * FROM session');
    console.log("Sessions:", res.rows);
  } catch (e) {
    console.error(e);
  } finally {
    client.release();
    pool.end();
  }
}

listSessions();
