import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS properties (
        id TEXT PRIMARY KEY,
        title TEXT,
        price NUMERIC,
        currency TEXT,
        location TEXT,
        province TEXT,
        url TEXT,
        image_url TEXT,
        images TEXT,
        description TEXT,
        source TEXT,
        sqft NUMERIC,
        beds NUMERIC,
        baths NUMERIC,
        user_type TEXT,
        date_scraped TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        publication_date TEXT
      );
      
      CREATE TABLE IF NOT EXISTS fotocasa_properties (
        id TEXT PRIMARY KEY,
        title TEXT,
        price NUMERIC,
        currency TEXT,
        location TEXT,
        province TEXT,
        url TEXT,
        image_url TEXT,
        images TEXT,
        description TEXT,
        source TEXT,
        sqft NUMERIC,
        beds NUMERIC,
        baths NUMERIC,
        propertyId TEXT,
        transactionType TEXT,
        propertyType TEXT,
        propertySubtype TEXT,
        purchaseType TEXT,
        conservationStatus TEXT,
        zipCode TEXT,
        street TEXT,
        floor TEXT,
        antiquity TEXT,
        phone TEXT,
        user_type TEXT,
        date_scraped TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        publication_date TEXT
      );

      CREATE TABLE IF NOT EXISTS idealista_properties (
        id TEXT PRIMARY KEY,
        title TEXT,
        price NUMERIC,
        currency TEXT,
        location TEXT,
        province TEXT,
        url TEXT,
        image_url TEXT,
        images TEXT,
        description TEXT,
        source TEXT,
        sqft NUMERIC,
        beds NUMERIC,
        baths NUMERIC,
        user_type TEXT,
        phone TEXT,
        contact_name TEXT,
        agency_logo TEXT,
        date_scraped TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        publication_date TEXT
      );

      -- Extra migrations to ensure column presence
      ALTER TABLE properties ADD COLUMN IF NOT EXISTS province TEXT;
      ALTER TABLE fotocasa_properties ADD COLUMN IF NOT EXISTS province TEXT;
      ALTER TABLE idealista_properties ADD COLUMN IF NOT EXISTS province TEXT;

      CREATE TABLE IF NOT EXISTS user_settings (
        user_id UUID PRIMARY KEY,
        filters JSONB DEFAULT '{}'::jsonb,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS search_activity_logs (
        id SERIAL PRIMARY KEY,
        source TEXT NOT NULL,
        trigger_type TEXT NOT NULL,
        results_count INTEGER DEFAULT 0,
        total_fetched INTEGER DEFAULT 0,
        url TEXT,
        location_id TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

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
    console.log('PostgreSQL database initialized.');
  } finally {
    client.release();
  }
}

export async function insertProperty(property) {
  const query = `
    INSERT INTO properties (id, title, price, currency, location, province, url, image_url, images, description, source, sqft, beds, baths, user_type, publication_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    ON CONFLICT (id) DO NOTHING
  `;
  const values = [property.id, property.title, property.price, property.currency, property.location, property.province, property.url, property.image_url, property.images, property.description, property.source, property.sqft, property.beds, property.baths, property.user_type, property.publication_date];
  const result = await pool.query(query, values);
  return (result.rowCount ?? 0) > 0;
}

export async function insertFotocasaProperty(property) {
  const query = `
    INSERT INTO fotocasa_properties (id, title, price, currency, location, province, url, image_url, images, description, source, sqft, beds, baths, propertyId, transactionType, propertyType, propertySubtype, purchaseType, conservationStatus, zipCode, street, floor, antiquity, phone, user_type, publication_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27)
    ON CONFLICT (id) DO NOTHING
  `;
  const values = [
    property.id || null, 
    property.title || null, 
    property.price || null, 
    property.currency || 'EUR', 
    property.location || null, 
    property.province || null,
    property.url || null, 
    property.image_url || null, 
    property.images || '[]', 
    property.description || null, 
    property.source || 'Fotocasa', 
    property.sqft || null, 
    property.beds || null, 
    property.baths || null, 
    property.propertyId || null, 
    property.transactionType || null, 
    property.propertyType || null, 
    property.propertySubtype || null, 
    property.purchaseType || null, 
    property.conservationStatus || null, 
    property.zipCode || null, 
    property.street || null, 
    property.floor || null, 
    property.antiquity || null, 
    property.phone || null, 
    property.user_type || 'Private', 
    property.publication_date || null
  ];
  try {
    const result = await pool.query(query, values);
    return (result.rowCount ?? 0) > 0;
  } catch (err) {
    if (!err.message.includes('duplicate key')) {
        console.error('[DB] Error inserting property:', err.message);
    }
    return false;
  }
}

export async function insertIdealistaProperty(property) {
  const query = `
    INSERT INTO idealista_properties (id, title, price, currency, location, province, url, image_url, images, description, source, sqft, beds, baths, user_type, phone, contact_name, agency_logo, publication_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
    ON CONFLICT (id) DO NOTHING
  `;
  const values = [property.id, property.title, property.price, property.currency, property.location, property.province, property.url, property.image_url, property.images, property.description, property.source, property.sqft, property.beds, property.baths, property.user_type, property.phone, property.contact_name, property.agency_logo, property.publication_date];
  const result = await pool.query(query, values);
  return (result.rowCount ?? 0) > 0;
}

export async function getPropertiesCount() {
  const res1 = await pool.query('SELECT COUNT(*) as count FROM properties');
  const res2 = await pool.query('SELECT COUNT(*) as count FROM fotocasa_properties');
  const res3 = await pool.query('SELECT COUNT(*) as count FROM idealista_properties');
  return parseInt(res1.rows[0].count) + parseInt(res2.rows[0].count) + parseInt(res3.rows[0].count);
}

export async function getAllProperties() {
  const res1 = await pool.query('SELECT id, title, price, currency, location, province, url, image_url, images, description, source, sqft, beds, baths, user_type, date_scraped, publication_date FROM properties');
  const res2 = await pool.query('SELECT id, title, price, currency, location, province, url, image_url, images, description, source, sqft, beds, baths, user_type, date_scraped, phone, street as "street", zipCode as "zipCode", floor as "floor", antiquity as "antiquity", conservationStatus as "conservationStatus", propertyType as "propertyType", publication_date FROM fotocasa_properties');
  const res3 = await pool.query('SELECT id, title, price, currency, location, province, url, image_url, images, description, source, sqft, beds, baths, user_type, date_scraped, phone, contact_name, agency_logo, publication_date FROM idealista_properties');
  
  const allProps = [...res1.rows, ...res2.rows, ...res3.rows];
  allProps.sort((a, b) => new Date(b.date_scraped) - new Date(a.date_scraped));
  return allProps;
}

export async function closeDb() {
  await pool.end();
}

export async function upsertUserSettings(userId, filters) {
  const query = `
    INSERT INTO user_settings (user_id, filters, updated_at)
    VALUES ($1, $2, CURRENT_TIMESTAMP)
    ON CONFLICT (user_id) DO UPDATE
    SET filters = EXCLUDED.filters, updated_at = CURRENT_TIMESTAMP
  `;
  const values = [userId, JSON.stringify(filters)];
  await pool.query(query, values);
}

export async function getUserSettings(userId) {
  const query = 'SELECT filters FROM user_settings WHERE user_id = $1';
  const res = await pool.query(query, [userId]);
  return res.rows.length > 0 ? res.rows[0].filters : null;
}

export async function logSearchActivity(source, triggerType, resultsCount, totalFetched, url = '', locationId = '') {
  const query = `
    INSERT INTO search_activity_logs (source, trigger_type, results_count, total_fetched, url, location_id)
    VALUES ($1, $2, $3, $4, $5, $6)
  `;
  const values = [source, triggerType, resultsCount, totalFetched, url, locationId];
  await pool.query(query, values);
}

export async function getSearchActivityLogs() {
  const query = 'SELECT * FROM search_activity_logs ORDER BY timestamp DESC LIMIT 50';
  const res = await pool.query(query);
  return res.rows;
}

export async function getUserAllowedLocations(userId) {
  const query = 'SELECT location_name, idealista_id, fotocasa_id, is_default FROM user_allowed_locations WHERE user_id = $1';
  const res = await pool.query(query, [userId]);
  return res.rows;
}

export async function upsertAllowedLocation(userId, data) {
  const query = `
    INSERT INTO user_allowed_locations (user_id, location_name, idealista_id, fotocasa_id, is_default)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (user_id, location_name) DO UPDATE
    SET idealista_id = EXCLUDED.idealista_id, fotocasa_id = EXCLUDED.fotocasa_id, is_default = EXCLUDED.is_default
  `;
  const values = [userId, data.location_name, data.idealista_id, data.fotocasa_id, data.is_default || false];
  await pool.query(query, values);
}
