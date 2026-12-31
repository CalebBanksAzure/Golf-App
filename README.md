# Golf app

Run: `npm.cmd start` (or F5 in VS Code). Test: `npm.cmd test`.

| Path | What it holds |
| --- | --- |
| docs/ | The app itself, served by GitHub Pages |
| docs/js/geo.js | Distance and averaging maths |
| docs/js/gps.js | Location, marking points, hole detection |
| docs/js/state.js | Data saved on the phone |
| docs/js/actions.js | What the buttons do |
| docs/js/cards.js | Stroke indexes for Stableford |
| docs/js/tracer.js | The ball line for the camera |
| docs/js/views/ | Play, scorecard and setup screens |
| tests/ | Checks for the maths |

When you add a file under docs/, add it to the list in docs/sw.js so it works offline.
