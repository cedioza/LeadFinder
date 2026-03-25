import dotenv from 'dotenv';
dotenv.config();

async function testIdealista() {
    const url = 'https://idealista7.p.rapidapi.com/listcommercialproperties?order=relevance&operation=sale&locationId=0-EU-ES-28-07-001-079&maxItems=40&locationName=Madrid&numPage=1&location=es&locale=es';
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'x-rapidapi-host': 'idealista7.p.rapidapi.com',
            'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18'
        }
    };

    try {
        const response = await fetch(url, options);
        console.log('Status Code:', response.status);
        const data = await response.json();
        console.log('DataKeys:', Object.keys(data));
        if (data.items) {
            console.log('Items length:', data.items.length);
            console.log('First item sample:', JSON.stringify(data.items[0], null, 2));
        } else {
            console.log('No items found in response:', JSON.stringify(data, null, 2));
        }
    } catch (err) {
        console.error('Fetch error:', err);
    }
}

testIdealista();
