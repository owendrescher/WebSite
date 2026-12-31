// The 50m map includes the small island nations (Caribbean, Pacific, etc.)
// that the 110m map drops. 110m stays as a fallback.
const MAP_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json",
  "https://unpkg.com/world-atlas@2/countries-50m.json",
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
  "https://unpkg.com/world-atlas@2/countries-110m.json",
  "https://raw.githubusercontent.com/topojson/world-atlas/master/countries-110m.json"
];

// Lighter map used only while the globe is spinning between views.
const LIGHT_MAP_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
  "https://unpkg.com/world-atlas@2/countries-110m.json"
];

const COUNTRY_URLS = [
  "https://restcountries.com/v3.1/all?fields=name,cca2,cca3,ccn3,ccn,capital,population,area,region,subregion,languages,currencies,timezones,flags,flag,independent,startOfWeek,unMember,continents",
  "https://restcountries.com/v3.1/all",
  "https://raw.githubusercontent.com/mledoze/countries/master/countries.json"
];

const POPULATION_URLS = [
  "https://countriesnow.space/api/v0.1/countries/population",
  "https://raw.githubusercontent.com/samayo/country-json/master/src/country-by-population.json"
];

const GDP_URLS = [
  "https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?format=json&per_page=20000"
];

const LIB_URLS = {
  d3: [
    "https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js",
    "https://unpkg.com/d3@7/dist/d3.min.js"
  ],
  topojson: [
    "https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js",
    "https://unpkg.com/topojson-client@3/dist/topojson-client.min.js"
  ]
};

const WIKIDATA_API = "https://www.wikidata.org/w/api.php";
const LAKE_URLS = [
  "lakes-110m.json",
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_lakes.geojson"
];
const MAP_WIDTH = 1000;
const MAP_HEIGHT = 560;
const MAX_ZOOM = 48;
const SMALL_AREA_THRESHOLD = 6;   // projected area (viewBox px²) under which a country gets a dot
const MARKER_RADIUS = 3.4;
const ROTATE_MAX_ZOOM = 2.6;     // below this zoom, dragging spins the globe; above it, it pans
// Region outlines are precomputed from the Natural Earth 50m map: a smooth
// shape around each region's islands, pulled back wherever it would come
// near any other country's land, so the dashed line never crosses land.
const REGION_OUTLINES = {"caribbean":{"type":"MultiPolygon","coordinates":[[[[-86.19,21.81],[-86.23,22.23],[-85.93,22.76],[-85.1,23.62],[-84.48,24.0],[-83.6,24.32],[-82.75,24.48],[-82.58,24.41],[-82.23,23.93],[-81.7,23.8],[-80.82,24.0],[-80.2,24.3],[-79.63,24.93],[-79.39,25.75],[-79.34,26.28],[-79.3,26.8],[-79.56,27.74],[-79.5,27.94],[-78.98,28.07],[-78.47,28.2],[-77.95,28.32],[-77.24,28.25],[-76.76,28.05],[-76.17,27.59],[-75.74,26.97],[-75.31,26.35],[-74.73,25.83],[-74.17,25.52],[-73.61,25.22],[-73.12,24.62],[-72.63,24.02],[-72.1,23.6],[-71.38,23.19],[-70.65,22.77],[-70.25,22.12],[-69.85,21.47],[-69.4,21.02],[-68.71,20.57],[-67.82,20.12],[-66.84,19.9],[-66.04,19.88],[-65.52,19.97],[-64.99,20.05],[-64.47,20.14],[-63.99,20.09],[-63.42,19.88],[-62.86,19.67],[-62.29,19.46],[-61.58,19.1],[-60.87,18.74],[-60.47,18.18],[-60.17,17.45],[-59.88,16.72],[-59.74,16.2],[-59.59,15.67],[-59.33,15.13],[-58.77,14.46],[-58.21,13.79],[-58.05,13.19],[-58.11,12.75],[-58.31,12.32],[-58.93,11.49],[-59.19,10.89],[-59.44,10.29],[-59.7,9.69],[-59.86,9.58],[-60.05,9.61],[-60.3,9.94],[-60.55,10.08],[-61.17,9.94],[-61.89,9.93],[-62.04,10.08],[-61.79,10.48],[-61.75,11.05],[-61.87,11.29],[-62.13,11.44],[-63.11,11.47],[-63.71,11.89],[-64.41,11.81],[-64.86,11.63],[-65.53,11.7],[-66.11,11.37],[-66.84,11.34],[-67.56,11.31],[-68.12,11.86],[-68.55,11.96],[-68.83,11.91],[-69.47,12.33],[-69.99,12.31],[-70.34,12.64],[-71.32,13.19],[-71.41,13.8],[-71.5,14.4],[-71.81,15.12],[-72.36,15.82],[-73.03,16.31],[-73.95,16.66],[-74.8,16.74],[-75.3,16.65],[-75.8,16.56],[-76.31,16.47],[-76.81,16.38],[-77.61,16.39],[-78.52,16.71],[-79.21,17.15],[-79.9,17.59],[-80.48,17.79],[-81.04,17.85],[-81.6,17.9],[-81.98,18.03],[-82.38,18.31],[-82.73,18.82],[-83.08,19.33],[-83.73,19.92],[-84.4,20.2],[-85.06,20.48],[-85.73,20.76],[-85.93,20.98],[-86.0,21.47],[-86.19,21.81]]]]},"pacific":{"type":"MultiPolygon","coordinates":[[[[128.73,3.42],[128.66,3.59],[128.72,3.86],[129.16,4.7],[129.87,5.35],[130.57,6.0],[131.34,6.97],[131.66,7.6],[131.98,8.22],[132.3,8.85],[132.96,9.61],[133.53,9.99],[134.13,10.25],[134.74,10.52],[135.34,10.78],[135.95,11.17],[136.57,11.56],[137.18,11.95],[137.72,12.18],[138.25,12.41],[138.79,12.64],[139.32,12.88],[140.05,13.43],[140.78,13.98],[141.33,14.64],[141.87,15.3],[142.19,15.9],[142.5,16.5],[142.67,17.1],[142.84,17.69],[143.0,18.28],[143.11,18.92],[143.21,19.55],[143.51,20.19],[143.91,20.67],[144.48,21.07],[145.09,21.29],[145.6,21.32],[146.1,21.34],[146.67,21.11],[147.24,20.87],[147.95,19.98],[148.24,19.24],[148.37,18.43],[148.35,17.76],[148.34,17.08],[148.37,16.57],[148.41,16.06],[148.44,15.54],[148.61,14.97],[148.78,14.39],[148.95,13.81],[149.27,13.26],[149.6,12.71],[149.92,12.15],[150.48,11.63],[151.04,11.1],[151.6,10.58],[152.14,10.3],[152.69,10.01],[153.24,9.73],[153.79,9.6],[154.34,9.46],[154.9,9.32],[155.43,9.32],[155.96,9.31],[156.5,9.3],[157.06,9.36],[157.62,9.43],[158.18,9.5],[158.74,9.56],[159.3,9.63],[159.86,9.7],[160.42,9.77],[160.96,9.92],[161.52,10.18],[162.07,10.43],[162.63,10.69],[163.17,11.11],[163.72,11.52],[164.18,12.04],[164.65,12.55],[165.11,13.07],[165.72,13.45],[166.59,13.73],[167.21,13.65],[167.83,13.57],[168.62,13.04],[169.14,12.4],[169.66,11.77],[170.18,11.12],[170.62,10.71],[171.13,10.36],[171.65,10.0],[172.16,9.65],[172.72,9.36],[173.28,9.06],[173.91,8.32],[174.19,7.71],[174.36,7.13],[174.53,6.56],[174.7,5.98],[174.87,5.41],[175.03,4.83],[175.28,4.22],[175.52,3.62],[175.76,3.01],[176.0,2.41],[176.38,1.83],[176.75,1.26],[177.13,0.69],[177.64,0.25],[178.14,-0.19],[178.65,-0.62],[179.11,-0.9],[179.71,-1.14],[-179.7,-1.37],[-179.1,-1.61],[-178.59,-1.69],[-178.08,-1.76],[-177.57,-1.83],[-176.94,-1.78],[-176.3,-1.72],[-175.66,-1.66],[-175.07,-1.51],[-174.49,-1.26],[-173.92,-1.01],[-173.35,-0.76],[-172.78,-0.51],[-172.21,-0.26],[-171.23,-0.23],[-170.68,-0.31],[-170.13,-0.38],[-169.57,-0.46],[-169.02,-0.54],[-168.31,-0.47],[-167.61,-0.41],[-167.02,-0.23],[-166.43,-0.04],[-165.84,0.15],[-165.28,0.5],[-164.71,0.86],[-164.15,1.21],[-163.52,1.9],[-162.89,2.58],[-162.56,3.08],[-162.32,3.62],[-162.07,4.17],[-161.82,4.71],[-161.58,5.26],[-160.93,5.97],[-160.37,6.21],[-159.82,6.46],[-158.83,6.41],[-158.18,6.19],[-157.47,5.7],[-156.82,5.01],[-156.17,4.33],[-155.53,3.77],[-155.07,3.18],[-154.71,2.36],[-154.6,1.7],[-154.49,1.04],[-154.34,0.54],[-154.19,0.03],[-154.04,-0.47],[-153.71,-1.04],[-153.37,-1.62],[-153.04,-2.2],[-152.7,-2.77],[-152.34,-3.5],[-151.97,-4.23],[-151.36,-4.98],[-150.74,-5.72],[-150.24,-6.09],[-149.73,-6.46],[-149.23,-6.82],[-148.61,-7.06],[-147.99,-7.3],[-147.36,-7.55],[-146.72,-7.61],[-146.08,-7.68],[-145.44,-7.75],[-144.8,-7.65],[-144.16,-7.54],[-143.52,-7.44],[-142.91,-7.18],[-142.31,-6.92],[-141.7,-6.66],[-141.09,-6.4],[-140.25,-6.22],[-139.57,-6.3],[-138.89,-6.37],[-137.9,-6.89],[-137.48,-7.41],[-137.06,-7.94],[-136.63,-8.46],[-136.44,-8.97],[-136.25,-9.47],[-136.1,-10.12],[-136.1,-10.68],[-136.09,-11.24],[-136.09,-11.8],[-136.08,-12.36],[-136.07,-12.91],[-135.9,-13.55],[-135.74,-14.19],[-135.57,-14.83],[-135.18,-15.55],[-134.79,-16.27],[-134.29,-17.0],[-133.78,-17.73],[-133.32,-18.57],[-132.64,-19.32],[-131.97,-20.07],[-131.42,-20.42],[-130.87,-20.77],[-130.32,-21.12],[-129.75,-21.36],[-129.16,-21.5],[-128.57,-21.64],[-127.98,-21.78],[-127.39,-21.92],[-126.63,-22.41],[-125.91,-23.36],[-125.71,-24.23],[-125.77,-24.75],[-125.96,-25.29],[-126.15,-25.83],[-126.82,-26.48],[-127.37,-26.78],[-127.97,-26.94],[-128.89,-26.89],[-129.71,-26.57],[-130.28,-26.05],[-130.86,-25.54],[-131.43,-25.03],[-132.01,-24.51],[-132.56,-24.23],[-133.11,-23.95],[-133.66,-23.67],[-134.3,-23.53],[-134.94,-23.39],[-135.59,-23.24],[-136.18,-23.28],[-136.77,-23.32],[-137.35,-23.35],[-137.94,-23.39],[-138.53,-23.42],[-139.21,-23.33],[-139.99,-22.97],[-140.52,-22.5],[-141.05,-22.02],[-141.58,-21.55],[-142.17,-21.18],[-142.76,-20.8],[-143.35,-20.59],[-143.94,-20.38],[-144.53,-20.16],[-145.1,-20.06],[-145.7,-20.04],[-146.31,-20.03],[-146.92,-20.02],[-147.52,-20.12],[-148.12,-20.22],[-148.72,-20.32],[-149.32,-20.43],[-149.93,-20.35],[-150.54,-20.27],[-151.16,-20.18],[-151.77,-20.1],[-152.31,-20.17],[-152.84,-20.23],[-153.38,-20.3],[-153.91,-20.36],[-154.47,-20.54],[-155.09,-20.86],[-155.71,-21.19],[-156.32,-21.51],[-156.93,-22.07],[-157.53,-22.64],[-158.13,-23.2],[-158.52,-23.46],[-159.38,-23.77],[-159.81,-23.84],[-160.46,-23.74],[-161.1,-23.45],[-161.95,-22.81],[-162.49,-22.49],[-163.03,-22.17],[-163.56,-21.85],[-164.1,-21.68],[-164.63,-21.5],[-165.17,-21.33],[-165.77,-21.29],[-166.37,-21.25],[-166.97,-21.2],[-167.5,-21.28],[-168.04,-21.35],[-168.57,-21.43],[-169.11,-21.59],[-169.66,-21.75],[-170.2,-21.92],[-170.74,-22.08],[-171.29,-22.25],[-171.93,-22.56],[-172.56,-22.95],[-173.18,-23.34],[-173.8,-23.74],[-174.45,-23.95],[-175.3,-23.97],[-175.87,-23.81],[-176.45,-23.65],[-177.03,-23.49],[-177.6,-23.42],[-178.17,-23.35],[-178.75,-23.28],[-179.32,-23.21],[-179.89,-23.14],[179.54,-23.07],[178.97,-23.12],[178.41,-23.17],[177.85,-23.22],[177.28,-23.41],[176.71,-23.59],[176.14,-23.78],[175.52,-24.1],[174.9,-24.41],[174.28,-24.73],[173.65,-25.04],[172.96,-25.64],[172.26,-26.24],[171.74,-26.98],[171.21,-27.72],[170.91,-28.41],[170.62,-29.11],[170.45,-29.67],[170.28,-30.23],[169.67,-30.98],[169.22,-31.33],[168.6,-31.57],[167.83,-31.66],[167.17,-31.54],[166.61,-31.29],[166.12,-30.89],[165.54,-30.07],[165.38,-29.58],[165.3,-29.06],[165.22,-28.55],[165.14,-28.03],[165.06,-27.52],[164.98,-27.0],[164.71,-26.35],[164.44,-25.69],[164.09,-25.18],[163.73,-24.67],[163.37,-24.17],[162.97,-23.75],[162.22,-23.2],[161.47,-22.65],[160.88,-22.41],[160.28,-22.17],[159.69,-21.92],[159.09,-21.68],[158.49,-21.43],[158.0,-20.99],[157.57,-20.28],[157.46,-19.73],[157.35,-19.19],[157.44,-18.62],[157.53,-18.05],[157.62,-17.48],[157.72,-16.91],[157.81,-16.34],[157.77,-15.66],[157.73,-14.97],[157.57,-14.39],[157.41,-13.8],[157.25,-13.22],[156.93,-12.66],[156.61,-12.1],[156.29,-11.53],[155.77,-11.0],[155.25,-10.47],[154.74,-9.94],[154.2,-9.29],[153.67,-8.65],[153.29,-7.93],[153.15,-7.25],[153.19,-6.74],[153.24,-6.23],[153.46,-5.78],[153.6,-5.67],[153.88,-5.77],[154.11,-6.39],[154.69,-7.19],[155.03,-7.37],[155.39,-7.25],[155.6,-6.92],[156.23,-6.71],[156.49,-6.33],[156.51,-6.05],[156.4,-5.83],[155.47,-4.89],[155.23,-4.48],[154.92,-4.27],[154.58,-4.19],[154.47,-4.05],[154.37,-3.64],[154.43,-3.12],[154.49,-2.59],[154.55,-2.07],[154.61,-1.54],[154.51,-0.91],[154.41,-0.28],[154.32,0.36],[154.06,0.95],[153.8,1.54],[153.54,2.13],[153.14,2.64],[152.74,3.14],[152.33,3.65],[151.71,4.14],[151.08,4.64],[150.47,5.02],[149.87,5.41],[149.12,6.15],[148.37,6.89],[147.84,7.21],[147.31,7.54],[146.78,7.87],[146.15,8.06],[145.51,8.25],[144.88,8.45],[144.25,8.47],[143.63,8.49],[143.01,8.51],[142.42,8.43],[141.83,8.25],[141.23,8.07],[140.64,7.89],[140.06,7.6],[139.48,7.32],[138.9,7.03],[138.31,6.75],[137.73,6.46],[136.74,5.82],[136.07,5.31],[135.44,4.7],[134.82,4.1],[134.48,3.55],[134.14,3.0],[133.81,2.45],[133.47,1.9],[133.13,1.35],[132.8,1.06],[131.88,0.55],[131.7,0.54],[130.87,0.79],[130.12,0.71],[129.61,1.0],[129.51,1.15],[129.4,1.95],[129.48,2.44],[129.42,2.79],[129.16,3.16],[128.73,3.42]]]]}};

const REGIONS = [
  { key: "caribbean", label: "Caribbean", rotate: 0 },
  // Rotating to -180 slides the Pacific in from the right edge to the centre.
  { key: "pacific", label: "Pacific Islands", rotate: -180 }
];
const DEFAULT_COUNTRY_FILL = "#e6e1d3";
// Soft, earthy atlas tones. Neighbouring countries never share a colour.
const COUNTRY_COLOR_PALETTE = [
  "#ead9bd", "#cfdfc2", "#f0cfb8", "#d6d0e6", "#c6dcdc",
  "#efe2b5", "#e7c9cd", "#d9d6c3"
];
const UNSAFE_NAME_PARTS = [
  "fag", "nig", "cunt", "kike", "spic", "chink", "gook", "tard", "tranny"
];

const mapWrap = document.getElementById("map-wrap");
const mapStatus = document.getElementById("map-status");
const mapStatusText = document.getElementById("map-status-text");
const tooltip = document.getElementById("tooltip");
const panelTitle = document.getElementById("country-title");
const panelSubtitle = document.getElementById("country-subtitle");
const selectionSummary = document.getElementById("selection-summary");
const detailList = document.getElementById("country-details");
const statGrid = document.getElementById("stat-grid");
const chipList = document.getElementById("selection-chips");
const flagDisplay = document.getElementById("flag-display");
const emptyState = document.getElementById("empty-state");
const rowTemplate = document.getElementById("detail-row-template");
const clearSelectionBtn = document.getElementById("clear-selection");
const zoomInBtn = document.getElementById("zoom-in");
const zoomOutBtn = document.getElementById("zoom-out");
const zoomFitBtn = document.getElementById("zoom-fit");
const zoomResetBtn = document.getElementById("zoom-reset");
const comboColorInput = document.getElementById("combo-color");
const comboBorderInput = document.getElementById("combo-border-color");
const regionBackBtn = document.getElementById("region-back");
const regionBackLabel = document.getElementById("region-back-label");

let svg;
let g;
let countryLayer;
let path;
let zoomBehavior;
let worldTopology;
let countryObject;
let countryFeatures = [];
let comboFillPath;
let comboHaloPath;
let comboBorderPath;
let bordersPath;
let hoverPath;
let projection;
let spherePath;
let graticulePath;
let coastlinePath;
let coastlineMesh;
let lakesData = null;
let markerLayer;
let lightTopology = null;
let activeRegion = null;
let isAnimating = false;
let rotationBeforeRegion = 0;
let regionFrameLayer;
let currentRotation = 0;
let lakesPath;
let hoveredId = null;
let lastPointer = null;
let isPanning = false;
let selectedIds = new Set();
let countryByNumeric = new Map();
let countryByCca2 = new Map();
let geometryByNumeric = new Map();
let colorByNumeric = new Map();
let leaderCache = new Map();
let selectionVersion = 0;
let selectedComboColor = "#8fb8c6";
let selectedBorderColor = "#546c74";
// The border follows the fill (a darker shade) until you pick one yourself.
let borderColorIsCustom = false;
let worldPopulation = null;
let worldArea = null;

const fmtInt = new Intl.NumberFormat("en-US");
const fmtCompact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

bootstrap().catch((err) => {
  setPanelTitle("Failed to load map");
  panelSubtitle.textContent = err.message;
  if (selectionSummary) {
    selectionSummary.textContent = "Unable to build map data";
  }
  if (mapStatus) {
    mapStatus.classList.add("is-error");
    mapStatusText.textContent = "The map couldn't load. Check your connection and refresh.";
  }
});

async function bootstrap() {
  await ensureLibraries();
  await initMap();
}

async function ensureLibraries() {
  if (!window.d3) {
    await loadOneOf(LIB_URLS.d3, "D3");
  }
  if (!window.topojson) {
    await loadOneOf(LIB_URLS.topojson, "TopoJSON");
  }
}

async function initMap() {
  const [topology, rawCountries, populationLookup, gdpLookup] = await Promise.all([
    fetchFromAny(MAP_URLS, "world map borders"),
    fetchFromAny(COUNTRY_URLS, "country details"),
    fetchPopulationLookup(),
    fetchGdpLookup()
  ]);

  worldTopology = topology;
  countryObject = topology.objects.countries;
  const countries = normalizeCountries(rawCountries, populationLookup, gdpLookup);
  worldPopulation = sumValues(countries.map((country) => country.population));
  worldArea = sumValues(countries.map((country) => country.area));
  hydrateCountryMaps(countries, countryObject.geometries);
  buildCountryColorMap(countryObject.geometries);

  svg = d3.select("#world-map");
  svg.selectAll("*").remove();
  g = svg.append("g").attr("class", "map-root");

  projection = d3.geoNaturalEarth1()
    .rotate([0, 0])
    .fitExtent([[10, 10], [MAP_WIDTH - 10, MAP_HEIGHT - 10]], { type: "Sphere" });
  path = d3.geoPath(projection);

  // Layer order (bottom → top):
  //   ocean · graticule · country fills · merged combo fill · lakes · borders
  //   · coastlines · combo outline · region frames · hover outline
  //   · island markers · region shortcuts
  // Borders are drawn once as a shared mesh rather than as a stroke on every
  // country, so a border between two selected countries can simply be left out.
  spherePath = g.append("path").attr("class", "sphere");
  graticulePath = g.append("path").attr("class", "graticule");

  countryLayer = g.append("g").attr("class", "country-layer");
  const overlay = g.append("g").attr("class", "overlay");
  comboFillPath = overlay.append("path").attr("class", "combo-fill").attr("fill", selectedComboColor);
  // Lakes sit above the land fills and catch the pointer, so hovering or
  // clicking a lake counts as water rather than as the country around it.
  lakesPath = overlay.append("path").attr("class", "lakes");
  bordersPath = overlay.append("path").attr("class", "borders");
  coastlinePath = overlay.append("path").attr("class", "coastline");
  comboHaloPath = overlay.append("path").attr("class", "combo-halo");
  comboBorderPath = overlay.append("path").attr("class", "combo-border");
  hoverPath = overlay.append("path").attr("class", "hover-outline").attr("d", null);
  markerLayer = g.append("g").attr("class", "marker-layer");
  regionFrameLayer = g.append("g").attr("class", "region-frames");

  countryFeatures = topojson.feature(topology, countryObject).features;
  coastlineMesh = topojson.mesh(topology, countryObject, (a, b) => a === b);

  countryLayer.selectAll("path.country")
    .data(countryFeatures)
    .join("path")
    .attr("class", "country")
    .attr("tabindex", (d) => (normalizeFeatureId(d.id) ? 0 : null))
    .attr("role", "button")
    .attr("aria-label", (d) => getCountryName(d.id) || "Unknown territory")
    .attr("fill", (d) => getCountryFill(d.id))
    // Stop a mouse press from focusing the shape (the browser would otherwise
    // paint a focus box around the whole element). Keyboard focus still works.
    .on("mousedown", (event) => event.preventDefault())
    .on("click", onCountryClick)
    .on("focus", function (_, d) {
      if (this.matches(":focus-visible")) {
        showHover(d, true);
      }
    })
    .on("blur", () => hideHover())
    .on("keydown", function (event, d) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCountrySelection(d);
      }
    });

  buildIslandMarkers();
  buildRegionShortcuts();
  redrawGeometry();

  if (clearSelectionBtn) {
    clearSelectionBtn.addEventListener("click", clearSelection);
  }
  if (comboBorderInput) {
    comboBorderInput.addEventListener("input", () => {
      selectedBorderColor = comboBorderInput.value || selectedBorderColor;
      borderColorIsCustom = true;
      applyComboColors();
    });
  }
  if (comboColorInput) {
    selectedComboColor = comboColorInput.value || selectedComboColor;
    comboColorInput.addEventListener("input", () => {
      selectedComboColor = comboColorInput.value || selectedComboColor;
      applyComboColors();
    });
  }

  if (chipList) {
    chipList.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-id]");
      if (!button) return;
      const next = new Set(selectedIds);
      next.delete(button.dataset.id);
      selectedIds = next;
      renderSelectionState();
    });
  }

  // Hover is resolved from whatever is actually under the pointer, on every
  // move and after every zoom/pan step, instead of trusting enter/leave events
  // (those don't fire when the map moves under a still cursor, e.g. on scroll).
  svg
    .on("pointermove.hover", (event) => {
      if (event.pointerType === "touch") return;
      lastPointer = { x: event.clientX, y: event.clientY };
      if (isPanning || isAnimating || inertiaTimer) return;
      updateHoverAt(event.clientX, event.clientY);
    })
    .on("pointerleave.hover", () => {
      lastPointer = null;
      hideHover();
    });

  setupZoom();
  applyComboColorVar();
  renderSelectionState();
  loadLakes();
  loadLightTopology();

  regionBackBtn?.addEventListener("click", leaveRegion);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeRegion) {
      event.preventDefault();
      leaveRegion();
    }
  });

  if (mapStatus) {
    mapStatus.classList.add("is-hidden");
  }
}

function onCountryClick(event, d) {
  toggleCountrySelection(d);
  if (event.pointerType === "touch" || event.pointerType === "pen") {
    flashTouchTooltip(d, event.clientX, event.clientY);
  } else {
    updateHoverAt(event.clientX, event.clientY, true);
  }
}

// Recompute every projected shape. Needed once at start and whenever the
// globe is rotated (the Pacific view centres the map on the antimeridian).
function redrawGeometry() {
  spherePath.attr("d", path({ type: "Sphere" }));
  graticulePath.attr("d", path(d3.geoGraticule10()));
  countryLayer.selectAll("path.country").attr("d", path);
  coastlinePath.attr("d", path(coastlineMesh));
  lakesPath.attr("d", lakesData ? path(lakesData) : null);

  regionFrameLayer.selectAll("g.region").each(function (d) {
    d3.select(this).selectAll("path").attr("d", path(d.frame));
  });
  markerLayer.selectAll("g.marker").attr("transform", (d) => {
    const p = projection(d.anchor);
    d.point = p;
    return p ? `translate(${p[0]},${p[1]})` : null;
  });

  updateSelectionVisuals();
  updateDotHideZooms();
  updateZoomDependent(d3.zoomTransform(svg.node()).k);
  hideHover();
}

// ---------- Tiny countries ----------
// Many island nations are smaller than a pixel at world scale. Each gets a
// small dot at its main island so it can be found, hovered and clicked; the
// dot fades away once you zoom in far enough to click the real shape.

function largestPolygon(feature) {
  const geom = feature.geometry;
  if (!geom) return null;
  if (geom.type === "Polygon") return geom;
  let best = null;
  let bestArea = -1;
  geom.coordinates.forEach((coords) => {
    const poly = { type: "Polygon", coordinates: coords };
    const area = d3.geoArea(poly);
    if (area < 2 * Math.PI && area > bestArea) {
      bestArea = area;
      best = poly;
    }
  });
  return best;
}

// A dot is hidden once you're zoomed in far enough that its edge starts to
// fall inside the island it marks; from then on the island's own shape is
// bigger than the dot and can be seen and clicked directly. This works out,
// for each dot, the zoom level where that first happens.
const DOT_EDGE_SAMPLES = 24;

function dotEdgeTouchesIsland(center, ring, radius) {
  for (let i = 0; i < DOT_EDGE_SAMPLES; i += 1) {
    const a = (i / DOT_EDGE_SAMPLES) * 2 * Math.PI;
    if (d3.polygonContains(ring, [center[0] + radius * Math.cos(a), center[1] + radius * Math.sin(a)])) return true;
  }
  return false;
}

function computeDotHideZoom(marker) {
  const center = projection(marker.anchor);
  const ringLonLat = marker.polygon?.coordinates?.[0];
  if (!center || !ringLonLat) return Infinity;
  const ring = ringLonLat.map((p) => projection(p)).filter(Boolean);
  // Skip rings torn apart by the map edge (they'd give nonsense answers).
  const xs = ring.map((p) => p[0]);
  if (ring.length < 3 || Math.max(...xs) - Math.min(...xs) > MAP_WIDTH / 2) return Infinity;
  // If the marker sits outside its own island (e.g. a crescent-shaped one),
  // measure from a point that is on the island instead.
  let c = center;
  if (!d3.polygonContains(ring, c)) {
    const centroid = d3.polygonCentroid(ring);
    c = d3.polygonContains(ring, centroid) ? centroid : ring[0];
  }

  const touches = (k) => dotEdgeTouchesIsland(c, ring, MARKER_RADIUS / k);
  if (touches(1)) return 1;
  if (!touches(MAX_ZOOM)) return Infinity;
  // Bisect on a log scale for the first zoom where the edge reaches inside.
  let lo = 1;
  let hi = MAX_ZOOM;
  for (let i = 0; i < 18; i += 1) {
    const mid = Math.sqrt(lo * hi);
    if (touches(mid)) hi = mid; else lo = mid;
  }
  return hi;
}

function updateDotHideZooms() {
  markerLayer.selectAll("g.marker").each((d) => {
    d.hideZoom = computeDotHideZoom(d);
  });
  lastZoomDependentK = null;
}

function largestPolygonCentroid(feature) {
  const geom = feature.geometry;
  if (!geom) return null;
  if (geom.type !== "MultiPolygon") return d3.geoCentroid(feature);
  let best = null;
  let bestArea = -1;
  geom.coordinates.forEach((coords) => {
    const poly = { type: "Polygon", coordinates: coords };
    const area = d3.geoArea(poly);
    if (area < 2 * Math.PI && area > bestArea) {
      bestArea = area;
      best = poly;
    }
  });
  return best ? d3.geoCentroid(best) : d3.geoCentroid(feature);
}

function buildIslandMarkers() {
  // Some tiny outlying territories share an ID with their (large) parent
  // country, e.g. Ashmore and Cartier Is. and Australia; they don't get a dot.
  const largeIds = new Set(countryFeatures
    .filter((feature) => path.area(feature) >= SMALL_AREA_THRESHOLD)
    .map((feature) => normalizeFeatureId(feature.id)));
  const markers = countryFeatures
    .filter((feature) => normalizeFeatureId(feature.id) && getCountryData(feature.id))
    .filter((feature) => !largeIds.has(normalizeFeatureId(feature.id)))
    .map((feature) => ({ feature, area: path.area(feature) }))
    .filter(({ area }) => area < SMALL_AREA_THRESHOLD)
    .map(({ feature, area }) => ({
      id: normalizeFeatureId(feature.id),
      feature,
      area,
      anchor: largestPolygonCentroid(feature),
      polygon: largestPolygon(feature)
    }))
    .filter((m) => m.anchor);

  const groups = markerLayer.selectAll("g.marker")
    .data(markers, (d) => d.id)
    .join("g")
    .attr("class", "marker")
    .attr("aria-hidden", "true");

  // A larger invisible circle makes the dot easy to hit; the visible dot sits on top.
  groups.append("circle").attr("class", "marker-hit");
  groups.append("circle").attr("class", "marker-dot").attr("fill", (d) => getCountryFill(d.id));

  groups
    .on("mousedown", (event) => event.preventDefault())
    .on("click", (event, d) => onCountryClick(event, d.feature));
}

// ---------- Region shortcuts ----------
// Each region is drawn as a dashed outline that hugs its islands. Clicking the outline flies into
// that region; hovering it shows a zoom cursor instead of a tooltip.

function buildRegionShortcuts() {
  const regions = REGIONS.map((region) => {
    const frame = { type: "Feature", geometry: REGION_OUTLINES[region.key] };
    rewindIfInverted(frame);
    return { ...region, frame };
  });

  const groups = regionFrameLayer.selectAll("g.region")
    .data(regions, (d) => d.key)
    .join("g")
    .attr("class", "region")
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-label", (d) => `Zoom in to the ${d.label}`)
    .on("mousedown", (event) => event.preventDefault())
    .on("click", (event, d) => {
      event.stopPropagation();
      // Which piece was clicked? (the Pacific shows up at both map edges)
      const [x] = d3.pointer(event, g.node());
      enterRegion(d, x < MAP_WIDTH / 2 ? "left" : "right");
    })
    .on("keydown", (event, d) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        enterRegion(d);
      }
    });

  groups.append("path").attr("class", "region-frame");
  // A wide, invisible stroke along the outline makes it easy to hit.
  groups.append("path").attr("class", "region-hit");
}

function regionTransform(region, rotation) {
  // Where the camera should end up for a region, measured at a given rotation.
  const previous = projection.rotate();
  projection.rotate([rotation, 0]);
  const bounds = path.bounds(region.frame);
  projection.rotate(previous);
  return boundsToTransform(bounds, 0.95);
}

function regionRotationFor(region) {
  // Keep the current rotation if the region already sits in one piece on
  // screen; otherwise turn to the region's own preferred rotation.
  const previous = projection.rotate();
  projection.rotate([currentRotation, 0]);
  const [[x0], [x1]] = path.bounds(region.frame);
  projection.rotate(previous);
  return x1 - x0 < MAP_WIDTH * 0.45 ? currentRotation : region.rotate;
}

// side: which half of the map the click was on. Clicking the left-hand piece
// of a region pans the view left (the globe turns so that piece slides right
// into the centre); the right-hand piece pans right. Leaving turns back the
// way you came.
let regionEntryDirection = 0;

function enterRegion(region, side = null) {
  if (isAnimating) return;
  stopInertia(true);
  if (!activeRegion) rotationBeforeRegion = currentRotation;
  activeRegion = region;
  updateRegionUi();
  const rotation = regionRotationFor(region);
  const direction = side === "left" ? 1 : side === "right" ? -1 : 0;
  regionEntryDirection = flyTo(rotation, regionTransform(region, rotation), direction);
}

function leaveRegion() {
  if (isAnimating) return;
  stopInertia(true);
  const rotation = rotationBeforeRegion;
  activeRegion = null;
  updateRegionUi();
  flyTo(rotation, d3.zoomIdentity, -regionEntryDirection);
  regionEntryDirection = 0;
}

function resetView() {
  if (isAnimating) return;
  stopInertia(true);
  activeRegion = null;
  rotationBeforeRegion = 0;
  updateRegionUi();
  flyTo(0, d3.zoomIdentity);
}

function updateRegionUi() {
  if (regionBackBtn) {
    regionBackBtn.hidden = !activeRegion;
    if (regionBackLabel) regionBackLabel.textContent = activeRegion ? activeRegion.label : "";
  }
  regionFrameLayer?.classed("is-inside", Boolean(activeRegion));
}

// ---------- Fast zooming ----------
//
// Redrawing the detailed SVG map at every step of a zoom is what made zooming
// laggy. Instead, while a zoom is in progress the already-drawn map is scaled
// as an image by the GPU (a CSS transform on the <svg>), and the real SVG
// transform is only "committed" (redrawn sharp) when the zoom settles, or
// when the image has been stretched far enough that it would start to blur.

// Set once D3 has loaded (see setupZoom).
let committedTransform = null;
let liveTransform = null;
let commitTimer = null;
let lastCommitAt = 0;

function viewMetrics() {
  const node = svg.node();
  const w = node.clientWidth;
  const h = node.clientHeight;
  const f = Math.min(w / MAP_WIDTH, h / MAP_HEIGHT);
  return { w, h, f, ox: (w - MAP_WIDTH * f) / 2, oy: (h - MAP_HEIGHT * f) / 2 };
}

function onZoomed(transform) {
  liveTransform = transform;
  const C = committedTransform;
  const s = transform.k / C.k;
  const tx = transform.x - s * C.x;
  const ty = transform.y - s * C.y;
  const { w, h, f, ox, oy } = viewMetrics();

  // Does the stretched image still cover the whole map area? (zooming in
  // always does; zooming out or panning can reveal undrawn edges)
  const left = -ox / f;
  const top = -oy / f;
  const right = (w - ox) / f;
  const bottom = (h - oy) / f;
  const exposed =
    tx + s * left > left + 0.5 || ty + s * top > top + 0.5 ||
    tx + s * right < right - 0.5 || ty + s * bottom < bottom - 0.5;
  const now = performance.now();

  if (s > 1.7 || s < 0.6 || (exposed && now - lastCommitAt > 110)) {
    commitTransform();
    return;
  }

  svg.node().style.transform = `translate(${ox * (1 - s) + f * tx}px, ${oy * (1 - s) + f * ty}px) scale(${s})`;
  hideHover();
  clearTimeout(commitTimer);
  commitTimer = setTimeout(commitTransform, 130);
}

function commitTransform() {
  clearTimeout(commitTimer);
  committedTransform = liveTransform;
  g.attr("transform", committedTransform);
  svg.node().style.transform = "";
  updateZoomDependent(committedTransform.k);
  lastCommitAt = performance.now();
  // Zooming all the way back out by hand counts as leaving a region (unless
  // the region turned the globe; then the back button stays to turn it back).
  if (activeRegion && !isAnimating && committedTransform.k < 1.15 && currentRotation === rotationBeforeRegion) {
    activeRegion = null;
    updateRegionUi();
  }
  if (lastPointer && !isPanning && !isAnimating) updateHoverAt(lastPointer.x, lastPointer.y, true);
}

// Apply a transform directly (used by animations that redraw every frame anyway).
function setTransformNow(transform) {
  clearTimeout(commitTimer);
  liveTransform = committedTransform = transform;
  g.attr("transform", transform);
  svg.node().style.transform = "";
  updateZoomDependent(transform.k);
}

// ---------- Spinning the globe ----------
// Spinning re-projects every shape each frame, which the detailed map is too
// heavy for. While spinning we draw a lighter copy of the map (it looks the
// same at this scale) and swap the detailed one back in when it stops.

let lightCache = null;

function startMotionLayer() {
  const motionProjection = d3.geoNaturalEarth1()
    .fitExtent([[10, 10], [MAP_WIDTH - 10, MAP_HEIGHT - 10]], { type: "Sphere" })
    .precision(1.5);
  const motionPath = d3.geoPath(motionProjection);
  const graticule = d3.geoGraticule10();
  const isSelectedGeom = (geometry) => selectedIds.has(normalizeFeatureId(geometry.id));

  if (!lightTopology) {
    // Light map unavailable: spin the detailed map directly (choppier).
    return {
      draw(rotation) {
        currentRotation = rotation;
        projection.rotate([rotation, 0]);
        redrawGeometry();
      },
      finish() {}
    };
  }

  const object = lightTopology.objects.countries;
  if (!lightCache) {
    lightCache = {
      features: topojson.feature(lightTopology, object).features,
      coast: topojson.mesh(lightTopology, object, (a, b) => a === b)
    };
  }
  const borders = topojson.mesh(lightTopology, object, (a, b) => a !== b && !(isSelectedGeom(a) && isSelectedGeom(b)));

  const layer = g.insert("g", ".country-layer").attr("class", "motion-layer");
  const countries = layer.selectAll("path")
    .data(lightCache.features)
    .join("path")
    .attr("class", "motion-country")
    .attr("fill", (d) => getCountryFill(d.id));
  const lakes = layer.append("path").attr("class", "lakes");
  const borderPath = layer.append("path").attr("class", "borders");
  const coastPath = layer.append("path").attr("class", "coastline");

  svg.classed("is-in-motion", true);
  hideHover();

  return {
    draw(rotation) {
      motionProjection.rotate([rotation, 0]);
      graticulePath.attr("d", motionPath(graticule));
      countries.attr("d", motionPath);
      lakes.attr("d", lakesData ? motionPath(lakesData) : null);
      borderPath.attr("d", motionPath(borders));
      coastPath.attr("d", motionPath(lightCache.coast));
      moveOverlays(motionProjection, motionPath);
    },
    finish() {
      // The detailed layers fade in on top; the motion layer stays fully
      // opaque underneath until they're solid, so nothing looks washed out.
      svg.classed("is-in-motion", false);
      setTimeout(() => layer.remove(), 260);
    }
  };
}

function settleRotation(rotation) {
  currentRotation = normalizeLongitude(rotation);
  projection.rotate([currentRotation, 0]);
  redrawGeometry();
}

function normalizeLongitude(lon) {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

// Move the camera (zoom/pan) and, if needed, spin the globe at the same time.
// direction: +1 turns the globe so the content moves right, -1 left,
// 0 the shortest way. Returns the direction actually used.
function flyTo(targetRotation, rawTarget, direction = 0) {
  // Clamp the destination the same way d3-zoom will, so there's no jump at the end.
  const targetTransform = zoomBehavior.constrain()(rawTarget, [[0, 0], [MAP_WIDTH, MAP_HEIGHT]], zoomBehavior.translateExtent());
  const startTransform = liveTransform;
  const startRotation = currentRotation;
  // Spin the short way round.
  let delta = normalizeLongitude(targetRotation - startRotation);
  if (Math.abs(Math.abs(delta) - 180) < 1e-6) delta = targetRotation - startRotation;
  if (direction > 0 && delta < -1) delta += 360;
  if (direction < 0 && delta > 1) delta -= 360;

  if (Math.abs(delta) < 0.01) {
    svg.transition().duration(800).ease(d3.easeCubicInOut).call(zoomBehavior.transform, targetTransform);
    return 0;
  }

  const toView = (t) => [(MAP_WIDTH / 2 - t.x) / t.k, (MAP_HEIGHT / 2 - t.y) / t.k, MAP_WIDTH / t.k];
  const zoomPath = d3.interpolateZoom(toView(startTransform), toView(targetTransform));
  const duration = Math.max(1200, Math.min(2000, zoomPath.duration * 0.9));
  const viewAt = (e) => {
    const [cx, cy, w] = zoomPath(e);
    const k = MAP_WIDTH / w;
    return d3.zoomIdentity.translate(MAP_WIDTH / 2 - cx * k, MAP_HEIGHT / 2 - cy * k).scale(k);
  };

  isAnimating = true;
  svg.interrupt().classed("is-animating", true);
  hideHover();
  const motion = startMotionLayer();

  const timer = d3.timer((elapsed) => {
    const t = Math.min(1, elapsed / duration);
    const e = d3.easeCubicInOut(t);
    motion.draw(startRotation + delta * e);
    setTransformNow(viewAt(e));

    if (t >= 1) {
      timer.stop();
      settleRotation(startRotation + delta);
      setTransformNow(targetTransform);
      svg.call(zoomBehavior.transform, targetTransform);
      motion.finish();
      isAnimating = false;
      svg.classed("is-animating", false);
      if (lastPointer) updateHoverAt(lastPointer.x, lastPointer.y, true);
    }
  });
  return Math.sign(delta);
}

function moveOverlays(proj, geoPath) {
  markerLayer.selectAll("g.marker").attr("transform", (d) => {
    const p = proj(d.anchor);
    return p ? `translate(${p[0]},${p[1]})` : null;
  });
  regionFrameLayer.selectAll("g.region").each(function (d) {
    const dPath = geoPath(d.frame);
    d3.select(this).selectAll("path").attr("d", dPath);
  });
}

async function loadLightTopology() {
  try {
    lightTopology = await fetchFromAny(LIGHT_MAP_URLS, "light map");
  } catch {
    lightTopology = null;
  }
}

function setRotation(lon) {
  if (currentRotation === lon) return;
  settleRotation(lon);
}

// Things drawn at a constant on-screen size, plus visibility rules that
// depend on how far in we are.
function updateZoomDependent(k) {
  if (k === lastZoomDependentK) return;
  lastZoomDependentK = k;
  const hitR = 7 / k;
  const dotR = MARKER_RADIUS / k;
  markerLayer.selectAll("g.marker").classed("is-hidden", (d) => k >= (d.hideZoom ?? Infinity));
  markerLayer.selectAll(".marker-hit").attr("r", hitR);
  markerLayer.selectAll(".marker-dot").attr("r", dotR);
  regionFrameLayer.classed("is-hidden", k > 2.2);
}
let lastZoomDependentK = null;

// ---------- Zoom + drag ----------

let inertiaTimer = null;
let dragSession = null;

function setupZoom() {
  committedTransform = liveTransform = d3.zoomIdentity;
  zoomBehavior = d3.zoom()
    .scaleExtent([1, MAX_ZOOM])
    .translateExtent([[0, 0], [MAP_WIDTH, MAP_HEIGHT]])
    .extent([[0, 0], [MAP_WIDTH, MAP_HEIGHT]])
    // Mouse dragging is handled by our own drag (to spin the globe);
    // d3-zoom keeps the wheel, trackpad pinch and two-finger touch.
    .filter((event) => {
      if (isAnimating) return false;
      if (event.type === "wheel") return true;
      if (event.type === "touchstart") return event.touches.length > 1;
      return false;
    })
    .on("zoom", (event) => onZoomed(event.transform));

  svg.call(zoomBehavior).on("dblclick.zoom", null);
  svg.node().style.transformOrigin = "0 0";

  const drag = d3.drag()
    .container(() => mapWrap)
    .filter((event) => !isAnimating && !event.button && !(event.touches && event.touches.length > 1))
    .clickDistance(4)
    .on("start", (event) => {
      stopInertia(false);
      dragSession = { mode: null, samples: [], rotation: currentRotation, motion: null };
    })
    .on("drag", (event) => {
      if (!dragSession) return;
      const touches = event.sourceEvent?.touches;
      if (touches && touches.length > 1) return; // pinch in progress
      const { f } = viewMetrics();
      const k = liveTransform.k;

      if (!dragSession.mode) {
        dragSession.mode = k < ROTATE_MAX_ZOOM && lightTopology ? "rotate" : "pan";
        isPanning = true;
        svg.classed("is-panning", true);
        hideHover();
        if (dragSession.mode === "rotate") dragSession.motion = startMotionLayer();
      }

      if (dragSession.mode === "rotate") {
        // Degrees of longitude per screen pixel at the equator.
        const degPerPx = 180 / Math.PI / (f * k * projection.scale() * 0.8707);
        dragSession.rotation += event.dx * degPerPx;
        dragSession.motion.draw(dragSession.rotation);
        dragSession.samples.push({ t: performance.now(), r: dragSession.rotation });
        if (dragSession.samples.length > 8) dragSession.samples.shift();
        if (k > 1.001 && event.dy) {
          svg.call(zoomBehavior.translateBy, 0, event.dy / f / k);
        }
      } else {
        svg.call(zoomBehavior.translateBy, event.dx / f / k, event.dy / f / k);
      }
    })
    .on("end", () => {
      const session = dragSession;
      dragSession = null;
      isPanning = false;
      svg.classed("is-panning", false);
      if (!session || !session.mode) return;
      if (session.mode === "pan") {
        commitTransform();
        return;
      }
      startInertia(session);
    });

  svg.call(drag);

  zoomInBtn?.addEventListener("click", () => {
    svg.transition().duration(380).ease(d3.easeCubicOut).call(zoomBehavior.scaleBy, 1.6);
  });
  zoomOutBtn?.addEventListener("click", () => {
    svg.transition().duration(380).ease(d3.easeCubicOut).call(zoomBehavior.scaleBy, 1 / 1.6);
  });
  zoomResetBtn?.addEventListener("click", resetView);
  zoomFitBtn?.addEventListener("click", zoomToSelection);
}

// After letting go, the globe keeps turning briefly and slows to a stop.
function startInertia(session) {
  const samples = session.samples;
  let velocity = 0; // degrees per ms
  if (samples.length >= 2) {
    const last = samples[samples.length - 1];
    const first = samples.find((s) => last.t - s.t < 90) || samples[0];
    if (last.t - first.t > 0 && performance.now() - last.t < 60) {
      velocity = (last.r - first.r) / (last.t - first.t);
    }
  }

  let rotation = session.rotation;
  const motion = session.motion;
  const finish = () => {
    inertiaTimer = null;
    settleRotation(rotation);
    motion.finish();
    if (lastPointer) updateHoverAt(lastPointer.x, lastPointer.y, true);
  };

  if (Math.abs(velocity) < 0.01) {
    finish();
    return;
  }

  velocity = Math.max(-0.6, Math.min(0.6, velocity));
  let lastTime = 0;
  const timer = d3.timer((elapsed) => {
    const dt = elapsed - lastTime;
    lastTime = elapsed;
    velocity *= Math.exp(-dt / 320);
    rotation += velocity * dt;
    motion.draw(rotation);
    if (Math.abs(velocity) < 0.004) {
      timer.stop();
      finish();
    }
  });
  inertiaTimer = { stop: () => { timer.stop(); finish(); } };
}

function stopInertia() {
  if (inertiaTimer) inertiaTimer.stop();
}

function boundsToTransform([[x0, y0], [x1, y1]], fill = 0.8) {
  const dx = Math.max(x1 - x0, 1);
  const dy = Math.max(y1 - y0, 1);
  const k = Math.max(1, Math.min(MAX_ZOOM, fill / Math.max(dx / MAP_WIDTH, dy / MAP_HEIGHT)));
  return d3.zoomIdentity
    .translate(MAP_WIDTH / 2, MAP_HEIGHT / 2)
    .scale(k)
    .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
}

function zoomToBounds(bounds, duration = 650, fill = 0.8) {
  const transform = boundsToTransform(bounds, fill);
  if (duration) {
    svg.transition().duration(duration).ease(d3.easeCubicInOut).call(zoomBehavior.transform, transform);
  } else {
    svg.call(zoomBehavior.transform, transform);
  }
}

function zoomToSelection() {
  const geometries = getSelectedGeometries();
  if (!geometries.length) return;
  zoomToBounds(path.bounds(topojson.merge(worldTopology, geometries)));
}


async function loadLakes() {
  try {
    const lakes = await fetchFromAny(LAKE_URLS, "lakes");
    (lakes.features || []).forEach(rewindIfInverted);
    lakesData = lakes;
    lakesPath.attr("d", path(lakes));
    if (lastPointer) updateHoverAt(lastPointer.x, lastPointer.y);
  } catch {
    // Lakes are a visual nicety; the map works without them.
  }
}

function rewindIfInverted(feature) {
  // d3-geo expects clockwise exterior rings; GeoJSON files often use the
  // opposite winding, which d3 reads as "the whole globe except this shape".
  if (feature?.geometry && d3.geoArea(feature) > 2 * Math.PI) {
    const geom = feature.geometry;
    if (geom.type === "Polygon") geom.coordinates.forEach((ring) => ring.reverse());
    if (geom.type === "MultiPolygon") geom.coordinates.forEach((poly) => poly.forEach((ring) => ring.reverse()));
  }
}

function getFeatureAt(clientX, clientY) {
  if (isAnimating) return null;
  const el = document.elementFromPoint(clientX, clientY);
  if (!el || !svg.node().contains(el)) return null;
  if (el.closest && el.closest("g.region")) return null;
  const marker = el.closest ? el.closest("g.marker") : null;
  if (marker) return d3.select(marker).datum().feature;
  const country = el.closest ? el.closest("path.country") : null;
  return country ? d3.select(country).datum() : null;
}

function updateHoverAt(clientX, clientY, force = false) {
  const feature = getFeatureAt(clientX, clientY);
  if (!feature) {
    hideHover();
    return;
  }
  if (force || normalizeFeatureId(feature.id) !== hoveredId) {
    showHover(feature, false);
  }
  placeTooltipAtClient(clientX, clientY);
}

let touchTooltipTimer = null;
function flashTouchTooltip(feature, clientX, clientY) {
  showHover(feature, false);
  placeTooltipAtClient(clientX, clientY);
  clearTimeout(touchTooltipTimer);
  touchTooltipTimer = setTimeout(hideHover, 1600);
}

function showHover(feature, fromKeyboard = false) {
  hoveredId = normalizeFeatureId(feature.id);
  hoverPath
    .attr("d", path(feature))
    .classed("is-keyboard", fromKeyboard);
  markerLayer.selectAll("g.marker").classed("is-hovered", (d) => d.id === hoveredId);
  renderTooltipContent(feature);
  tooltip.hidden = false;

  if (fromKeyboard) {
    const [[x0, y0], [x1]] = path.bounds(feature);
    const t = d3.zoomTransform(svg.node());
    placeTooltip(...toWrapCoords(t.apply([(x0 + x1) / 2, y0])));
  }
}

function renderTooltipContent(feature) {
  const country = getCountryData(feature.id);
  const name = country?.name?.common || "Unknown territory";
  const isSelected = selectedIds.has(normalizeFeatureId(feature.id));

  tooltip.innerHTML = "";
  const head = document.createElement("span");
  head.className = "tooltip-head";
  if (getFlagUrl(country)) {
    head.appendChild(createFlagImage(country, "tooltip-flag"));
  }
  const nameEl = document.createElement("span");
  nameEl.className = "tooltip-name";
  nameEl.textContent = name;
  head.appendChild(nameEl);


  const metaEl = document.createElement("span");
  metaEl.className = "tooltip-meta";
  const stat = document.createElement("span");
  stat.textContent = country
    ? (country.population != null ? `${fmtCompact.format(country.population)} people` : "Population N/A")
    : "No data";
  metaEl.appendChild(stat);

  if (country) {
    // Both labels occupy the same grid cell; only one is visible. The cell is
    // always as wide as the longer label, so the tooltip never changes size
    // when the country is added or removed.
    const action = document.createElement("span");
    action.className = `tooltip-action ${isSelected ? "is-remove" : "is-add"}`;
    const add = document.createElement("span");
    add.className = "tooltip-action-add";
    add.textContent = "+ Add";
    const remove = document.createElement("span");
    remove.className = "tooltip-action-remove";
    remove.textContent = "− Remove";
    action.append(add, remove);
    metaEl.appendChild(action);
  }

  tooltip.append(head, metaEl);
}

function hideHover() {
  hoveredId = null;
  hoverPath.attr("d", null);
  markerLayer?.selectAll("g.marker").classed("is-hovered", false);
  tooltip.hidden = true;
}

function placeTooltipAtClient(clientX, clientY) {
  const rect = mapWrap.getBoundingClientRect();
  placeTooltip(clientX - rect.left, clientY - rect.top);
}

function placeTooltip(x, y) {
  const wrapW = mapWrap.clientWidth;
  const wrapH = mapWrap.clientHeight;
  const tipW = tooltip.offsetWidth || 160;
  const tipH = tooltip.offsetHeight || 48;
  const flipX = x + tipW + 24 > wrapW;
  const flipY = y + tipH + 24 > wrapH;
  tooltip.style.left = `${flipX ? x - tipW - 28 : x}px`;
  tooltip.style.top = `${flipY ? y - tipH - 28 : y}px`;
}

function toWrapCoords([vx, vy]) {
  // Convert viewBox coordinates to pixel coordinates inside the map wrapper.
  const svgRect = svg.node().getBoundingClientRect();
  const wrapRect = mapWrap.getBoundingClientRect();
  const scale = Math.min(svgRect.width / MAP_WIDTH, svgRect.height / MAP_HEIGHT);
  const offsetX = (svgRect.width - MAP_WIDTH * scale) / 2;
  const offsetY = (svgRect.height - MAP_HEIGHT * scale) / 2;
  return [
    svgRect.left - wrapRect.left + offsetX + vx * scale,
    svgRect.top - wrapRect.top + offsetY + vy * scale
  ];
}

async function fetchPopulationLookup() {
  const byIso3 = new Map();
  const byName = new Map();

  for (const url of POPULATION_URLS) {
    try {
      const data = await fetchJSON(url);
      ingestPopulationData(data, byIso3, byName);
      if (byIso3.size || byName.size) {
        break;
      }
    } catch {
      // Best-effort enrichment only.
    }
  }

  return { byIso3, byName };
}

async function fetchGdpLookup() {
  const byIso3 = new Map();

  for (const url of GDP_URLS) {
    try {
      const data = await fetchJSON(url);
      ingestGdpData(data, byIso3);
      if (byIso3.size) {
        break;
      }
    } catch {
      // GDP is best-effort enrichment only.
    }
  }

  return byIso3;
}

function ingestPopulationData(data, byIso3, byName) {
  if (data && Array.isArray(data.data)) {
    data.data.forEach((row) => {
      const iso3 = toText(row.iso3).toUpperCase();
      const countryName = toText(row.country);
      const latest = getLatestPopulationFromSeries(row.populationCounts);
      if (latest == null) return;

      if (iso3 && iso3.length === 3) {
        byIso3.set(iso3, latest);
      }
      if (countryName) {
        byName.set(normalizeNameKey(countryName), latest);
      }
    });
    return;
  }

  if (Array.isArray(data) && data.length && data[0].country && data[0].population != null) {
    data.forEach((row) => {
      const name = toText(row.country);
      const population = toNumber(row.population);
      if (!name || population == null) return;
      byName.set(normalizeNameKey(name), population);
    });
  }
}

function ingestGdpData(data, byIso3) {
  if (!Array.isArray(data) || !Array.isArray(data[1])) {
    return;
  }

  const latestByIso3 = new Map();
  data[1].forEach((row) => {
    const iso3 = toText(row.countryiso3code).toUpperCase();
    const year = toNumber(row.date);
    const value = toNumber(row.value);

    if (!iso3 || iso3.length !== 3 || year == null || value == null) {
      return;
    }

    const current = latestByIso3.get(iso3);
    if (!current || year > current.year) {
      latestByIso3.set(iso3, { value, year });
    }
  });

  latestByIso3.forEach((entry, iso3) => {
    byIso3.set(iso3, entry);
  });
}

function getLatestPopulationFromSeries(series) {
  if (!Array.isArray(series) || !series.length) return null;
  let latestYear = -Infinity;
  let latestValue = null;
  for (const entry of series) {
    const year = toNumber(entry.year);
    const value = toNumber(entry.value);
    if (year == null || value == null) continue;
    if (year > latestYear) {
      latestYear = year;
      latestValue = value;
    }
  }
  return latestValue;
}

function normalizeCountries(data, populationLookup, gdpLookup) {
  if (!Array.isArray(data) || !data.length) return [];

  return data.map((c) => {
    const commonName = toText(c?.name?.common) || toText(c?.name) || "Unknown";
    const officialName = toText(c?.name?.official) || toText(c?.official_name) || commonName;
    const nativeName = c?.name?.nativeName || c?.name?.native || c?.nativeName || c?.native || null;

    const cca3 = toText(c.cca3).toUpperCase();
    const fallbackPopulation =
      populationLookup.byIso3.get(cca3) ||
      populationLookup.byName.get(normalizeNameKey(commonName)) ||
      null;

    const population = toNumber(c.population) ?? fallbackPopulation;
    const gdp = gdpLookup.get(cca3) || null;

    return {
      name: {
        common: commonName,
        official: officialName,
        nativeName
      },
      cca2: toText(c.cca2).toUpperCase(),
      cca3,
      ccn3: toText(c.ccn3 || c.numericCode || c.ccn),
      capital: normalizeCapital(c.capital),
      population,
      area: toNumber(c.area),
      gdp: gdp?.value ?? null,
      gdpYear: gdp?.year ?? null,
      region: toText(c.region) || "N/A",
      subregion: toText(c.subregion) || "N/A",
      languages: normalizeLanguages(c.languages),
      currencies: normalizeCurrencies(c.currencies),
      timezones: normalizeTimezones(c.timezones || c.timezone),
      flags: normalizeFlags(c),
      independent: c.independent,
      startOfWeek: toText(c.startOfWeek) || "N/A",
      unMember: c.unMember,
      continents: normalizeContinents(c.continents, c.region)
    };
  });
}

function normalizeCapital(capital) {
  if (!capital) return [];
  return Array.isArray(capital) ? capital : [capital];
}

function normalizeLanguages(languages) {
  if (!languages) return {};
  if (Array.isArray(languages)) {
    return languages.reduce((acc, entry, idx) => {
      const value = toText(entry?.name || entry);
      if (value) acc[`lang_${idx}`] = value;
      return acc;
    }, {});
  }
  return languages;
}

function normalizeCurrencies(currencies) {
  if (!currencies) return {};
  if (Array.isArray(currencies)) {
    return currencies.reduce((acc, entry, idx) => {
      const name = toText(entry?.name || entry);
      if (name) acc[`curr_${idx}`] = { name };
      return acc;
    }, {});
  }
  return currencies;
}

function normalizeTimezones(timezones) {
  if (!timezones) return [];
  return Array.isArray(timezones) ? timezones : [timezones];
}

function normalizeFlags(country) {
  let flags = country.flags;
  if (Array.isArray(flags)) {
    flags = { svg: flags.find((f) => /\.svg/i.test(f)), png: flags.find((f) => /\.png/i.test(f)) };
  }
  return { ...(flags && typeof flags === "object" ? flags : {}), emoji: toText(country.flag) };
}

function getFlagUrl(country) {
  if (!country) return null;
  if (country.flags?.svg || country.flags?.png) return country.flags.svg || country.flags.png;
  return country.cca2 ? `https://flagcdn.com/${country.cca2.toLowerCase()}.svg` : null;
}

function createFlagImage(country, className) {
  const img = document.createElement("img");
  img.className = className;
  img.alt = country?.flags?.alt || `Flag of ${country?.name?.common || "country"}`;
  img.decoding = "async";
  img.src = getFlagUrl(country);
  const fallback = country?.cca2 ? `https://flagcdn.com/w320/${country.cca2.toLowerCase()}.png` : null;
  img.addEventListener("error", () => {
    if (fallback && img.src !== fallback) {
      img.src = fallback;
    } else {
      img.remove();
    }
  });
  return img;
}

function renderFlagDisplay(selectedCountries) {
  if (!flagDisplay) return;
  flagDisplay.innerHTML = "";
  flagDisplay.classList.toggle("is-single", selectedCountries.length === 1);
  flagDisplay.classList.toggle("is-stack", selectedCountries.length > 1);
  if (!selectedCountries.length) return;

  const maxShown = 7;
  selectedCountries.slice(0, maxShown).forEach((country, index) => {
    const frame = document.createElement("span");
    frame.className = "flag-frame";
    frame.style.zIndex = String(maxShown - index);
    frame.title = country.name.common;
    frame.appendChild(createFlagImage(country, "flag-img"));
    flagDisplay.appendChild(frame);

    // On its own, a territory also shows its sovereign country's flag after
    // its own (until it's combined with other countries).
    const sovereign = selectedCountries.length === 1 ? getTerritoryInfo(country)?.sovereign : null;
    if (sovereign) {
      const sub = document.createElement("span");
      sub.className = "flag-frame flag-sovereign";
      sub.title = `${sovereign.name.common}`;
      sub.appendChild(createFlagImage(sovereign, "flag-img"));
      flagDisplay.appendChild(sub);
    }
  });

  if (selectedCountries.length > maxShown) {
    const more = document.createElement("span");
    more.className = "flag-more";
    more.textContent = `+${selectedCountries.length - maxShown}`;
    flagDisplay.appendChild(more);
  }
}

function normalizeContinents(continents, region) {
  if (Array.isArray(continents) && continents.length) return continents;
  if (region) return [region];
  return [];
}

function hydrateCountryMaps(countries, geometries) {
  countryByNumeric = new Map();
  countryByCca2 = new Map(countries.filter((c) => c.cca2).map((c) => [c.cca2, c]));
  geometryByNumeric = new Map();

  countries.forEach((country) => {
    const key = normalizeFeatureId(country.ccn3);
    if (!key) return;
    countryByNumeric.set(key, country);
  });

  geometries.forEach((geometry) => {
    const key = normalizeFeatureId(geometry.id);
    if (!key) return;
    geometryByNumeric.set(key, geometry);
  });
}

function createFlagPatterns(defs, countries) {
  // Kept as a no-op so the setup path remains stable while countries use solid pastel flag colors.
}

function getPatternId(country) {
  if (!country?.cca2) return null;
  return `flag-pattern-${country.cca2.toLowerCase()}`;
}

function getCountryFill(id) {
  const key = normalizeFeatureId(id);
  if (selectedIds.has(key)) {
    return selectedComboColor;
  }
  return colorByNumeric.get(key) || DEFAULT_COUNTRY_FILL;
}

function buildCountryColorMap(geometries) {
  colorByNumeric = new Map();
  const neighbors = topojson.neighbors(geometries);
  const order = geometries
    .map((geometry, index) => ({ index, key: normalizeFeatureId(geometry.id), degree: neighbors[index]?.length || 0 }))
    .filter((entry) => entry.key)
    .sort((a, b) => b.degree - a.degree);

  // Countries with land borders: first colour none of their neighbours use.
  order.filter((entry) => entry.degree > 0).forEach(({ index, key }) => {
    const usedColors = new Set((neighbors[index] || [])
      .map((neighborIndex) => colorByNumeric.get(normalizeFeatureId(geometries[neighborIndex]?.id)))
      .filter(Boolean));
    const color = COUNTRY_COLOR_PALETTE.find((candidate) => !usedColors.has(candidate)) ||
      COUNTRY_COLOR_PALETTE[index % COUNTRY_COLOR_PALETTE.length];
    colorByNumeric.set(key, color);
  });

  // Islands have no land borders, so "first free colour" gave them all the
  // same one. Instead each picks from the same mix of colours the mainland
  // ends up with, avoiding colours used by any land close by, chosen by a
  // stable hash of its ID so the colours don't change between visits.
  const features = topojson.feature(worldTopology, countryObject).features;
  const boxes = features.map((feature) => expandBounds(d3.geoBounds(feature), ISLAND_NEARBY_DEGREES));
  order.filter((entry) => entry.degree === 0).forEach(({ index, key }) => {
    if (colorByNumeric.has(key)) return;
    const used = new Set();
    boxes.forEach((box, other) => {
      if (other === index) return;
      const otherColor = colorByNumeric.get(normalizeFeatureId(geometries[other]?.id));
      if (otherColor && boundsOverlap(boxes[index], box)) used.add(otherColor);
    });
    colorByNumeric.set(key, pickWeightedColor(key, used));
  });
}

const ISLAND_NEARBY_DEGREES = 2.5;
// Roughly how often each palette colour appears on the mainland.
const ISLAND_COLOR_WEIGHTS = [48, 50, 42, 20, 8, 0, 0, 0];

function pickWeightedColor(key, used) {
  let candidates = COUNTRY_COLOR_PALETTE
    .map((color, i) => ({ color, weight: ISLAND_COLOR_WEIGHTS[i] || 0 }))
    .filter((c) => c.weight > 0 && !used.has(c.color));
  if (!candidates.length) {
    candidates = COUNTRY_COLOR_PALETTE.filter((c) => !used.has(c)).map((color) => ({ color, weight: 1 }));
  }
  if (!candidates.length) candidates = COUNTRY_COLOR_PALETTE.map((color) => ({ color, weight: 1 }));
  const total = candidates.reduce((sum, c) => sum + c.weight, 0);
  let roll = (hashString(`island:${key}`) % 10000) / 10000 * total;
  for (const c of candidates) {
    roll -= c.weight;
    if (roll < 0) return c.color;
  }
  return candidates[candidates.length - 1].color;
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// d3.geoBounds can return x0 > x1 for shapes crossing the antimeridian;
// such boxes are split into two ordinary ones.
function expandBounds([[x0, y0], [x1, y1]], pad) {
  const ys = [y0 - pad, y1 + pad];
  if (x0 <= x1) return [[x0 - pad, x1 + pad, ...ys]];
  return [[x0 - pad, 180 + pad, ...ys], [-180 - pad, x1 + pad, ...ys]];
}

function boundsOverlap(a, b) {
  const shifts = [0, 360, -360];
  return a.some(([ax0, ax1, ay0, ay1]) => b.some(([bx0, bx1, by0, by1]) =>
    ay0 <= by1 && by0 <= ay1 && shifts.some((s) => ax0 <= bx1 + s && bx0 + s <= ax1)));
}

const FLAG_COLOR_GROUPS = {
  red: ["AL","AT","BH","BM","CA","CH","CN","CZ","DK","ES","GE","GI","HK","ID","IM","JP","KG","LV","MA","MC","ME","NO","NP","PE","PL","PT","QA","SG","TN","TR","TW","US"],
  blue: ["AR","AU","BA","BB","BZ","CL","CU","EE","EU","FI","FM","GR","GT","HN","IS","IL","KZ","LI","LU","NI","NZ","PA","PY","SE","SO","SV","UY","VE"],
  green: ["BD","BJ","BR","CG","CM","DZ","ET","GH","GN","GW","GY","IE","IR","JM","JO","KE","KW","LY","ML","MR","NG","PK","PS","SA","SN","ST","SY","TJ","TM","TZ","ZM","ZW"],
  yellow: ["AD","BE","BN","BT","CO","DE","EC","ER","LT","MD","MK","MY","RO","RW","SC","TD","UA","VA","VN"],
  white: ["CY","KR","MT"],
  black: ["AO","BW","EE","MW","PG","SS","SZ","TT"],
  orange: ["AM","CI","IN","LK","NE"]
};

const PASTEL_FLAG_COLORS = {
  red: "#efb3ad",
  blue: "#adc9ee",
  green: "#b7d9bd",
  yellow: "#f2df9b",
  white: "#edf0e8",
  black: "#bec3c4",
  orange: "#edc49f"
};

function getPastelFlagColor(country) {
  const code = toText(country?.cca2).toUpperCase();
  if (!code) return DEFAULT_COUNTRY_FILL;

  const matches = Object.entries(FLAG_COLOR_GROUPS)
    .filter(([, codes]) => codes.includes(code))
    .map(([color]) => color);

  if (matches.length) {
    return PASTEL_FLAG_COLORS[matches[matches.length - 1]] || DEFAULT_COUNTRY_FILL;
  }

  const regionFallback = {
    Africa: "green",
    Americas: "blue",
    Asia: "red",
    Europe: "blue",
    Oceania: "blue",
    Antarctic: "white"
  };
  return PASTEL_FLAG_COLORS[regionFallback[country?.region] || "white"] || DEFAULT_COUNTRY_FILL;
}

// Territories that appear on the map as their own shape. Until they're
// combined with other countries, they show their sovereign country's flag,
// and the tooltip/panel say what they are and to whom.
const TERRITORY_STATUS = {
  GL: ["DK", "Autonomous territory"], FO: ["DK", "Autonomous territory"],
  AX: ["FI", "Autonomous region"],
  PR: ["US", "Unincorporated territory"], VI: ["US", "Unincorporated territory"],
  GU: ["US", "Unincorporated territory"], AS: ["US", "Unincorporated territory"],
  MP: ["US", "Commonwealth"], UM: ["US", "Minor outlying islands"],
  BM: ["GB", "Overseas territory"], KY: ["GB", "Overseas territory"], VG: ["GB", "Overseas territory"],
  TC: ["GB", "Overseas territory"], AI: ["GB", "Overseas territory"], MS: ["GB", "Overseas territory"],
  FK: ["GB", "Overseas territory"], SH: ["GB", "Overseas territory"], GS: ["GB", "Overseas territory"],
  IO: ["GB", "Overseas territory"], PN: ["GB", "Overseas territory"], GI: ["GB", "Overseas territory"],
  JE: ["GB", "Crown dependency"], GG: ["GB", "Crown dependency"], IM: ["GB", "Crown dependency"],
  AW: ["NL", "Constituent country"], CW: ["NL", "Constituent country"], SX: ["NL", "Constituent country"],
  NC: ["FR", "Special collectivity"], PF: ["FR", "Overseas collectivity"], WF: ["FR", "Overseas collectivity"],
  MF: ["FR", "Overseas collectivity"], BL: ["FR", "Overseas collectivity"], PM: ["FR", "Overseas collectivity"],
  TF: ["FR", "Overseas territory"],
  CK: ["NZ", "Self-governing, in free association"], NU: ["NZ", "Self-governing, in free association"],
  NF: ["AU", "External territory"], HM: ["AU", "External territory"], CX: ["AU", "External territory"],
  CC: ["AU", "External territory"],
  HK: ["CN", "Special administrative region"], MO: ["CN", "Special administrative region"]
};
const SOVEREIGN_PHRASE = {
  US: "the United States", GB: "the United Kingdom", NL: "the Netherlands"
};

function getTerritoryInfo(country) {
  const entry = country && TERRITORY_STATUS[country.cca2];
  if (!entry) return null;
  const [sovereignCode, status] = entry;
  const sovereign = countryByCca2.get(sovereignCode) || null;
  const sovereignName = SOVEREIGN_PHRASE[sovereignCode] || sovereign?.name?.common || sovereignCode;
  const joiner = status.endsWith("association") ? " with " : " of ";
  return { sovereign, status, label: `${status}${joiner}${sovereignName}` };
}

// The flag to show for a place on its own: a territory shows its sovereign's.
function getDisplayFlagCountry(country) {
  return getTerritoryInfo(country)?.sovereign || country;
}

function getCountryData(id) {
  return countryByNumeric.get(normalizeFeatureId(id)) || null;
}

function getCountryName(id) {
  return getCountryData(id)?.name?.common || null;
}

function toggleCountrySelection(feature) {
  const featureId = normalizeFeatureId(feature.id);
  if (!featureId) {
    return;
  }

  const next = new Set(selectedIds);
  if (next.has(featureId)) {
    next.delete(featureId);
  } else {
    next.add(featureId);
  }

  selectedIds = next;
  renderSelectionState();
}

function clearSelection() {
  selectedIds = new Set();
  renderSelectionState();
}

function setPanelTitle(text) {
  panelTitle.textContent = text;
  const longest = Math.max(...text.split(/\s+/).map((word) => word.length));
  panelTitle.classList.toggle("is-long", longest > 13 && longest <= 18);
  panelTitle.classList.toggle("is-very-long", longest > 18);
}

function renderSelectionState() {
  selectionVersion += 1;
  updateSelectionVisuals();

  const selectedCountries = getSelectedCountries();
  updateSelectionSummary(selectedCountries);
  renderChips(selectedCountries);
  renderFlagDisplay(selectedCountries);

  if (clearSelectionBtn) clearSelectionBtn.hidden = !selectedCountries.length;
  if (zoomFitBtn) zoomFitBtn.disabled = !selectedCountries.length;
  if (emptyState) emptyState.hidden = selectedCountries.length > 0;

  if (!selectedCountries.length) {
    setPanelTitle("Choose a country");
    panelSubtitle.textContent = "Its figures appear here. Choose more to add them up.";
    statGrid.innerHTML = "";
    detailList.innerHTML = "";
    return;
  }

  if (selectedCountries.length === 1) {
    const country = selectedCountries[0];
    setPanelTitle(country.name.common);
    const territory = getTerritoryInfo(country);
    panelSubtitle.textContent = country.name.official;
    if (territory) {
      const note = document.createElement("span");
      note.className = "territory-note";
      note.appendChild(document.createTextNode(territory.label));
      panelSubtitle.appendChild(note);
    }
    renderStats(buildStats(country.population, country.gdp, country.area, country.gdpYear));
    renderDetailPairs(buildCountryDetailPairs(country));
    hydrateLeaderDetails(selectedCountries);
    return;
  }

  const combined = combineCountries(selectedCountries);
  setPanelTitle(buildComboTitle(selectedCountries));
  panelSubtitle.textContent = `A union of ${selectedCountries.length} countries. Shared borders dissolve where they touch.`;
  renderStats(buildStats(
    combined.population,
    combined.gdp,
    combined.area,
    combined.gdpYears.length === 1 ? combined.gdpYears[0] : null
  ));
  renderDetailPairs(buildCombinedDetailPairs(combined));
  hydrateLeaderDetails(selectedCountries);
}

function getSelectedGeometries() {
  if (!countryObject) return [];
  return countryObject.geometries.filter((geometry) => selectedIds.has(normalizeFeatureId(geometry.id)));
}

function updateSelectionVisuals() {
  const isSelected = (geometry) => selectedIds.has(normalizeFeatureId(geometry.id));

  countryLayer.selectAll("path.country")
    .classed("is-selected", (d) => selectedIds.has(normalizeFeatureId(d.id)))
    .attr("aria-pressed", (d) => (selectedIds.has(normalizeFeatureId(d.id)) ? "true" : "false"))
    .attr("fill", (d) => getCountryFill(d.id));

  // Internal borders: every shared edge except those where BOTH sides are selected.
  bordersPath.attr("d", path(topojson.mesh(
    worldTopology,
    countryObject,
    (a, b) => a !== b && !(isSelected(a) && isSelected(b))
  )));

  const edge = getBorderColor();

  markerLayer?.selectAll("g.marker")
    .classed("is-selected", (d) => selectedIds.has(d.id))
    .select(".marker-dot")
    .attr("fill", (d) => getCountryFill(d.id))
    .attr("stroke", (d) => (selectedIds.has(d.id)
      ? edge
      : d3.color(getCountryFill(d.id))?.darker(2.4)?.formatHex() || "#5d6a6e"));

  const selectedGeometries = getSelectedGeometries();
  if (!selectedGeometries.length) {
    comboFillPath.attr("d", null);
    comboHaloPath.attr("d", null);
    comboBorderPath.attr("d", null);
    return;
  }

  // One merged shape for the fill, so there are no anti-aliasing seams between
  // neighbouring selected countries, and one outline around the whole union.
  const outline = path(topojson.mesh(
    worldTopology,
    countryObject,
    (a, b) => (a === b ? isSelected(a) : isSelected(a) !== isSelected(b))
  ));

  comboFillPath
    .attr("d", path(topojson.merge(worldTopology, selectedGeometries)))
    .attr("fill", selectedComboColor);
  comboHaloPath.attr("d", outline).attr("stroke", selectedComboColor);
  comboBorderPath.attr("d", outline).attr("stroke", edge);
}

function getBorderColor() {
  if (!borderColorIsCustom) {
    selectedBorderColor = d3.color(selectedComboColor)?.darker(1.5)?.formatHex() || "#546c74";
    if (comboBorderInput) comboBorderInput.value = selectedBorderColor;
  }
  return selectedBorderColor;
}

function applyComboColorVar() {
  document.documentElement.style.setProperty("--combo", selectedComboColor);
  document.documentElement.style.setProperty("--combo-border", getBorderColor());
}

// Colour changes only recolour what's already drawn (no geometry work), so
// dragging around the colour picker stays smooth.
function applyComboColors() {
  const edge = getBorderColor();
  comboFillPath.attr("fill", selectedComboColor);
  comboHaloPath.attr("stroke", selectedComboColor);
  comboBorderPath.attr("stroke", edge);
  countryLayer.selectAll("path.country.is-selected").attr("fill", selectedComboColor);
  markerLayer.selectAll("g.marker.is-selected .marker-dot").attr("fill", selectedComboColor).attr("stroke", edge);
  applyComboColorVar();
}

function getSelectedCountries() {
  return [...selectedIds]
    .map((id) => getCountryData(id))
    .filter(Boolean)
    .sort((a, b) => a.name.common.localeCompare(b.name.common));
}

function updateSelectionSummary(selectedCountries) {
  if (!selectionSummary) {
    return;
  }

  if (!selectedCountries.length) {
    selectionSummary.textContent = "Nothing selected";
    return;
  }

  const noun = selectedCountries.length === 1 ? "country" : "countries";
  selectionSummary.textContent = `${selectedCountries.length} ${noun} selected`;
}

function renderChips(selectedCountries) {
  if (!chipList) return;
  chipList.innerHTML = "";
  if (selectedCountries.length < 2) return;

  selectedCountries.forEach((country) => {
    const li = document.createElement("li");
    li.className = "chip";
    const label = document.createElement("span");
    label.textContent = country.name.common;
    li.appendChild(createFlagImage(country, "chip-flag"));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.id = normalizeFeatureId(country.ccn3);
    remove.setAttribute("aria-label", `Remove ${country.name.common}`);
    remove.textContent = "×";
    li.append(label, remove);
    chipList.appendChild(li);
  });
}

function buildStats(population, gdp, area, gdpYear) {
  const share = population != null && worldPopulation
    ? `${((population / worldPopulation) * 100).toFixed(population / worldPopulation < 0.001 ? 3 : 1)}% of world`
    : "";
  const areaShare = area != null && worldArea
    ? `${((area / worldArea) * 100).toFixed(area / worldArea < 0.001 ? 3 : 1)}% of world land`
    : "";
  const perCapita = gdp != null && population
    ? `${formatUsd(gdp / population)} per person`
    : (gdpYear ? `Latest ${gdpYear}` : "");

  return [
    ["Population", population != null ? fmtCompact.format(population) : "N/A", share],
    ["GDP (USD)", formatUsd(gdp), perCapita],
    ["Area", area != null ? `${fmtCompact.format(area)} km²` : "N/A", areaShare],
    ["Density", population != null && area ? fmtInt.format(Math.round(population / area)) : "N/A", "people per km²"]
  ];
}

function renderStats(stats) {
  statGrid.innerHTML = "";
  stats.forEach(([label, value, note]) => {
    const tile = document.createElement("div");
    tile.className = "stat";
    const l = document.createElement("div");
    l.className = "stat-label";
    l.textContent = label;
    const v = document.createElement("div");
    v.className = "stat-value";
    v.textContent = value;
    tile.append(l, v);
    if (note) {
      const n = document.createElement("div");
      n.className = "stat-note";
      n.textContent = note;
      tile.appendChild(n);
    }
    statGrid.appendChild(tile);
  });
}

function buildCountryDetailPairs(country) {
  return [
    ["Capital", formatValues(country.capital)],
    ["Head of Executive", "Loading…"],
    ["Native Name", getNativeName(country)],
    ["Population", formatInteger(country.population)],
    ["GDP (USD)", country.gdp != null ? `${formatUsd(country.gdp)}${country.gdpYear ? ` (${country.gdpYear})` : ""}` : "N/A"],
    ["Area (km²)", formatInteger(country.area != null ? Math.round(country.area) : null)],
    ["Region", [country.region, country.subregion].filter(isMeaningful).join(" · ") || "N/A"],
    ["Continents", formatValues(country.continents)],
    ["Languages", formatValues(Object.values(country.languages || {}))],
    ["Currencies", formatCurrencies(country.currencies)],
    ["Time Zones", formatValues(country.timezones)],
    ["UN Member", yesNo(country.unMember)],
    ["Independent", yesNo(country.independent)],
    ["Week Starts", capitalize(country.startOfWeek) || "N/A"]
  ];
}

function combineCountries(countries) {
  const gdpYears = uniqueValues(countries.map((country) => country.gdpYear).filter((year) => year != null));

  return {
    countries,
    nativeNames: uniqueValues(countries.map((country) => getNativeName(country)).filter(isPresent)),
    capitals: uniqueValues(countries.flatMap((country) => country.capital || []).filter(isPresent)),
    population: sumValues(countries.map((country) => country.population)),
    gdp: sumValues(countries.map((country) => country.gdp)),
    gdpYears,
    area: sumValues(countries.map((country) => country.area)),
    regions: uniqueValues(countries.map((country) => country.region).filter(isMeaningful)),
    subregions: uniqueValues(countries.map((country) => country.subregion).filter(isMeaningful)),
    continents: uniqueValues(countries.flatMap((country) => country.continents || []).filter(isPresent)),
    languages: uniqueValues(countries.flatMap((country) => Object.values(country.languages || {})).filter(isPresent)),
    currencies: uniqueValues(countries.flatMap((country) => formatCurrencyList(country.currencies)).filter(isPresent)),
    timezones: uniqueValues(countries.flatMap((country) => country.timezones || []).filter(isPresent)),
    unMembers: countTrue(countries.map((country) => country.unMember)),
    independents: countTrue(countries.map((country) => country.independent)),
    weekStarts: uniqueValues(countries.map((country) => country.startOfWeek).filter(isMeaningful)),
    flags: uniqueValues(countries.map((country) => country.flags?.emoji).filter(isPresent))
  };
}

function buildCombinedDetailPairs(combined) {
  const gdpLabel = combined.gdpYears.length === 1
    ? `GDP (USD, ${combined.gdpYears[0]})`
    : "GDP (USD, latest)";

  return [
    ["Countries", combined.countries.map((country) => country.name.common).join(", ")],
    ["Capitals", formatValues(combined.capitals)],
    ["Heads of Executive", "Loading…"],
    ["Population", formatInteger(combined.population)],
    [gdpLabel, formatUsd(combined.gdp)],
    ["Area (km²)", formatInteger(combined.area != null ? Math.round(combined.area) : null)],
    ["Official Names", combined.countries.map((country) => country.name.official).join(" · ")],
    ["Native Names", formatValues(combined.nativeNames)],
    ["Regions", formatValues(combined.regions)],
    ["Subregions", formatValues(combined.subregions)],
    ["Continents", formatValues(combined.continents)],
    ["Languages", formatValues(combined.languages)],
    ["Currencies", formatValues(combined.currencies)],
    ["Time Zones", formatValues(combined.timezones)],
    ["UN Members", `${combined.unMembers} of ${combined.countries.length}`],
    ["Independent", `${combined.independents} of ${combined.countries.length}`],
    ["Week Starts", formatValues(combined.weekStarts.map(capitalize))]
  ];
}

function capitalize(value) {
  const text = toText(value);
  return text && text !== "N/A" ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

function renderDetailPairs(detailPairs) {
  detailList.innerHTML = "";
  detailPairs.forEach(([label, value]) => addDetail(label, value));
}



function buildComboTitle(countries) {
  return buildBlendedCountryName(countries);
}

function buildBlendedCountryName(countries) {
  const sourceNames = countries
    .map((country) => country.name.common.replace(/\(.+?\)/g, ""))
    .map((name) => name.replace(/[^A-Za-z]/g, ""))
    .filter((name) => name.length >= 3);

  if (!sourceNames.length) {
    return "Newland";
  }

  const fragmentSize = sourceNames.length <= 3 ? 5 : sourceNames.length <= 8 ? 3 : 2;
  const fragments = sourceNames.map((name, index) => {
    if (index === 0) {
      return chooseSafeNameFragment(name, Math.min(fragmentSize, name.length), 0);
    }
    if (index === sourceNames.length - 1) {
      const suffixSize = name.toLowerCase().endsWith("stan") ? 4 : fragmentSize;
      return chooseSafeNameFragment(name, suffixSize, Math.max(0, name.length - suffixSize));
    }
    const middle = Math.max(0, Math.floor((name.length - fragmentSize) / 2));
    return chooseSafeNameFragment(name, fragmentSize, middle);
  });

  const candidates = [
    joinNameFragments(fragments),
    joinNameFragments(fragments, "a"),
    joinNameFragments(fragments.map((fragment, index) => index % 2 ? fragment.split("").reverse().join("") : fragment))
  ];

  const clean = candidates.find((candidate) => isSafeGeneratedName(candidate)) || fragments.join("land");
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

function joinNameFragments(fragments, fallbackVowel = "a") {
  return fragments.reduce((name, fragment, index) => {
    if (!index) {
      return fragment;
    }
    const previous = name.charAt(name.length - 1);
    const next = fragment.charAt(0);
    const joiner = previous && next && isConsonant(previous) && isConsonant(next) ? fallbackVowel : "";
    return `${name}${joiner}${fragment}`;
  }, "");
}

function isConsonant(letter) {
  return /^[bcdfghjklmnpqrstvwxyz]$/i.test(letter);
}

function isSafeGeneratedName(value) {
  const normalized = value.toLowerCase().replace(/[^a-z]/g, "");
  return normalized.length >= 5 && !UNSAFE_NAME_PARTS.some((part) => normalized.includes(part));
}

function chooseSafeNameFragment(name, size, preferredStart) {
  const clean = name.replace(/[^A-Za-z]/g, "");
  const starts = [
    preferredStart,
    0,
    Math.max(0, clean.length - size),
    Math.max(0, Math.floor((clean.length - size) / 2))
  ];

  for (const length of [size, Math.max(2, size - 1), 1]) {
    for (let start of starts) {
      start = Math.max(0, Math.min(clean.length - length, start));
      const fragment = clean.slice(start, start + length);
      if (fragment && !UNSAFE_NAME_PARTS.some((part) => fragment.toLowerCase().includes(part))) {
        return fragment;
      }
    }
  }

  return clean.charAt(0) || "x";
}

function addDetail(label, value) {
  const fragment = rowTemplate.content.cloneNode(true);
  fragment.querySelector("dt").textContent = label;
  const dd = fragment.querySelector("dd");
  dd.textContent = value;
  dd.classList.toggle("is-loading", value === "Loading…");
  detailList.appendChild(fragment);
}

function updateOrInsertDetail(label, value) {
  const rows = Array.from(detailList.querySelectorAll(".row"));
  for (const row of rows) {
    const dt = row.querySelector("dt");
    if (dt?.textContent === label) {
      const dd = row.querySelector("dd");
      if (dd) {
        dd.textContent = value;
        dd.classList.remove("is-loading");
      }
      return;
    }
  }
  addDetail(label, value);
}

function getNativeName(country) {
  const native = country?.name?.nativeName || country?.name?.native;
  if (!native) return "N/A";
  const first = Object.values(native)[0];
  if (typeof first === "string") return first;
  return toText(first?.common) || toText(first?.official) || "N/A";
}

function formatCurrencies(currencies = {}) {
  const values = formatCurrencyList(currencies);
  return values.length ? values.join(", ") : "N/A";
}

function formatCurrencyList(currencies = {}) {
  const values = Object.values(currencies);
  return values
    .map((currency) => {
      if (typeof currency === "string") {
        return currency;
      }
      const name = toText(currency?.name);
      const symbol = toText(currency?.symbol);
      if (!name && !symbol) {
        return "";
      }
      return symbol ? `${name || "Currency"} (${symbol})` : name;
    })
    .filter(Boolean);
}

function yesNo(value) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return "N/A";
}

function formatInteger(value) {
  return value != null ? fmtInt.format(Math.round(value)) : "N/A";
}

function formatUsd(value) {
  if (value == null) return "N/A";
  const abs = Math.abs(value);
  if (abs >= 1e12) return `$${(value / 1e12).toFixed(abs >= 1e13 ? 0 : 1)}T`;
  if (abs >= 1e9) return `$${(value / 1e9).toFixed(abs >= 1e10 ? 0 : 1)}B`;
  if (abs >= 1e6) return `$${(value / 1e6).toFixed(abs >= 1e7 ? 0 : 1)}M`;
  return `$${fmtInt.format(Math.round(value))}`;
}

function formatValues(values) {
  return values && values.length ? values.join(", ") : "N/A";
}

function sumValues(values) {
  const known = values.filter((value) => value != null);
  if (!known.length) {
    return null;
  }
  return known.reduce((sum, value) => sum + value, 0);
}

function countTrue(values) {
  return values.reduce((count, value) => count + (value === true ? 1 : 0), 0);
}

function uniqueValues(values) {
  return [...new Set(values)];
}

function isPresent(value) {
  return toText(value) !== "";
}

function isMeaningful(value) {
  const text = toText(value);
  return text !== "" && text !== "N/A";
}

// ---------- Head of the executive (live from Wikidata) ----------
//
// Wikidata records both a head of state (P35) and a head of government (P6).
// The head of government is the head of the executive in parliamentary systems
// (UK, Germany, Japan…) and in presidential ones it is the president anyway
// (US, Mexico, Brazil…). The exception is countries where a prime minister
// exists but the president holds executive power; for those we read the
// head of state instead. Ceremonial monarchs/presidents are never shown.
const HEAD_OF_STATE_EXECUTIVES = new Set([
  "FR", "RU", "UA", "BY", "EG", "DZ", "TN", "MR", "SY", "CN", "KP", "TW", "LK",
  "KZ", "UZ", "TJ", "KG", "AZ", "TM", "PE", "GY", "HT", "NA", "UG", "TZ", "RW",
  "BI", "MZ", "MG", "CM", "SN", "CI", "GN", "BF", "ML", "NE", "TD", "GA", "CG",
  "CD", "CF", "GQ", "DJ", "TG"
]);
const LEADER_STORE_KEY = "wim-exec-heads-v2";
const PROFILE_STORE_KEY = "wim-leader-profiles-v1";
const QID_STORE_KEY = "wim-country-qids-v1";
const LEADER_TTL_MS = 12 * 60 * 60 * 1000;

function readStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable (private mode); caching is optional.
  }
}

async function wikidataApi(params) {
  const url = new URL(WIKIDATA_API);
  Object.entries({ format: "json", origin: "*", maxlag: "5", ...params })
    .forEach(([key, value]) => url.searchParams.set(key, value));
  return fetchJSON(url.toString());
}

async function getClaims(qid, property) {
  const data = await wikidataApi({ action: "wbgetclaims", entity: qid, property });
  return data?.claims?.[property] || [];
}

function statementStart(statement) {
  return statement?.qualifiers?.P580?.[0]?.datavalue?.value?.time || "";
}

// The current holder: not deprecated, no end date, preferred rank first, then
// the most recent start date (old holders are sometimes left without an end).
function pickCurrentStatement(statements) {
  return (statements || [])
    .filter((s) => s.rank !== "deprecated" && s.mainsnak?.snaktype === "value" && !s.qualifiers?.P582)
    .sort((a, b) =>
      (b.rank === "preferred") - (a.rank === "preferred") ||
      statementStart(b).localeCompare(statementStart(a)))[0] || null;
}

function entityIdOf(statement) {
  return statement?.mainsnak?.datavalue?.value?.id || null;
}

async function getCountryQid(cca2) {
  const store = readStore(QID_STORE_KEY) || {};
  if (store[cca2]) return store[cca2];

  const data = await wikidataApi({
    action: "query",
    list: "search",
    srsearch: `haswbstatement:P297=${cca2}`,
    srlimit: "5",
    srprop: ""
  });
  const hits = (data?.query?.search || []).map((hit) => hit.title).filter((t) => /^Q\d+$/.test(t));
  let qid = hits[0] || null;

  if (hits.length > 1) {
    // Skip dissolved states that still carry the code.
    for (const candidate of hits) {
      const dissolved = await getClaims(candidate, "P576");
      if (!dissolved.length) {
        qid = candidate;
        break;
      }
    }
  }

  if (qid) {
    store[cca2] = qid;
    writeStore(QID_STORE_KEY, store);
  }
  return qid;
}

async function resolveExecutive(cca2) {
  const qid = await getCountryQid(cca2);
  if (!qid) return null;

  const useHeadOfState = HEAD_OF_STATE_EXECUTIVES.has(cca2);
  const personProp = useHeadOfState ? "P35" : "P6";
  const officeProp = useHeadOfState ? "P1906" : "P1313";

  const [personClaims, officeClaims] = await Promise.all([
    getClaims(qid, personProp),
    getClaims(qid, officeProp)
  ]);
  let statement = pickCurrentStatement(personClaims);
  let officeStatement = pickCurrentStatement(officeClaims);

  // A few entries have no head of government recorded; fall back to the
  // head of state (typically an executive president or absolute monarch).
  if (!statement && !useHeadOfState) {
    const [fallbackPeople, fallbackOffice] = await Promise.all([getClaims(qid, "P35"), getClaims(qid, "P1906")]);
    statement = pickCurrentStatement(fallbackPeople);
    officeStatement = pickCurrentStatement(fallbackOffice);
  }
  if (!statement) return null;

  const start = statementStart(statement) || null;
  const since = start?.match(/^[+-]?(\d{4})/)?.[1] || null;
  return { personId: entityIdOf(statement), officeId: entityIdOf(officeStatement), since, start };
}

function pickLabel(entity) {
  const labels = entity?.labels || {};
  return labels.en?.value || labels.mul?.value || Object.values(labels)[0]?.value || null;
}

async function mapWithLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = await worker(items[index]);
      } catch {
        results[index] = null;
      }
    }
  });
  await Promise.all(runners);
  return results;
}

async function getExecutiveHeads(countries) {
  const store = readStore(LEADER_STORE_KEY) || {};
  const now = Date.now();
  const output = new Map();
  const missing = [];

  countries.forEach((country) => {
    const code = country.cca2;
    if (!code) return;
    const memo = leaderCache.get(code) || store[code];
    if (memo && now - memo.at < LEADER_TTL_MS) {
      output.set(code, memo);
    } else {
      missing.push(code);
    }
  });

  if (!missing.length) return output;

  const resolved = await mapWithLimit(missing, 3, resolveExecutive);
  const ids = [...new Set(resolved.flatMap((r) => (r ? [r.personId, r.officeId] : [])).filter(Boolean))];
  const labels = new Map();

  for (let i = 0; i < ids.length; i += 50) {
    const data = await wikidataApi({
      action: "wbgetentities",
      ids: ids.slice(i, i + 50).join("|"),
      props: "labels",
      languages: "en|mul",
      languagefallback: "1"
    });
    Object.entries(data?.entities || {}).forEach(([id, entity]) => labels.set(id, pickLabel(entity)));
  }

  missing.forEach((code, index) => {
    const r = resolved[index];
    if (!r) return;
    const entry = {
      name: labels.get(r.personId) || null,
      office: labels.get(r.officeId) || null,
      since: r.since,
      start: r.start,
      personId: r.personId,
      officeId: r.officeId,
      at: now
    };
    if (!entry.name) return;
    leaderCache.set(code, entry);
    store[code] = entry;
    output.set(code, entry);
  });

  writeStore(LEADER_STORE_KEY, store);
  return output;
}

function shortOffice(office) {
  // "President of Mexico" → "President", "Federal Chancellor of Germany" → "Federal Chancellor"
  return office ? office.replace(/\s+of\s+(the\s+)?[A-Z].*$/, "").trim() : null;
}

// ---------- Leader profile cards (photo, age, party, term) ----------

const PROFILE_TTL_MS = 12 * 60 * 60 * 1000;
const profileCache = new Map();
const profileRequests = new Map();
const fmtDate = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function pickBestStatement(statements) {
  return (statements || [])
    .filter((s) => s.rank !== "deprecated" && s.mainsnak?.snaktype === "value")
    .sort((a, b) => (b.rank === "preferred") - (a.rank === "preferred"))[0] || null;
}

function qualifierTime(statement, prop) {
  return statement?.qualifiers?.[prop]?.[0]?.datavalue?.value?.time || "";
}

// Wikidata time strings look like "+2025-01-20T00:00:00Z"; month or day may be
// "00" when only the year (or year and month) is known.
function parseWikiTime(time) {
  const m = toText(time).match(/^([+-]?)(\d{1,4})-(\d{2})-(\d{2})/);
  if (!m || m[1] === "-") return null;
  const year = Number(m[2]);
  const month = Number(m[3]);
  const day = Number(m[4]);
  return {
    year,
    month,
    day,
    date: new Date(Date.UTC(year, Math.max(month, 1) - 1, Math.max(day, 1))),
    precision: day ? "day" : month ? "month" : "year"
  };
}

function formatWikiDate(parsed) {
  if (!parsed) return null;
  if (parsed.precision === "day") return fmtDate.format(parsed.date);
  if (parsed.precision === "month") return fmtMonth.format(parsed.date);
  return String(parsed.year);
}

function computeAge(birth) {
  if (!birth) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - birth.year;
  if (birth.precision !== "year") {
    const month = now.getUTCMonth() + 1;
    const day = now.getUTCDate();
    const bDay = birth.precision === "day" ? birth.day : 1;
    if (month < birth.month || (month === birth.month && day < bDay)) age -= 1;
  }
  return age;
}

function formatDuration(from) {
  if (!from) return null;
  const now = new Date();
  let months = (now.getUTCFullYear() - from.year) * 12 + (now.getUTCMonth() + 1 - Math.max(from.month, 1));
  if (from.precision === "day" && now.getUTCDate() < from.day) months -= 1;
  if (months < 0) return null;
  if (months < 1) return "less than a month in office";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} year${years === 1 ? "" : "s"}`);
  if (rest) parts.push(`${rest} month${rest === 1 ? "" : "s"}`);
  return `${parts.join(", ")} in office`;
}

function ordinal(n) {
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
  return `${n}${suffix}`;
}

// Separate stints in the same office (e.g. 2017–2021 and 2025–) count as
// separate terms; back-to-back statements (re-elections, new cabinets with no
// gap) are merged so a continuous run counts once.
function summarizeTerms(positionStatements, officeId) {
  const held = (positionStatements || []).filter((s) =>
    s.rank !== "deprecated" && s.mainsnak?.datavalue?.value?.id === officeId);
  if (!held.length) return { current: null, stint: null, stints: 0 };

  const periods = held
    .map((s) => ({
      statement: s,
      start: parseWikiTime(qualifierTime(s, "P580")),
      end: parseWikiTime(qualifierTime(s, "P582"))
    }))
    .filter((p) => p.start)
    .sort((a, b) => a.start.date - b.start.date);

  const GAP_MS = 120 * 24 * 60 * 60 * 1000;
  let stints = 0;
  let lastEnd = null;
  let current = null;
  let currentStint = null;
  periods.forEach((p) => {
    if (!lastEnd || p.start.date - lastEnd > GAP_MS) stints += 1;
    lastEnd = p.end ? p.end.date : new Date(8640000000000000);
    if (!p.end) {
      if (!current) currentStint = stints;
      current = current || p;
    }
  });

  // Stretch the current period back to the start of its continuous run.
  let runStart = current?.start || null;
  if (current) {
    for (let i = periods.indexOf(current) - 1; i >= 0; i--) {
      const prev = periods[i];
      if (prev.end && runStart.date - prev.end.date <= GAP_MS) {
        runStart = prev.start;
      } else break;
    }
  }

  return { current, runStart, stint: currentStint, stints };
}

async function fetchLeaderProfiles(heads) {
  const store = readStore(PROFILE_STORE_KEY) || {};
  const now = Date.now();
  const todo = [];

  heads.forEach((head) => {
    const id = head.personId;
    if (!id || profileCache.has(id) || profileRequests.has(id)) return;
    const memo = store[id];
    if (memo && now - memo.at < PROFILE_TTL_MS && memo.officeId === head.officeId) {
      profileCache.set(id, memo);
    } else {
      todo.push(head);
    }
  });
  if (!todo.length) return;

  const job = (async () => {
    const entities = {};
    for (let i = 0; i < todo.length; i += 10) {
      const data = await wikidataApi({
        action: "wbgetentities",
        ids: todo.slice(i, i + 10).map((h) => h.personId).join("|"),
        props: "claims"
      });
      Object.assign(entities, data?.entities || {});
    }

    const drafts = todo.map((head) => {
      const claims = entities[head.personId]?.claims || {};
      const image = pickBestStatement(claims.P18)?.mainsnak?.datavalue?.value || null;
      const birth = pickBestStatement(claims.P569)?.mainsnak?.datavalue?.value?.time || null;
      const partyStatement = pickCurrentStatement(claims.P102) || pickBestStatement(claims.P102);
      const terms = head.officeId ? summarizeTerms(claims.P39, head.officeId) : { current: null };
      const seriesOrdinal = Number(terms.current?.statement?.qualifiers?.P1545?.[0]?.datavalue?.value);
      return {
        personId: head.personId,
        officeId: head.officeId,
        image,
        birth,
        partyId: entityIdOf(partyStatement),
        termStart: terms.runStart ? qualifierTimeFromParsed(terms.runStart) : head.start || null,
        termNumber: terms.stints > 1 ? terms.stint : null,
        seriesOrdinal: Number.isInteger(seriesOrdinal) && seriesOrdinal > 0 ? seriesOrdinal : null,
        at: now
      };
    });

    const partyIds = [...new Set(drafts.map((d) => d.partyId).filter(Boolean))];
    const partyLabels = new Map();
    for (let i = 0; i < partyIds.length; i += 50) {
      const data = await wikidataApi({
        action: "wbgetentities",
        ids: partyIds.slice(i, i + 50).join("|"),
        props: "labels",
        languages: "en|mul",
        languagefallback: "1"
      });
      Object.entries(data?.entities || {}).forEach(([id, entity]) => partyLabels.set(id, pickLabel(entity)));
    }

    const fresh = readStore(PROFILE_STORE_KEY) || {};
    drafts.forEach((d) => {
      d.party = d.partyId ? partyLabels.get(d.partyId) || null : null;
      profileCache.set(d.personId, d);
      fresh[d.personId] = d;
    });
    writeStore(PROFILE_STORE_KEY, fresh);
  })();

  todo.forEach((h) => profileRequests.set(h.personId, job));
  try {
    await job;
  } finally {
    todo.forEach((h) => profileRequests.delete(h.personId));
  }
}

function qualifierTimeFromParsed(parsed) {
  const pad = (n) => String(n).padStart(2, "0");
  return `+${parsed.year}-${pad(parsed.month)}-${pad(parsed.day)}T00:00:00Z`;
}

function commonsThumb(file, width = 240) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
}

let leaderCard = null;
let leaderCardAnchor = null;
let leaderCardHideTimer = null;

function ensureLeaderCard() {
  if (leaderCard) return leaderCard;
  leaderCard = document.createElement("div");
  leaderCard.className = "leader-card";
  leaderCard.id = "leader-card";
  leaderCard.setAttribute("role", "tooltip");
  leaderCard.hidden = true;
  document.body.appendChild(leaderCard);

  const hideNow = () => hideLeaderCard(true);
  window.addEventListener("scroll", hideNow, { capture: true, passive: true });
  window.addEventListener("resize", hideNow);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hideNow();
  });
  document.addEventListener("pointerdown", (event) => {
    if (leaderCardAnchor && !leaderCardAnchor.contains(event.target)) hideNow();
  });
  return leaderCard;
}

function buildLeaderCardContent(head, country) {
  const profile = profileCache.get(head.personId) || null;
  const loading = !profile && profileRequests.has(head.personId);
  const frag = document.createDocumentFragment();

  const photo = document.createElement("div");
  photo.className = "leader-photo";
  const initials = (head.name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
  const fallback = document.createElement("span");
  fallback.className = "leader-photo-fallback";
  fallback.textContent = loading ? "" : initials;
  photo.appendChild(fallback);
  if (profile?.image) {
    const img = document.createElement("img");
    img.alt = `Photo of ${head.name}`;
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.src = commonsThumb(profile.image);
    img.addEventListener("load", () => photo.classList.add("has-image"));
    img.addEventListener("error", () => img.remove());
    photo.appendChild(img);
  }
  if (loading) photo.classList.add("is-loading");

  const body = document.createElement("div");
  body.className = "leader-body";

  const name = document.createElement("div");
  name.className = "leader-name";
  name.textContent = head.name;

  const office = document.createElement("div");
  office.className = "leader-office";
  const officeText = head.office || "Head of executive";
  office.textContent = profile?.seriesOrdinal ? `${ordinal(profile.seriesOrdinal)} ${officeText}` : officeText;
  if (country && !/\bof\b/.test(officeText)) office.textContent += ` · ${country.name.common}`;

  const facts = document.createElement("dl");
  facts.className = "leader-facts";
  const addFact = (label, value, note) => {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    if (value === "Loading…") dd.classList.add("is-loading");
    if (note) {
      const small = document.createElement("span");
      small.className = "leader-note";
      small.textContent = note;
      dd.appendChild(small);
    }
    facts.append(dt, dd);
  };

  if (loading) {
    addFact("Age", "Loading…");
    addFact("Party", "Loading…");
    addFact("Term", "Loading…");
  } else {
    const birth = parseWikiTime(profile?.birth);
    const age = computeAge(birth);
    addFact("Age", age != null ? `${age}` : "Not listed", birth ? `Born ${formatWikiDate(birth)}` : null);
    addFact("Party", profile?.party || "Not listed");

    const start = parseWikiTime(profile?.termStart || head.start);
    const termLabel = profile?.termNumber ? `${ordinal(profile.termNumber)} term, since ` : "Since ";
    addFact(
      "Term",
      start ? `${termLabel}${formatWikiDate(start)}` : head.since ? `${termLabel}${head.since}` : "Not listed",
      formatDuration(start)
    );
  }

  const source = document.createElement("div");
  source.className = "leader-source";
  source.textContent = "Source: Wikidata";

  body.append(name, office, facts, source);
  frag.append(photo, body);
  return frag;
}

function renderLeaderCard(anchor, head, country) {
  const card = ensureLeaderCard();
  card.replaceChildren(buildLeaderCardContent(head, country));
  card.hidden = false;
  positionLeaderCard(anchor);
}

function positionLeaderCard(anchor) {
  const card = leaderCard;
  const margin = 10;
  const rect = anchor.getBoundingClientRect();
  card.style.left = "0px";
  card.style.top = "0px";
  const { width, height } = card.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;

  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(margin, Math.min(left, vw - width - margin));
  let top = rect.bottom + 8;
  let placement = "below";
  if (top + height > vh - margin && rect.top - 8 - height >= margin) {
    top = rect.top - 8 - height;
    placement = "above";
  }
  top = Math.max(margin, Math.min(top, vh - height - margin));
  card.style.left = `${Math.round(left)}px`;
  card.style.top = `${Math.round(top)}px`;
  card.dataset.placement = placement;
}

async function showLeaderCard(anchor, head, country) {
  clearTimeout(leaderCardHideTimer);
  leaderCardAnchor = anchor;
  renderLeaderCard(anchor, head, country);
  if (!profileCache.has(head.personId)) {
    try {
      await (profileRequests.get(head.personId) || fetchLeaderProfiles([head]));
    } catch {
      // Card falls back to "Not listed" values below.
    }
    if (leaderCardAnchor === anchor && anchor.isConnected) renderLeaderCard(anchor, head, country);
  }
}

function hideLeaderCard(immediate = false) {
  clearTimeout(leaderCardHideTimer);
  const hide = () => {
    if (leaderCard) leaderCard.hidden = true;
    leaderCardAnchor = null;
  };
  if (immediate) hide();
  else leaderCardHideTimer = setTimeout(hide, 120);
}

function createLeaderLink(head, country) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "leader-link";
  button.textContent = head.name;
  button.setAttribute("aria-describedby", "leader-card");
  if (!head.personId) return button;

  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") showLeaderCard(button, head, country);
  });
  button.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") hideLeaderCard();
  });
  button.addEventListener("focus", () => showLeaderCard(button, head, country));
  button.addEventListener("blur", () => hideLeaderCard());
  // Touch screens have no hover: a tap toggles the card.
  button.addEventListener("click", () => {
    if (leaderCardAnchor === button && !leaderCard?.hidden) hideLeaderCard(true);
    else showLeaderCard(button, head, country);
  });
  return button;
}

function getDetailValue(label) {
  updateOrInsertDetail(label, "");
  const row = Array.from(detailList.querySelectorAll(".row"))
    .find((r) => r.querySelector("dt")?.textContent === label);
  return row?.querySelector("dd") || null;
}

async function hydrateLeaderDetails(countries) {
  const requestVersion = selectionVersion;
  let heads;
  try {
    heads = await getExecutiveHeads(countries);
  } catch {
    heads = new Map();
  }

  if (requestVersion !== selectionVersion) {
    return;
  }

  hideLeaderCard(true);
  const single = countries.length === 1;
  const dd = getDetailValue(single ? "Head of Executive" : "Heads of Executive");
  if (!dd) return;
  dd.replaceChildren();
  dd.classList.add("leader-value");

  if (single) {
    const country = countries[0];
    const head = heads.get(country.cca2);
    if (!head) {
      dd.textContent = "Unavailable right now";
    } else {
      const meta = [head.office, head.since ? `since ${head.since}` : null].filter(Boolean).join(", ");
      dd.append(createLeaderLink(head, country));
      if (meta) dd.append(document.createTextNode(` · ${meta}`));
    }
  } else {
    countries.forEach((country) => {
      const head = heads.get(country.cca2);
      const line = document.createElement("div");
      line.className = "leader-line";
      line.append(document.createTextNode(`${country.name.common}: `));
      if (!head) {
        line.append(document.createTextNode("unavailable"));
      } else {
        line.append(createLeaderLink(head, country));
        const role = shortOffice(head.office);
        if (role) line.append(document.createTextNode(` (${role})`));
      }
      dd.append(line);
    });
  }

  // Warm the cards in the background so the first hover is instant.
  fetchLeaderProfiles([...heads.values()]).catch(() => {});
}

async function fetchFromAny(urls, label) {
  const errors = [];
  for (const url of urls) {
    try {
      return await fetchJSON(url);
    } catch (err) {
      errors.push(`${url} -> ${err.message}`);
    }
  }
  throw new Error(`Could not load ${label}. Tried: ${errors.join(" | ")}`);
}

async function loadOneOf(urls, label) {
  const errors = [];
  for (const url of urls) {
    try {
      await loadScript(url);
      return;
    } catch (err) {
      errors.push(`${url} -> ${err.message}`);
    }
  }
  throw new Error(`Could not load ${label}. Tried: ${errors.join(" | ")}`);
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = url;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error("script load failed"));
    document.head.appendChild(el);
  });
}

function normalizeFeatureId(id) {
  const text = toText(id);
  return text ? text.padStart(3, "0") : "";
}

function normalizeNameKey(name) {
  return toText(name).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function toText(value) {
  if (value == null) return "";
  return String(value).trim();
}

function toNumber(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}
