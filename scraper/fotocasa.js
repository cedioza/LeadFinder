import { insertFotocasaProperty, getPropertiesCount } from './db.js';
import dotenv from 'dotenv';
dotenv.config();

export async function runFotocasaScraper() {
    console.log('Starting Fotocasa scraper...');

    const url = "https://fotocasa1.p.rapidapi.com/listproperties?locationId=724,19,46,0,0,0,0,0,0&propertyType=Homes&operation=sale&pageNumber=1&latitude=39.4699&longitude=-0.3763&sorting=scoring";
    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-host': 'fotocasa1.p.rapidapi.com',
            'x-rapidapi-key': process.env.RAPIDAPI_KEY || ''
        }
    };

    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`Fotocasa API responded with status ${response.status}`);
        }

        const data = await response.json();
        const items = data.items || [];
        console.log(`Fetched ${items.length} items from Fotocasa API.`);

        let newInserted = 0;

        for (const item of items) {
            // Extract title from description or features
            let title = 'No title';
            if (item.features) {
                const type = item.features.find(f => f.key === 'propertyType')?.value || '';
                const loc = item.location?.city || '';
                if (type && loc) {
                    title = `${type} en ${loc}`;
                } else if (item.description) {
                    title = item.description.substring(0, 50) + '...';
                }
            } else if (item.description) {
                title = item.description.substring(0, 50) + '...';
            }

            // Extract surface, rooms, baths from features
            const sqft = item.features?.find(f => f.key === 'surface')?.value || null;
            const beds = item.features?.find(f => f.key === 'rooms')?.value || null;
            const baths = item.features?.find(f => f.key === 'baths')?.value || null;

            // Extract image URLs
            let imageUrl = item.multimedia?.[0]?.src || item.multimedia?.[0]?.url || '';
            if (imageUrl.startsWith('//')) {
                imageUrl = `https:${imageUrl}`;
            }

            let allImages = [];
            if (item.multimedia && Array.isArray(item.multimedia)) {
                allImages = item.multimedia.map(m => {
                    let u = m.src || m.url || '';
                    if (u.startsWith('//')) {
                        return `https:${u}`;
                    }
                    return u;
                }).filter(u => u);
            }
            const imagesJson = JSON.stringify(allImages);

            // Extract property URL
            let detailUrl = item.detail?.es || item.uris?.[0]?.value || '';
            if (detailUrl && !detailUrl.startsWith('http')) {
                detailUrl = `https://www.fotocasa.es${detailUrl}`;
            }

            // Ensure properties are properly formatted
            const property = {
                id: item.id ? String(item.id) : null,
                title: title,
                price: item.transaction?.price !== undefined ? parseFloat(item.transaction.price) : (item.price?.amount !== undefined ? parseFloat(item.price.amount) : null),
                currency: item.price?.currency || 'EUR',
                location: item.location?.level3Name || item.location?.city || item.location?.zipCode || 'No location',
                url: detailUrl,
                image_url: imageUrl,
                images: imagesJson,
                description: item.description || '',
                source: 'Fotocasa',
                sqft: sqft ? parseFloat(sqft) : item.surface || null,
                beds: beds ? parseInt(beds, 10) : item.rooms || null,
                baths: baths ? parseInt(baths, 10) : item.baths || null,
                propertyId: item.propertyId || null,
                transactionType: item.transactionType || null,
                propertyType: item.propertyType || null,
                propertySubtype: item.propertySubtype || null,
                purchaseType: item.purchaseType || null,
                conservationStatus: item.conservationStatus || null,
                zipCode: item.zipCode || item.location?.level5Id || null,
                street: item.street || null,
                floor: item.floor || null,
                antiquity: item.antiquity || null,
                phone: item.phone || null
            };

            if (!property.id) {
                property.id = property.url || Math.random().toString(36).substring(7);
            }

            const inserted = insertFotocasaProperty(property);
            if (inserted) {
                newInserted++;
            }
        }

        const totalProperties = getPropertiesCount();
        console.log(`Finished processing Fotocasa. Inserted ${newInserted} new properties.`);
        console.log(`Total properties tracked: ${totalProperties}`);
    } catch (err) {
        console.error('Error running Fotocasa scraper:', err.message);
    }
}

// Run immediately if called explicitly
if (process.argv[1] && process.argv[1].endsWith('fotocasa.js')) {
    import('./db.js').then(({ initDb }) => {
        initDb();
        runFotocasaScraper();
    });
}
