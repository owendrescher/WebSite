# UFC Game Center

Same shell as the other Game Centers (`shared/`), with fighters in place of teams.

- `index.html` loads the page, `app.js` draws it, `theme.css` has the red and blue corners.
- `data.js` gets events, live results and odds from ESPN, rankings from Wikipedia, and makes the forecasts.
- `data/fights.json.gz` is the log of every UFC fight since 2014 that the forecasts, streaks and recent fights use. `data/rankings.json` is the fallback when Wikipedia can't be reached.
- `python build_fight_log.py` updates both files. Add `--all` to rebuild from scratch. Run it every few events.

Contender Series, Road to UFC and Ultimate Fighter semifinal bouts are left out.

The forecast was fitted on 2016 to 2024 fights and picked 64.9% of the 1,051 fights in 2025 and 2026 correctly.
