# MLB App Prep

Prepared December 8, 2026. This is a source-based overview of the local MLB Game Center: which copy to work from, how the application is organized, its visual language, and where its statistics come from.

## Which copy is current

**`Code/mlb` is the newest local application found in the inspected folders and the appropriate starting point for further work.** The main site explicitly routes its baseball tool to `mlb/light_mlb.html` in [the site launcher](../app.js). Its main script contains substantive additions beyond the nearby `fast-skeleton` version, including postseason integration and the shared MLB/NFL Game Center interface.

The comparison covered the surrounding `Code` tree, including hidden-file discovery for dashboard copies, the repository root, and the sibling repository directory listing. Relevant alternatives were:

- **`Code/older versions/MLB Dashboard`:** an earlier dashboard with `dashboard-live-prototype.html`, a development entry point, and a separate predictions page. Its main dashboard script was last modified July 31, 2026. Some lineup data received later updates; those updates do not make this the newest application.
- **`Code/older versions/MLB Dashboard/pitcher-classification-test`:** an experimental variant with its own `index.html` and dashboard script, last modified July 28, 2026.
- **`Code/older versions/MLB Overlay`:** an older implementation with `index.html`, `app.js`, and archived versions under `old/`. Its main script was last modified April 27, 2026.
- **`Code/mlb`:** its main script was last modified October 16, 2026, and includes postseason hooks, broader game-type coverage, player postseason tabs, and live-count browser titles. Its HTML entry points also load the newer shared Game Center styling.

This conclusion uses routing and code differences as well as file timestamps. It establishes the newest **local copy inspected**, not the current remote branch or deployed website; neither was checked against this working tree.

The containing Git repository is `C:/Documents/GitHub/WebSite`. The latest local commit touching `Code/mlb` is `96710eb` from September 3, 2026 (`catcherr and nfl`). Newer work is present outside that commit: both HTML entry points, the main script, and the lineup seeds are modified; `postseason.js`, `postseason.css`, and `../shared/game-center.css` are untracked. Those files are part of the current working app and matter when preserving or transferring it. A checkout of the committed version alone would omit this work.

## Application structure

The app is a static HTML/CSS/JavaScript application. Its main logic runs in the browser and calls external services directly. This folder has no package manifest or application build pipeline; Python scripts support offline data preparation.

### Entry points and interface

[light_mlb.html](light_mlb.html) is the default entry point selected by the main site. [heavy_mlb.html](heavy_mlb.html) uses the same main script and assets but enables more analytics. “Light” means reduced analytical features, not a light color theme. The Light page explicitly disables the `triangles`, `pitchInfo`, `velocity`, and `lineupPower` flags through `window.MLB_DASHBOARD_LITE`.

The main navigation exposes Scoreboard, Leaders, Team Stats, and Playoff Picture. Game cards lead into lineup and live-game overlays; player details open additional statistics, heatmap, outcomes, contract, and postseason views. Player tracking, selected game picks, home-run activity, and configurable panels support the main scoreboard workflow. Additional prediction logic exists in the large shared script, even where it is not a top-level navigation item.

### File responsibilities

| File or directory | Responsibility |
| --- | --- |
| `light_mlb.html`, `heavy_mlb.html` | Page markup, controls, overlays, feature configuration, inline styling, and ordered script loading. |
| `live-dashboard-prototype.js` | Main controller: requests, normalization, caches, calculations, rendering, interactions, tracking, and refresh behavior. Despite its name, it powers both current entry points. |
| `postseason.js` | Postseason series and brackets, date-relative state, format selection, scoreboard tags, and player postseason statistics. |
| `styles.css` | Base palette, typography, themes, and scoreboard styling. |
| `dashboard.css` | Dashboard layout and component rules. |
| `live-prototype.css` | Detailed live-game, lineup, player, and overlay presentation. |
| `postseason.css` | Postseason presentation. |
| `../shared/game-center.css` | Shared MLB/NFL interface styling, loaded after the other linked stylesheets. |
| `rotowire-default-lineups.js` | Bundled batting-order fallback data. |
| `mlb-contracts-data.js` | Bundled contract records exposed to the browser. |
| `data/savant/` | Published Statcast aggregates, their browser bundle, coverage manifest, and data documentation. |
| `tools/` | Python scripts for Savant ingestion and lineup-seed regeneration. |
| `owentools-sync.js`, `supabase-config.js` | Optional account-backed synchronization and its configuration. |
| `Logos/`, image files, `homerun.mp3` | Team identity, decorative assets, and home-run audio. |

The main script is roughly 2.76 MB and more than 55,000 lines. It uses shared globals, DOM references, Maps, and promise caches rather than a component framework. `postseason.js` is loaded before it but calls the main script's globals only when its functions run. Script order is therefore part of the architecture.

The folder is not entirely self-contained: both entry points reference the sibling `shared` stylesheet and link into the wider site. Serving or copying it should retain that relative directory structure. Both pages also contain substantial inline CSS, so the final appearance is the combined result of linked stylesheets and page-level overrides.

## Aesthetics

The interface is a dense baseball broadcast dashboard: compact scoreboard cards, prominent scores, club logos, inning and base-state indicators, and statistics revealed through overlays and tooltips. It prioritizes monitoring multiple games and comparing players in limited screen space.

The default palette combines dark navy gradients with near-white text (`#f3f7ff`), muted blue labels, and cyan accents (`#66d9ff`). Thin borders, subtle inset highlights, rounded panels, and restrained glows define groups. Shared Game Center styling adds red live indicators, gold highlights, and green success accents.

Typography uses local system stacks: Aptos/Segoe UI for controls and body text, and Bahnschrift SemiCondensed/Arial Narrow for display labels. Bold, condensed headings and compact uppercase navigation reinforce the scoreboard aesthetic. Large score numerals provide the primary visual anchor.

Team identity is systematic. `TEAM_COLOR_REGISTRY` in the main script defines four roles per team: readable text, light primary, dark primary, and tertiary. These colors appear in names, borders, backgrounds, selection outlines, and away/home accents. The live lineup view uses away and home columns around a central game display, with team-colored edges and background gradients.

Responsive rules change layouts and navigation for smaller screens. Panel sizing, docking, scoreboard width, themes, and other preferences make the layout adaptable. The CSS also contains alternate themes, including monochrome baseball-retro and emerald-diamond.

These observations describe the source-defined design; a browser rendering and interaction review was not performed for this prep document.

## How statistics reach the screen

The app combines live JSON requests, selected page/CSV retrieval, bundled snapshots, and calculations performed in the browser. It does not have one universal statistics database or one freshness timestamp.

### MLB Stats API

The primary source is `https://statsapi.mlb.com/api/v1`, with live feeds under `/api/v1.1`. The main script builds URLs and passes them through `getJson()`.

| Endpoint family | Use in the app |
| --- | --- |
| `/schedule` | Games for a selected date or range, probable starters, and recent-game lookup. |
| `/game/{gamePk}/feed/live` under v1.1 | Live game state, plays, current participants, and home-run events. |
| `/game/{gamePk}/boxscore` | Batting orders, participants, and game-level batting/pitching statistics. |
| `/people`, `/people/search`, `/people/{id}` | Player lookup and identity/profile data. |
| `/people/{id}/stats` | Player totals, splits, game logs, and date-sensitive statistical queries. |
| `/teams/{id}/roster` | Rosters used in team and player views. |
| `/stats`, `/teams/stats`, `/standings` | Leaders, team comparisons, and standings. |
| `/seasons/{year}`, `/schedule/postseason/series` | Season metadata and postseason series, used by the postseason module. |

The typical sequence is: select a date, retrieve its schedule, retrieve the needed game feeds/boxscores, normalize the responses into game-card data, and render the scoreboard. Opening a lineup or player view loads additional details on demand. Recent form and matchup views combine records across games or statistical splits.

### Request control and refresh

`getJson()` and `getText()` centralize much of the network handling. They reuse in-flight requests, cache successful responses, set abort timeouts, and try available source URLs. The default JSON timeout is nine seconds, with up to two attempts per target. Requests add a timestamp and use `cache: 'no-store'`, while the app maintains its own memory caches.

The JSON response cache has different lifetimes: two seconds for live feeds, 15 seconds for schedules, 30 seconds for boxscores, five minutes for player statistics and roster requests, and ten minutes for individual player identity requests. These are cache lifetimes, not promises that every panel refreshes at those intervals.

Scoreboard refresh is adaptive and considers active views, page visibility, stale data, open overlays, and ongoing requests. Focus, visibility, and network-return events trigger additional checks. Visible RotoWire lineups have a 45-second refresh timer. The postseason module defines 30-second live and three-minute idle polling intervals. Savant text requests use a prioritized queue; some failing routes enter cooldowns, and selected unreliable mirror routes are explicitly skipped.

### Baseball Savant and Statcast

There are two complementary paths:

1. **Prepared season aggregates.** `tools/savant_ingest.py` downloads daily Statcast CSV data, caches raw daily files as gzip, and publishes pitcher arsenals and batter pitch profiles. It can resolve names through the MLB API. Both HTML pages preload `savant_aggregates_2026.js`, which exposes CSV content through `window.MLB_SAVANT_AGGREGATE_CSV`; separate CSV files provide a loader fallback.
2. **Targeted browser retrieval.** The main script also constructs Savant CSV and leaderboard requests for particular player views, including pitch details and catcher throwing information. These are separate from the bundled season snapshot and depend on the endpoint responding successfully in the browser.

Aggregates include pitch usage, velocity, movement, spin, arm angle, handedness splits, batting outcomes, expected statistics, exit velocity, and hard-hit percentage. The detailed definitions are in [the Savant data README](data/savant/README.md). In particular, split-row usage uses all of a player's season pitches as its denominator; movement converts feet to inches; plate-appearance outcomes attach to the final pitch; and missing expected values remain blank. The default ingestion threshold is five pitches per player/pitch/hand row.

**The bundled manifest covers March 1 through August 18, 2026**, with 163 cached days, 9,361 pitcher rows, and 13,750 batter rows. Its generation time is August 18, 2026. October application changes did not automatically refresh this dataset. See [manifest.json](data/savant/manifest.json).

### Lineups and probable starters

The code combines official MLB schedule/boxscore information with MLB lineup pages, RotoWire batting-order pages, cached recent lineups, and bundled seed orders. It has explicit fallback paths for previous completed lineups and recent lineups against the same pitcher hand. A projected or fallback order should therefore be understood separately from a confirmed game lineup.

RotoWire retrieval includes direct page URLs and a Jina reader route. The bundled seed file is dated **September 25, 2026** and describes recent batting orders by opposing pitcher hand. The local Python updater parses RotoWire default orders versus RHP/LHP, requires complete nine-player orders, and rewrites the seed file. The seed file's existing provenance wording and the updater's default-order behavior are not identical.

### Other sources and computed values

- **Heatmaps:** the browser references a public CSV in Supabase Storage named `season_data_0401-0520.csv`. This is distinct from the local Savant aggregate bundle. The filename alone does not establish its actual current coverage.
- **Contracts:** `loadPlayerContractRows()` prefers `window.MLB_CONTRACT_ROWS` from the bundled JavaScript, then attempts `mlb_contracts_comprehensive_2026.csv`. That fallback CSV is absent from the current `mlb` folder, although older sibling copies contain it.
- **Weather:** the script includes OddsTrader MLB weather page retrieval and Open-Meteo historical-weather requests for supporting context and calculations.
- **Player imagery:** headshots use MLB's image service; local logos supply club imagery.
- **Derived analysis:** trends, ratings, matchup scores, prediction outputs, and tracking results are assembled in the browser from source statistics and app-specific rules. They are not all official MLB statistics. The script labels its prediction model `model-v5`; a model label is not evidence of validated predictive accuracy.

### Saved state and synchronization

Browser `localStorage` holds preferences, selected dates, panel layouts, trackers, picks, and several cached results. Manual state also has session-storage and durable backup paths. `owentools-sync.js` uses the Supabase JavaScript client for account-backed synchronization. This sync layer preserves user state; it is separate from MLB live-stat retrieval and from the public heatmap CSV hosted in Supabase Storage.

## Preparation notes for subsequent work

Use `Code/mlb` as the working application and preserve its uncommitted additions. Treat Light and Heavy as two configurations of the same codebase, and inspect both when changing shared logic or markup.

The checked-in automation needs attention before relying on it for this copy. [The RotoWire workflow](../../.github/workflows/update-rotowire-lineups.yml) runs every 30 minutes but updates files under `Code/older versions/MLB Dashboard`. [The heatmap workflow](../../.github/workflows/update-mlb-heatmaps.yml) also uses `Code/older versions/MLB Dashboard`, with npm commands despite no package manifest appearing in that directory's inspected file listing. These configurations do not establish successful current updates for `Code/mlb`; workflow execution was not verified.

Keep application freshness, live-feed freshness, and bundled-data coverage separate. Preserve the `shared` directory dependency, script order, feature flags, and fallback behavior during future changes. A later functional review should exercise the served Light and Heavy pages, live and historical dates, and unavailable-data behavior. This task only inspected the existing application and created this preparation document; it did not refresh datasets or change app behavior.
