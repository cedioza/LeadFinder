import { insertIdealistaProperty, getPropertiesCount, logSearchActivity, pool } from './db.js';
import dotenv from 'dotenv';
dotenv.config();

function isFake(item) {
    if (!item.price && item.price !== 0) return true;
    if (item.price < 500) return true; 
    // For commercial, we should be more lenient with thumbnails/titles
    if (!item.suggestedTexts?.title && !item.suggestedTexts?.subtitle && !item.thumbnail) return true;
    if (!item.description || item.description.length < 10) return true; 
    return false;
}

export async function runIdealistaScraper(order = 'relevance', locationName = '', triggerType = 'manual', sinceDate = '', locationIdOverride = '', isCommercial = false) {
    let locationId = locationIdOverride;
    let locName = locationName;

    // If no ID is provided, try to find the default in the DB
    if (!locationId) {
        try {
            const res = await pool.query('SELECT location_name, idealista_id FROM user_allowed_locations WHERE is_default = true LIMIT 1');
            if (res.rows.length > 0) {
                locationId = res.rows[0].idealista_id;
                if (!locName) locName = res.rows[0].location_name;
                console.log(`[Idealista] Using default location from DB: ${locName} (ID: ${locationId})`);
            }
        } catch (dbErr) {
            console.error('[Idealista] DB error fetching location:', dbErr.message);
        }
    }

    // Default to Madrid if everything fails
    locationId = locationId || '0-EU-ES-28-07-001-079'; 
    locName = locName || 'Madrid';

    console.log(`Starting Idealista ${isCommercial ? 'COMMERCIAL ' : ''}scraper for ${locName} (ID: ${locationId}) with order: ${order}...`);

    const numPage = 1;
    const endpoint = isCommercial ? 'listcommercialproperties' : 'listproperties';
    
    let url = `https://idealista7.p.rapidapi.com/${endpoint}?order=${order}&operation=sale&locationId=${locationId}&maxItems=40&locationName=${encodeURIComponent(locName)}&numPage=${numPage}&location=es&locale=es`;
    
    if (sinceDate) {
        url += `&sinceDate=${sinceDate}`;
    }
    
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'x-rapidapi-host': 'idealista7.p.rapidapi.com',
            'x-rapidapi-key': process.env.RAPIDAPI_KEY
        }
    };

    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`Idealista API responded with status ${response.status}`);
        }

        const data = await response.json();
        const items = data.elementList || [];
        console.log(`Fetched ${items.length} items from Idealista ${isCommercial ? 'Commercial' : ''} API.`);

        const validItems = items.filter(item => !isFake(item));
        let newInserted = 0;

        for (const item of validItems) {
            const title = item.suggestedTexts?.title || item.suggestedTexts?.subtitle || 'No title';
            const locationStr = item.address ? `${item.address}${item.district ? ', ' + item.district : ''}` : (item.suggestedTexts?.subtitle || locName);
            const finalLocation = locationStr.toLowerCase().includes(locName.toLowerCase()) ? locationStr : `${locationStr}, ${locName}`;
            
            let allImages = [];
            if (item.multimedia?.images && Array.isArray(item.multimedia.images)) {
                allImages = item.multimedia.images.map(img => img.url).filter(u => u);
            }
            const imagesJson = JSON.stringify(allImages);

            // Classification Logic - Optimized for Private detection
            let userType = 'Private'; 
            
            // Explicit Private check first
            const isExplicitlyPrivate = 
                item.contactInfo?.userType === 'private' || 
                item.advertiserContact?.type === 'private' ||
                item.advertiserContact?.type === 'individual';

            const isExplicitlyProfessional = 
                item.contactInfo?.userType === 'professional' || 
                item.advertiserContact?.type === 'professional' ||
                item.contactInfo?.agencyLogo || 
                (item.commercialName && item.commercialName.length > 3);

            if (isExplicitlyProfessional && !isExplicitlyPrivate) {
                userType = 'Agency';
            }

            const property = {
                id: item.propertyCode ? String(item.propertyCode) : null,
                title: title,
                price: item.price !== undefined ? parseFloat(item.price) : null,
                currency: 'EUR',
                location: finalLocation,
                province: item.province || locName,
                url: item.url || '',
                image_url: item.thumbnail || '',
                images: imagesJson,
                description: item.description || '',
                source: 'Idealista',
                sqft: item.size ? parseFloat(item.size) : null,
                beds: item.rooms ? parseInt(item.rooms, 10) : null,
                baths: item.bathrooms ? parseInt(item.bathrooms, 10) : null,
                user_type: userType,
                phone: item.contactInfo?.phone1?.phoneNumber || null,
                contact_name: item.contactInfo?.contactName || null,
                agency_logo: item.contactInfo?.agencyLogo || null,
                publication_date: null
            };

            if (!property.id) {
                property.id = property.url || Math.random().toString(36).substring(7);
            }

            // FILTER: Only keep Private sellers
            if (property.user_type === 'Agency') continue;

            const inserted = await insertIdealistaProperty(property);
            if (inserted) {
                newInserted++;
            }
        }

        console.log(`Finished processing Idealista ${isCommercial ? 'Commercial' : ''}. Inserted ${newInserted} new properties.`);
        await logSearchActivity('Idealista', triggerType, newInserted, items.length, url, locationId);
        return newInserted;
    } catch (err) {
        console.error('Error running Idealista scraper:', err.message);
        return 0;
    }
}

export async function runComprehensiveIdealistaScraper(order = 'relevance', locationName = '', triggerType = 'manual', sinceDate = '', locationIdOverride = '') {
    console.log('[Idealista] Starting Comprehensive Sweep (Residential + Commercial)...');
    const resCount = await runIdealistaScraper(order, locationName, triggerType, sinceDate, locationIdOverride, false);
    const comCount = await runIdealistaScraper(order, locationName, triggerType, sinceDate, locationIdOverride, true);
    console.log(`[Idealista] Comprehensive Sweep Finished. Total: ${resCount + comCount} new leads.`);
}

if (process.argv[1] && process.argv[1].endsWith('idealista.js')) {
    import('./db.js').then(async ({ initDb }) => {
        await initDb();
        const orderArg = process.argv.find(arg => arg.startsWith('--order='));
        const order = orderArg ? orderArg.split('=')[1] : 'relevance';
        
        const locationArg = process.argv.find(arg => arg.startsWith('--location='));
        const location = locationArg ? locationArg.split('=')[1] : '';
        
        const triggerArg = process.argv.find(arg => arg.startsWith('--trigger='));
        const trigger = triggerArg ? triggerArg.split('=')[1] : 'manual';
        
        const sinceDateArg = process.argv.find(arg => arg.startsWith('--sinceDate='));
        const sinceDate = sinceDateArg ? sinceDateArg.split('=')[1] : '';
        
        const locationIdOverrideArg = process.argv.find(arg => arg.startsWith('--locationId='));
        const locationIdOverride = locationIdOverrideArg ? locationIdOverrideArg.split('=')[1] : '';
        
        const isComprehensive = process.argv.includes('--comprehensive');
        const isCommercial = process.argv.includes('--commercial');

        if (isComprehensive) {
            await runComprehensiveIdealistaScraper(order, location, trigger, sinceDate, locationIdOverride);
        } else {
            await runIdealistaScraper(order, location, trigger, sinceDate, locationIdOverride, isCommercial);
        }
        process.exit(0);
    });
}
