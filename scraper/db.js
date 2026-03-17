import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new Database(dbPath);

export function initDb() {
  db.exec(`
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
      date_scraped DATETIME DEFAULT CURRENT_TIMESTAMP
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
      date_scraped DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('Database initialized.');
}

export function insertProperty(property) {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO properties (id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths)
    VALUES (@id, @title, @price, @currency, @location, @url, @image_url, @images, @description, @source, @sqft, @beds, @baths)
  `);

  const result = stmt.run(property);
  return result.changes > 0; // returns true if new property was inserted
}

export function insertFotocasaProperty(property) {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO fotocasa_properties (id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, propertyId, transactionType, propertyType, propertySubtype, purchaseType, conservationStatus, zipCode, street, floor, antiquity, phone)
    VALUES (@id, @title, @price, @currency, @location, @url, @image_url, @images, @description, @source, @sqft, @beds, @baths, @propertyId, @transactionType, @propertyType, @propertySubtype, @purchaseType, @conservationStatus, @zipCode, @street, @floor, @antiquity, @phone)
  `);

  const result = stmt.run(property);
  return result.changes > 0;
}

export function getPropertiesCount() {
  const stmt = db.prepare('SELECT COUNT(*) as count FROM properties');
  const fotocasaStmt = db.prepare('SELECT COUNT(*) as count FROM fotocasa_properties');
  return stmt.get().count + fotocasaStmt.get().count;
}

export function getAllProperties() {
  const stmt = db.prepare('SELECT id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, date_scraped FROM properties');
  const fotocasaStmt = db.prepare('SELECT id, title, price, currency, location, url, image_url, images, description, source, sqft, beds, baths, date_scraped, phone, street, zipCode, floor, antiquity, conservationStatus, propertyType FROM fotocasa_properties');

  const allProps = [...stmt.all(), ...fotocasaStmt.all()];
  allProps.sort((a, b) => new Date(b.date_scraped) - new Date(a.date_scraped));
  return allProps;
}

export function closeDb() {
  db.close();
}
