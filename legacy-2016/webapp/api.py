'''
    api.py
    Joyce Domogalla, Chris Shoemaker, Ian Kapelke
    An API that pulls certain environmental data for all countries.
    This data comes from the United Nations Database.
    For phase 3 due 4/28/16
'''

import psycopg2
import flask
import json
import operator

app = flask.Flask(__name__, 
                  static_folder='static', 
                  template_folder='templates')
    
def fetch_all_rows(query):
    '''Returns list of rows from stats table specified by query,
    bad query returns empty list'''
    try:
        connection = psycopg2.connect(database='kapelkei', 
                                      user='kapelkei', 
                                      password='REDACTED')
    except Exception as e:
        print(e)
        exit()

    rows = []
    try:
        cursor = connection.cursor()
        cursor.execute(query)
        rows = cursor.fetchall()
    except Exception as e:
        print(e)

    connection.close()
    return rows

@app.errorhandler(404)
def badUrlHandler(e):
    '''Returns invalid URL message for bad urls, displays list of valid URLs to user'''
    
    return 'INVALID URL, valid URL extensions are: /, /compare/, /graph/,\
     /table/, /search/(capitalized_country_name)/'

@app.route('/') 
def getMainPage():
    '''renders homepage with no arguments'''
    return flask.render_template('homepage.html')

@app.route('/compare/')
def getComparePage():
    '''renders compare page with no arguments'''
    return flask.render_template('compare.html')

@app.route('/tables/')
def getTablesPage():
    '''renders table page with no arguments'''
    return flask.render_template('table.html')

@app.route('/graph/')
def getGraphPage():
    '''renders graph page with no arguments'''
    return flask.render_template('graph.html')

@app.route('/search/<country_name>/')
def getSearchPage(country_name):
    '''renders search results page with country_name arguments, handles spaces and
    cases in search string, maps some expected search strings to tricky country names'''

    country_name = country_name.replace('+', ' ')
    country_name = country_name.title()
    country_name = country_name.replace('Of', 'of')
    country_name = country_name.replace('And', 'and')

    if (country_name == 'Us' or country_name == 'United States'):
        country_name = 'United States of America'

    elif (country_name == 'Uk' or country_name == 'United Kingdom'):
        country_name = 'United Kingdom of Great Britain and Northern Ireland'
    
    elif (country_name == 'Bolivia'):
        country_name ='Bolivia (Plurinational State of)'
    
    elif (country_name == 'Virgin Islands'):
        country_name ='British Virgin Islands'

    elif (country_name == 'Hong Kong'):
        country_name = 'China, Hong Kong Special Administrative Region'

    elif (country_name == 'Macao'):
        country_name = 'China, Macao Special Administrative Region'

    elif (country_name == 'North Korea'):
        country_name = 'Democratic People\'s Republic of Korea'

    elif (country_name == 'Congo'):
        country_name = 'Democratic Republic of the Congo'

    elif (country_name == 'Falkland Islands'):
        country_name = 'Falkland Islands (Malvinas)'

    elif (country_name == 'Iran'):
        country_name = 'Iran (Islamic Republic of)'

    elif (country_name == 'Laos'):
        country_name = 'Lao People\'s Democratic Republic'

    elif (country_name == 'Micronesia'):
        country_name = 'Micronesia (Federated States of)'

    elif (country_name == 'South Korea'):
        country_name = 'Republic of Korea'

    elif (country_name == 'Moldova'):
        country_name = 'Republic of Moldova'

    elif (country_name == 'Russia'):
        country_name = 'Russian Federation'

    elif (country_name == 'Palestine'):
        country_name = 'State of Palestine'

    elif (country_name == 'Syria'):
        country_name = 'Syrian Arab Republic'

    elif (country_name == 'Macedonia'):
        country_name = 'The former Yugoslav Republic of Macedonia'

    elif (country_name == 'Tanzania'):
        country_name = 'United Republic of Tanzania'

    elif (country_name == 'Venezuela'):
        country_name = 'Venezuela (Bolivarian Republic of)'

    elif (country_name == 'Vietnam'):
        country_name = 'Viet Nam'

    return flask.render_template('search.html', args=country_name)

@app.route('/stats/')
def getAllData():
    '''Gets all relevant data from stats table'''
    query = 'SELECT country_name, CO2_emissions, energy_supply, \
             percent_renewable FROM stats ORDER BY country_name'
    
    allData= []
    for dataRow in fetch_all_rows(query):
        newEntry= dict([('country_name', dataRow[0]),
                        ('CO2_emissions', dataRow[1]),
                        ('energy_supply',dataRow[2]),
                        ('percent_renewable',dataRow[3])])
        allData.append(newEntry)
    return allData

@app.route('/stats/countries/')
def byAlphabet():
    '''Returns all data in alphabetical order'''
    allData = getAllData()
    return json.dumps(allData)
        

@app.route('/stats/byEmissions/')
def byEmissions():
    '''Returns all data in order of highest CO2 Emissions'''
    allData = getAllData()
    allData.sort(key=operator.itemgetter('CO2_emissions'), 
                 reverse=True)
    return json.dumps(allData)

@app.route('/stats/byEnergy/')
def byEnergySupply():
    '''Returns all data in order of highest amounts of energy supply'''
    allData = getAllData()
    allData.sort(key=operator.itemgetter('energy_supply'), 
                 reverse=True)
    return json.dumps(allData)

@app.route('/stats/byRenewable/')
def byRenewable():
    '''Returns all data in order of highest percentage of renewable energy production'''
    allData = getAllData()
    allData.sort(key=operator.itemgetter('percent_renewable'), 
                 reverse=True)
    return json.dumps(allData)

@app.route('/stats/<country_name>/')
def getOneCountry(country_name):
    '''Gets all relevant data for one country from stats table'''
    query = 'SELECT country_name, CO2_emissions, energy_supply, \
             percent_renewable FROM stats WHERE country_name = \
             \'' + country_name + '\''
    
    dataRow = fetch_all_rows(query)
    if(dataRow == []):
        return json.dumps(dataRow)
    
    oneCountry = dict([('country_name', dataRow[0][0]),
                       ('CO2_emissions', dataRow[0][1]),
                       ('energy_supply',dataRow[0][2]),
                       ('percent_renewable',dataRow[0][3])])
    return json.dumps(oneCountry)

@app.route('/stats/emissions/')
def getEmissionsData():
    '''Returns all countries' CO2 Emissions data'''
    query = 'SELECT country_name, CO2_emissions, energy_supply, \
             percent_renewable FROM stats ORDER BY country_name'
    allData=[]

    for dataRow in fetch_all_rows(query):
        newEntry= dict([('country_name', dataRow[0]),
                        ('CO2_emissions', dataRow[1])])
        allData.append(newEntry)
    return json.dumps(allData)

@app.route('/stats/energySupply/')
def getEnergySupplyData():
    '''Returns all countries' energy supply data'''
    query = 'SELECT country_name, CO2_emissions, energy_supply, \
             percent_renewable FROM stats ORDER BY country_name'
    allData=[]

    for dataRow in fetch_all_rows(query):
        newEntry= dict([('country_name', dataRow[0]),
                        ('energy_supply', dataRow[2])])
        allData.append(newEntry)
    return json.dumps(allData)

@app.route('/stats/energyRenewable/')
def getEnergyRenewableData():
    '''Returns all countries' percent renewable energy data'''
    query = 'SELECT country_name, CO2_emissions, energy_supply, \
             percent_renewable FROM stats ORDER BY country_name'
    allData=[]

    for dataRow in fetch_all_rows(query):
        newEntry= dict([('country_name', dataRow[0]),
                        ('percent_renewable', dataRow[3])])
        allData.append(newEntry)
    return json.dumps(allData)

if __name__ == '__main__':
    app.run(host='thacker.mathcs.carleton.edu', port=5120)
