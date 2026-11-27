/*
    compare.js
    Ian Kapelke, Chris Shoemaker, Joyce Domogalla

    javascript for compare.html
 */

//search function available on every page
function onSubmitButton() {
  var countryNameElement = document.getElementById('name');
  var country_name = countryNameElement.value;
  country_name = country_name.replace(/ /g, "+");

  var url = 'search/' + country_name;
  window.location.href = "../" + url;
}

<<<<<<< HEAD
=======
//catches enter key input and calls search function
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onKeyPress(keyEvent) {
  if (keyEvent.keyCode == 13) {
    onSubmitButton();
  }
<<<<<<< HEAD
}

//Creates the default tables
function onLoad(){
    var tableElement = document.getElementById('table');
    var tableBody = '<tr><td>country</td><td>CO2 emissions (mio. tonnes)</td><td>energy supply (petajoules)</td><td>percent renewable</td></tr>';

    tableBody += '<tr><td>'+'xxxxxx'+'</td>';
    tableBody += '<td>'+'xxxxxx'+'</td>';
    tableBody += '<td>'+'xxxxxx'+'</td>';
    tableBody += '<td>'+'xxxxxx'+'</td></tr>';

    tableBody += '<tr><td>'+'xxxxxx'+'</td>';
    tableBody += '<td>'+'xxxxxx'+'</td>';
    tableBody += '<td>'+'xxxxxx'+'</td>';
    tableBody += '<td>'+'xxxxxx'+'</td></tr>';

    tableElement.innerHTML = tableBody;
=======
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
}

//Queries the database for necessary information based on selected dropdown value
function onChange() {

    var url = '/stats/countries/';
    xmlHttpRequest = new XMLHttpRequest();
    xmlHttpRequest.open('get', url);

    xmlHttpRequest.onreadystatechange = function() {
            if (xmlHttpRequest.readyState == 4 && xmlHttpRequest.status == 200) {
                onChangeCallback(xmlHttpRequest.responseText);
            }
        };
    xmlHttpRequest.send(null);
}

//Calls database for necessary data and creates tables
function onChangeCallback(responseText){
    var countries_dict_list = JSON.parse(responseText);

    var dropdownElement1 = document.getElementById('dropdown1');
    var country1_name = dropdownElement1.options[dropdownElement1.selectedIndex].value;

    var dropdownElement2 = document.getElementById('dropdown2');
    var country2_name = dropdownElement2.options[dropdownElement2.selectedIndex].value;

    for (i = 0; i < countries_dict_list.length; i++){
        if (countries_dict_list[i]['country_name'] == country1_name){
            var country1_dict = countries_dict_list[i];
        }
        if (countries_dict_list[i]['country_name'] == country2_name){
            var country2_dict = countries_dict_list[i];
        }
    }
    var tableElement = document.getElementById('table');
    var name = "Country";
    var emissions = "CO2 Emissions (mio. tonnes)";
    var energy = "Energy Supply (petajoules)";
    var renewable = "Percent Renewable";
    name = name.bold();
    emissions = emissions.bold();
    energy = energy.bold();
    renewable = renewable.bold();
    var tableBody = '<tr><td>'+name+'</td><td>'+emissions+'</td><td>'+energy+'</td><td>'+renewable+'</td></tr>';

    tableBody += '<tr><td>'+country1_dict['country_name']+'</td>';
    tableBody += '<td>'+country1_dict['CO2_emissions']+'</td>';
    tableBody += '<td>'+country1_dict['energy_supply']+'</td>';
    tableBody += '<td>'+country1_dict['percent_renewable']+' %</td></tr>';

    tableBody += '<tr><td>'+country2_dict['country_name']+'</td>';
    tableBody += '<td>'+country2_dict['CO2_emissions']+'</td>';
    tableBody += '<td>'+country2_dict['energy_supply']+'</td>';
    tableBody += '<td>'+country2_dict['percent_renewable']+' %</td></tr>';

    tableElement.innerHTML = tableBody;
}
