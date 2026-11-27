/*
    search.js
    Ian Kapelke, Chris Shoemaker, Joyce Domogalla

    javascript file for search.html
 */

//search function available on every page
function onSubmitButton() {
    var countryNameElement = document.getElementById('name');
    var url = countryNameElement.value;
    window.location.href = 'http://thacker.mathcs.carleton.edu:5120/search/' + url;
 }

<<<<<<< HEAD
 function onKeyPress(keyEvent) {
   if (keyEvent.keyCode == 13) {
     onSubmitButton();
   }
 }

//Send http request for data and call on next function
=======
//catches enter key user input and calls search function
function onKeyPress(keyEvent) {
  if (keyEvent.keyCode == 13) {
    onSubmitButton();
  }
}

//query db to get all data on one country by name
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onLoad(country_name) {
    var url = '/stats/' + country_name + '/';
    xmlHttpRequest = new XMLHttpRequest();
    xmlHttpRequest.open('get', url);

    xmlHttpRequest.onreadystatechange = function() {
            if (xmlHttpRequest.readyState == 4 && xmlHttpRequest.status == 200) {
                onLoadCallback(xmlHttpRequest.responseText, country_name);
            }
        };
    xmlHttpRequest.send(null);
}

//Formats and returns the data to the HTML Template
function onLoadCallback(responseText, country_name) {
    var messageElement = document.getElementById('message');
    if (responseText == "[]"){
        messageElement.innerHTML = '"'+country_name+'"'+' did not match any\
                                    countries, check spelling and try again.';
    }
    else{
        var countryDict = JSON.parse(responseText);
        var country = 'Country: ' + countryDict['country_name'];
        var CO2 = 'CO2 Emissions: ' + countryDict['CO2_emissions'] + ' (mio. tonnes)';
        var energy = 'Energy Supply: ' + countryDict['energy_supply'] + ' petajoules';
        var percent = 'Percent Renewable: ' + countryDict['percent_renewable'] + ' %';

        var countryElement = document.getElementById('country');
        var CO2Element = document.getElementById('CO2');
        var energyElement = document.getElementById('energy');
        var percentElement = document.getElementById('percent');

        countryElement.innerHTML = country;
        CO2Element.innerHTML = CO2;
        energyElement.innerHTML = energy;
        percentElement.innerHTML = percent;
    }
}
