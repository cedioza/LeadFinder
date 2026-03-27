import { ApifyClient } from 'apify-client';
import dotenv from 'dotenv';
import { initDb, insertProperty, getPropertiesCount, logSearchActivity } from './db.js';

dotenv.config();

const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN,
});

const input = {
    "category_id": "200",
    "has_warranty": false,
    "keyword": "venta",
    "latitude": "39.4699",
    "longitude": "-0.3763",
    "order_by": "newest",
    "shipping_only": false,
    "time_filter": "lastWeek",
    "max_pages": 1
};

export async function runScraper(triggerType = 'manual') {
    console.log('Starting Wallapop scraper...');
    await initDb();

    try {
        const run = await client.actor("fQhqfmU7j1es1doPs").call(input);
        console.log(`Apify Actor finished. Dataset ID: ${run.defaultDatasetId}`);

        const { items } = await client.dataset(run.defaultDatasetId).listItems();
        console.log(`Fetched ${items.length} items from Apify dataset.`);

        let newInserted = 0;

        for (const item of items) {
            const property = {
                id: item.id ? String(item.id) : null,
                title: item.title || 'No title',
                price: item.price !== undefined ? parseFloat(item.price) : null,
                currency: item.currency || 'EUR',
                location: item.location?.city || item.location?.postal_code || 'No location',
                url: item.url || '',
                image_url: item.images?.[0]?.original || '',
                images: JSON.stringify([]),
                description: item.description || '',
                source: 'Wallapop',
                sqft: null,
                beds: null,
                baths: null
            };

            if (!property.id) {
                property.id = property.url || Math.random().toString(36).substring(7);
            }

            const inserted = await insertProperty(property);
            if (inserted) {
                newInserted++;
            }
        }

        const totalProperties = await getPropertiesCount();
        console.log(`Finished processing. Inserted ${newInserted} new properties.`);
        console.log(`Total properties tracked: ${totalProperties}`);

        // Log search activity
        await logSearchActivity('Wallapop', triggerType, newInserted, items.length);
    } catch (err) {
        console.error('Error running scraper:', err.message);
    }
}

// Run immediately if called explicitly
if (process.argv[1] && process.argv[1].endsWith('scraper.js')) {
    const triggerArg = process.argv.find(arg => arg.startsWith('--trigger='));
    const trigger = triggerArg ? triggerArg.split('=')[1] : 'manual';
    runScraper(trigger);
}
