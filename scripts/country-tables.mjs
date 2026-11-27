/*
 * Hand-kept lookup tables for scripts/build-data.mjs. The build prints
 * anything these don't cover, so gaps show up when the data is refreshed.
 */

/** ISO 3166-1 alpha-3 codes by region. */
export const REGIONS = {
  Africa: `DZA AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COG COD CIV DJI EGY GNQ ERI SWZ ETH GAB GMB GHA GIN GNB KEN
    LSO LBR LBY MDG MWI MLI MRT MUS MYT MAR MOZ NAM NER NGA REU RWA SHN STP SEN SYC SLE SOM ZAF SSD SDN TZA TGO TUN
    UGA ESH ZMB ZWE`.split(/\s+/),
  Asia: `AFG ARM AZE BHR BGD BTN BRN KHM CHN CYP GEO HKG IND IDN IRN IRQ ISR JPN JOR KAZ KWT KGZ LAO LBN MAC MYS MDV
    MNG MMR NPL PRK OMN PAK PSE PHL QAT SAU SGP KOR LKA SYR TWN TJK THA TLS TUR TKM ARE UZB VNM YEM`.split(/\s+/),
  Europe: `ALB AND AUT BLR BEL BIH BGR HRV CZE DNK EST FRO FIN FRA DEU GIB GRC GGY HUN ISL IRL IMN ITA JEY LVA LIE
    LTU LUX MLT MDA MCO MNE NLD MKD NOR POL PRT ROU RUS SMR SRB SVK SVN ESP SWE CHE UKR GBR VAT`.split(/\s+/),
  "North America": `AIA ATG ABW BHS BRB BLZ BMU BES VGB CAN CYM CRI CUB CUW DMA DOM SLV GRL GRD GLP GTM HTI HND JAM
    MTQ MEX MSR ANT NIC PAN PRI BLM KNA LCA MAF SPM VCT SXM TTO TCA USA VIR`.split(/\s+/),
  "South America": `ARG BOL BRA CHL COL ECU FLK GUF GUY PRY PER SUR URY VEN`.split(/\s+/),
  Oceania: `ASM AUS CXR COK FJI PYF GUM KIR MHL FSM NRU NCL NZL NIU MNP PLW PNG WSM SLB TKL TON TUV VUT WLF`.split(/\s+/),
  Antarctica: `ATA`.split(/\s+/),
};

/** Shorter display names than OWID's, where theirs run long. */
export const SHORT_NAMES = {
  COD: "DR Congo",
  COG: "Congo",
  BES: "Bonaire, Sint Eustatius and Saba",
  FSM: "Micronesia",
};

/**
 * world-atlas outline name -> ISO code, where the names don't match OWID's.
 * null means "leave off the map's data on purpose".
 */
export const MAP_NAME_TO_ISO = {
  "W. Sahara": "ESH",
  "United States of America": "USA",
  "Dem. Rep. Congo": "COD",
  "Dominican Rep.": "DOM",
  "Falkland Is.": "FLK",
  "Fr. S. Antarctic Lands": null,
  "Timor-Leste": "TLS",
  "Côte d'Ivoire": "CIV",
  "Central African Rep.": "CAF",
  "Eq. Guinea": "GNQ",
  eSwatini: "SWZ",
  "Solomon Is.": "SLB",
  "Bosnia and Herz.": "BIH",
  Macedonia: "MKD",
  "S. Sudan": "SSD",
  "N. Cyprus": null,
  Somaliland: null,
  Kosovo: null,
  Antarctica: null,
  Czechia: "CZE",
  Palestine: "PSE",
  Myanmar: "MMR",
  Turkey: "TUR",
  "Cabo Verde": "CPV",
};

/** Names as the UN tables spelled them in 2016 -> ISO code. */
export const LEGACY_NAME_TO_ISO = {
  "Bolivia (Plurinational State of)": "BOL",
  "Brunei Darussalam": "BRN",
  "Cabo Verde": "CPV",
  "China, Hong Kong Special Administrative Region": "HKG",
  "China, Macao Special Administrative Region": "MAC",
  "Faeroe Islands": "FRO",
  "Wallis and Futuna Islands": "WLF",
  "Czech Republic": "CZE",
  "Democratic People's Republic of Korea": "PRK",
  "Democratic Republic of the Congo": "COD",
  "Falkland Islands (Malvinas)": "FLK",
  "Iran (Islamic Republic of)": "IRN",
  "Lao People's Democratic Republic": "LAO",
  "Micronesia (Federated States of)": "FSM",
  "Republic of Korea": "KOR",
  "Korea, Republic of": "KOR",
  "Korea, Democratic People's Republic of": "PRK",
  "Micronesia, Federated States of": "FSM",
  "Republic of Moldova": "MDA",
  "Russian Federation": "RUS",
  "State of Palestine": "PSE",
  Swaziland: "SWZ",
  "Syrian Arab Republic": "SYR",
  "The former Yugoslav Republic of Macedonia": "MKD",
  "Timor-Leste": "TLS",
  Turkey: "TUR",
  "United Kingdom of Great Britain and Northern Ireland": "GBR",
  "United Republic of Tanzania": "TZA",
  "United States of America": "USA",
  "Venezuela (Bolivarian Republic of)": "VEN",
  "Viet Nam": "VNM",
};
