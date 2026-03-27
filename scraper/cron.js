import cron from 'node-cron';
import { runScraper } from './scraper.js';
import { runFotocasaScraper } from './fotocasa.js';
import { runIdealistaScraper } from './idealista.js';

console.log('Initializing All Scrapers (Wallapop, Fotocasa, Idealista) Cron Job...');
console.log('Scraper is scheduled to run every hour.');

// Schedule for every hour
cron.schedule('0 * * * *', async () => {
    console.log(`[${new Date().toISOString()}] Executing scheduled multi-scraper run...`);
    
    try {
        console.log('--- Running Wallapop ---');
        await runScraper('cron');
    } catch (e) {
        console.error('Error running Wallapop scraper:', e.message);
    }

    try {
        console.log('--- Running Idealista ---');
        await runIdealistaScraper('relevance', 'Madrid', 'cron');
    } catch (e) {
        console.error('Error running Idealista scraper:', e.message);
    }

    try {
        console.log('--- Running Fotocasa ---');
        await runFotocasaScraper('scoring', 'cron');
    } catch (e) {
        console.error('Error running Fotocasa scraper:', e.message);
    }
});

// Keep process alive
process.stdin.resume();
