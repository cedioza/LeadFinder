import cron from 'node-cron';
import { runScraper } from './scraper.js';

console.log('Initializing Wallapop Scraper Cron Job...');
console.log('Scraper is scheduled to run every 3 hours.');

// Schedule for every 3 hours (0 */3 * * *)
// cron.schedule('0 */3 * * *', async () => {
//     console.log(`[${new Date().toISOString()}] Executing scheduled scraper run...`);
//     await runScraper();
// });

// Keep process alive
process.stdin.resume();
