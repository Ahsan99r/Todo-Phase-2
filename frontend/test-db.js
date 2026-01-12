const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

console.log("Testing DB Connection...");
console.log("URL:", process.env.DATABASE_URL ? "Found" : "Missing");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
      rejectUnauthorized: false // Neon often requires SSL, usually 'require' in string covers it, but node-pg might need this for self-signed or specific certs if strict.
      // actually the string has sslmode=require. pg parser handles it, but sometimes explicit ssl config is safer.
  }
});

async function test() {
  try {
    const client = await pool.connect();
    console.log("Connected successfully!");
    const res = await client.query('SELECT NOW()');
    console.log("Current Time:", res.rows[0]);
    
    // Check if tables exist
    const tables = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
    `);
    console.log("Tables:", tables.rows.map(r => r.table_name));
    
    client.release();
    process.exit(0);
  } catch (err) {
    console.error("Connection failed:", err);
    process.exit(1);
  }
}

test();
