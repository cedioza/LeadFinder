import { insertIdealistaProperty, getPropertiesCount } from './db.js';
import dotenv from 'dotenv';
dotenv.config();

function isFake(item) {
    if (!item.price && item.price !== 0) return true;
    if (item.price < 500) return true; // Extreme for property prices to be genuine for typical apartments for sale
    if (!item.suggestedTexts?.title) return true;
    if (!item.thumbnail) return true; // Fake/suspicious listings often don't have images
    if (!item.description || item.description.length < 30) return true; // extremely short descriptions
    return false;
}

export async function runIdealistaScraper(order = 'relevance') {
    console.log(`Starting Idealista scraper with order: ${order}...`);

    // URL provided by user (randomized page to accumulate items over time)
    const page = Math.floor(Math.random() * 10) + 1;
    const url = `https://idealista7.p.rapidapi.com/listcommercialproperties?order=${order}&operation=sale&locationId=0-EU-ES-28-07-001-079&maxItems=40&locationName=Madrid&numPage=${page}&location=es&locale=es`;
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'x-rapidapi-host': 'idealista7.p.rapidapi.com',
            'x-rapidapi-key': (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_KEY.trim() !== "") ? process.env.RAPIDAPI_KEY : '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18'
        }
    };

    try {
        const response = await fetch(url, options);
        console.log(`Idealista API response status: ${response.status}`);
        if (!response.ok) {
            throw new Error(`Idealista API responded with status ${response.status}`);
        }

        const data = await response.json();
        // Debug logger
        console.log('Idealista Response Keys:', Object.keys(data));
        const items = data.elementList || [];
        console.log(`Fetched ${items.length} items from Idealista API.`);

        // Apply Fake Filter
        const validItems = items.filter(item => !isFake(item));
        console.log(`Filtered ${items.length - validItems.length} items as fakes. Valid items: ${validItems.length}`);

        let newInserted = 0;

        for (const item of validItems) {
            const title = item.suggestedTexts?.title || 'No title';
            const location = item.address ? `${item.address}${item.district ? ', ' + item.district : ''}` : (item.suggestedTexts?.subtitle || 'Madrid');
            
            // Extract images
            let allImages = [];
            if (item.multimedia?.images && Array.isArray(item.multimedia.images)) {
                allImages = item.multimedia.images.map(img => img.url).filter(u => u);
            }
            const imagesJson = JSON.stringify(allImages);

            // Classify Agency vs Private
            let userType = 'Private'; // Default
            if (item.contactInfo?.userType === 'professional') {
                userType = 'Agency';
            }

            const property = {
                id: item.propertyCode ? String(item.propertyCode) : null,
                title: title,
                price: item.price !== undefined ? parseFloat(item.price) : null,
                currency: 'EUR',
                location: location,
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

            const inserted = await insertIdealistaProperty(property);
            if (inserted) {
                newInserted++;
            }
        }

        const totalProperties = await getPropertiesCount();
        console.log(`Finished processing Idealista. Inserted ${newInserted} new properties.`);
        console.log(`Total properties tracked: ${totalProperties}`);
    } catch (err) {
        console.error('Error running Idealista scraper:', err.message);
    }
}

// Run immediately if called explicitly
if (process.argv[1] && process.argv[1].endsWith('idealista.js')) {
    import('./db.js').then(async ({ initDb }) => {
        await initDb();
        const orderArg = process.argv.find(arg => arg.startsWith('--order='));
        const order = orderArg ? orderArg.split('=')[1] : 'relevance';
        runIdealistaScraper(order);
    });
}
