# Historical home run projections

Open **HR Lab** from either MLB dashboard, or serve [hr-projections.html](hr-projections.html). The tool ranks inferred starting hitters for a regular-season date using a snapshot that ends on the preceding calendar day. It is independent of the existing dashboard's predictions and season-wide aggregate files.

## Run locally

From `Code/mlb`:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://localhost:8000/hr-projections.html`. A date can be linked directly, for example `hr-projections.html?date=2026-07-10`. ES modules, workers, and fetching mean opening the HTML as a `file:` URL is not supported. The browser needs modern module-worker, DecompressionStream, and AbortSignal support.

The prepared 2026 data covers target dates March 2 through September 28. Games begin later in March; empty calendar dates show an empty board. With no explicit date in the URL, the page lands on **September 27, 2026**, the final day of the latest completed regular season, using September 26 statistics. A shortcut returns to that day. Date changes load automatically after a short debounce; the Project day button also works. Unsupported dates show the available range instead of being silently blocked by native input validation. Spring training and postseason games are not currently ranked.

## Read the board and reveal results

Each larger matchup row shows the hitter's identity and roster jersey number when supplied, season HR/AVG/SLG, handedness-split HR/PA/AVG/SLG, and exit velocity. The opposing starter has a name, throwing-hand badge, jersey number when available, HR allowed/PA, K%, BB%, and AVG/SLG allowed against the hitter's batting side. Every statistical number remains bounded by the previous-day cutoff. Mobile uses stacked matchup rows so the pitcher and statistics remain readable without horizontal scrolling.

**Reveal actual results** is an explicit, separate evaluation action after projections finish. It fetches the selected date's game statuses and boxscores, then displays actual HR, hits/at-bats, PA, RBI, K, BB, starting-versus-bench participation, and the projected starter's actual pitching line when available. The projection module never receives this data. Revealing or hiding results neither reranks hitters nor changes probabilities.

Final results with a plate appearance contribute to the summary. Did-not-bat entries, unavailable boxscores, and pending/postponed games are not counted as zero-HR misses. Live games are labeled as in progress and excluded from final-result summary denominators. Each result is keyed by game ID and player ID to keep doubleheaders separate. These summaries include labeled bench appearances and are descriptive comparisons, not calibrated model-accuracy claims. Changing dates clears the revealed results.

## Call the long ball (the game)

Each hitter row starts with four call buttons: **HR** (10 pts), **XBH** — double, triple or HR (4 pts), **0** — no hit (3 pts), and **H** — any hit (2 pts). Making a call locks it and loads only that game's box score, then flips the result tile on the right. A call grades as a win, a miss, or *void* when the hitter did not bat or the game was not final; voids score nothing either way. A correct HR call plays `homerun.mp3` (toggle with *Sound on/off*).

The scoreboard shows the day's points, won–lost, current streak and HR calls hit, plus a season ledger summed across days. Calls and the ledger are saved in the browser's localStorage per date (`hrlab:v1:*`), so they survive reloads on the same browser. **Reveal actual results** still shows every result at once, but it locks every uncalled hitter for that date. The board can be filtered to All / Uncalled / Called.

Wins from the third straight correct call onward earn a +2 streak bonus. Correct calls burst confetti from the row and fly the points into the scoreboard; a correct HR call adds a full-screen "Gone!" moment. The season ledger also drives a level ladder (Rookie → Hall of Famer). Motion is skipped when the system asks for reduced motion.

Every row shows, for the hitter: a season line (PA, HR, XBH, AVG, SLG, ISO, K%, BB%), a split line against the starter's hand, contact quality (barrel, hard-hit, EV, launch angle, air, pull, HR per air ball, whiff), and one **form** row. The gold button at the start of that row switches every hitter between the last 5, 10 and 20 games (H-AB, HR, XBH, AVG, SLG, ISO, K%, barrel). The starter gets season and split lines in IP, HR/9, K/9, BB/9, H/9 and WHIP, contact allowed, his top four pitches, and a form row that switches between his last start (IP, H, HR, BB, K, pitches, AVG, SLG) and his last 3 starts (per-9 rates and WHIP). Relievers and openers with no starts use appearances. Switching is instant because every window is drawn once and CSS shows the chosen one; the choice is remembered.

**Hot / Cold** sits next to the hitter's name. It compares SLG over his last 10 games with his SLG before those games, scaled by the standard deviation of SLG over that many at-bats (estimated from his own baseline mix of singles, extra-base hits and homers). A label needs at least 25 recent PA, 100 earlier PA, a gap of 1.5 standard deviations, and a gap of at least .075. On the 2026 season finale that labeled 29 of 398 qualifying hitters hot (7%) and 36 cold (9%). Hover the tag for the numbers. Stat tints compare with the pre-cutoff league average, and form cells with the player's own season: gold favors the hitter, blue favors the pitcher. The board can be sorted by model rank, hottest bats (by that heat score), season HR, barrel rate or the starter's HR/9 against that side.

Making a call redraws only that hitter's row. A game's status loads in the background after the board appears, and its box score starts loading when the pointer reaches that hitter's call buttons, so the result usually lands as soon as you press.

These stats come from `statLine()` and `recentForm()` in `hr-model.js` and are display-only; they do not enter the probability.

Snapshot schema additions (still `schema: 1`): metrics gained `outs` (outs recorded on the play, including caught stealing and pickoffs) and `xbh`; `logs` holds each player's last 20 per-game batting lines and last 20 pitching appearances, described by `logFields`. Every log line is dated before the target day; `validateSnapshot` rejects any that is not.

## What the cutoff guarantees

The builder consumes daily raw pitch CSVs in date order. After processing day D, it writes the feature snapshot for D+1 **before reading day D+1**. It never uses the existing full-season `savant_aggregates_2026.js` file. Feature selection is a whitelist: future-rest columns, final game scores, win expectancy, and other unrelated fields from the raw CSV never enter the feature snapshot.

The browser requests exactly one date's compressed snapshot. It does not download a whole season and then hide future rows. A fresh worker validates the requested date, preceding-day cutoff, and all recent-lineup dates before running the model. There is no saved prediction cache, training on later results, or cross-date model state. Missing dates fail explicitly instead of substituting the closest available snapshot. Both games of a doubleheader share the previous-day cutoff.

The raw reader rejects rows outside their daily partition and removes duplicate pitch IDs. The builder checks that completed, non-resumed games in the schedule appear in the raw file. It excludes suspended/resumed games entirely because their pitches can be backdated to the original game date. This is conservative and sacrifices some legitimate earlier pitches rather than risk including later ones. These checks establish date isolation, not independent completeness certification of every provider pitch record.

**This is not an archived-information backtest.** The input feeds are historical records retrieved today, which can incorporate later corrections. Scheduled probable starters, venue, and historical active rosters are reconstructed by MLB and may differ from what was announced at a particular pregame timestamp. The user-approved default uses that matchup context, but does not use the game's batting lineup or outcomes. A rigorous “everything known at 10 a.m. that day” replay would require timestamped roster, injury, weather, and lineup archives.

## Handedness-aware inferred lineups

For each team and opposing starter:

1. Fetch the **previous day's active roster**, requesting only player identity, batting side, and position. Historical injured-list/inactive players are excluded by roster membership. A failed roster request omits that team's rankings; it never falls back to today's roster.
2. Read the prior 30 calendar days of inferred starts from the snapshot. The first nine distinct batters in each game's pitch sequence approximate that game's starting order. Very early substitutions can make this imperfect.
3. Weight historical starts with a 10-day half-life. Starts against the opposing pitcher's hand receive additional weight. The selection score is `0.35 × all recent weighted starts + 0.65 × same-hand weighted starts + 0.005`.
4. Use a small assignment algorithm to choose nine distinct hitters while covering catcher, four infield positions, three outfield slots, and DH. Eligibility uses roster position labels. If those labels cannot cover all positions, explicitly report the fallback to the nine highest starting-evidence scores.
5. Infer batting order from recency-weighted historical order, with a threefold weight on starts against the same hand.

Switch hitters use the opposite batting side against a known starter hand. Unknown starters/hands use neutral matchup estimates and display a note. Players with no relevant history receive regressed priors and thin-evidence labels. Same-day injuries, day-to-day soreness, rest, and manager decisions are unknown; these are plausible healthy-roster lineups, not confirmed lineups. An active-roster listing does not guarantee a player is healthy enough to play.

## Model version 1

[hr-model.js](hr-model.js) is a pure deterministic module. It reads only its supplied snapshot and matchup context. It makes no requests and has no access to saved predictions, dates from the system clock, or target outcomes.

### Base rates and small samples

The pre-cutoff league HR/PA rate is stabilized with 200 prior PA at a neutral 3% rate. Batter overall HR/PA is regressed toward that league rate with 200 prior PA, then the batter's pitcher-hand split is regressed toward the batter's overall rate with 100 prior PA. Pitcher HR allowance uses 300 PA overall and 150 PA for the opposing batter-side split.

The starter adjustment compares the regressed pitcher's split HR/PA with the corresponding pre-cutoff league handedness matchup, bounded to 0.55–1.8 times baseline. All league statistics come from the same pre-cutoff snapshot. There are no current-season end-of-year park factors or player totals.

### Additional matchup inputs

| Input | Treatment |
| --- | --- |
| Barrels, hard contact, exit velocity, air contact | Sample-regressed contact-quality adjustments, with modest bounded influence beyond observed HR rate. Air contact includes fly balls and line drives. |
| Pitch mix | Pitcher usage by batter side, computed from all prior pitches. Hitter HR/PA against each pitch type and pitcher hand is regressed, usage-weighted, and bounded to a 0.85–1.15 multiplier. |
| Park | Prior HR/PA at the venue by batter side, regressed with 2,000 league-baseline PA and bounded to 0.75–1.3. It is a descriptive venue rate, not opponent-adjusted causal park impact. |
| Pull versus opposite field | Approximate direction from Savant hit coordinates, reversing pull direction for left-handed batters. Sectors use ±15 degrees relative to the center-field axis; coordinate origin is `(125.42, 198.27)`. Prior spray tendencies combine with venue/side/direction air-ball HR conversion; the resulting modifier is bounded to 0.9–1.1. This classification is a proxy, not an official Savant spray label. |
| Bullpen | Team relief-pitcher HR/PA by batter side, with 400 prior PA of regression. Relief pitches are pitches thrown by someone other than that team's first pitcher in the game. Openers and bulk-relief roles can blur that distinction. |
| Opportunities | Expected PA = `4.65 − 0.10 × (slot − 1) − 0.10 if home`, bounded to 3.5–5.0. A fixed 2.2 PA are allocated to the starter and the rest to the bullpen. |

The game estimate is:

```text
P(at least one HR) = 1 − (1 − starter HR/PA)^starter PA
                        × (1 − bullpen HR/PA)^(expected PA − starter PA)
```

Strikeout rate, walk rate, slugging, raw split samples, and pitch velocities are shown as supporting evidence. Their role in the estimate is through HR/PA, contact metrics, and pitch type rather than extra independent multipliers that would count the same evidence repeatedly.

These coefficients and opportunity assumptions are **heuristics**, not a trained or calibrated probability model. No predictive accuracy claim has been established. The estimates are conditional on starting, not unconditional bets on participation. Evidence labels describe sample size: Established requires at least 150 batter-split PA and 100 pitcher-split PA; Limited requires at least 50 batter-split PA; otherwise Thin.

No trustworthy historical pregame weather or roof-state archive is bundled, so the tool omits those factors. It also omits unverifiable same-day injury information, batter-versus-individual-pitcher mini-samples, and provider expected-value metrics that might themselves have been fitted retrospectively. There is currently no prior-season history, making early-season estimates intentionally conservative and less individualized. Calibration and additional features should be evaluated with chronological held-out data before changing the probability claims.

## Files and loading costs

| File | Purpose |
| --- | --- |
| `hr-projections.html`, `.css`, `.js` | Separate lightweight screen, scoped styling, restricted API requests, rendering, and audit export. |
| `hr-model.js` | Lineup inference and transparent probability calculations. |
| `hr-worker.js` | Loads one gzip snapshot, validates the cutoff, calculates off the UI thread. |
| `hr-outcomes.js` | Evaluation-only boxscore normalization, outcome states, and summary denominators; never imported into the model/worker. |
| `tools/build_hr_snapshots.py` | Standard-library ingestion and chronological snapshot publisher. |
| `data/hr-projections/manifest.json` | Available dates, compressed sizes, PA counts, and scheduled game counts. |
| `data/hr-projections/2026/*.json.gz` | Each file contains only the history preceding its filename's target date. |
| `tools/test_hr_snapshots.py` | Raw-feature, date-partition, suspension, and future-outcome invariants. |
| `tools/check_hr_browser.py` | Real-data browser smoke test, lineup/model invariants, mobile checks, and audit-export validation. |
| `tools/check_hr_replay.py` | Multi-date entry, season-end default, source-checked actual results, unchanged projections after reveal, DNP/missing-result states, and doubleheader isolation. |

Late-season snapshots are approximately **0.8 MB compressed per requested day**. The 211 generated daily snapshots take about **110 MB total on disk**; this duplication trades static storage for fast, strictly date-isolated loading. The browser loads one, not all 211. It also requests a restricted schedule and up to 30 small prior-day roster payloads, with six concurrent roster requests. The existing 2.76 MB dashboard controller is not loaded by HR Lab.

Exports include date, model version, projection inputs, whitelisted matchup/roster context, per-hitter sample and factor breakdowns, and the snapshot path. Before reveal they contain no target-day outcomes. After reveal, actual results are included in a separate `outcomes` property; `result` remains the original pregame projection. Hiding results is a visual toggle, so previously fetched outcomes remain in that export until the date is changed or reprojected. Keep exports if comparing versions; the model does not read them back into later runs.

## Update or add a season

Rebuild the available local raw cache without downloading pitch files:

```powershell
python tools/build_hr_snapshots.py --season 2026
```

Fill missing raw days and publish through a specified **target date**:

```powershell
python tools/build_hr_snapshots.py --season 2026 --through 2026-09-28 --download
```

The last input day in that example is September 27. Downloads use three workers, retries, schema validation, and atomic replacement. Existing `data/savant/cache/2026` daily files are reused; the existing published Savant aggregates are not modified. Raw pitch files remain ignored by Git. The HR builder stores its own season-schedule cache under `data/hr-projections/cache/`, also ignored by Git. Use `--refresh-schedule` when extending a season or reconciling schedule corrections. A new season is added to the manifest under its own year.

Publish the manifest, date snapshots, HTML, styles, scripts, and guide together. Serve gzip files as ordinary binary responses; the worker decompresses them explicitly and also accepts responses already decompressed by the host. No service-role key or server application is required. MLB schedule/roster requests still require an internet connection.

Run verification:

```powershell
python tools/test_hr_snapshots.py
# With a local server at port 8765 and Python Playwright/Chromium available:
python tools/check_hr_browser.py
python tools/check_hr_replay.py
```

The source field definitions are documented by [Baseball Savant](https://baseballsavant.mlb.com/csv-docs). Snapshot lineage and date boundaries are governed by the builder, not by HTML cache-busting version labels.
