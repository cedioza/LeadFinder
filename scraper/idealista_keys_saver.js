import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function run() {
    const iUrl = "https://idealista7.p.rapidapi.com/listcommercialproperties?order=relevance&operation=sale&locationId=0-EU-ES-28-07-001-079&maxItems=40&locationName=Madrid&numPage=1&location=es&locale=es";

    try {
        const idRes = await fetch(iUrl, { headers: { 'x-rapidapi-host': 'idealista7.p.rapidapi.com', 'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18' } }).then(r=>r.json());
        const items = idRes.elementList || idRes.items || [];
        
        const allKeys = new Set();
        items.forEach(item => {
            Object.keys(item).forEach(k => allKeys.add(k));
        });

        const list = Array.from(allKeys).sort();
        fs.writeFileSync('idealista_keys.json', JSON.stringify(list, null, 2));
        console.log('Saved to idealista_keys.json');

    } catch (e) {
        console.error(e);
    }
}
run();
