import { insertFotocasaProperty, getPropertiesCount, logSearchActivity, pool } from './db.js';
import dotenv from 'dotenv';
dotenv.config();

function isFake(item) {
    const price = item.transaction?.price !== undefined ? parseFloat(item.transaction.price) : (item.price?.amount !== undefined ? parseFloat(item.price.amount) : (item.price?.value !== undefined ? parseFloat(item.price.value) : (item.price || null)));
    if (!price && price !== 0) return true;
    if (price < 500) return true; 
    if (!item.description || item.description.length < 30) return true;
    return false;
}

export async function runFotocasaScraper(sorting = 'latest', triggerType = 'manual', locationIdOverride = '', propertyTypeSelected = 'Homes') {
    let locationId = locationIdOverride;

    // If no ID is provided, try to find the default in the DB
    if (!locationId) {
        try {
            const res = await pool.query('SELECT location_name, fotocasa_id FROM user_allowed_locations WHERE is_default = true LIMIT 1');
            if (res.rows.length > 0) {
                locationId = res.rows[0].fotocasa_id;
                console.log(`[Fotocasa] Using default location from DB: ${res.rows[0].location_name} (ID: ${locationId})`);
            }
        } catch (dbErr) {
            console.error('[Fotocasa] DB error fetching location:', dbErr.message);
        }
    }

    // Default to Valencia Province if no other source
    locationId = locationId || '724,19,46,0,0,0,0,0,0'; 
    
    console.log(`[Fotocasa] --- Starting Category: ${propertyTypeSelected} ---`);
    console.log(`[Fotocasa] Target Location ID: ${locationId}`);

    const page = 1;
    const url = `https://fotocasa1.p.rapidapi.com/listproperties?locationId=${locationId}&propertyType=${propertyTypeSelected}&operation=sale&pageNumber=${page}&latitude=39.4699&longitude=-0.3763&sorting=${sorting}`;
    
    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-host': 'fotocasa1.p.rapidapi.com',
            'x-rapidapi-key': process.env.RAPIDAPI_KEY
        }
    };

    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`Fotocasa API responded with status ${response.status}`);
        }

        const data = await response.json();
        const items = data.items || [];
        console.log(`[Fotocasa] Fetched ${items.length} items for ${propertyTypeSelected}.`);

        const validItems = items.filter(item => !isFake(item));
        let newInserted = 0;

        for (const item of validItems) {
            // Classify Agency vs Private
            let userType = 'Private';
            const isProfessional = 
                item.agency?.type === 'professional' || 
                item.advertiser?.type === 'professional' ||
                item.advertiser?.type === 'Professional' ||
                item.agency?.id ||
                item.agency?.logo;

            if (isProfessional) {
                userType = 'Agency';
            }

            // Extract surface, rooms, baths from features
            const sqft_val = item.features?.find(f => f.key === 'surface')?.value || item.surface || null;
            const beds_val = item.features?.find(f => f.key === 'rooms')?.value || item.rooms || null;
            const baths_val = item.features?.find(f => f.key === 'baths')?.value || item.baths || null;

            // Images
            let allImages = [];
            if (item.multimedia && Array.isArray(item.multimedia)) {
                allImages = item.multimedia.map(m => {
                    let u = m.src || m.url || '';
                    if (u.startsWith('//')) return `https:${u}`;
                    return u;
                }).filter(u => u);
            }
            const imagesJson = JSON.stringify(allImages);

            const property = {
                id: item.id ? String(item.id) : (item.propertyId ? String(item.propertyId) : null),
                title: item.title || item.propertyTitle || 'No title',
                price: item.price && item.price.value !== undefined ? parseFloat(item.price.value) : (item.price && item.price.amount !== undefined ? parseFloat(item.price.amount) : (item.price || null)),
                currency: 'EUR',
                location: item.location?.level3Name || item.location?.city || item.location?.zipCode || 'No location',
                province: item.location?.level2Name || item.location?.city || null,
                url: item.detail?.es || item.url || (item.uris?.[0]?.value ? `https://www.fotocasa.es${item.uris[0].value}` : ''),
                image_url: allImages[0] || '',
                images: imagesJson,
                description: item.description || '',
                source: 'Fotocasa',
                sqft: sqft_val ? parseFloat(sqft_val) : null,
                beds: beds_val ? parseInt(beds_val, 10) : null,
                baths: baths_val ? parseInt(baths_val, 10) : null,
                user_type: userType,
                publication_date: item.date ? item.date.split('T')[0] : null
            };

            if (!property.id) {
                property.id = property.url || Math.random().toString(36).substring(7);
            }

            if (property.user_type === 'Agency') continue;

            const inserted = await insertFotocasaProperty(property);
            if (inserted) newInserted++;
        }

        console.log(`[Fotocasa] Finished ${propertyTypeSelected}. New Leads: ${newInserted}`);
        
        try {
            await logSearchActivity('Fotocasa', triggerType, newInserted, items.length, url, locationId);
        } catch (logErr) {
            console.error('[Fotocasa] Logging error (ignored):', logErr.message);
        }

        return newInserted;
    } catch (err) {
        console.error(`[Fotocasa] Critical error in ${propertyTypeSelected}:`, err.message);
        return 0;
    }
}

export async function runComprehensiveFotocasaScraper(sorting = 'latest', triggerType = 'manual', locationIdOverride = '') {
    const types = ['Homes', 'Premises', 'Garages', 'Offices', 'BoxRooms', 'Lands', 'Buildings'];
    
    // Attempt fallback from DB if no override
    let locationId = locationIdOverride;
    if (!locationId) {
        try {
            const res = await pool.query('SELECT location_name, fotocasa_id FROM user_allowed_locations WHERE is_default = true LIMIT 1');
            if (res.rows.length > 0) {
                locationId = res.rows[0].fotocasa_id;
            }
        } catch (dbErr) {
            console.error('[Fotocasa] DB error fetching location:', dbErr.message);
        }
    }
    locationId = locationId || '724,19,46,0,0,0,0,0,0'; // Valencia province default fallback

    console.log(`[Fotocasa] STARTING COMPREHENSIVE SCRAPE for ID: ${locationId}`);
    
    let totalInserted = 0;
    for (const type of types) {
        try {
            const count = await runFotocasaScraper(sorting, triggerType, locationId, type);
            totalInserted += count;
        } catch (innerErr) {
            console.error(`[Fotocasa] Error with category ${type}:`, innerErr.message);
        }
    }
    console.log(`[Fotocasa] COMPREHENSIVE SCRAPE FINISHED. Total Collected: ${totalInserted}`);
}

if (process.argv[1] && process.argv[1].endsWith('fotocasa.js')) {
    import('./db.js').then(async ({ initDb }) => {
        await initDb();
        const sortingArg = process.argv.find(arg => arg.startsWith('--sorting='));
        const sorting = sortingArg ? sortingArg.split('=')[1] : 'latest';
        
        const locationIdArg = process.argv.find(arg => arg.startsWith('--locationId='));
        let locationId = locationIdArg ? locationIdArg.split('=')[1] : '';
        
        const isComprehensive = process.argv.includes('--comprehensive');
        if (isComprehensive) {
            await runComprehensiveFotocasaScraper(sorting, 'manual', locationId);
        } else {
            const typeArg = process.argv.find(arg => arg.startsWith('--propertyType='));
            const type = typeArg ? typeArg.split('=')[1] : 'Homes';
            await runFotocasaScraper(sorting, 'manual', locationId, type);
        }
        process.exit(0);
    });
}
