const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function inspectTable(tableName) {
  const client = await pool.connect();
  try {
    const res = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = $1
    `, [tableName]);
    
    console.log(`Columns for ${tableName}:`);
    res.rows.forEach(r => console.log(` - ${r.column_name} (${r.data_type})`));
  } catch (e) {
    console.error(e);
  } finally {
    client.release();
  }
}

async function run() {
    await inspectTable('session');
    await inspectTable('account');
    await inspectTable('user');
    pool.end();
}

run();
