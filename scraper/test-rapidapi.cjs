var request = require('request');
var options = {
    'method': 'GET',
    'url': 'https://fotocasa1.p.rapidapi.com/listproperties?locationId=724,19,46,0,0,0,0,0,0&propertyType=Homes&operation=sale&pageNumber=2&latitude=39.4699&longitude=-0.3763&sorting=scoring',
    'headers': {
        'x-rapidapi-host': 'fotocasa1.p.rapidapi.com',
        'x-rapidapi-key': '38171e55bamshdf10d5dc9af8de5p198d7fjsn28d311c58a18'
    }
};
request(options, function (error, response) {
    if (error) throw new Error(error);
    console.log(response.statusCode);
    console.log(response.body);
});
