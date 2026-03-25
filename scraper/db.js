import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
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
    `);
    console.log('PostgreSQL database initialized.');
  } finally {
    client.release();
  }
}

export async function insertProperty(property) {
  const query = `
    INSERT INTO properties (id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, user_type, publication_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    ON CONFLICT (id) DO NOTHING
  `;
  const values = [property.id, property.title, property.price, property.currency, property.location, property.url, property.image_url, property.images, property.description, property.source, property.sqft, property.beds, property.baths, property.user_type, property.publication_date];
  const result = await pool.query(query, values);
  return (result.rowCount ?? 0) > 0;
}

export async function insertFotocasaProperty(property) {
  const query = `
    INSERT INTO fotocasa_properties (id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, propertyId, transactionType, propertyType, propertySubtype, purchaseType, conservationStatus, zipCode, street, floor, antiquity, phone, user_type, publication_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)
    ON CONFLICT (id) DO NOTHING
  `;
  const values = [property.id, property.title, property.price, property.currency, property.location, property.url, property.image_url, property.images, property.description, property.source, property.sqft, property.beds, property.baths, property.propertyId, property.transactionType, property.propertyType, property.propertySubtype, property.purchaseType, property.conservationStatus, property.zipCode, property.street, property.floor, property.antiquity, property.phone, property.user_type, property.publication_date];
  const result = await pool.query(query, values);
  return (result.rowCount ?? 0) > 0;
}

export async function insertIdealistaProperty(property) {
  const query = `
    INSERT INTO idealista_properties (id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, user_type, phone, contact_name, agency_logo, publication_date)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
    ON CONFLICT (id) DO NOTHING
  `;
  const values = [property.id, property.title, property.price, property.currency, property.location, property.url, property.image_url, property.images, property.description, property.source, property.sqft, property.beds, property.baths, property.user_type, property.phone, property.contact_name, property.agency_logo, property.publication_date];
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
  const res1 = await pool.query('SELECT id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, user_type, date_scraped, publication_date FROM properties');
  const res2 = await pool.query('SELECT id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, user_type, date_scraped, phone, street as "street", zipCode as "zipCode", floor as "floor", antiquity as "antiquity", conservationStatus as "conservationStatus", propertyType as "propertyType", publication_date FROM fotocasa_properties');
  const res3 = await pool.query('SELECT id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, user_type, date_scraped, phone, contact_name, agency_logo, publication_date FROM idealista_properties');
  
  const allProps = [...res1.rows, ...res2.rows, ...res3.rows];
  allProps.sort((a, b) => new Date(b.date_scraped) - new Date(a.date_scraped));
  return allProps;
}

export async function closeDb() {
  await pool.end();
}
