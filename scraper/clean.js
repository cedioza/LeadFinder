import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new Database(dbPath);

console.log('Cleaning database...');
db.exec('DELETE FROM properties;');
db.exec('DELETE FROM fotocasa_properties;');
db.exec('DELETE FROM idealista_properties;');
console.log('Database cleaned successfully.');
