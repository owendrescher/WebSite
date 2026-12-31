# History Atlas

An interactive map of who held the world, for any year from 3400 BCE to today. It is a separate project from World Information Map (`../World Information Map`), which it borrows its look and map projection from.

## Run it

Open `index.html`, or serve the folder above with any static server. There is no build step for the site. It needs the internet for fonts, flags and story pictures. Everything else works offline.

Every view has its own address, for example `index.html#y=1914&p=German+Empire` or `#y=1950&d=korea`.

The button at the top left of the map picks a continent, a smaller area or the land of one country, and steps through them one by one. Everything else fades, and the panel shows who held that ground in the chosen year. Example: `index.html#y=1914&r=west-africa` or `#y=1700&r=Ghana`.

Click a country to fly in, and the sea to come back out. Choose "Play the story" for a slideshow with pictures. It plays by itself: Highlights shows up to 48 slides, "Full story" and "Every event" show more. Left and right arrows change slide, space pauses and Esc closes.

On the map, space plays, left and right arrows move a year, Shift with an arrow jumps to the next change, Esc goes back to the whole world.

## Where the history comes from

| Period | Borders | Licence |
| --- | --- | --- |
| 3400 BCE to 1885 | [Cliopatria 0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria) | CC BY 4.0 |
| 1886 to 2019, carried forward to today | [CShapes 2.0](https://icr.ethz.ch/data/cshapes/), with gaps filled from Cliopatria | **CC BY-NC-SA 4.0** |
| US states and territories from 1783 | [Newberry Atlas of Historical County Boundaries](https://digital.newberry.org/ahcb/) | Free to use with credit |
| Native land in the US until each treaty | [Tribal Lands Ceded](https://data.fs.usda.gov/geodata/edw/datasets.php), US Forest Service, after Royce 1899 | Public domain |
| Reservations | [US Census Bureau 2023](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) | Public domain |
| Native and Indigenous peoples worldwide | [D-PLACE](https://d-place.org/) (Ethnographic Atlas, Binford, WNAI), plus entries written by hand | **CC BY-NC 4.0** |
| Languages | [Wikidata](https://www.wikidata.org/), and the fact boxes of Wikipedia articles. Areas are estimated from the nearest recorded people (`pipeline/areas.py`) | CC0, CC BY-SA 4.0 |
| Economies | Wikipedia: “Economy of…” and “Economic history of…” articles, and the economy section of each state's own article. Yearly tables there are mostly IMF data. [Wikidata](https://www.wikidata.org/) for currencies, human development and gaps | CC BY-SA 4.0, CC0 |
| Coasts, lakes, rivers | Natural Earth | Public domain |
| Events, chapters, leaders, population, summaries, flags, pictures | Wikipedia, Wikidata, Wikimedia Commons | CC BY-SA / CC0 / per image |

**CShapes and D-PLACE do not allow commercial use.** While their data is here, the site must stay free of ads and charges, and the credits in "Sources and accuracy" must stay.

## Files you edit by hand

Everything in `content/`:

- `disputes.json`: disputed histories. Each needs at least two accounts, and each account needs a source. The build refuses the file otherwise.
- `events.json`: landmark events, each with a source.
- `corrections.json`: fixes on top of the border data. It joins duplicate names, corrects dates, gives related states one colour (`follow`), stripes contested land and adds states too small to have borders.
- `languages.json`: language families shown on the map (colour, article, short note), small groups drawn together, and the languages Wikidata cannot place, including those of early cultures.
- `peoples.json`: Native and Indigenous peoples. Names, removals, extra nations, early cultures, and the modern name for each nation in the treaty record.
- `history-pages.json`: extra Wikipedia articles to read for a country whose history is thin.
- `modern-regimes.txt`: what each territory was called, and who ruled it, from 1886.

Then, from `pipeline/`, run the script that matches your change:

```
python build_content.py          # disputes, events, corrections (seconds)
python build_content.py --check  # also tests every source link
python fetch_about.py            # Wikipedia and Wikidata (asks only for what is new)
python build_borders.py          # borders and modern-regimes.txt (about 20 minutes)
python fetch_history.py          # collects articles and leaders (hours at first, then only what is new)
python build_history.py --report # turns them into data/history/, and lists coverage by country
python fetch_peoples.py          # finds each people's Wikipedia article
python fetch_languages.py        # languages, families and speakers from Wikidata
python build_peoples.py          # peoples.json, languages.json and the Native land data (run after build_history.py; about 3 minutes)
python polity_languages.py       # reads the languages of states from the stored articles, looks them up
python build_languages.py        # data/languages.js
python fetch_economy.py          # articles on economies, yearly figures and currencies
python build_economy.py          # data/economy.js (about a minute). Prints the series it rejects
python flag_colors.py            # measures the colours of new flags
python choose_colors.py          # gives every state its map colour
```

If you change a script, style or file in `data/`, raise the number after `?v=` in `index.html`. Otherwise browsers keep the old copy. The files in `data/history/` and `data/peoples/` have no number, because they load only when a place is opened.

Wikimedia allows anonymous programs only a few requests a minute. The scripts wait as long as they are told to and can be stopped and restarted at any time.

`build_borders.py` needs `shapely`, `pyshp` and `numpy`, and the original datasets in `pipeline/raw/`. That folder is not in git. Run `fetch_about.py` after it, because the two files refer to each other by row.

## How the code is laid out

- `js/data.js`: decodes the data, applies corrections, answers "who was where, when"
- `js/regions.js`: continents, areas and countries' land, and who held them. The list of areas is at the top of the file
- `js/peoples.js`: Native and Indigenous peoples, language areas, treaty land and reservations
- `js/languages.js`: the languages of states, and of the peoples living in them
- `js/economy.js`: output, exports, partners and money of a state in a year
- `js/map.js`: canvas map
- `js/timeline.js`: scale, scrubbing, playback
- `js/history.js`: loads a country's written history, works out its state in a year, finds pictures
- `js/panel.js`: side panel
- `js/story.js`: the slideshow. It loads the pictures of the next slides ahead of time
- `js/app.js`: search, tooltip, address, sources window

Time is counted in months (`year * 12 + month`). A year on its own means its last day.

## Known limits

- Before 1886 the border data is sampled every few years or decades, so a change can show up late. Extents are approximate.
- Land without a state is coloured by language family. The outlines are estimated from the nearest recorded people and are not surveyed borders. Most were described in the 1800s or 1900s and are carried back to 1500. Before 1500 only broad cultures are named, so blank land was not empty.
- Treaty land follows the US government's record. It starts in 1784 and leaves out Alaska, Hawaii and most of the original thirteen states.
- The datasets meet at 1886, and outlines shift slightly there.
- Borders after 2019 are the 2019 ones. The front line in Ukraine since 2022 is not drawn.
- Korea uses one dividing line for the whole period, so the 38th parallel and the armistice line look the same.
- Wartime control from 1939 to 1945 is accurate to the year only.
- Flags come from Wikidata. Many early ones are modern reconstructions, and undated ones are marked.
- Histories are collected automatically from Wikipedia and are not checked one by one. Small and early states have much less than large modern ones.
- Yearly economic figures start in 1980 at the earliest for most countries. Goods sold before that were picked out of article text by a program (`traded()` in `build_economy.py`) and can be wrong or incomplete.
- Population is shown only near a year with a published figure.
- Coastlines are today's for every year.
