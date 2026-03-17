import { insertFotocasaProperty, initDb, getPropertiesCount } from './db.js';
import fs from 'fs';

async function testInsert() {
    console.log('Initializing DB for test...');
    initDb();

    console.log('Reading data.json...');
    const rawData = fs.readFileSync('../data.json');
    const data = JSON.parse(rawData);

    const items = data.items || [];
    let newInserted = 0;

    for (const item of items) {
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

        const sqft = item.features?.find(f => f.key === 'surface')?.value || null;
        const beds = item.features?.find(f => f.key === 'rooms')?.value || null;
        const baths = item.features?.find(f => f.key === 'baths')?.value || null;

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

        let detailUrl = item.detail?.es || item.uris?.[0]?.value || '';
        if (detailUrl && !detailUrl.startsWith('http')) {
            detailUrl = `https://www.fotocasa.es${detailUrl}`;
        }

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

    console.log(`Inserted ${newInserted} properties.`);
    console.log(`Total properties tracked: ${getPropertiesCount()}`);
}

testInsert().catch(console.error);
