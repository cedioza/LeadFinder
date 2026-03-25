import { initDb, getAllProperties } from './db.js';

async function test() {
    try {
        await initDb();
        console.log('Successfully connected and initialized DB.');
        const props = await getAllProperties();
        console.log(`Currently there are ${props.length} properties in DB.`);
        process.exit(0);
    } catch (e) {
        console.error('Failed to connect:', e);
        process.exit(1);
    }
}
test();
