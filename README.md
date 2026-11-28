# UN Stats

CO₂ emissions, energy use, renewable electricity, forests and protected areas for every country, 1990 to now:
**[shoemakerc.github.io/un-stats](https://shoemakerc.github.io/un-stats/)**

It started in 2016 as "UN Environmental Statistics", a Flask and PostgreSQL web app that Joyce Domogalla, Ian Kapelke and I wrote for CS 257: Software Design at Carleton. This is a rebuild for the web with current data and the features that app planned but never got.

- **Map:** a world map of any measure in any year since 1990. Click a country for its page.
- **Country pages:** the latest figures, where the country ranks, and a trend line for each measure.
- **Rankings:** every country as a bar, filtered by region, total or per person.
- **Compare:** up to five countries on one chart. The selection is in the address bar, so the link is the comparison.
- **Since 2016:** the UN figures the original app was built from, beside today's.
- **Search:** forgives spelling and knows other names ("UK", "Ivory Coast", "Burma").
- **JSON:** the same numbers as plain files at `/un-stats/api/countries.json` and `/un-stats/api/countries/FRA.json`.

No accounts, no server. It's a companion to [shoemakerc.github.io](https://github.com/shoemakerc/shoemakerc.github.io) and borrows that site's look.

## Development

```bash
npm install
npm run dev     # http://localhost:3000/un-stats/
npm test        # unit tests for the series helpers and the search (Vitest)
npm run lint
npm run build   # static export to out/
```

The app is served at `/un-stats/`, so `basePath` is set in `next.config.ts`. Locally, open `/un-stats/` rather than `/`.

## Data

Figures come from Our World in Data's [CO₂](https://github.com/owid/co2-data) and [energy](https://github.com/owid/energy-data) datasets (CC BY), which draw on the Global Carbon Project, the Energy Institute and Ember.

To refresh them, download the two CSVs into `data/raw/` (not committed) and rebuild:

```bash
curl -o data/raw/owid-co2-data.csv https://owid-public.owid.io/data/co2/owid-co2-data.csv
curl -o data/raw/owid-energy-data.csv https://owid-public.owid.io/data/energy/owid-energy-data.csv
npm run data
```

Forest and protected-area figures come from the [World Bank](https://data.worldbank.org/) (CC BY), which takes them from the FAO and the World Database on Protected Areas. Its API turns away scripts, so open each link in a browser and save the page into `data/raw/` under any name ending in `.json`:

- [forest area, km²](https://api.worldbank.org/v2/country/all/indicator/AG.LND.FRST.K2?format=json&per_page=20000&date=1990:2030)
- [forest, share of land](https://api.worldbank.org/v2/country/all/indicator/AG.LND.FRST.ZS?format=json&per_page=20000&date=1990:2030)
- [protected land](https://api.worldbank.org/v2/country/all/indicator/ER.LND.PTLD.ZS?format=json&per_page=20000&date=1990:2030)
- [protected sea](https://api.worldbank.org/v2/country/all/indicator/ER.MRN.PTMR.ZS?format=json&per_page=20000&date=1990:2030)
- [protected land and sea](https://api.worldbank.org/v2/country/all/indicator/ER.PTD.TOTL.ZS?format=json&per_page=20000&date=1990:2030)

A measure whose file is missing is left out of the site.

`npm run data` writes `src/data/stats.json` and the files under `public/api/`, all committed, so the site builds without the raw files. It prints anything it couldn't match (a map outline, a 2016 name, a country with no region); fix those in `scripts/country-tables.mjs`.

Energy is converted from terawatt-hours to petajoules, the unit the 2016 app used. "Renewable electricity" is the share of electricity generated from renewables.

## How it's organized

| Path | What's there |
| --- | --- |
| `scripts/build-data.mjs` | Trims the raw files to the measures shown, joins the map outlines and the 2016 figures, writes the JSON. |
| `scripts/extract-un-2016.py` | Reads the 2016 UN spreadsheets into `data/un-2016.csv`. Run once; needs `xlrd` and `openpyxl`. |
| `scripts/country-tables.mjs` | Regions, and the country names that differ between sources. |
| `src/lib/stats.ts` | Helpers over yearly series: latest year, map bins, ranks, axis ticks. Pure functions with tests. |
| `src/lib/data.ts` | The dataset and what each measure is called. |
| `src/lib/search.ts` | Country search with aliases and typo tolerance. Tested. |
| `src/components/` | The map, the line chart, rankings, compare, the since-2016 table, and the header and footer shared with the main site. |
| `src/app/globals.css` | The app's own styles, including the chart colors for light and dark. |
| `scripts/sync-site.mjs` | Runs before `dev` and `build`. Pulls the main site's nav, footer links and base styles from its `/shared/` files into `src/lib/site-shared.json` and `src/app/site-base.css`. Don't edit those two by hand; change the site instead. |

## Deploying

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds the static export and publishes it to GitHub Pages. In the repo's **Settings → Pages**, the source must be set to **GitHub Actions**.

## The 2016 version

The original app is in `legacy-2016/`, with its design documents and the UN spreadsheets it was built from. It was saved mid-merge (several files still hold conflict markers) and expected a database on a college server, so it doesn't run as it is. The database password in `api.py` has been replaced with `REDACTED`.

The Since 2016 page compares against the UN's own figures, read out of the spreadsheets in `legacy-2016/source-data/` into `data/un-2016.csv`: CO₂ for 2011, energy and renewables for 2013, protected areas for 2014, forest for 2015. The app's own table (`legacy-2016/webapp/final_csv_unstats.csv`) isn't used. Its CO₂ column matches the UN's, but its energy and renewables columns are out of step with the country names in places.
