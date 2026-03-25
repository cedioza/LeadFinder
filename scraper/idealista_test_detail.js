import dotenv from 'dotenv';
dotenv.config();

async function run() {
    // Guessing detail endpoint based on common RapidAPI patterns
    const endpoints = [
        'getpropertydetail',
        'getproperty',
        'propertydetail',
        'getdetail'
    ];

    const propertyCode = '110314661'; // Use one from previous list

    for (const endpoint of endpoints) {
        const url = `https://idealista7.p.rapidapi.com/${endpoint}?propertyCode=${propertyCode}`;
        console.log(`Testing: ${url}`);
        try {
            const res = await fetch(url, {
                headers: {
                    'x-rapidapi-host': 'idealista7.p.rapidapi.com',
                    'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18'
                }
            });
            console.log(`Endpoint: ${endpoint} - Status: ${res.status}`);
            if (res.status === 200) {
                const data = await res.json();
                console.log(`--- SUCCESS ${endpoint} ---`);
                console.log(Object.keys(data));
                console.log(JSON.stringify(data).substring(0, 500));
                break; // Stop if found
            }
        } catch (e) {
            console.log(`Error on ${endpoint}:`, e.message);
        }
    }
}
run();
