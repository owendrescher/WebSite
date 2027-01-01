# OwenTools NFL Game Center: As-Built Reference

Presentation updated 2026-09-25; analytics last audited 2026-09-03. This is the NFL counterpart to `../older versions/MLB Dashboard/BASEBALL_TOOL_WRITEUP.md`.

## Entrypoint and files

Open `index.html` (or `database.html` directly). `index.html` is the deployment-safe directory entrypoint and forwards to the application. `app.js` contains state, ESPN access, normalization, rendering, matchup calculations, local persistence, and interactions. `styles.css` contains the complete responsive presentation. `nfl-evidence-snapshot.js` is a generated, browser-safe fallback containing the latest 2026 roster/depth snapshot plus aggregated 2025 player, snap, team-unit, coverage, pressure, blitz, and scheme-split evidence.

No build step or server is required. The bundled evidence snapshot keeps personnel and ratings available when browser privacy rules block large GitHub release downloads from a `file://` page. It also retains each player's prior team and listed position so offseason acquisitions can be evaluated against their former unit instead of inheriting the new team's 2025 rank. Run `powershell -ExecutionPolicy Bypass -File .\scripts\build-nfl-snapshot.ps1` to refresh that generated snapshot from nflverse.

## Forecast Lab

The Forecast Lab is now the primary matchup-research surface. Select any game on the current slate and the browser loads the most recent four, six, or eight completed games for both teams.

- ESPN play-by-play is classified into dropback/run calls, early downs, third downs, red zone, run direction, down-and-distance success, explosives, sacks, turnovers, and scoring.
- Scoreboard responses are client-filtered by requested season and season type. This prevents preseason games returned by an upstream multi-season payload from contaminating the Week 1 prior-year baseline.
- Week 1 win probabilities use a wider uncertainty curve than established in-season forecasts; the projected score remains visible, but offseason uncertainty pulls confidence toward 50%.
- Team success and unit grades are adjusted for the strength of the opponents in the sampled schedule rather than presented as raw rank alone.
- Offensive-line grades combine rush success and sack avoidance. Defensive-front grades combine rush suppression and sack creation. Secondary grades combine pass success allowed, explosive passes, and takeaways.
- The six strongest matchup signals are phrased as the outcome the model actually favors. A low explosive-pass index therefore becomes "explosive passing limited," not a misleading low percentage beside "explosive pass."
- Every forecast opens with a percentage key. Win lean is the model's normalized team-strength estimate, call share is the projected portion of offensive plays, and `EVENT %` is the Poisson-derived chance of at least one touchdown, sack, or interception from that player's expected event count. Scheme/success `EDGE %` values remain matchup indices centered at 50, not sportsbook probabilities. Each signal exposes its blend and raw inputs behind an **Inputs** disclosure.
- The overall view makes unit mismatches explicit with equations such as `SEA OL/RB 57 < NE DL/Run D 68`, followed by the exact line/front grades, `#/32` unit ranks, starter averages, coverage tendency, and offense performance against the opponent's primary coverage. Projected points visibly sum the historical baseline plus roster, scheme, unit, and player adjustments. A two-row base audit shows `52% × continuity-adjusted offense scoring + 48% × continuity-adjusted opponent points allowed + SOS + home field`, including the raw PF/PA, continuity percentages, and regression toward 22.0.
- A current-roster correction compares each club's projected 2026 starters with its evidence-backed 2025 lineup. Additions, departures, unavailable starters, offensive-line availability, and offense/defense continuity alter the forecast; low continuity reduces how much last season's scoring result is allowed to dictate the new team. Skill-position valuation also includes RB2, TE2, and WR4 so an important rotational departure is not omitted. A healthy five-man line receives a recovery adjustment when the prior club had to start extra linemen.
- League Ranks deliberately remains the raw 2025 reference. Current personnel adjustments are shown separately in Overall and applied to the forecast, so a roster upgrade never masquerades as a historical rank it did not earn.

### Portable play-caller fingerprints

The app keeps separate 2025 historical and active-2026 game-day caller maps. Titles are not treated as proof of play-calling responsibility. Known 2026 transfers automatically fetch the caller's former-team sample: established callers carry a 65% prior, while first-time callers receive a lighter 45% coaching-tree prior. The remaining weight comes from the new team's personnel and opponent-adjusted sample. Continuity callers keep the prior-team profile without inventing a transfer.

The active map includes the 2026 coaching changes relevant to forecasting, including Mike LaFleur in Arizona, Tommy Rees in Atlanta, Declan Doyle/Anthony Weaver in Baltimore, Joe Brady/Jim Leonhard in Buffalo, Todd Monken in Cleveland, Davis Webb in Denver, Klint Kubiak in Las Vegas, Jeff Hafley in Miami, Matt Nagy/Dennard Wilson with the Giants, Mike McCarthy/Patrick Graham in Pittsburgh, Brian Fleury in Seattle, Brian Daboll in Tennessee, and David Blough/Daronte Jones in Washington. Names remain editable because game-day duties can change after titles are announced.

Caller names and learned samples are browser-local under `staffOverrides` and `callerSamples` in the existing storage namespace.

### Bundled and optional charted coverage layers

The generated snapshot now bundles full-season defensive man/zone/pressure rates, FTN-charted blitz rates, offense performance against man and zone, and pass/run output grouped by opponents currently listed as 4–3 or 3–4. Every team has a base-front label and a league rank for each defensive rate. Front splits explicitly say that the current front classification is being applied to the 2025 opponent sample; they do not pretend every snap used base personnel.

The **Add charted coverage** action streams the selected baseline season's nflverse participation CSV and retains only rows for the games in the current sample. The full 2025 source file is approximately 47 MB, but streaming avoids retaining or parsing the entire season in memory.

When charting is present, the app joins rows to ESPN game and play IDs and adds:

- quarterback completion rate, yards per play, success, and explosives against man and zone;
- defensive man/zone rates and named coverage families;
- charted pressure rate and a 5+ pass-rusher proxy;
- offense formation and personnel fields in the evidence model for later interface expansion.

Participation data from 2023 onward is credited to FTN Data via nflverse and is licensed CC BY-SA 4.0. The charted layer is deliberately opt-in because of the download size. If coverage is absent, the app leaves it unavailable rather than inferring a shell from ordinary play-by-play.

## Data sources and honesty boundary

The live shell uses ESPN's public NFL site and core endpoints for schedules, scores, game summaries, play-by-play, team information, standings, leaders, team rosters, player box-score rows, positions, and season totals. Pregame personnel merges nflverse's timestamped depth charts and week-level rosters with ESPN team rosters. A preseason depth rank is never treated as sufficient evidence that a camp player should start: current roster status and health, prior-season snap share, starts, and position-specific production determine the expected lineup, with depth rank used as a tiebreaker.

ESPN does **not** expose authoritative snap-by-snap coverage responsibility in these payloads. Therefore:

- Yellow `Projected—not charted` pairings are orientation aids based on available listed positions/order. They must not be interpreted as shadow assignments.
- Green `Imported / charted` rows are user-supplied coverage observations.
- The UI never silently combines a projection with verified coverage history.
- Blank data remains blank or is labeled unavailable; it is not fabricated.

Verified coverage can come from a licensed charting provider, a manually reviewed film log, or another source the user has permission to use. The `source` column preserves provenance.

## Major pages

### Scoreboard

- NFL season picker organized into Hall of Fame, Preseason Weeks 1–3, roster week, Regular Season Weeks 1–18, and postseason rounds.
- The week window is Wednesday through Tuesday so the 2026 opener on Wednesday, September 9 is included in Week 1. Week 1 is visibly badged as using a prior-year baseline.
- Previous/next controls and keyboard arrows move exactly one NFL week.
- Automatic fallback to the most recent slate when a selected date has no games.
- MLB-style cards stack away/home rows with team logos, records, a separate points column, and a compact game-state strip. Pregame scores remain dashes; projected points are explicitly labeled in each team's context area. Live/final rows show available quarter scores, including overtime; live strips expose possession, down/distance, field position, and the latest play when supplied by ESPN.
- `scoreboard.css` styles the shell and game board separately from the existing lineup and player dialogs. The board uses four columns above 850px, two on tablets, and one on phones. A 1440 × 900 desktop fits a full 16-game slate in four rows. Team-color fills, secondary-color trim, bright labels, and logo highlights echo MLB's presentation. An update only changes the parts of a card that differ (`placeGameCard`), so the board never redraws as a whole. The NFL weekly calendar and forecast tabs retain their existing behavior.
- The Touchdown Tracker occupies the right sidebar; the bet slip and slate notes have been removed. At narrower widths it flows below the games. Refresh and Clear picks are in the main toolbar, and Watchlist replaces the obsolete prop builder.
- The tracker merges ESPN scoring summaries with detailed drive plays by play ID (with a clock/score fallback), then deduplicates by game/play and scoring moment. Latest scores appear first, using actual play timestamps when supplied and kickoff plus elapsed game time otherwise. Each card shows the scorer's portrait or team logo, yardage, touchdown type, passer for receiving touchdowns, score, quarter/clock, date and event time. Defensive/return touchdowns identify the scorer and return/recovery type; expandable play details preserve the full source description. Negated touchdowns are excluded.
- Watch list and team picks remain available. Away and home logo controls are mutually exclusive within a game, synchronize between the dialog and scoreboard, and radiate the selected club's team color.
- Pregame dialogs are a seven-stage forecast in this order: Overall, Player Edges, League Ranks, Run Game, Pass Game, Receiving, and Defense & Schemes. Live/final dialogs retain the box-score and team-stat views.
- Player Edges separates QB, WR + TE, RB, and Defense. The WR + TE view stacks every current WR1–WR4 and TE1–TE2 vertically by team. It carries prior target earning into the current depth role, normalizes the room to a 79% WR/TE target pool, and displays projected target share, targets, yards, expected touchdowns, 1+ touchdown probability, aDOT, defender lane, and vertical/scheme fit. The visible formulas trace prior volume × projected attempts × opponent × matchup rather than presenting unexplained percentages.
- Defensive Imbalances compares pass defense/rush against pass offense/protection and front/run defense against OL/run offense. Beneath the team comparison, individual defenders receive matchup-adjusted `1+ sack` and `1+ interception` probabilities plus expected tackles. Edge/interior rushers are aligned with the relevant tackle or interior blocker, corners follow corresponding WR depth, off-ball linebackers draw TE lanes, and safety interception expectations react to the opposing quarterback's prior interception rate. Expected sack/INT counts remain visible as secondary `xSCK`/`xINT` context, and unusually high probabilities receive a glow/highlight drawn from that player's team palette.
- The rank stage gives each team an explicit `#1–32` for Run Game, Pass Game, Pocket Protection, Pass Defense, Pass Rush, and Run Defense, with the raw EPA, yards, sack, pressure, hit, first-down, interception, and TFL rates beside each rank.
- The overall stage contains a compact 44-player board: 11 expected offensive and 11 expected defensive starters for each team. Every row is clickable and numerically rated.
- Team styling is generated from primary, secondary, and tertiary palettes for all 32 clubs, with luminance-selected light/dark text tokens for contrast. Team-scoped forecast copy alternates a readable lightened secondary accent with the club's primary color outlined in white; for example, New England uses light red plus outlined navy while Seattle uses action green plus outlined navy.

### Teams

- League teams, records, win percentage, points for/against, differential, streak, and sortable columns.
- Division grouping can be toggled and persists locally.
- Standings are merged with aggregates calculated from season games when a source is incomplete.

### Leaders

- Passing, rushing, receiving, and defensive leader groups.
- Regular-season/postseason selection.
- Season-scoreboard aggregation provides a fallback when the leader endpoint is unavailable.

### WR vs Secondary

The Coverage Lab is game-scoped and has two layers.

**Projected personnel**

- Merges the latest timestamp-appropriate nflverse depth chart, selected-week nflverse roster, live ESPN roster, and game-summary participants. Stable GSIS/ESPN/PFR IDs and suffix-normalized names prevent duplicate or missed joins.
- Identifies WR/TE participants and CB/DB/S/FS/SS participants from available position data.
- Labels every player with the source's specific position, including alignments such as LWR/RWR and LCB/RCB/NB when available.
- Pregame views show starters only at single-starter positions, all five offensive-line roles in LT–LG–C–RG–RT order, and useful rotations only at WR (through WR4), RB, and TE. Live/final depth views begin with ESPN game participants and attach roster positions.
- Personnel rows visually separate expected starters, core multi-player roles, rotations, and depth players. Every player receives a 45–96 numeric grade with `HIGH`, `MEDIUM`, or `PROJECTED` confidence; no row remains `UNRATED`.
- Expected starters prioritize active health status, prior-season snap share/starts, and position-specific production. Published preseason depth rank breaks ties but cannot by itself put a camp quarterback over an established starter. Defensive starter construction follows each club's listed 4–3 or 3–4 base front, then presents scheme rates separately from personnel labels.
- Game and player overlays provide previous/next buttons and left/right keyboard navigation. Moving between games preserves the selected forecast tab and, within Player Edges, the selected position subtab.
- Displays both offensive directions.
- Pairs WR1 with CB1, WR2 with CB2, through WR4/CB4 using current depth role first, followed by published depth/slot order. Tight ends have separate safety/linebacker coverage lanes. Every pairing visibly disclaims shadow-coverage certainty.

**Verified history**

- Filters imported rows to the two teams or exact ESPN game ID.
- Supports all imported meetings, last five meetings, or last three meetings.
- Aggregates a receiver/defender pair across games.
- Displays games, routes, targets, receptions, yards, touchdowns, interceptions, yards per route, and catch rate.
- Preserves alignment, coverage type, IDs, game/date, passer rating, and source in storage/export even when a field is not visible in the compact table.
- Appears both on the dedicated page and inside the game dialog.
- Aggregates receiver production by defender quality (`elite`, `mid`, or `bad`) so a receiver's output against each coverage tier is visible separately.

## Player ratings and dossiers

- Every clickable player card begins with a numeric overall grade, confidence, calculation basis, and the exact evidence that drove it.
- Quarterbacks use EPA per attempt, CPOE, yards per attempt, touchdown rate, interception rate, and workload. Backs use scrimmage production, yards and EPA per carry, and first-down rate. Receivers and tight ends use target earning and yards per game, while per-target efficiency is regressed by workload so a small hot sample cannot outrank an established starter. The game model target-weights the current WR/TE room and adds a bounded vertical-fit term from quarterback YPA/EPA and the room's target-weighted aDOT. Edge, interior line, linebacker, corner, and safety formulas are separate and normalize sacks, hits, TFLs, passes defended, interceptions, and tackles per 100 defensive snaps. Offensive linemen use snap share, starts, and lineup stability because public NFL box scores do not publish individual pressure-allowed totals.
- `LILB` and `RILB` depth-chart labels are normalized into the linebacker group, so listed 3–4 inside linebackers remain eligible for starter, rating, TE-coverage, run-defense, and tackle calculations.
- Defensive ratings stabilize public-box-score production with snap share, expected current role, and draft pedigree. Per-snap counting rates are regressed through 350 defensive snaps, preventing one tackle or sack in a tiny sample from creating a 90+ grade while retaining separate CB, safety, edge, interior, and linebacker formulas. The player card exposes those inputs instead of presenting the grade as an unexplained scouting score.
- Efficiency is sample-regressed so a player with four targets cannot outrank an established receiver solely because those targets produced a high yards-per-target result.
- No-evidence rookies still receive a visibly `PROJECTED` grade based on current role and draft capital; the card states that no prior NFL sample exists.
- Cards add position-specific scheme slices: QB coverage/pressure/formation, RB box/direction/formation, receiver man/zone/blitz targets, offensive-line pass/run/formation unit outcomes, and defender pass/run/formation outcomes. Small samples are shown rather than promoted as reliable conclusions.
- A current-opponent block compares the player's strongest qualified prior split with the opponent's adjusted scheme results. Offensive-line cards show snaps, snap share, starts, pressure projection, opposing sack rate/front grade, and clearly label team-unit play outcomes as a proxy when player participation cannot be joined.
- Official ESPN prior-season totals remain visible below the forecast layers; Drake Maye's card, for example, exposes the complete passing and rushing categories returned for 2025.
- Imported receiver/defender observations accept both player tiers and roll up results into `vs elite CB`, `vs mid CB`, and `vs bad CB` splits.
- Run defenses are graded as a unit from opponent rushing yards allowed per game. Ranks 1–8 are `elite`, 25–32 are `bad`, and the remaining teams are `mid`; the exact league rank and yards allowed are displayed in the matchup panel.
- Preseason and Week 1 player cards and imported matchup-history filters intentionally use the previous season. The UI labels that prior-season baseline. Later weeks prefer their current-season context, while the bundled verified 2025 run-defense table is explicitly labeled as a fallback when necessary.

## Coverage import schema

Use the built-in **Download template** button. CSV and JSON are accepted. JSON may be an array of rows or `{ "rows": [...] }`.

| Column | Meaning |
| --- | --- |
| `date` | Observation/game date in `YYYY-MM-DD` form. |
| `game_id` | ESPN event ID when known. Exact IDs take precedence in game filtering. |
| `offense_team`, `defense_team` | Team abbreviations. Normalized to uppercase. |
| `receiver`, `receiver_id` | Receiver display name and optional stable provider ID. |
| `receiver_tier` | Optional `elite`, `mid`, or `bad` designation at observation time. |
| `defender`, `defender_id` | Primary defender display name and optional stable provider ID. |
| `defender_tier` | Optional `elite`, `mid`, or `bad` designation at observation time. |
| `receiver_alignment` | Examples: `wide-left`, `wide-right`, `slot`, `inline`. |
| `coverage_type` | Examples: `man`, `zone`, `press-man`, `off-man`; use the source's definition. |
| `routes` | Charted routes against this defender. |
| `targets`, `receptions`, `yards` | Target production credited to this pairing. |
| `touchdowns`, `interceptions` | Scoring and turnover results credited to this pairing. |
| `passer_rating` | Optional passer rating when targeted, as defined by the source. |
| `source` | Provider, film log, or dataset provenance. |

Rows require receiver, defender, offense team, defense team, and either date or game ID. Imports are normalized, invalid rows are rejected, and exact duplicate records are collapsed. Data is stored under `nfl-game-center:v1:coverageRows`. Export creates a versioned JSON backup. Clearing requires browser confirmation.

## Persistence

All state is browser-local under the `nfl-game-center:v1` prefix. Persisted systems include selected page/date, watched games, team picks (retaining the legacy `slip` storage key), team grouping/sort, selected matchup, and imported coverage history. There is no account or cloud synchronization yet; export coverage data before clearing site storage or moving browsers.

## Refresh and fallback behavior

`loadAll()` renders the selected scoreboard as soon as its schedule arrives, then enriches season history, teams, standings, leaders, and touchdowns. ESPN's `site.web.api` scoreboard rejects date-range queries, so each NFL week uses seven parallel single-date requests. Events are deduplicated and checked against their Eastern calendar date, preserving evening kickoffs that occur after midnight UTC. Historical range lookups use cached calendar-year responses and filter locally. A full NFL season combines two calendar years before filtering by event season and season type, retaining January regular-season games and the playoffs. JSON requests time out after 15 seconds; stale loads cannot replace a more recently selected week.

Team aggregates and leaders can be reconstructed from season games. A Coverage Lab selection lazily loads only that game's summary and caches it for the session. Game dialogs merge the generated verified snapshot with live ESPN data. Player cards lazily load the selected player's official season totals and recent play-by-play scheme sample. Run `node --test scripts/check-schedule.cjs` for offline schedule regressions covering supported date queries, Eastern dates, deduplication, cross-year seasons, and request-cache retries.

## Live scores and touchdown alerts

When the loaded week includes today, the scoreboard updates itself; no refresh is needed. While any game is live it polls every 15 seconds (every 60 seconds in the 45 minutes before a kickoff, every 5 minutes otherwise, and not at all for past weeks). Each poll re-queries only the days with live or imminent games, merges new scores and clocks into the cards, and pulls the ESPN summary for games that are live, just ended, or just changed score. Touchdowns for those games are replaced wholesale, so overturned scores disappear.

The first load of a week only records the touchdowns that already happened. After that, every new touchdown plays a synthesized stadium fanfare (Web Audio, no file to load), flashes its game card, shows a banner, and lands at the top of the Touchdown Tracker marked NEW. If the score jumps by 6-8 before ESPN posts the play, the fanfare plays right away and does not repeat when the play arrives. The speaker button in the tracker header mutes or unmutes the sound (stored as `tdSound`); browsers only allow audio after the page has been clicked once, and any sound that arrives before then plays on that first click. Background tabs are throttled by the browser, so the board catches up as soon as the tab becomes visible.

### Scoring announcer

After each touchdown fanfare, a text-to-speech announcer calls the play: team, scorer, then yardage and type ("Bears! D'Andre Swift! 12-yard receiving touchdown!"). Field goals and safeties get a shorter two-note horn and read the team and score with the leader last ("Bears field goal. 25 to 23, Bears."). Extra points and two-point tries are never announced. Alerts queue in game-clock order so simultaneous scores never talk over each other. The **Announcer** switch just under the Touchdown Tracker header turns the voice on or off (stored as `tdVoice`), separately from the speaker button for the fanfare. Next to it, a voice menu lists the American English voices the browser has; **Auto** prefers US male voices (Microsoft's natural Andrew, Guy, Christopher, Eric or Davis in Edge, then Microsoft David/Mark, then Google US English) and never picks a British voice. A voice chosen from the menu is remembered (`tdVoiceName`). Until the page has been clicked once, browsers block audio, so the banner still shows right away and the sound/voice catch up after the first click (calls older than two minutes are skipped).

Live touchdown updates only replace a game's touchdowns when that game's ESPN summary actually loaded. A timed-out or partial response keeps the existing list, the game is retried on the next poll, and while a score has jumped but the play has not posted yet the tracker re-checks every 5 seconds instead of 15. Run `node --test scripts/check-announcer.cjs` for the announcer tests.

## Team comparison matchups

The first game tab shows one row per matchup, grouped into Passing (pass TDs, pass yards), Rushing (rush TDs, QB rush TDs, rush yards), Tight ends (TE TDs) and Defense (D/ST TDs, sacks, interceptions); touchdown rows always lead their section. D/ST TDs add interception, fumble, kick-return, punt-return and miscellaneous touchdowns from ESPN, and the paired number is how many of those the opponent's offense and special teams have given up. Each team's cell holds its own league rank next to the opponent's rank on the matching "allowed" stat, plus a matchup rating of opponent rank minus team rank. Ratings run from -31 to +31; the #1 rushing-TD offense against the #32 rushing-TD defense is +31, the deepest green.

ESPN team totals do not split touchdowns by position, so QB rushing and TE touchdowns come from `nfl-position-tds.js`, a snapshot of nflverse weekly player stats. Browsers cannot download nflverse files directly (GitHub's redirect sends no CORS header), so any completed game newer than the snapshot is filled in from ESPN box scores, using ESPN rosters for positions. Refresh the snapshot with `node scripts/build-position-tds.cjs` (defaults to the current and previous season). Run `node --test scripts/check-team-comparison.cjs` for the comparison tests.

## Known limits and next data upgrades

- Expected starters are forecasts, not official game-day inactive lists. The model uses the latest available status and should be refreshed after final inactives are released.
- The bundled snapshot is dated in its generated payload. Re-run `scripts/build-nfl-snapshot.ps1` whenever roster/depth releases materially change.
- Box-score participants are not the same as an official depth chart or inactive list.
- True route alignment, shadow rate, targets in coverage, separation, motion, press rate, and coverage shell require charted play data. The import model is the supported bridge for these fields/results.
- Team-abbreviation changes and provider-specific player names are safest when stable player IDs and ESPN game IDs are supplied.
- Imported totals inherit the charting provider's attribution rules. Avoid mixing providers in one aggregate unless their definitions match.

## Verification checklist

1. Open a known NFL game date and confirm scoreboard cards load.
2. Open a pregame and switch through all seven forecast stages in the documented order; confirm Week 1 reports the previous season as its analysis baseline and Overall begins with the percentage key, current-roster corrections, and two unit equations.
3. Confirm Receiving shows WR1–WR4 against CB1–CB4, Pass Game shows LT–LG–C–RG–RT, Player Edges switches among QB/WR + TE/RB/Defense, WR + TE shows target shares and all six threats per team, Defense shows individual sack/INT/tackle projections, the scheme stage shows outclassed/competitive labels plus base front and blitz/man/zone/pressure rates, and League Ranks contains all six unmodified 2025 `#/32` rows.
4. Open WR vs Secondary and change game and history window.
5. Download the CSV template, import it, and confirm the row is labeled verified and appears for the matching teams.
6. Export JSON, clear with confirmation, reimport the JSON, and confirm totals are unchanged.
7. Confirm projections remain labeled projected and are never shown in the verified table.
8. Test narrow/mobile layout and horizontal table scrolling.
9. Select each club's circular logo in a pregame, confirm only one side remains selected and the scoreboard mirrors it, then move to another game and confirm the active forecast tab persists.
10. Run a JavaScript syntax check in an environment with Node (`node --check app.js`) before publishing.
