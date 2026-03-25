import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function run() {
    const iUrl = "https://idealista7.p.rapidapi.com/listcommercialproperties?order=relevance&operation=sale&locationId=0-EU-ES-28-07-001-079&maxItems=40&locationName=Madrid&numPage=1&location=es&locale=es";

    try {
        const idRes = await fetch(iUrl, { headers: { 'x-rapidapi-host': 'idealista7.p.rapidapi.com', 'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18' } }).then(r=>r.json());
        const iItem = idRes.elementList ? idRes.elementList[0] : (idRes.items ? idRes.items[0] : null);
        console.log('--- IDEALISTA SINGLE ITEM JSON ---');
        console.log(JSON.stringify(iItem, null, 2));

    } catch (e) {
        console.error(e);
    }
}
run();
