/*
    graph.js
    Ian Kapelke, Chris Shoemaker, Joyce Domogalla

    javascript file for graph.html
 */

//search function available from every page
function onSubmitButton() {
  var countryNameElement = document.getElementById('name');
  var url = 'search/' + countryNameElement.value;
  window.location.href = "../" + url;
}

<<<<<<< HEAD
=======
//catches enter button user input and calls search function
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onKeyPress(keyEvent) {
  if (keyEvent.keyCode == 13) {
    onSubmitButton();
  }
}

<<<<<<< HEAD
//Send http request to get data
=======
//Query db to get all relevant data on all countries
>>>>>>> 9c0f7bfaefd65c6dfac0733f588202aea20d1f21
function onChange(){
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

//Makes new graph with data, length of bar is ratio of data value / max value
function onChangeCallback(responseText){
    var countries_dict_list = JSON.parse(responseText);
    var dropdownElement = document.getElementById('dropdown');
    var graph_type = dropdownElement.options[dropdownElement.selectedIndex].value;

    var max_width = 1000.0;
    var max_emissions = 9019.52;
    var max_energy = 127191.0;
    var max_percentage = 100.0;

    var tableBody = '';
    for (i = 0; i < countries_dict_list.length; i++){
        tableBody += '<tr><td>'+countries_dict_list[i]['country_name'].bold()+'</td>';

        switch (graph_type) {
            case 'CO2 Emissions (mio. tonnes)':
                tableBody += '<td>'+ countries_dict_list[i]['CO2_emissions'] + '</td>';
                var ratio = countries_dict_list[i]['CO2_emissions'] / max_emissions;
                var width = ratio * max_width;
                if (width < 2){
                    width = 2;
                }
                tableBody += '<td><img src="../static/green.png" height="12" alt="320" width="'+width+'"/></td>';
                break;

            case 'Percent Renewable Energy':
                tableBody += '<td>' + countries_dict_list[i]['percent_renewable'] + '</td>';
                var ratio = countries_dict_list[i]['percent_renewable'] / max_percentage;
                var width = ratio * max_width;
                if (width < 2){
                    width = 2;
                }
                tableBody += '<td><img src="../static/green.png" height="12" alt="320" width="'+width+'"/></td>';
                break;

            case 'Energy Supply (petajoules)':
                tableBody += '<td>' + countries_dict_list[i]['energy_supply'] + '</td>';
                var ratio = countries_dict_list[i]['energy_supply'] / max_energy;
                var width = ratio * max_width;
                if (width < 2){
                    width = 2;
                }
                tableBody += '<td><img src="../static/green.png" height="12" alt="320" width="'+width+'"/></td>';
                break;
        }
        tableBody += '</tr>';
    }
    var graphTableElement = document.getElementById('graph_table');
    graphTableElement.innerHTML = tableBody;
}
