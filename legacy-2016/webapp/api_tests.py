'''
api_tests.py
Joyce Domogalla, Chris Shoemaker, Ian Kapelke
Unit tests for our to-be-implemented UN Stats API
For phase 2 due 4/25/16
'''
import api
import unittest
import json

class UnStatsApiTester(unittest.TestCase):

    #setup method runs each api request function and stores their return values as class variables
    def setUp(self):
        self.countriesList = json.loads(api.getAllCountries())
        self.singleCountry = json.loads(api.getOneCountry('Afghanistan'))
        self.emissionsData = json.loads(api.getEmissionsData())
        self.energyData = json.loads(api.getEnergyData())

    def tearDown(self):
        pass

    #asserts calling getAllCountries() with argument raises exception 
    def testAllCountriesQueryBadParams(self):
        self.assertRaises(TypeError, api.getAllCountries, 'Afghanistan')

    #asserts getAllCountries() returns a list  
    def testAllCountriesQueryReturnType(self):
        self.assertTrue(isinstance(self.countriesList, list))

    #asserts the list getAllCountries() returns is a list of dictionaries
    def testAllCountriesQueryReturnList(self):
        dictionary_list = self.countriesList
        for dictionary in dictionary_list:
            self.assertTrue(isinstance(dictionary, dict))

    #asserts the dictionaries have 4 keys
    def testAllCountriesQueryReturnDictionaries(self):
        dictionary_list = self.countriesList
        for dictionary in dictionary_list:
            self.assertEqual(len(dictionary.keys()), 4)

    #asserts the keys are correct
    def testAllCountriesQueryReturnDictionariesKeys(self):
        dictionary_list = self.countriesList
        for dictionary in dictionary_list:
            keys = sorted(dictionary.keys())
            self.assertEqual(keys, ['CO2_emissions','country_name',
            'energy_supply', 'percent_renewable'])

    # asserts the values of dictionaries are of the right type
    def testAllCountriesQueryReturnDictionariesValues(self):
        dictionary_list = self.countriesList
        for dictionary in dictionary_list:
            self.assertTrue(isinstance(dictionary['country_name'], str))
            self.assertTrue(isinstance(dictionary['CO2_emissions'], float))
            self.assertTrue(isinstance(dictionary['energy_supply'], int))
            self.assertTrue(isinstance(dictionary['percent_renewable'], float))

    #asserts calling getOneCountry() without country_name argument raises exception
    def testSingleCountryQueryNoParams(self):
        self.assertRaises(TypeError, api.getOneCountry)

    # asserts if getSingleCountry() gets passed a bad string it returns an empty list
    def testSingleCountryQueryBadParams(self):
        self.assertEqual(json.loads(api.getOneCountry('not a country')),[])

    #tests typical case
    def testSingleCountryQueryTypicalCase(self):
        self.assertEqual(json.loads(api.getOneCountry('Afghanistan')),
        {'country_name':'Afghanistan', 'CO2_emissions':12.25,
        'energy_supply':321, 'percent_renewable':78.67})

    # tests to make sure the returned item is a dictionary and not a list
    def testSingleCountryQueryReturnType(self):
        self.assertTrue(isinstance(self.singleCountry, dict))

    #asserts returned dictionary has 4 keys
    def testSingleCountriesQueryReturnDictionary(self):
        dictionary_list = self.singleCountry
        self.assertEqual(len(dictionary_list.keys()), 4)

    #asserts keys are correct
    def testSingleCountryQueryReturnDictionariesKeys(self):
        dictionary_list = self.singleCountry
        keys = sorted(dictionary_list.keys())
        self.assertEqual(keys, ['CO2_emissions','country_name',
            'energy_supply', 'percent_renewable'])

    # tests to make sure values of dictionaries are of the right type
    def testSingleCountryQueryReturnDictionariesValues(self):
        dictionary_list = self.singleCountry
        self.assertTrue(isinstance(dictionary_list['country_name'], str))
        self.assertTrue(isinstance(dictionary_list['CO2_emissions'], float))
        self.assertTrue(isinstance(dictionary_list['energy_supply'], int))
        self.assertTrue(isinstance(dictionary_list['percent_renewable'], float))

    #asserts calling getEmissionsData() with argument raises exception
    def testEmissionsQueryBadParams(self):
        self.assertRaises(TypeError, api.getEmissionsData, 'Afghanistan')

    #asserts getEmissions() returns list
    def testEmissionsQueryReturnType(self):
        self.assertTrue(isinstance(self.emissionsData, list))

    # tests to make sure that the list is a list of dictionaries
    def testEmissionsQueryReturnList(self):
        dictionary_list = self.emissionsData
        for dictionary in dictionary_list:
            self.assertTrue(isinstance(dictionary, dict))

    #tests dictionaries have 2 keys
    def testEmissionsQueryReturnDictionaries(self):
        dictionary_list = self.emissionsData
        for dictionary in dictionary_list:
            self.assertEqual(len(dictionary.keys()), 2)

    # tests to make sure values of dictionaries are of the right type
    def testEmissionsQueryReturnDictionariesKeys(self):
        dictionary_list = self.emissionsData
        for dictionary in dictionary_list:
            keys = sorted(dictionary.keys())
            self.assertEqual(keys, ['CO2_emissions','country_name'])

    #asserts that dictionary values are proper types
    def testEmissionsQueryReturnDictionariesValues(self):
        dictionary_list = self.emissionsData
        for dictionary in dictionary_list:
            self.assertTrue(isinstance(dictionary['country_name'], str))
            self.assertTrue(isinstance(dictionary['CO2_emissions'], float))

    #asserts calling getEnergyData() with argument raises exception
    def testEnergyQueryBadParams(self):
        self.assertRaises(TypeError, api.getEnergyData, 'Afghanistan')

    #asserts getEnergyData() returns list
    def testEnergyQueryReturnType(self):
        self.assertTrue(isinstance(self.energyData, list))

    # tests to make sure the list is a list of dictionaries
    def testEnergyQueryReturnList(self):
        dictionary_list = self.energyData
        for dictionary in dictionary_list:
            self.assertTrue(isinstance(dictionary, dict))

    #asserts dictionaries have 3 keys
    def testEnergyQueryReturnDictionaries(self):
        dictionary_list = self.energyData
        for dictionary in dictionary_list:
            self.assertEqual(len(dictionary.keys()), 3)

    #asserts keys are correct
    def testEnergyQueryReturnDictionariesKeys(self):
        dictionary_list = self.energyData
        for dictionary in dictionary_list:
            keys = sorted(dictionary.keys())
            self.assertEqual(keys, ['country_name',
            'energy_supply', 'percent_renewable'])

    # test to make sure values of dictionaries are of the right type 
    def testEnergyQueryReturnDictionariesValues(self):
        dictionary_list = self.energyData
        for dictionary in dictionary_list:
            self.assertTrue(isinstance(dictionary['country_name'], str))
            self.assertTrue(isinstance(dictionary['energy_supply'], int))
            self.assertTrue(isinstance(dictionary['percent_renewable'], float))


if __name__ == '__main__':
    unittest.main()
