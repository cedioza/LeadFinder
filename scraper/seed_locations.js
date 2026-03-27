import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  connectionString: 'postgresql://postgres.tpfcnekcbreqrzacizkl:EjD9uJSrAcFkfq3U@aws-1-eu-west-1.pooler.supabase.com:6543/postgres',
});

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Ensuring schema exists...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_allowed_locations (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL,
        location_name TEXT NOT NULL,
        idealista_id TEXT,
        fotocasa_id TEXT,
        is_default BOOLEAN DEFAULT false,
        UNIQUE(user_id, location_name)
      );
    `);

    const { rows: users } = await client.query('SELECT id, email FROM auth.users');
    console.log(`Found ${users.length} users in auth schema.`);

    const dasUser = users.find(u => u.email === 'das@gmail.com');
    const draskUser = users.find(u => u.email === 'drask390@gmail.com');

    if (dasUser) {
      console.log(`Seeding location for DAS: ${dasUser.id}...`);
      await client.query(`
        INSERT INTO user_allowed_locations (user_id, location_name, idealista_id, fotocasa_id, is_default)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (user_id, location_name) DO NOTHING
      `, [dasUser.id, 'Ciudad Real', '0-EU-ES-13', '724,8,13,0,0,0,0,0,0', true]);
    }

    if (draskUser) {
      console.log(`Seeding location for DRASK: ${draskUser.id}...`);
      await client.query(`
        INSERT INTO user_allowed_locations (user_id, location_name, idealista_id, fotocasa_id, is_default)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (user_id, location_name) DO NOTHING
      `, [draskUser.id, 'Madrid', '0-EU-ES-28-07-001-079', '724,11,28,0,0,0,0,0,0', true]);
    }

    console.log('Seeding finished.');
  } catch (err) {
    console.error('Seeding failed:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
