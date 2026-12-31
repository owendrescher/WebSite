/* Wires the map, timeline and panel together. */

(() => {
  const $ = (id) => document.getElementById(id);
  const { h, link, MONTHS } = Panel;
  let month = 1500 * 12 + 11;
  let view = { kind: "world" };
  let place = null;
  let panelTimer = null, steppedAt = -1e9;

  // ---------- Time ----------

  const monthInput = $("month-input");
  MONTHS.forEach((m, i) => monthInput.append(new Option(m.slice(0, 3), i)));

  function setMonth(m, { playing = false } = {}) {
    m = Math.max(Data.FIRST_YEAR * 12 + 11, Math.min(Data.END, m));
    const y = Math.floor(m / 12), changed = m !== month;
    month = m;
    AtlasMap.setMonth(m, playing ? 260 : 180);
    Timeline.set(m);
    $("year-big").textContent = Data.yearLabel(y);
    $("year-sub").textContent = y >= 2020 ? "Borders as of 2019" : y >= 1886 ? `End of ${MONTHS[m % 12]}` : y >= 1500 ? "Approximate borders" : "Approximate extents";
    if (document.activeElement !== $("year-input")) {
      $("year-input").value = y <= 0 ? Math.max(1, -y) : y;
      $("era-input").value = y <= 0 ? "bce" : "ce";
    }
    monthInput.hidden = y < 1886;
    monthInput.value = ((m % 12) + 12) % 12;
    if (!playing) {
      clearTimeout(panelTimer);
      panelTimer = null;
      // Years stepped through quickly are shown calmly too, then in full
      const quick = changed && performance.now() - steppedAt < 500;
      if (changed) steppedAt = performance.now();
      if (quick && !Story.active) { Panel.show(view, month, true, true); panelTimer = setTimeout(() => { panelTimer = null; Panel.show(view, month, true); }, 650); }
      else if (changed || Panel.running || !$("panel").childElementCount) Panel.show(view, month, true);
      saveHash();
    }
  }

  const setYear = (y) => setMonth((y === 0 ? 1 : y) * 12 + 11);
  const stepYear = (d) => { const y = Math.floor(month / 12) + d; setYear(y === 0 ? d : y); };

  Timeline.onSeek((m, playing) => {
    if (!playing) return setMonth(m);
    setMonth(m, { playing: true });
    // While playing, refresh the panel now and then rather than every frame.
    panelTimer ||= setTimeout(() => { panelTimer = null; Panel.show(view, month, true, true); }, Panel.running ? 400 : 60);
  });

  // ---------- Views ----------

  function setView(v, scroll = false) {
    if (v.kind !== "world" && document.body.classList.contains("no-panel")) showPanel(true);
    view = v;
    clearTimeout(panelTimer);
    panelTimer = null;
    AtlasMap.select(v.kind === "polity" ? v.p : null);
    AtlasMap.selectPeople(v.kind === "people" ? v.p : null);
    AtlasMap.selectFamily(v.kind === "family" ? v.f : null);
    AtlasMap.setHighlight(v.kind === "dispute" ? { id: v.d.id, areas: v.d.areas } : null);
    Panel.show(v, month, scroll);
    saveHash();
  }

  // ---------- Looking at one place ----------

  const menu = $("place-menu");
  function drawMenu() {
    const path = Regions.path(place);
    const crumb = (r, label) => (r === place ? h("b", null, label) : h("button", { type: "button", onclick: () => go.place(r, true) }, label));
    menu.replaceChildren(
      h("div", { class: "place-path" }, crumb(null, "The whole world"), path.flatMap((r) => [h("span", null, "›"), crumb(r, r.name)])),
      ...(place ? Panel.placeButtons(place.kind === "country" && place.up ? place.up : place).flat() : [h("h3", null, "Continents"), h("ul", { class: "places" }, Regions.top.map((r) => h("li", null, h("button", { type: "button" }, r.name)))),
        Regions.top.flatMap((r) => [h("h3", null, r.name), h("ul", { class: "places" }, r.parts.map((x) => h("li", null, h("button", { type: "button", onclick: () => go.place(x) }, x.name))))])].flat()));
    menu.querySelectorAll(".places")[0]?.querySelectorAll("button").forEach((b, i) => { if (!place) b.onclick = () => go.place(Regions.top[i], true); });
    if (place) for (const b of menu.querySelectorAll(".places button")) b.classList.toggle("is-now", b.textContent === place.name);
  }
  function openMenu(on) {
    menu.hidden = !on;
    $("place-open").setAttribute("aria-expanded", on);
    if (on) drawMenu();
  }
  function showPlace(r) {
    place = r;
    Panel.setPlace(r);
    $("place-name").textContent = r ? r.name : "The whole world";
    for (const [id, d] of [["place-prev", -1], ["place-next", 1]]) {
      const b = $(id), other = r && Regions.siblings(r).length > 1 ? Regions.step(r, d) : null;
      b.hidden = !other;
      if (other) { b.title = other.name; b.setAttribute("aria-label", `${d < 0 ? "Previous" : "Next"}: ${other.name}`); }
    }
    $("place-clear").hidden = !r;
  }
  $("place-open").addEventListener("click", () => openMenu(menu.hidden));
  $("place-prev").addEventListener("click", () => go.place(Regions.step(place, -1)));
  $("place-next").addEventListener("click", () => go.place(Regions.step(place, 1)));
  $("place-clear").addEventListener("click", () => go.place(null));
  document.addEventListener("pointerdown", (e) => { if (!menu.hidden && !e.target.closest("#place-menu, #place-bar")) openMenu(false); });

  const go = {
    // `more`: leave the menu open to choose something smaller inside it
    place: (r, more) => {
      Story.close();
      Timeline.stop();
      showPlace(r || null);
      AtlasMap.setPlace(place);
      setView({ kind: "world" });
      openMenu(Boolean(more && !menu.hidden && innerWidth > 900));
    },
    world: () => { setView({ kind: "world" }); AtlasMap.reset(); },
    year: (y) => { Timeline.stop(); setYear(y); },
    polity: (p, fly, at, spot) => {
      Timeline.stop();
      view = { kind: "polity", p, spot };
      if (at != null) setMonth(at);
      else if (!AtlasMap.frame.byPolity.has(p)) setMonth(Panel.peak(p));
      setView(view);
      if (fly) AtlasMap.focus(p, spot);
    },
    people: (p, fly, at) => {
      Timeline.stop();
      const [a, b] = Peoples.span(p);
      view = { kind: "people", p };
      if (at != null) setMonth(at);
      else if (month < a || month > b) setMonth(Math.max(a, Math.min(b, a + Math.min(b - a, 1200))));
      setView(view);
      if (fly) AtlasMap.focusPeople(p, month);
    },
    family: (f, at) => {
      Timeline.stop();
      if (!Peoples.areaOf(f, month)) setYear(1500);
      setView({ kind: "family", f });
      AtlasMap.focusFamily(f, at);
    },
    dispute: (d) => {
      Timeline.stop();
      Panel.resetClaim();
      const y = Math.floor(month / 12);
      if (y < d.from) { view = { kind: "dispute", d }; setYear(d.from); }
      setView({ kind: "dispute", d });
      AtlasMap.focusAreas(d.areas);
    },
    claim: (d, side) => {
      AtlasMap.setHighlight(side ? { id: d.id, areas: side.highlight, strong: true } : { id: d.id, areas: d.areas });
      Panel.show(view, month, true);
      if (side) AtlasMap.focusAreas([...new Set([...d.areas, ...side.highlight])]);
    }
  };
  go.story = (scope, p, spot) => { Timeline.stop(); Story.open(scope, p, spot, { year: null }); };
  Panel.handlers(go);

  // ---------- Story slideshow: it chooses the moment, the map follows ----------

  Story.handlers({
    dispute: (d) => go.dispute(d),
    storyFrame: (scope, p, home) => {
      if (p.kind === "people") return AtlasMap.focusPeople(p, Peoples.span(p)[0]);
      if (scope === "region") { if (place !== p) { showPlace(p); } return AtlasMap.setPlace(p); }
      const storyHome = scope === "land" ? home : p;
      const widest = storyHome.spans.reduce((a, b) => (Data.totalArea(storyHome, b.b) > Data.totalArea(storyHome, a.b) ? b : a));
      const at = scope === "land" && storyHome.spans.some((s) => s.b >= Data.END) ? Data.frame(Data.END).byPolity.get(storyHome).main : widest;
      AtlasMap.focusSpans([at], scope === "land" ? 0.42 : 0.6);
    },
    storyMoment: (p, m) => {
      view = { kind: p.kind === "people" ? "people" : "polity", p };
      AtlasMap.setHighlight(null);
      AtlasMap.selectPeople(p.kind === "people" ? p : null);
      if (p.kind === "people") return setMonth(m, { playing: true });
      AtlasMap.select(AtlasMap.frame && p.spans.some((s) => s.a <= m && m <= s.b) ? p : null);
      setMonth(m, { playing: true });
    },
    storyEnd: (was) => {
      const f = AtlasMap.frame, p = was.slides[was.i]?.p || was.p;
      if (was.scope === "region") setView({ kind: "world" });
      else if (was.p.kind === "people") setView({ kind: "people", p: was.p });
      else setView({ kind: "polity", p: f.byPolity.has(p) ? p : was.p });
      setMonth(month);
    }
  });

  let seaAt = -1e9;
  AtlasMap.on("pick", (hit) => {
    Story.close();
    if (!hit) {
      // A double click on open sea does the same as the globe pressed twice
      const twice = performance.now() - seaAt < 500;
      seaAt = performance.now();
      return twice ? go.place(null) : go.world();
    }
    if (hit.dispute) return go.dispute(hit.dispute);
    Timeline.stop();
    if (hit.people) return go.people(hit.people, true);
    // A family's name on the map opens the family, the land around it the place
    if (hit.family && hit.named) return go.family(hit.family, hit.lonlat);
    if (hit.culture) return go.people(hit.culture, true);
    if (hit.empty) { setView({ kind: "empty", spot: hit.lonlat, f: hit.family }); return AtlasMap.focusPoint(hit.lonlat); }
    go.polity(hit.p, true, null, hit.lonlat);
  });

  // ---------- Tooltip ----------

  const tip = $("tooltip");
  AtlasMap.on("hover", (hit, at, same) => {
    if (!hit || !at || (hit.empty && !hit.us && !hit.family && !hit.culture && !Peoples.near(hit.lonlat, month).length)) { tip.hidden = true; return; }
    if (!same || tip.hidden) {
      const rows = [];
      if (hit.dispute) rows.push(h("strong", null, hit.dispute.title), h("div", null, "Disputed history. Click to compare the accounts."));
      else {
        if (hit.people) {
          const e = hit.people, row = hit.row;
          rows.push(h("strong", null, row?.name || (row && e.nation) || e.name));
          if (row?.name) rows.push(h("div", null, "Reservation, in today's outline"));
          else if (row) rows.push(h("div", null, `${row.others.length ? `With ${row.others.slice(0, 3).map((o) => o.nation || o.name).join(", ")}. ` : ""}Native land until ${row.date.slice(0, 4)}`));
          else rows.push(h("div", null, e.desc || "Native people"));
          if (e.family && !row?.name) rows.push(h("div", null, `Language: ${e.tongue.name || e.family.name}${e.tongue.name && e.tongue.name !== e.family.name ? `, ${e.family.name}` : ""}`));
          if (hit.over) rows.push(h("div", null, `Claimed by ${hit.over.name}`));
        } else if (hit.empty && !hit.us) {
          const ps = hit.named ? [] : Peoples.near(hit.lonlat, month, 1.4).slice(0, 3), f = hit.family;
          if (hit.culture) rows.push(h("strong", null, hit.culture.name), h("div", null, hit.culture.tongue.name && hit.culture.tongue.name !== "Unknown" ? `Language: ${hit.culture.tongue.name}` : "Early culture, language unknown"));
          else {
            if (ps.length) rows.push(h("strong", null, ps.map((x) => x.p.name).join(", ")));
            if (f) rows.push(h(ps.length ? "div" : "strong", null, /anguage/.test(f.name) ? f.name : `${f.name} languages`));
            if (hit.named) rows.push(h("div", null, f.note));
          }
        }
        if (hit.p) {
          const f = AtlasMap.frame, flag = Data.flagFor(hit.p, Math.floor(month / 12));
          const img = flag && Panel.photo(flag.file, 60, "");
          rows.push(h("strong", null, img, hit.p.name));
          const st = Data.statusText(hit.span, f);
          if (st) rows.push(h("div", null, st));
          if (hit.held?.note) rows.push(h("div", null, hit.held.note));
          else if (hit.held) {
            const who = (hit.held.owner && f.rulers.get(hit.held.owner)?.p.name) || hit.held.p.name;
            if (who !== hit.p.name) rows.push(h("div", null, `Held by ${who}`));
          }
        }
        if (hit.us) rows.push(h(hit.p ? "div" : "strong", null, hit.us.name));
        if (hit.us && hit.us.type !== "State") rows.push(h("div", null, `${hit.us.type}${hit.p && hit.p.name.startsWith("United States") ? "" : ", claimed by the United States"}`));
      }
      tip.replaceChildren(...rows);
      tip.hidden = false;
    }
    const wrap = $("map-wrap"), w = tip.offsetWidth, th = tip.offsetHeight;
    const side = innerWidth > 900 && !document.body.classList.contains("no-panel") ? ($("panel").offsetWidth || $("story").offsetWidth) : 0;
    const x = at[0] + 16 + w > wrap.clientWidth - side ? at[0] - w - 12 : at[0] + 16;
    const y = at[1] + 16 + th > wrap.clientHeight ? at[1] - th - 12 : at[1] + 16;
    tip.style.transform = `translate(${Math.max(4, x)}px, ${Math.max(4, y)}px)`;
  });

  // ---------- Search ----------

  const search = $("search"), results = $("search-results");
  const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const index = Data.polities.filter((p) => p.spans.length).map((p) => ({ p, key: fold(p.name), alt: fold([p.wiki, ...(p.aka || [])].join(" | ")) }));
  for (const p of Peoples.all) index.push({ p, key: fold(p.name), alt: fold([p.nation, p.wiki, ...p.alt].join(" | ")) });
  for (const f of Peoples.families) index.push({ p: f, key: fold(f.name), alt: fold(f.wiki) });
  for (const r of Regions.all) index.push({ p: r, key: fold(r.name.replace(/^The /, "")), alt: "" });
  let found = [], cursor = 0;

  function renderSearch() {
    const q = fold(search.value.trim());
    results.hidden = !q;
    search.setAttribute("aria-expanded", Boolean(q));
    if (!q) return;
    const score = (e) => (e.key === q ? 0 : e.key.startsWith(q) ? 1 : e.key.includes(` ${q}`) ? 2 : e.key.includes(q) ? 3 : e.alt.includes(q) ? 4 : 9);
    found = index.map((e) => [score(e), e]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0] || a[1].key.length - b[1].key.length).slice(0, 30).map(([, e]) => e.p);
    cursor = 0;
    results.replaceChildren(...(found.length
      ? found.map((p, i) => h("li", { role: "option", "aria-selected": i === cursor, onpointerdown: (ev) => { ev.preventDefault(); choose(p); } }, p.name, h("span", null, p.kind === "region" ? "Area" : p.kind === "family" ? "Languages" : p.kind === "people" ? (p.early ? "Early culture" : "People") : Data.spanLabel(p.spans[0].a, p.spans.at(-1).b))))
      : [h("li", { class: "none" }, "Nothing by that name is mapped")]));
  }

  function choose(p) {
    search.value = "";
    results.hidden = true;
    search.blur();
    if (p.kind === "region") go.place(p); else if (p.kind === "family") go.family(p); else if (p.kind === "people") go.people(p, true); else go.polity(p, true);
  }

  search.addEventListener("input", renderSearch);
  search.addEventListener("focus", renderSearch);
  search.addEventListener("blur", () => { results.hidden = true; });
  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && found[cursor] && !results.hidden) choose(found[cursor]);
    if (e.key === "Escape") { search.value = ""; search.blur(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      cursor = Math.max(0, Math.min(found.length - 1, cursor + (e.key === "ArrowDown" ? 1 : -1)));
      [...results.children].forEach((li, i) => li.setAttribute("aria-selected", i === cursor));
      results.children[cursor]?.scrollIntoView({ block: "nearest" });
    }
  });

  // ---------- Controls ----------

  $("zoom-in").addEventListener("click", () => AtlasMap.zoomBy(1.6));
  $("zoom-out").addEventListener("click", () => AtlasMap.zoomBy(1 / 1.6));
  /* The globe: one press shows the whole of what is being looked at. Pressed
     again, or twice quickly, it leaves the area for the whole world. */
  let pressedAt = -1e9;
  $("zoom-reset").addEventListener("click", () => {
    const twice = performance.now() - pressedAt < 1200 || AtlasMap.atHome;
    pressedAt = performance.now();
    if (twice && (place || view.kind !== "world")) { pressedAt = -1e9; return go.place(null); }
    AtlasMap.reset();
  });
  document.querySelectorAll("[data-layer]").forEach((el) => {
    AtlasMap.setLayer(el.dataset.layer, el.checked);
    el.addEventListener("change", () => AtlasMap.setLayer(el.dataset.layer, el.checked));
  });
  const jump = (d) => {
    Timeline.stop();
    const y = Math.floor(month / 12), t = d > 0 ? Data.nextChange(y) : Data.prevChange(y);
    if (t != null) setYear(t);
  };
  $("step-back").addEventListener("click", () => jump(-1));
  $("step-next").addEventListener("click", () => jump(1));

  function submitYear() {
    const n = parseInt($("year-input").value, 10);
    if (!Number.isFinite(n)) return setMonth(month);
    Timeline.stop();
    setYear(Math.max(Data.FIRST_YEAR, Math.min(Data.LAST_YEAR, $("era-input").value === "bce" || n < 0 ? -Math.abs(n) : n || 1)));
  }
  $("year-form").addEventListener("submit", (e) => { e.preventDefault(); $("year-input").blur(); });
  $("year-input").addEventListener("change", submitYear);
  $("era-input").addEventListener("change", submitYear);
  monthInput.addEventListener("change", () => { Timeline.stop(); setMonth(Math.floor(month / 12) * 12 + Number(monthInput.value)); });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, select, textarea") || $("sources").open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      Timeline.stop();
      if (e.shiftKey) jump(d); else stepYear(d);
    } else if (e.key === " " && !e.target.closest("button, summary, a")) {
      e.preventDefault();
      Timeline.toggle();
    } else if (e.key === "Escape") {
      if (!menu.hidden) openMenu(false);
      else if (view.kind === "world" && place) go.place(place.up);
      else go.world();
    }
  });

  // The details can step aside for the map, and come back when something is chosen
  const toggle = $("panel-toggle");
  function showPanel(on) {
    document.body.classList.toggle("no-panel", !on);
    toggle.setAttribute("aria-expanded", on);
    toggle.title = on ? "Hide details" : "Show details";
    toggle.setAttribute("aria-label", toggle.title);
  }
  toggle.addEventListener("click", () => showPanel(document.body.classList.contains("no-panel")));

  // ---------- Address: every view can be linked to ----------

  function saveHash() {
    const p = new URLSearchParams();
    const y = Math.floor(month / 12);
    p.set("y", y);
    if (y >= 1886 && month % 12 !== 11) p.set("m", (month % 12) + 1);
    if (place) p.set("r", place.id);
    if (view.kind === "polity") p.set("p", view.p.name);
    if (view.kind === "people") p.set("n", view.p.name);
    if (view.kind === "dispute") p.set("d", view.d.id);
    if (view.kind === "family") p.set("f", view.f.name);
    history.replaceState(null, "", `#${p}`);
  }

  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    const y = parseInt(p.get("y"), 10);
    if (Number.isFinite(y)) month = (y || 1) * 12 + (p.get("m") ? Math.max(1, Math.min(12, Number(p.get("m")) || 12)) - 1 : 11);
    view = { kind: "world" };
    showPlace((p.get("r") && Regions.find(p.get("r"))) || null);
    const name = p.get("p"), d = Data.disputes.find((x) => x.id === p.get("d"));
    if (name) {
      const all = Data.polities.filter((q) => (q.name === name || q.aka?.includes(name)) && q.spans.length);
      const hit = all.find((q) => q.spans.some((s) => s.a <= month && month <= s.b)) || all[0];
      if (hit) view = { kind: "polity", p: hit };
    } else if (d) view = { kind: "dispute", d };
    const folk = p.get("n") && Peoples.all.find((x) => x.name === p.get("n"));
    if (folk) view = { kind: "people", p: folk };
    const fam = p.get("f") && Peoples.families.find((x) => x.name === p.get("f"));
    if (fam) view = { kind: "family", f: fam };
  }

  function openFromHash() {
    // Closing a story writes its own address: keep the one asked for
    const asked = location.hash;
    Story.close();
    history.replaceState(null, "", asked || "#");
    readHash();
    const v = view;
    setMonth(month);
    setView(v);
    if (place || AtlasMap.place) AtlasMap.setPlace(place, v.kind === "world");
    if (v.kind === "polity") AtlasMap.focus(v.p);
    if (v.kind === "people") AtlasMap.focusPeople(v.p, month);
    if (v.kind === "dispute") AtlasMap.focusAreas(v.d.areas);
    if (v.kind === "family") AtlasMap.focusFamily(v.f);
  }
  window.addEventListener("hashchange", openFromHash);

  // ---------- Sources ----------

  const dialog = $("sources");
  const row = (...c) => h("tr", null, c.map((x) => h("td", null, x)));
  dialog.append(
    h("button", { class: "text-button", type: "button", onclick: () => dialog.close() }, "Close"),
    h("h2", null, "Sources and accuracy"),
    h("p", null, "Every outline on this map comes from a published research dataset. None of them is the last word, and the further back you go the rougher they are."),
    h("table", null,
      h("thead", null, h("tr", null, ["Period", "Borders from", "How exact"].map((t) => h("th", null, t)))),
      h("tbody", null,
        row("3400 BCE to 1885", [link("Cliopatria", "https://github.com/Seshat-Global-History-Databank/cliopatria"), ", Seshat Global History Databank. ", link("Bennett et al., Scientific Data 12, 247 (2025)", "https://doi.org/10.1038/s41597-025-04516-9"), ". CC BY 4.0."], "To the year at best, often sampled every few years or decades. Extents are approximate."),
        row("1886 to today", [link("CShapes 2.0", "https://icr.ethz.ch/data/cshapes/"), ", ETH Zurich. Schvitz et al., Journal of Conflict Resolution 66(1), 2022. CC BY-NC-SA 4.0. Gaps filled from Cliopatria."], "To the day until the end of 2019. The 2019 borders are carried forward to today."),
        row("US states, 1783 to today", [link("Atlas of Historical County Boundaries", "https://digital.newberry.org/ahcb/"), ", Newberry Library."], "To the day until 2000, with a citation for each change."),
        row("Native land in the United States, 1784 to 1895", [link("Tribal Lands Ceded to the United States", "https://data.fs.usda.gov/geodata/edw/datasets.php"), ", US Forest Service, after Charles Royce's schedule of 1899."], "To the day of the treaty or order. It is the government's own record: what Native nations had actually agreed to was often very different."),
        row("Reservations", [link("US Census Bureau", "https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html"), ", 2023."], "Today's outlines. Many were once far larger, and start dates are estimated."),
        row("Native and Indigenous peoples", [link("D-PLACE", "https://d-place.org/"), ": Murdock's Ethnographic Atlas, Binford's hunter-gatherer data and Jorgensen's Western North American Indians. Kirby et al., PLoS ONE 11(7), 2016. CC BY-NC 4.0. More nations and early cultures were added by hand."], "A point, not a border."),
        row("Languages", [link("Wikidata", "https://www.wikidata.org/"), " for the language of each people (matched by its Glottolog code), its family, speakers, script and UNESCO status. The fact boxes of ", link("Wikipedia", "https://en.wikipedia.org/"), " for the languages of states. Families that most linguists accept are used; gaps and the languages of early cultures were filled in by hand."], "The edges are estimated from the nearest recorded people."))),
    h("h3", null, "Reading the map"),
    h("ul", null,
      h("li", null, "A year shows the world on 31 December. From 1886 you can also choose a month, shown on its last day."),
      h("li", null, "Paler shades are dependencies of the power with the full colour."),
      h("li", null, "Stripes across a whole country mean it was under occupation. Striped patches with a dashed edge show ground held beyond the legal border or whose status is contested, and during the Second World War they are only accurate to the year."),
      h("li", null, "Pale blue with dashed lines in North America marks US territories. They show what the United States claimed, which often ran far ahead of what it controlled, because Native nations still held the land."),
      h("li", null, "Land that no state ruled is coloured by the family of languages spoken on it, and the peoples are named as you come closer. Every place is given to the nearest recorded people, so the outlines are estimates: many places heard several languages, and homelands overlapped. You can turn the layer off with the layers button."),
      h("li", null, "Most of these peoples were described by outsiders in the 1800s and 1900s. The map carries that place back to 1500 unless a move is known, so earlier migrations are often missing. Population figures belong to the year of the description, often after epidemics and war."),
      h("li", null, "A ≠ pin marks a history that is told in conflicting ways. Open it to compare the accounts and their sources.")),
    h("h3", null, "Economies and exports"),
    h("p", null, "Yearly figures from 1980 come from the tables in Wikipedia's “Economy of…” articles, which repeat the International Monetary Fund's estimates, and from Wikidata. Top exports, trading partners and industries come from the fact boxes of the same articles, each with the year it describes. For earlier times and for states that are gone, a program read the articles on their economy and picked out the goods they are said to have sold. The sentence it read is shown below the list, so check it before relying on one. Goods are missing wherever no article names them, and money is listed for the whole life of a state unless dates are known."),
    h("h3", null, "Histories, leaders and pictures"),
    h("p", null, "Events and chapters are taken automatically from Wikipedia: timelines, history articles and “year in country” pages. Each one links to its article, where the original sources are listed. Leaders, capitals, governments and population counts come from Wikidata. They were collected by a program, not checked one by one, so follow the link before relying on a detail. They also carry Wikipedia's imbalance: recent years and large countries are told in far more detail."),
    h("p", null, "Pictures load from Wikimedia Commons while you watch. Some show the subject of an event rather than the moment itself, and one marked “From the same period” belongs to a neighbouring chapter."),
    h("p", null, "Each country's colour comes from its flag: the most common colour apart from white, softened so names stay readable. Where neighbours would look the same, one takes another shade or another main colour of its flag."),
    h("h3", null, "What is compiled by hand"),
    h("p", null, "From 1886, CShapes gives borders but not changes of government or colonial rulers. Those names, dates, rulers and occupations were compiled for this atlas and link to a Wikipedia article each. The landmark events and disputed histories were also written for it, with their sources listed beside them. So were the removals of Native nations, some nations missing from D-PLACE, and the early cultures before 1500: their places and dates are approximate."),
    h("h3", null, "Known gaps"),
    h("ul", null,
      h("li", null, "Peoples are still missing, above all before 1500, when only broad cultures are named. Blank land does not mean empty land."),
      h("li", null, "Front lines since 2020, including in Ukraine, are not drawn."),
      h("li", null, "Flags come from Wikidata. Some have no dates, and those are marked.")),
    h("p", { class: "small" }, "Coastlines, lakes and rivers: Natural Earth, public domain. They show today's geography for every year. Summaries: Wikipedia, CC BY-SA 4.0, shortened. Flags: Wikimedia Commons, with credits on each image page."));
  $("open-sources").addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  // ---------- Start ----------

  AtlasMap.init();
  openFromHash();
  $("map-status").classList.add("is-hidden");
})();

