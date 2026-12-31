const $ = (id) => document.getElementById(id);
// Assets below the 100-year flood level, billions of 2001 US dollars: Nicholls et al., OECD 2007, table 2.
const CITIES = [
  ["Miami", "United States", 25.78, -80.21, 416.29, 3513.04], ["Guangzhou", "China", 23.02, 113.4, 84.17, 3357.72], ["New York and Newark", "United States", 40.7, -74.05, 320.2, 2147.35],
  ["Kolkata", "India", 22.55, 88.32, 31.99, 1961.44], ["Shanghai", "China", 31.23, 121.5, 72.86, 1771.17], ["Mumbai", "India", 19.05, 72.9, 46.2, 1598.05], ["Tianjin", "China", 39.02, 117.6, 29.62, 1231.48],
  ["Tokyo", "Japan", 35.64, 139.82, 174.29, 1207.07], ["Hong Kong", "China", 22.36, 114.1, 35.94, 1163.89], ["Bangkok", "Thailand", 13.68, 100.54, 38.72, 1117.54], ["Ningbo", "China", 29.92, 121.65, 9.26, 1073.93],
  ["New Orleans", "United States", 29.97, -90.07, 233.69, 1013.45], ["Osaka and Kobe", "Japan", 34.67, 135.42, 215.62, 968.96], ["Amsterdam", "Netherlands", 52.38, 4.9, 128.33, 843.7], ["Rotterdam", "Netherlands", 51.91, 4.42, 114.89, 825.68],
  ["Ho Chi Minh City", "Vietnam", 10.74, 106.73, 26.86, 652.82], ["Nagoya", "Japan", 35.09, 136.85, 109.22, 623.42], ["Qingdao", "China", 36.13, 120.28, 2.72, 601.59], ["Virginia Beach", "United States", 36.87, -76.15, 84.64, 581.69], ["Alexandria", "Egypt", 31.18, 29.92, 28.46, 563.28],
].map(([name, country, lat, lon, now, later]) => ({ name, country, lat, lon, now, later }));
const PATHS = [
  { name: "Fast cuts", heat: "+1.4°C", low: .28, high: .55, note: "SSP1-1.9. Emissions reach zero around 2050." },
  { name: "Roughly today's course", heat: "+2.7°C", low: .44, high: .76, note: "SSP2-4.5. Emissions stay near today's until mid-century, then fall." },
  { name: "Emissions double", heat: "+4.4°C", low: .63, high: 1.01, note: "SSP5-8.5. Carbon dioxide emissions double by 2050." },
];
let when = "now", chosen = null, rise = 1;
const money = (n) => n >= 1000 ? `$${(n / 1000).toFixed(1)} trillion` : `$${Math.round(n)} billion`;

/* ---------- the map ---------- */
const map = L.map("map", { minZoom: 2, maxZoom: 15, worldCopyJump: true, zoomSnap: .5, attributionControl: true }).setView([25, 15], 2);
map.attributionControl.setPrefix(false);

const Flood = L.GridLayer.extend({
  createTile(at, done) {
    const tile = L.DomUtil.create("canvas"), { x: w, y: h } = this.getTileSize(), image = new Image();
    tile.width = w; tile.height = h; tile.at = at;
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const g = tile.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0, w, h);
      const { data } = g.getImageData(0, 0, w, h), height = tile.ground = new Float32Array(w * h);
      for (let i = 0, p = 0; i < height.length; i++, p += 4) height[i] = data[p] * 256 + data[p + 1] + data[p + 2] / 256 - 32768;
      paint(tile); done(null, tile); measureSoon();
    };
    image.onerror = () => done(null, tile);
    image.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${at.z}/${at.x}/${at.y}.png`;
    return tile;
  },
});
// Sea in pale steps by depth, low ground in chart buff shaded by slope, and what the slider covers in blue.
function paint(tile) {
  const { width: w, ground } = tile; if (!ground) return;
  const g = tile.getContext("2d"), out = g.createImageData(w, w), d = out.data;
  tile.wet = tile.dry = 0;
  const steep = 26 / (1 + 2 ** (12 - tile.at.z));
  for (let i = 0, p = 0; i < ground.length; i++, p += 4) {
    const e = ground[i]; let r, gr, b;
    if (e <= 0) { const step = e > -10 ? 0 : e > -50 ? 1 : e > -200 ? 2 : 3; r = 184 + step * 11; gr = 215 + step * 6; b = 226 + step * 4; }
    else if (e <= rise) { r = 47; gr = 127; b = 184; tile.wet++; }
    else {
      tile.dry++;
      const next = i % w < w - 1 ? ground[i + 1] : e, slope = Math.max(-26, Math.min(26, (e - next) * steep / 40)), high = Math.min(1, e / 2600);
      r = 243 - high * 32 + slope; gr = 227 - high * 40 + slope; b = 179 - high * 38 + slope;
    }
    d[p] = r; d[p + 1] = gr; d[p + 2] = b; d[p + 3] = 255;
  }
  g.putImageData(out, 0, 0);
}
const flood = new Flood({ attribution: 'Heights: <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>', maxNativeZoom: 14, noWrap: false }).addTo(map);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { minZoom: 8, maxZoom: 15, className: "streets", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
fetch("countries.geo.json").then((answer) => answer.json()).then((shapes) => {
  const borders = L.geoJSON(shapes, { interactive: false, style: { color: "#20303f", weight: .6, opacity: .55, fill: false } });
  const toggle = () => map.getZoom() < 8 ? borders.addTo(map) : borders.remove(); map.on("zoomend", toggle); toggle();
}).catch(() => {});

let waiting;
function measureSoon() { clearTimeout(waiting); waiting = setTimeout(measure, 160); }
function measure() {
  if (map.getZoom() < 8) { $("area").textContent = "Choose a city, or zoom in to a coast."; return; }
  const view = map.getBounds(); let wet = 0, dry = 0;
  for (const { el, coords } of Object.values(flood._tiles)) {
    if (!el.ground || coords.z !== flood._tileZoom || !view.intersects(flood._tileCoordsToBounds(coords))) continue;
    const middle = flood._tileCoordsToBounds(coords).getCenter().lat, side = 40075 * Math.cos(middle * Math.PI / 180) / 2 ** coords.z / 256;
    wet += el.wet * side * side; dry += el.dry * side * side;
  }
  const share = wet + dry ? wet / (wet + dry) * 100 : 0;
  $("area").textContent = rise ? `About ${Math.round(wet).toLocaleString()} km² of land here is lower than that, ${share < 1 ? "under 1" : Math.round(share)}%.` : "Today's sea level.";
}
let frame;
function setRise(value, from) {
  rise = +value; $("rise").value = rise; $("level").textContent = `+${rise} m`;
  document.querySelectorAll("#paths button").forEach((button, i) => button.setAttribute("aria-pressed", i === from));
  $("path-note").textContent = from === undefined ? "Range of sea-level rise since about 2000." : PATHS[from].note;
  cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { for (const { el } of Object.values(flood._tiles)) paint(el); measureSoon(); });
}
map.on("moveend", measureSoon);
$("rise").oninput = (event) => setRise(event.target.value);

/* ---------- the list ---------- */
$("paths").replaceChildren(...PATHS.map((path, i) => {
  const button = document.createElement("button"); button.type = "button"; button.setAttribute("aria-pressed", "false");
  button.innerHTML = `${path.name}<span>${path.heat}</span><span>${path.low.toFixed(2)} to ${path.high.toFixed(2)} m</span>`;
  button.onclick = () => setRise(Math.round(path.high * 2) / 2, i); return button;
}));
for (const city of CITIES) {
  city.pin = L.marker([city.lat, city.lon], { icon: L.divIcon({ className: "pin", iconSize: [10, 10] }), title: "", keyboard: false }).addTo(map).on("click", () => visit(city));
  city.row = document.createElement("li");
  city.row.innerHTML = `<button type="button"><span>${city.name}<small>${city.country}</small></span><b></b><i></i></button>`;
  city.row.firstChild.onclick = () => visit(city);
}
function draw() {
  const most = Math.max(...CITIES.map((city) => city[when])), sorted = [...CITIES].sort((a, b) => b[when] - a[when]);
  for (const city of CITIES) {
    const size = 9 + Math.sqrt(city[when] / most) * 34;
    city.pin.setIcon(L.divIcon({ className: `pin${city === chosen ? " is-on" : ""}`, iconSize: [size, size] })); city.pin.unbindTooltip().bindTooltip(`${city.name}, ${money(city[when])}`, { direction: "top", offset: [0, -size / 2] });
    city.row.querySelector("b").textContent = money(city[when]); city.row.querySelector("i").style.width = `calc(${city[when] / most * 100}% - 12px)`;
    city.row.firstChild.toggleAttribute("aria-current", city === chosen);
  }
  $("cities").replaceChildren(...sorted.map((city) => city.row));
  $("total").textContent = `These 20 together: ${money(CITIES.reduce((sum, city) => sum + city[when], 0))}`;
}
function visit(city) { chosen = city; draw(); map.flyTo([city.lat, city.lon], 11, { duration: 1.4 }); }
$("when").onclick = (event) => { const button = event.target.closest("button"); if (!button) return; when = button.dataset.when; for (const other of $("when").children) other.setAttribute("aria-pressed", other === button); draw(); };
$("save").onclick = () => {
  const rows = [["City", "Country", "Assets exposed 2005 (US$ bn)", "Assets exposed 2070s (US$ bn)"], ...CITIES.map((city) => [city.name, city.country, city.now, city.later])];
  const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" })); link.download = "coastal-assets.csv"; link.click();
};
new ResizeObserver(() => map.invalidateSize()).observe($("map"));
setRise(1); draw();
