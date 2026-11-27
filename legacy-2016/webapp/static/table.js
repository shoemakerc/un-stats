/*
    table.js
    Ian Kapelke, Chris Shoemaker, Joyce Domogalla

    javascript file for table.html
 */

<<<<<<< HEAD
<<<<<<< HEAD
 function onSubmitButton() {
   var countryNameElement = document.getElementById('name');
   var url = 'search/' + countryNameElement.value;
   window.location.href = "http://thacker.mathcs.carleton.edu:5120/" + url;
 }

 function onKeyPress(keyEvent) {
   if (keyEvent.keyCode == 13) {
     onSubmitButton();
   }
 }
 
=======
=======
//search function available on every page
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onSubmitButton() {
  var countryNameElement = document.getElementById('name');
  var country_name = countryNameElement.value;

  var url = 'search/' + country_name;
  window.location.href = "../" + url;
}

<<<<<<< HEAD
>>>>>>> 1b9341c5522652e9423b2c098456007057c9b2f5
//Controls the response to the dropdown menu
=======
//catches enter key user input and calls search function
function onKeyPress(keyEvent) {
  if (keyEvent.keyCode == 13) {
    onSubmitButton();
  }
}

//returns appropriate table based on selected value of dropdown menu
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onChange() {
    var dropdownElement = document.getElementById("dropdown");
    var order = dropdownElement.options[dropdownElement.selectedIndex].value;
    switch (order) {
        case "Alphabetically":
            var url = '/stats/countries/';
            xmlHttpRequest = new XMLHttpRequest();
            xmlHttpRequest.open('get', url);
            break;
        case "Highest Percentage of Emissions":
            var url = '/stats/byEmissions/';
            xmlHttpRequest = new XMLHttpRequest();
            xmlHttpRequest.open('get', url);
            break;
        case "Highest Percentage of Renewable Energy":
            var url = '/stats/byRenewable/';
            xmlHttpRequest = new XMLHttpRequest();
            xmlHttpRequest.open('get', url);
            break;
        case "Highest Percentage of Energy Consumed":
            var url = '/stats/byEnergy/';
            xmlHttpRequest = new XMLHttpRequest();
            xmlHttpRequest.open('get', url);
            break;
    }
    xmlHttpRequest.onreadystatechange = function() {
        if (xmlHttpRequest.readyState == 4 && xmlHttpRequest.status == 200) {
            tableCallback(xmlHttpRequest.responseText);
        }
    };
    xmlHttpRequest.send(null);
}

//puts the results in table.html
function tableCallback(responseText) {
    var list = JSON.parse(responseText);
    var name = "Country";
    var emissions = "CO2 Emissions (mio. tonnes)";
    var energy = "Energy Supply (petajoules)";
    var renewable = "Percent Renewable";
    name = name.bold();
    emissions = emissions.bold();
    energy = energy.bold();
    renewable = renewable.bold();
    var tableBody = '<tr><td>'
                    +name+'</td><td>'
                    +emissions+'</td><td>'
                    +energy+'</td><td>'
                    +renewable+'</td></tr>';
    
    for (i = 0; i < list.length; i++){
        tableBody += '<tr><td>'+list[i]['country_name']
                    +'</td><td>'+list[i]['CO2_emissions']
                    +'</td><td>'+list[i]['energy_supply']
                    +'</td><td>'+list[i]['percent_renewable']
                    +'</td></tr>';
    }
    var resultsTableElement = document.getElementById('results_table');
    resultsTableElement.innerHTML = tableBody;
}
