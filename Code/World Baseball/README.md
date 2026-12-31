# World Baseball

The Dominican (LIDOM), Mexican Pacific (LMP), Venezuelan (LVBP), Puerto Rican (LBPRC) and Japanese (NPB) leagues.

- `leagues.js`: the five leagues, where their numbers come from, season dates and standings. Change colours or playoff rules here.
- `app.js`: the wheel in the header, the scoreboard, leaders, team stats, playoffs and the right-hand panels.
- `cards.js`: what opens on top: games, players, teams, search, help.
- `from-mlb.css`: the styles written inside `mlb/light_mlb.html`. The page also loads MLB's own stylesheets, so a change there shows up here. `styles.css` holds only what is different.
- `npb.js`: reads npb.jp. `data/` holds the finished 2026 season, box scores included.
- `tools/save_npb.py 2027`: saves the next Japanese season once it ends. Then add 2027 to `SAVED_JAPAN` in `leagues.js`.

The winter leagues come live from MLB's stats service. Japan needs the `/npb-live/` line in `_redirects` (Netlify) or `server.py`.
`LVBP` playoff dates are typed in under `playoffs` until the league posts its schedule.
