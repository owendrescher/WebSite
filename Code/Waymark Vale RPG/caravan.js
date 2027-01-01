"use strict";
// Caravans: covered wagons that carry you between settlements for gold, and take ship
// where the road runs out. A wagon stands in every village, town, city and port. Fares
// follow the real roads and sea lanes, and the ride is shown on the map as it happens.

const MILE_CHUNKS = 5280 / GRID_FEET / CHUNK_TILES;
const CARAVAN_FARES = { base: 2, roadMile: 3, passage: 5, seaMile: 3 };
const CARAVAN_MINUTES = { base: 20, roadMile: 70, passage: 60, seaMile: 45 };
const CARAVAN_REACH = TILE * 2.1;

const caravans = { seed: null, lanes: null, network: null, spots: new Map(), trips: null, openLands: new Set(), blockedAt: new Map() };

function caravanState() {
  if (caravans.seed !== worldSeed) Object.assign(caravans, { seed: worldSeed, lanes: null, network: null, spots: new Map(), trips: null, blockedAt: new Map() });
  return caravans;
}

function hasCaravan(settlement) {
  return !!settlement && (settlement.vale || settlement.port || settlement.rank !== "hamlet");
}

// The settlement you're standing in, if a caravan leaves from it.
function caravanHere() {
  if (gameMode !== "world") return null;
  const settlement = nearestSettlement(player.x, player.y);
  return hasCaravan(settlement) && Math.hypot(settlement.x - player.x, settlement.y - player.y) < (settlement.radius * 1.45 + 4) * TILE ? settlement : null;
}

function nearestCaravanStop(x, y) {
  const landmass = landmassAt(x, y);
  let best = null;
  let bestDistance = Infinity;
  for (const settlement of getWorldNet().list) {
    if (!hasCaravan(settlement)) continue;
    const distance = Math.hypot(settlement.x - x, settlement.y - y) + (landmass > 0 && settlement.landmass !== landmass ? 1e7 : 0);
    if (distance < bestDistance) {
      best = settlement;
      bestDistance = distance;
    }
  }
  return best;
}

function caravanStopFor(place) {
  return hasCaravan(place.settlement) ? place.settlement : nearestCaravanStop(place.wx, place.wy);
}

// ------------------------------------------------------------------ Sea lanes

const SEA_STEP = 2; // climate cells per square of the sailing chart

function* chartSeaLanes() {
  const land = getContinent();
  const W = Math.floor(RASTER_W / SEA_STEP);
  const H = Math.floor(RASTER_H / SEA_STEP);
  const open = new Uint8Array(W * H);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    let sea = true;
    for (let dj = 0; dj < SEA_STEP; dj += 1) for (let di = 0; di < SEA_STEP; di += 1) if (land.landmass[rasterIndex(i * SEA_STEP + di, j * SEA_STEP + dj)] !== -1) sea = false;
    open[j * W + i] = sea ? 1 : 0;
  }
  const size = SEA_STEP * CONT_CELL;
  const toWorld = (k) => ({ x: frameToWorldX(WORLD_X0 + ((k % W) + 0.5) * size), y: frameToWorldY(WORLD_Y0 + (Math.floor(k / W) + 0.5) * size) });
  const ports = getWorldNet().list.filter((settlement) => settlement.port);
  const berth = new Map();
  for (const port of ports) {
    const ci = (chunkFrameX(port.x) - WORLD_X0) / size - 0.5;
    const cj = (chunkFrameY(port.y) - WORLD_Y0) / size - 0.5;
    let best = -1;
    let bestAway = Infinity;
    for (let k = 0; k < open.length; k += 1) {
      if (!open[k]) continue;
      const away = Math.hypot((k % W) - ci, Math.floor(k / W) - cj);
      if (away < bestAway) {
        bestAway = away;
        best = k;
      }
    }
    berth.set(port, best);
    yield;
  }

  // Every land joined to the rest by its shortest crossing, and each port to the two
  // nearest foreign ones besides.
  const pairs = [];
  for (const a of ports) for (const b of ports) if (a.id < b.id && a.landmass !== b.landmass) pairs.push([Math.hypot(a.x - b.x, a.y - b.y), a, b]);
  pairs.sort((first, second) => first[0] - second[0]);
  const group = new Map(ports.map((port) => [port.landmass, port.landmass]));
  const calls = new Map(ports.map((port) => [port, 0]));
  const chosen = [];
  for (const [, a, b] of pairs) {
    const from = group.get(a.landmass);
    const to = group.get(b.landmass);
    const spare = calls.get(a) < 2 && calls.get(b) < 3;
    if (from === to && !spare) continue;
    if (from !== to) for (const [key, value] of group) if (value === to) group.set(key, from);
    calls.set(a, calls.get(a) + 1);
    calls.set(b, calls.get(b) + 1);
    chosen.push([a, b]);
  }

  const clear = (from, to) => {
    const steps = Math.ceil(Math.hypot((to % W) - (from % W), Math.floor(to / W) - Math.floor(from / W)) * 2);
    for (let step = 1; step < steps; step += 1) {
      const t = step / steps;
      const i = Math.round((from % W) + ((to % W) - (from % W)) * t);
      const j = Math.round(Math.floor(from / W) + (Math.floor(to / W) - Math.floor(from / W)) * t);
      if (!open[j * W + i]) return false;
    }
    return true;
  };

  const lanes = [];
  for (const [a, b] of chosen) {
    const course = sailCourse(open, W, H, berth.get(a), berth.get(b));
    if (course) {
      // Straighten the course wherever there's open water between two of its points.
      const kept = [course[0]];
      let at = 0;
      while (at < course.length - 1) {
        let next = course.length - 1;
        while (next > at + 1 && !clear(course[at], course[next])) next -= 1;
        kept.push(course[next]);
        at = next;
      }
      let points = kept.map(toWorld);
      for (let pass = 0; pass < 2; pass += 1) {
        const soft = [points[0]];
        for (let k = 0; k < points.length - 1; k += 1) {
          for (const t of [0.25, 0.75]) soft.push({ x: points[k].x + (points[k + 1].x - points[k].x) * t, y: points[k].y + (points[k + 1].y - points[k].y) * t });
        }
        soft.push(points[points.length - 1]);
        points = soft;
      }
      points = [{ x: a.x, y: a.y }, ...points, { x: b.x, y: b.y }];
      lanes.push({ a, b, points, length: pathLength(points) });
    }
    yield;
  }
  return lanes;
}

function pathLength(points) {
  let total = 0;
  for (let k = 1; k < points.length; k += 1) total += Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
  return total;
}

// A* over the chart. The queue is a binary heap of [score, square].
function sailCourse(open, W, H, start, goal) {
  if (start < 0 || goal < 0) return null;
  // Full precision: rounded costs look beatable by the very route that set them, and the queue never empties.
  const cost = new Float64Array(open.length).fill(Infinity);
  const settled = new Uint8Array(open.length);
  const from = new Int32Array(open.length).fill(-1);
  const heap = makeHeap();
  const guess = (k) => Math.hypot((k % W) - (goal % W), Math.floor(k / W) - Math.floor(goal / W));
  cost[start] = 0;
  heap.push(guess(start), start);
  while (heap.size()) {
    const k = heap.pop();
    if (k === goal) {
      const course = [k];
      while (from[course[0]] >= 0) course.unshift(from[course[0]]);
      return course;
    }
    if (settled[k]) continue;
    settled[k] = 1;
    const i = k % W;
    const j = Math.floor(k / W);
    for (let dj = -1; dj <= 1; dj += 1) for (let di = -1; di <= 1; di += 1) {
      const ni = i + di;
      const nj = j + dj;
      if ((!di && !dj) || ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const next = nj * W + ni;
      if (!open[next]) continue;
      const total = cost[k] + Math.hypot(di, dj);
      if (total >= cost[next]) continue;
      cost[next] = total;
      from[next] = k;
      heap.push(total + guess(next), next);
    }
  }
  return null;
}

function makeHeap() {
  const items = [];
  return {
    size: () => items.length,
    push(score, value) {
      let k = items.push([score, value]) - 1;
      while (k > 0) {
        const parent = (k - 1) >> 1;
        if (items[parent][0] <= items[k][0]) break;
        [items[parent], items[k]] = [items[k], items[parent]];
        k = parent;
      }
    },
    pop() {
      const top = items[0][1];
      const last = items.pop();
      if (items.length) {
        items[0] = last;
        let k = 0;
        for (;;) {
          let least = k;
          for (const child of [2 * k + 1, 2 * k + 2]) if (child < items.length && items[child][0] < items[least][0]) least = child;
          if (least === k) break;
          [items[least], items[k]] = [items[k], items[least]];
          k = least;
        }
      }
      return top;
    },
  };
}

let laneChart = null;

// Worked out in the background after loading; finished on the spot if wanted sooner.
function warmCaravans() {
  const state = caravanState();
  if (state.lanes || laneChart?.seed === worldSeed) return;
  const chart = (laneChart = { seed: worldSeed, steps: chartSeaLanes() });
  const work = () => {
    if (laneChart !== chart || chart.seed !== worldSeed || state.lanes) return;
    const step = chart.steps.next();
    if (step.done) {
      state.lanes = step.value;
      laneChart = null;
      worldMap.dirty = true;
    } else setTimeout(work, 20);
  };
  work();
}

function seaLanes() {
  const state = caravanState();
  if (!state.lanes) {
    const steps = laneChart?.seed === worldSeed ? laneChart.steps : chartSeaLanes();
    laneChart = null;
    let step = steps.next();
    while (!step.done) step = steps.next();
    state.lanes = step.value;
  }
  return state.lanes;
}

// ------------------------------------------------------------------ Trips and fares

function caravanNetwork() {
  const state = caravanState();
  if (state.network) return state.network;
  const network = new Map(getWorldNet().list.map((settlement) => [settlement.id, []]));
  const link = (a, b, leg) => {
    network.get(a.id).push({ ...leg, to: b, reversed: false });
    network.get(b.id).push({ ...leg, to: a, reversed: true });
  };
  for (const [settlement, others] of getWorldNet().edges) {
    for (const other of others) {
      if (settlement.id >= other.id) continue;
      const { segments } = roadRoute(settlement, other);
      const points = [{ x: settlement.x, y: settlement.y }, { x: segments[0].x1, y: segments[0].y1 }, ...segments.map((s) => ({ x: s.x2, y: s.y2 })), { x: other.x, y: other.y }];
      link(settlement, other, { kind: "road", points, length: pathLength(points) });
    }
  }
  for (const lane of seaLanes()) link(lane.a, lane.b, { kind: "sea", points: lane.points, length: lane.length });
  state.network = network;
  return network;
}

// The best way from one settlement to everywhere else.
function caravanTrips(origin) {
  const state = caravanState();
  if (state.trips?.origin === origin) return state.trips.map;
  const network = caravanNetwork();
  const trips = new Map([[origin.id, { to: origin, weight: 0, road: 0, sea: 0, passages: 0, leg: null, before: null }]]);
  const done = new Set();
  const heap = makeHeap();
  heap.push(0, origin.id);
  while (heap.size()) {
    const id = heap.pop();
    if (done.has(id)) continue;
    done.add(id);
    const here = trips.get(id);
    for (const leg of network.get(id)) {
      const sea = leg.kind === "sea";
      const weight = here.weight + leg.length + (sea ? CHUNK_SIZE * 40 : 0);
      if (weight >= (trips.get(leg.to.id)?.weight ?? Infinity)) continue;
      trips.set(leg.to.id, { to: leg.to, weight, road: here.road + (sea ? 0 : leg.length), sea: here.sea + (sea ? leg.length : 0), passages: here.passages + (sea ? 1 : 0), leg, before: id });
      heap.push(weight, leg.to.id);
    }
  }
  const mile = MILE_CHUNKS * CHUNK_SIZE;
  for (const trip of trips.values()) {
    const price = (rates) => rates.base + (trip.road / mile) * rates.roadMile + trip.passages * rates.passage + (trip.sea / mile) * rates.seaMile;
    trip.fare = Math.ceil(price(CARAVAN_FARES));
    trip.minutes = Math.round(price(CARAVAN_MINUTES));
  }
  state.trips = { origin, map: trips };
  return trips;
}

function tripLegs(trips, destination) {
  const legs = [];
  for (let trip = trips.get(destination.id); trip?.leg; trip = trips.get(trip.before)) {
    legs.unshift({ kind: trip.leg.kind, to: trip.to, points: trip.leg.reversed ? [...trip.leg.points].reverse() : trip.leg.points });
  }
  return legs;
}

function tripTimeText(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours} hr` : `${Math.floor(hours / 24)} d ${hours % 24} hr`;
}

// ------------------------------------------------------------------ The wagon in the square

// A clear patch near the middle of the settlement, off the streets, big enough for a wagon.
function caravanSpot(settlement) {
  const { spots } = caravanState();
  if (spots.has(settlement.id)) return spots.get(settlement.id);
  const model = settlementModel(settlement);
  const centerX = settlement.vale ? 0 : settlement.x;
  const centerY = settlement.vale ? 0 : settlement.y;
  let spot = null;
  let fallback = null;
  search: for (let ring = 4; ring < 16; ring += 1) {
    for (let oy = -ring; oy <= ring; oy += 1) for (let ox = -ring; ox <= ring; ox += 1) {
      if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
      const x = snapToTileCenter(centerX + ox * TILE);
      const y = snapToTileCenter(centerY + oy * TILE);
      const crowded = [...model.buildings, ...model.pens].some((b) => x > b.x - TILE * 2.2 && x < b.x + b.w + TILE * 2.2 && y > b.y - TILE * 1.6 && y < b.y + b.h + TILE * 2.6);
      if (crowded) continue;
      let clear = true;
      let onStreet = false;
      for (let dy = -1; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) {
        const terrain = baseTerrain(x + dx * TILE, y + dy * TILE, 0.5);
        if (!terrainIsWalkable(terrain) || terrain === "shallow" || terrain.startsWith("bridge")) clear = false;
        if (dy < 1 && dy > -1 && STREET_TILES.has(terrain)) onStreet = true;
      }
      if (!clear) continue;
      if (!onStreet) {
        spot = { x, y };
        break search;
      }
      fallback ||= { x, y };
    }
  }
  spot ||= fallback;
  spots.set(settlement.id, spot);
  return spot;
}

{
  const baseSigns = signsForChunk;
  signsForChunk = function signsAndCaravansForChunk(cx, cy) {
    const signs = baseSigns(cx, cy);
    for (const settlement of chunkScope(cx, cy).settlements) {
      if (!hasCaravan(settlement)) continue;
      const spot = caravanSpot(settlement);
      if (!spot || worldToChunk(spot.x) !== cx || worldToChunk(spot.y) !== cy) continue;
      signs.push({ id: `caravan:${settlement.id}`, x: spot.x, y: spot.y, placeName: settlement.name, kind: "caravan", title: `${settlement.name} Caravan`, settlement });
    }
    return signs;
  };

  const baseNearest = nearestSign;
  nearestSign = function nearestSignOrCaravan() {
    if (gameMode === "world") {
      const settlement = nearestSettlement(player.x, player.y);
      const chunk = settlement && hasCaravan(settlement) && caravanWagonNear(player.x, player.y, CARAVAN_REACH);
      if (chunk) return chunk;
    }
    return baseNearest();
  };

  const baseOpen = openSignpost;
  openSignpost = function openSignpostOrCaravan(sign) {
    if (sign.kind === "caravan") openCaravans();
    else baseOpen(sign);
  };

  const baseDraw = drawSignpost;
  drawSignpost = function drawSignpostOrCaravan(sign, cam) {
    if (sign.kind === "caravan") drawCaravanWagon(sign, cam);
    else baseDraw(sign, cam);
  };

  const baseBlocked = isBlocked;
  isBlocked = function isBlockedByWagon(x, y, options = {}) {
    if (baseBlocked(x, y, options)) return true;
    if (gameMode !== "world" && !options.world) return false;
    const wagon = caravanWagonNear(x, y, TILE * 1.6);
    return !!wagon && Math.abs(x - wagon.x) < TILE * 1.25 && Math.abs(y - wagon.y) < TILE * 0.5;
  };
}

function caravanWagonNear(x, y, reach) {
  const cx = worldToChunk(x);
  const cy = worldToChunk(y);
  for (let ny = cy - 1; ny <= cy + 1; ny += 1) for (let nx = cx - 1; nx <= cx + 1; nx += 1) {
    for (const sign of chunks.get(chunkKey(nx, ny))?.signs || []) {
      if (sign.kind === "caravan" && Math.hypot(sign.x - x, sign.y - y) < reach) return sign;
    }
  }
  return null;
}

// When you're beside the wagon, it answers before a passer-by who's further off.
function caravanComesFirst() {
  if (currentSign?.kind !== "caravan") return false;
  return !nearestNpc || Math.hypot(nearestNpc.x - player.x, nearestNpc.y - player.y) > TILE * 1.1;
}

function drawCaravanWagon(sign, cam) {
  const x = sign.x - cam.x;
  const y = sign.y - cam.y + 14;
  fillEllipse(x + 2, y + 2, 52, 9, "rgba(10,12,10,0.34)");
  // Shafts, resting on a crate
  fillPolygon("#5a3f27", x + 34, y - 13, x + 66, y - 5, x + 66, y - 2, x + 34, y - 9);
  ctx.fillStyle = "#7a5a34";
  ctx.fillRect(x + 56, y - 4, 13, 8);
  ctx.fillStyle = "#5a3f27";
  ctx.fillRect(x + 56, y - 0.5, 13, 1.4);
  // The bed
  ctx.fillStyle = "#6d4526";
  ctx.fillRect(x - 38, y - 24, 76, 14);
  ctx.fillStyle = "#8a5a31";
  ctx.fillRect(x - 38, y - 24, 76, 4);
  ctx.fillStyle = "#4b2f1a";
  for (const plank of [-20, -1, 18]) ctx.fillRect(x + plank, y - 20, 1.4, 10);
  // The canvas cover
  ctx.beginPath();
  ctx.moveTo(x - 37, y - 24);
  ctx.quadraticCurveTo(x - 43, y - 63, x - 22, y - 65);
  ctx.lineTo(x + 22, y - 65);
  ctx.quadraticCurveTo(x + 43, y - 63, x + 37, y - 24);
  ctx.closePath();
  const cloth = ctx.createLinearGradient(0, y - 65, 0, y - 24);
  cloth.addColorStop(0, "#f4e8cb");
  cloth.addColorStop(1, "#cbb588");
  ctx.fillStyle = cloth;
  ctx.fill();
  ctx.strokeStyle = "rgba(92,66,34,0.55)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (const rib of [-19, 0, 19]) {
    ctx.beginPath();
    ctx.moveTo(x + rib, y - 24);
    ctx.quadraticCurveTo(x + rib * 1.1, y - 50, x + rib * 0.9, y - 65);
    ctx.stroke();
  }
  ctx.fillStyle = "#a63a2a";
  ctx.fillRect(x - 38, y - 30, 76, 4);
  // Wheels
  for (const wheel of [-25, 25]) {
    ctx.strokeStyle = "#3a2514";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + wheel, y - 8, 11, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "#7d5530";
    ctx.beginPath();
    for (let spoke = 0; spoke < 4; spoke += 1) {
      const angle = (spoke * Math.PI) / 4;
      ctx.moveTo(x + wheel - Math.cos(angle) * 10, y - 8 - Math.sin(angle) * 10);
      ctx.lineTo(x + wheel + Math.cos(angle) * 10, y - 8 + Math.sin(angle) * 10);
    }
    ctx.stroke();
  }
  // A lantern, and a pennant to find it by
  ctx.fillStyle = "#3a2514";
  ctx.fillRect(x - 43, y - 82, 2.4, 60);
  const sway = prefersReducedMotion ? 0 : Math.sin(performance.now() / 420) * 2;
  fillPolygon("#c9482f", x - 40.6, y - 82, x - 20, y - 77 + sway, x - 40.6, y - 71);
  fillEllipse(x + 40, y - 36, 9, 9, "rgba(255,206,110,0.22)");
  ctx.fillStyle = "#ffd27a";
  ctx.fillRect(x + 37.5, y - 40, 5, 7);
  if (sign === currentSign) renderState.overlays.push({ type: "label", text: "Caravan", x, y: y - 92, color: "#f4d78a" });
}

// ------------------------------------------------------------------ Choosing where to go

function openCaravans() {
  if (combatState || caravans.ride) return;
  if (!worldMapOpen) openWorldMap();
  if (!worldMapOpen) return;
  clearMapSelection();
  renderCaravanPanel();
  document.getElementById("caravanPanel").classList.remove("hidden");
  document.querySelector(".map-legend").classList.add("hidden");
  const here = caravanHere();
  if (here) glideMap({ x: here.x, y: here.y, scale: 10, toX: window.innerWidth > 760 ? 150 : 0 });
}

function closeCaravanPanel() {
  document.getElementById("caravanPanel").classList.add("hidden");
  document.querySelector(".map-legend").classList.remove("hidden");
}

function renderCaravanPanel() {
  const panel = document.getElementById("caravanPanel");
  const here = caravanHere();
  const head = (title, text) => `<button type="button" class="x-close" data-caravan="close" aria-label="Close">&times;</button><h3>${escapeHtml(title)}</h3><p>${text}</p>`;
  if (!here) {
    const spot = mapPlayerSpot();
    const stop = gameMode === "world" ? nearestCaravanStop(spot.x, spot.y) : null;
    const way = stop && compassBetween(spot.x, spot.y, stop.x, stop.y);
    panel.innerHTML = head("Caravans", stop
      ? `Wagons leave from every village, town and port. The nearest is in <strong>${escapeHtml(stop.name)}</strong>, ${travelDistanceText(Math.hypot(stop.x - spot.x, stop.y - spot.y))} ${way.name}.`
      : "You'll have to go outside to find a caravan.");
    return;
  }
  const trips = caravanTrips(here);
  const lands = new Map();
  for (const trip of trips.values()) {
    if (trip.to === here || !hasCaravan(trip.to)) continue;
    const land = landNameAt(trip.to.x, trip.to.y);
    if (!lands.has(land)) lands.set(land, []);
    lands.get(land).push(trip);
  }
  const home = landNameAt(here.x, here.y);
  const row = (trip) => `<button type="button" data-caravan-to="${trip.to.id}" class="${trip.fare > player.gold ? "dear" : ""}">
      <b>${escapeHtml(trip.to.name)}</b><em>${trip.fare} g</em>
      <small>${RANK_LABELS[trip.to.rank]}${trip.to.port ? ", port" : ""} · ${tripTimeText(trip.minutes)} · ${DANGER_LABELS[dangerTierAt(trip.to.x, trip.to.y)]} danger</small>
    </button>`;
  const groups = [...lands].map(([land, list]) => ({ land, list: list.sort((a, b) => a.fare - b.fare || a.weight - b.weight) }))
    .sort((a, b) => Number(b.land === home) - Number(a.land === home) || a.list[0].fare - b.list[0].fare);
  panel.innerHTML = `${head(`Caravan from ${here.name}`, `You have <strong>${player.gold} gold</strong>. The fare covers guards, meals and any passage by sea.`)}
    <div class="caravan-list">${groups.map(({ land, list }) => `
      <details data-land="${escapeHtml(land)}" ${land === home || caravans.openLands.has(land) ? "open" : ""}>
        <summary><span>${escapeHtml(land)}</span><small>${land === home ? "by road" : "by sea"}, from ${list[0].fare} g</small></summary>
        ${list.slice(0, 7).map(row).join("")}
        ${list.length > 7 ? `<details class="caravan-more"><summary>${list.length - 7} more, further on</summary>${list.slice(7).map(row).join("")}</details>` : ""}
      </details>`).join("")}</div>`;
}

// The line in a place's card: ride there, or why you can't.
function caravanCardHtml(place) {
  if (gameMode !== "world" || combatState) return "";
  const stop = caravanStopFor(place);
  const here = caravanHere();
  if (!stop) return "";
  if (!here) {
    const from = nearestCaravanStop(player.x, player.y);
    return from ? `<p class="map-card-caravan">Caravans leave from ${escapeHtml(from.name)}, the nearest stop to you.</p>` : "";
  }
  if (stop === here) return "";
  const trip = caravanTrips(here).get(stop.id);
  if (!trip) return "";
  const short = trip.fare > player.gold;
  const nearby = place.settlement === stop ? "" : `${escapeHtml(stop.name)} is the nearest stop. `;
  return `<p class="map-card-caravan">${nearby}${tripTimeText(trip.minutes)} by caravan${trip.passages ? " and ship" : ""}.${short ? ` You have ${player.gold} gold.` : ""}</p>
    <button type="button" class="map-card-ride" data-map-act="ride" ${short ? "disabled" : ""}>Ride to ${escapeHtml(stop.name)} · ${trip.fare} gold</button>`;
}

// ------------------------------------------------------------------ The ride

function bookCaravan(stop) {
  const here = caravanHere();
  if (!here || !stop || stop === here || combatState || caravans.ride || gameMode !== "world") return;
  const trips = caravanTrips(here);
  const trip = trips.get(stop.id);
  if (!trip || trip.fare > player.gold) return;
  const legs = tripLegs(trips, stop);
  const points = [];
  const calls = [];
  let along = 0;
  for (const leg of legs) {
    leg.points.forEach((point, k) => {
      const last = points[points.length - 1];
      if (last) along += Math.hypot(point.x - last.x, point.y - last.y);
      if (last && k === 0) return;
      points.push({ x: point.x, y: point.y, along, sea: leg.kind === "sea" });
    });
    calls.push({ name: leg.to.name, along, sea: leg.kind === "sea" });
  }
  const chunksLong = along / CHUNK_SIZE;
  const ms = clamp(3200 + chunksLong * 18, 3600, 11000);

  // The journey is made and saved here; what follows is only the telling of it, so
  // closing the page halfway can't lose your gold or leave you nowhere.
  const startClock = worldClock;
  player.gold -= trip.fare;
  closeCaravanPanel();
  clearMapSelection();
  const spot = caravanSpot(stop) || { x: stop.x, y: stop.y };
  placePlayerAt(spot.x, spot.y + TILE);
  currentChunkId = "";
  chunkViewSignature = "";
  preloadChunks();
  resetPartyPositions(true); // companions ride along
  checkArea();
  refreshNearbyDungeon();
  skillSitesDirty = true;
  markQuestTrackerDirty();
  advanceWorldTime(trip.minutes);
  updateHud();
  logEvent("Caravan", `${here.name} to ${stop.name} for ${trip.fare} gold, ${tripTimeText(trip.minutes)} on the way.`);
  saveGame();

  const scale = clamp((150 * (ms / 1000)) / Math.max(1, chunksLong), 2.4, 26);
  caravans.ride = { points, calls, length: along, stop, startClock, minutes: trip.minutes, ms, started: performance.now() + 500, scale };
  mapElements().panel.classList.add("riding");
  glideMap({ x: points[0].x, y: points[0].y, scale, ms: 480 });
}

function rideProgress(ride) {
  const t = clamp((performance.now() - ride.started) / ride.ms, 0, 1);
  // Gather speed on leaving, and slow for the arrival.
  return t < 0.12 ? (t * t) / 0.2112 : t > 0.88 ? 1 - ((1 - t) * (1 - t)) / 0.2112 : (t - 0.06) / 0.88;
}

function rideSpot(ride) {
  const along = clamp(rideProgress(ride), 0, 1) * ride.length;
  let k = 1;
  while (k < ride.points.length - 1 && ride.points[k].along < along) k += 1;
  const a = ride.points[k - 1];
  const b = ride.points[k];
  const t = clamp((along - a.along) / (b.along - a.along || 1), 0, 1);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, k, along, sea: b.sea, left: b.x < a.x };
}

function stepRide() {
  const { ride } = caravans;
  if (!ride) return;
  if (performance.now() >= ride.started + ride.ms + 450 || (prefersReducedMotion && performance.now() > ride.started + 900)) {
    closeWorldMap();
    return;
  }
  if (worldMap.glide) return;
  const at = rideSpot(ride);
  worldMap.centerX = at.x;
  worldMap.centerY = at.y;
  worldMap.scale = ride.scale;
  worldMap.dirty = true;
}

// A click or a key hurries the ride along to its end.
function skipRide() {
  if (!caravans.ride) return false;
  closeWorldMap();
  return true;
}

// Called whenever the map closes: a ride in progress is over, and you step down.
function mapWasClosed() {
  closeCaravanPanel();
  const { ride } = caravans;
  if (!ride) return;
  caravans.ride = null;
  mapElements().panel.classList.remove("riding");
  worldMap.centerX = player.x;
  worldMap.centerY = player.y;
  worldMap.scale = 16;
  lastTime = performance.now();
  snapCamera();
  showPrompt(`You climb down in ${ride.stop.name}.`);
}

function rideClockText(minutes) {
  const hour = Math.floor(minutes / 60) % 24;
  return hour < 5 ? "Night" : hour < 9 ? "Morning" : hour < 12 ? "Late morning" : hour < 17 ? "Afternoon" : hour < 20 ? "Evening" : "Night";
}

// Draws the journey over the map. Returns true while one is under way.
function drawMapRide(g, view) {
  const { ride } = caravans;
  if (!ride) return false;
  const at = rideSpot(ride);
  const line = (from, to, style, dash) => {
    g.beginPath();
    from.forEach((point, k) => {
      const [x, y] = view.toScreen(point.x, point.y);
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    if (to) g.lineTo(...view.toScreen(to.x, to.y));
    g.lineJoin = "round";
    g.strokeStyle = style;
    g.setLineDash(dash);
    g.stroke();
    g.setLineDash([]);
  };
  g.lineWidth = 2.4;
  line(ride.points, null, "rgba(122,37,24,0.55)", [3, 7]);
  g.lineWidth = 4;
  line(ride.points.slice(0, at.k), at, "#a63a2a", []);
  const [x, y] = view.toScreen(at.x, at.y);
  const bob = prefersReducedMotion ? 0 : Math.sin(performance.now() / (at.sea ? 260 : 90)) * (at.sea ? 2 : 1);
  drawRideMarker(g, x, y + bob, at.sea, at.left);
  const passed = ride.calls.filter((call) => call.along <= at.along).pop();
  const next = ride.calls.find((call) => call.along > at.along);
  const when = rideClockText(ride.startClock + ride.minutes * (at.along / ride.length));
  mapElements().status.textContent = next
    ? `${when}. ${at.sea ? "Under sail" : "On the road"}${passed ? ` past ${passed.name}` : ""}, bound for ${ride.stop.name}. Click to skip.`
    : `${when}. You've arrived in ${ride.stop.name}.`;
  return true;
}

function drawRideMarker(g, x, y, sea, left) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(20,14,6,0.28)";
  g.beginPath();
  g.ellipse(0, 9, 22, 5, 0, 0, TAU);
  g.fill();
  g.scale(left ? -1.25 : 1.25, 1.25);
  g.lineWidth = 1.3;
  g.strokeStyle = "#2c1d0c";
  const shape = (color, ...points) => {
    g.fillStyle = color;
    g.beginPath();
    for (let k = 0; k < points.length; k += 2) g.lineTo(points[k], points[k + 1]);
    g.closePath();
    g.fill();
    g.stroke();
  };
  if (sea) {
    shape("#7a4a28", -16, 0, 17, 0, 11, 8, -12, 8);
    shape("#f4e8cb", 0, -24, 13, -3, 0, -3);
    shape("#e2cfa2", -2, -20, -2, -3, -13, -3);
    shape("#a63a2a", 0, -29, 0, -24, -8, -26.5);
  } else {
    shape("#7a4a28", -16, -3, 10, -3, 10, 4, -16, 4);
    shape("#f4e8cb", -16, -3, -17, -14, -11, -18, 5, -18, 11, -14, 10, -3);
    shape("#6a4a30", 14, -5, 22, -7, 25, -12, 28, -9, 25, -3, 23, 6, 21, 6, 20, 0, 16, 0, 15, 6, 13, 6);
    for (const wheel of [-9, 4]) {
      g.fillStyle = "#c9a06a";
      g.beginPath();
      g.arc(wheel, 5, 4.4, 0, TAU);
      g.fill();
      g.stroke();
    }
  }
  g.restore();
}

// ------------------------------------------------------------------ On the map

// Sea lanes, the way to wherever is selected, and the wagons themselves up close.
function drawMapCaravans(g, view, markers) {
  const state = caravanState();
  if (!state.lanes) return;
  if (view.scale < 44) {
    if (!state.lanePath || state.lanePath.seed !== worldSeed) {
      const path = new Path2D();
      for (const lane of state.lanes) lane.points.forEach((point, k) => (k ? path.lineTo(point.x / CHUNK_SIZE, point.y / CHUNK_SIZE) : path.moveTo(point.x / CHUNK_SIZE, point.y / CHUNK_SIZE)));
      state.lanePath = { seed: worldSeed, path };
    }
    strokeMapPath(g, view, state.lanePath.path, "rgba(236,246,250,0.62)", 1.4, [5, 6]);
  } else {
    for (const settlement of getWorldNet().list) {
      if (!hasCaravan(settlement)) continue;
      const [sx, sy] = view.toScreen(settlement.x, settlement.y);
      if (sx < -400 || sy < -400 || sx > view.width + 400 || sy > view.height + 400) continue;
      const spot = caravanSpot(settlement);
      if (!spot) continue;
      const [x, y] = view.toScreen(spot.x, spot.y);
      g.fillStyle = "#a63a2a";
      g.strokeStyle = "#f6ebc8";
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(x, y, 8, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = "#fff6dc";
      g.font = `700 11px ${SERIF}`;
      g.fillText("C", x, y + 4);
      markers.push({ x, y, name: `${settlement.name} Caravan`, note: "Rides to other settlements, for gold", wx: spot.x, wy: spot.y + TILE });
    }
  }
  const here = !caravans.ride && worldMap.selected && caravanHere();
  const stop = here && caravanStopFor(worldMap.selected);
  if (!stop || stop === here) return;
  g.lineJoin = "round";
  for (const leg of tripLegs(caravanTrips(here), stop)) {
    g.beginPath();
    leg.points.forEach((point, k) => {
      const [x, y] = view.toScreen(point.x, point.y);
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.strokeStyle = "rgba(250,236,204,0.8)";
    g.lineWidth = 5.5;
    g.stroke();
    g.strokeStyle = "#a63a2a";
    g.lineWidth = 2.6;
    g.setLineDash(leg.kind === "sea" ? [8, 6] : []);
    g.stroke();
    g.setLineDash([]);
  }
}

{
  // On a phone there's only room for the list or a place's card, not both.
  const baseSelect = selectMapPoint;
  selectMapPoint = function selectMapPointOverList(...args) {
    if (window.innerWidth <= 760) closeCaravanPanel();
    return baseSelect(...args);
  };
}

(function wireCaravans() {
  document.getElementById("mapCaravans").addEventListener("click", () => {
    if (document.getElementById("caravanPanel").classList.contains("hidden")) openCaravans();
    else closeCaravanPanel();
  });
  const panel = document.getElementById("caravanPanel");
  panel.addEventListener("click", (event) => {
    if (event.target.closest("[data-caravan='close']")) return closeCaravanPanel();
    const id = event.target.closest("[data-caravan-to]")?.dataset.caravanTo;
    const here = id && caravanHere();
    if (!here) return;
    const settlement = getWorldNet().list.find((entry) => entry.id === id);
    selectMapPoint(settlement.x, settlement.y, { name: settlement.name, note: RANK_LABELS[settlement.rank], settlement });
    // Show the whole way there, beside the list.
    const room = window.innerWidth > 760;
    const spanX = Math.abs(settlement.x - here.x) / CHUNK_SIZE + 6;
    const spanY = Math.abs(settlement.y - here.y) / CHUNK_SIZE + 6;
    const scale = Math.min((window.innerWidth - (room ? 700 : 80)) / spanX, (window.innerHeight - (room ? 260 : 560)) / spanY, 14);
    glideMap({ x: (settlement.x + here.x) / 2, y: (settlement.y + here.y) / 2, scale, toX: 0, toY: room ? 0 : -140, ms: 700 });
  });
  panel.addEventListener("toggle", (event) => {
    const land = event.target.dataset?.land;
    if (land) caravans.openLands[event.target.open ? "add" : "delete"](land);
  }, true);
})();
