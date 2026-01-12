const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function testSchema() {
    try {
        const client = await pool.connect();
        console.log("Connected to DB.");

        // Simulate insertion with snake_case (what better-auth SHOULD do now)
        const id = 'test-' + Math.random().toString(36).substring(7);
        const email = `test-${id}@example.com`;
        
        console.log(`Attempting to insert user with snake_case columns...`);
        
        await client.query(`
            INSERT INTO "user" (id, name, email, email_verified, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [id, 'Test User', email, false, new Date(), new Date()]);
        
        console.log("✅ Success! 'user' table accepts snake_case columns.");
        
        // Clean up
        await client.query('DELETE FROM "user" WHERE id = $1', [id]);
        
        client.release();
        process.exit(0);
    } catch (err) {
        console.error("❌ Failed:", err);
        process.exit(1);
    }
}

testSchema();
