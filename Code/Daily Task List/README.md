# Daily Tasks

## Run it
    pip install -r requirements.txt
    playwright install chromium      # first time only
    python server.py                 # then open http://127.0.0.1:5055

`index.html` still works as a plain static page; only link previews and article
screenshots need the server. A page hosted elsewhere keeps its data under that
address, so use Data > Export JSON there and Import JSON at the local address.

## Layout
- `index.html`           the app (tasks, quests, weekly, calendar, Theme Studio)
- `v4/skins.js|css`      the 24 looks: palettes, slide drawing, page chrome and scrollbars
- `v4/editor.js`         the margin editor (Theme button): click a piece to restyle or remove it
- `v4/elements.js`       the editable pieces and the five takes on each, per look
- `v4/calm.js`           quiet default backgrounds, patterns, and the worlds you scroll into
- `v4/scenes.js`         the painted background of each look, for the page and the posts
- `v4/icons.js`          icons drawn to match the look
- `v4/plan.js`           repeat schedules, daily amounts, rest days and streaks
- `v4/focus.js`          the task timer
- `v4/history.js`        one task's year, streaks, weekdays and trends
- `v4/goals.js`          long-term goals and finish dates
- `v4/surge.js`          effects for going past a target (each look has its own; full at 300%)
- `v4/recap.js`          7 and 30 day recap slides
- `v4/library.js`        ready-made sections and bundles
- `v4/training.js`       lifting splits, set logging and goals
- `v4/attach.js`         photo / video / link fields on tasks
- `v4/panels.js`         where quests/weekly tasks appear
- `v4/media.js`          photo/video storage and link previews
- `v4/slides.js`         recap slides: cover, categories, day stats
- `v4/hud.js`            each look's header display and calendar data
- `v4/studio.js`         Post Studio: slides, captions, image and video export
- `server.py`            link previews and screenshots (replaces the old article screenshot helper)
- `3.3 - backup 261221/` the site as it was before version 4

## Before making it public
- Host the server with a real WSGI server, add rate limiting and per-user quotas.
  It refuses private addresses, but put it on an isolated network too (DNS
  rebinding is not fully covered).
- Photos and videos stay in the browser that added them: they are not synced, and
  videos are not included in JSON exports.
- Screenshots of articles are other publishers' content: keep source names on
  slides and check each platform's rules.
- Theme names are deliberately not game trademarks.
