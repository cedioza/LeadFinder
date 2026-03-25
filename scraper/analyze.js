import dotenv from 'dotenv';
dotenv.config();

async function run() {
    const fUrl = "https://fotocasa1.p.rapidapi.com/listproperties?locationId=724,19,46,0,0,0,0,0,0&propertyType=Homes&operation=sale&pageNumber=1&latitude=39.4699&longitude=-0.3763&sorting=scoring";
    const iUrl = "https://idealista7.p.rapidapi.com/listcommercialproperties?order=relevance&operation=sale&locationId=0-EU-ES-28-07-001-079&maxItems=40&locationName=Madrid&numPage=1&location=es&locale=es";

    try {
        const fotoRes = await fetch(fUrl, { headers: { 'x-rapidapi-host': 'fotocasa1.p.rapidapi.com', 'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18' } }).then(r=>r.json());
        console.log('--- FOTOCASA ROOT KEYS ---');
        const fItem = fotoRes.items[0];
        console.log(Object.keys(fItem));
        console.log('FOTOCASA STRINGS:');
        for (const [k,v] of Object.entries(fItem)) {
            if (typeof v === 'string') console.log(k, v);
            if (k === 'date' || k === 'detail' || k === 'uris') console.log(k, JSON.stringify(v));
        }

        const idRes = await fetch(iUrl, { headers: { 'x-rapidapi-host': 'idealista7.p.rapidapi.com', 'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18' } }).then(r=>r.json());
        console.log('\n--- IDEALISTA ROOT KEYS ---');
        const iItem = idRes.elementList ? idRes.elementList[0] : (idRes.items ? idRes.items[0] : null);
        console.log(Object.keys(iItem));
        console.log('IDEALISTA STRINGS:');
        for (const [k,v] of Object.entries(iItem)) {
            if (typeof v === 'string') console.log(k, v);
            if (k === 'url') console.log('LINK:', v);
        }

    } catch (e) { console.error(e); }
}
run();
