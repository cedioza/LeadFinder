import dotenv from 'dotenv';
dotenv.config();

async function testFotocasaKeys() {
    const url = "https://fotocasa1.p.rapidapi.com/listproperties?locationId=724,19,46,0,0,0,0,0,0&propertyType=Homes&operation=sale&pageNumber=1&latitude=39.4699&longitude=-0.3763&sorting=scoring";
    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-host': 'fotocasa1.p.rapidapi.com',
            'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18'
        }
    };

    try {
        const response = await fetch(url, options);
        const data = await response.json();
        const items = data.items || [];
        if (items.length > 0) {
            console.log('Fotocasa item structure snippet:\n', JSON.stringify(items[0], null, 2).substring(0, 5000));
        } else {
            console.log('No elements found.');
        }
    } catch (e) {
        console.error(e);
    }
}

testFotocasaKeys();
