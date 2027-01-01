# NHL and NBA Game Centers

Both tools run on the files in this folder. A league's own folder (`nhl/`, `nba/`) holds only what differs.

| File | Holds |
| --- | --- |
| `core.js` | Dates, saved state, ESPN requests, team colors, season logs |
| `<league>/sport.js` | Stats, positions, playing surface, feed filters, forecast weights, lab calls |
| `model.js` | Season totals, team ratings, forecasts, win chance, standings, bracket |
| `moments.js` | The feed: which plays and big nights make it, and their grades |
| `badges.js` | Player emoji: when each one shows, its reason, and the key in Options, Help |
| `app.js`, `arena.css` | The dashboard, laid out like the MLB board |
| `lab.js`, `lab.css` | Goal Lab and Bucket Lab |
| `<league>/theme.css` | Accent color, and the rink or court |

Load order: `core.js`, `sport.js`, `model.js`, then `lab.js`, or `moments.js`, `badges.js` and `app.js`. After a change, raise the `?v=` in the league's two HTML files.

## Season logs

`<league>/data/<season>.json.gz` keeps every box score of a season, named by the year it ends in, and `<season>-shots.json.gz` every shot.
Pages fetch the finals that are missing and keep them in the browser, so a log can be a while out of date, but each missing game is one request on a first visit. To bring the files up to date, from `Code/`:

    python shared/arena/build_season_log.py nhl 2027
    python shared/arena/build_season_log.py nba 2027

It only downloads new games and the last three days. `--all` starts over. For a new season, run it with the new year.

## Forecast weights

`model` in each `sport.js`. They were fitted on 2025-26 and scored on 2026-27 through December 29, 2026, using only games before each one.

| | Winners picked | Always the home team | Log loss |
| --- | --- | --- | --- |
| NHL, 636 games | 59.7% | 52.8% | .663 |
| NBA, 491 games | 66.0% | 51.1% | .629 |

That replay leaves out injuries and starting goalies. The NBA weights were too confident on 2026-27 and were softened after seeing it, so its row is not a clean test. The Forecasts page repeats the replay with the current log.

## Shared look across the four sites

- `shared/header.css` places the league switch, date controls, search, options, lab link, page tabs and other buttons. All five sites (MLB, NFL, NHL, NBA, UFC) use its `hd-*` classes, so a button moved there moves everywhere. Load it last.
- `shared/skin.css` gives the older MLB and NFL pages the flat panel look used by `arena.css`. It holds styling only.

## No scrolling: `shared/pages.js` and `shared/pages.css`

On windows wider than 1000px no screen scrolls. `pages.js` measures each box listed in `RULES`; if its content is taller than its space, it splits it into tabs that each fit (or ‹ 2 of 9 › arrows for feeds). The mouse wheel also turns pages. Phones keep normal scrolling.

- New long list or page: add a rule with `box` (what must not scroll), `units` (the pieces to share out) and `name` (tab label). A box with no units keeps its normal scrollbar, so nothing is ever cut off without a way to reach it.
- `WIDTH` lists tables that shrink to fit sideways; `SHRINK` lists views that must stay in one piece.
- `pages.css` also holds the shared game badges: `.when.is-pre` (gold, upcoming), `.is-in` (red, live), `.is-post` (grey, final).
- Player names on screen are always written in full. In MLB use `fullPlayerName`; `lastName` is only for matching.

## Team color and type: `shared/spirit.css` and `shared/spirit.js`

Loaded last on all four main sites. The labs do not load them.

- `spirit.js` turns a team's real colors into four safe ones: `--t` (fill), `--td` (deep), `--t2` (trim), `--tx` (text on dark). Near-black colors are lifted so they stay visible. NHL and NBA get them through `A.palette` in `core.js`; MLB and NFL elements are tagged `.tm` by the logo inside them. To color a new element, add its selector to `TEAMS`.
- The line under the header is one plain color, not the day's teams.
- `spirit.css` sets the type: condensed bold for team codes and numbers, condensed italic capitals for headings, bold Segoe UI for names, regular Segoe UI for details.
- After changing either file, raise its `?v=` number in the five main HTML files.

## Phones: `shared/phone.css`

Loaded after `spirit.css`; applies at 1000px and under. The page scrolls as one piece. An open card fills the screen, is the only scroller, and locks the page behind it. The phone header itself is a grid in `header.css`: give every new header button a cell there, never `position: absolute`. Never put `overscroll-behavior: contain` on a box inside a card: it swallows swipes even when it has nothing to scroll.

## Labs menu: `shared/labs.js`

Any `<button data-labs>` opens the menu of the three labs. On a lab page the same file adds links between the labs. New labs go in its `LABS` list.

## Emojis

Only on player badges, where each one has a meaning and a reason, and on the highlight feed. Never in tabs, headings, game results, rankings or empty messages.

## Player cards in HR Lab

HR Lab opens the Game Center's own card in a frame: `light_mlb.html?embedPlayers=1&date=...`, then `openEmbeddedPlayerCard()` in `mlb/live-dashboard-prototype.js`. Season totals and game logs stop at that day, the left/right splits come from HR Lab, and that day's result stays out until a call is made.
