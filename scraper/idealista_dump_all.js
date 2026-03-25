import dotenv from 'dotenv';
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

        console.log('--- ALL DISTINCT KEYS IN IDEALISTA ITEMS ---');
        console.log(JSON.stringify(Array.from(allKeys).sort(), null, 2));

        console.log('\n--- LOOKING FOR DATE/TIME FIELDS IN ROOT ---');
        const candidateKeys = Array.from(allKeys).filter(k => k.toLowerCase().includes('date') || k.toLowerCase().includes('time') || k.toLowerCase().includes('update') || k.toLowerCase().includes('publish'));
        console.log('Candidate Keys:', candidateKeys);

        items.forEach((item, index) => {
            if (index < 3) { // just check a couple
                console.log(`\nItem ${index} Candidates:`);
                candidateKeys.forEach(ck => {
                    console.log(`  ${ck}:`, item[ck]);
                });
            }
        });

    } catch (e) {
        console.error(e);
    }
}
run();
