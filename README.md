# Алгоритмы-персонажи · onyx_algorithms

**Site: https://theonyxdev.github.io/onyx_algorithms/**

Algorithms as characters, from the videos of The Onyx Dev. Each one gets an explanation in Russian,
a playable visualization that works on a phone, and short TypeScript and Python implementations.

*Каждый алгоритм — персонаж из ролика: объяснение, игра-визуализация и код на TypeScript и Python.*

| # | Character | Play | Code |
|---|---|---|---|
| 1 | **A\***, the enemy who already knows the way | [play](https://theonyxdev.github.io/onyx_algorithms/astar/play) | [typescript](algorithms/graphs/astar/astar.ts) · [python](algorithms/graphs/astar/astar.py) |
| 2 | **Dijkstra**, the navigator who knows how to get you home faster | [play](https://theonyxdev.github.io/onyx_algorithms/dijkstra/play) | [typescript](algorithms/graphs/dijkstra/dijkstra.ts) · [python](algorithms/graphs/dijkstra/dijkstra.py) |
| 3 | **Minimax**, who never loses at tic-tac-toe | [play](https://theonyxdev.github.io/onyx_algorithms/minimax/play) | [typescript](algorithms/game-ai/minimax/minimax.ts) · [python](algorithms/game-ai/minimax/minimax.py) |
| 4 | **Perlin noise**, who builds whole worlds out of one number | [play](https://theonyxdev.github.io/onyx_algorithms/perlin/play) | [typescript](algorithms/procedural/perlin/perlin.ts) · [python](algorithms/procedural/perlin/perlin.py) |
| 5 | **Levenshtein**, who knows what you meant to type | [play](https://theonyxdev.github.io/onyx_algorithms/levenshtein/play) | [typescript](algorithms/dynamic-programming/levenshtein/levenshtein.ts) · [python](algorithms/dynamic-programming/levenshtein/levenshtein.py) |

## Layout

```
algorithms/
  categories.json              category id → title (graphs, searching, sorting, dynamic-programming, greedy, …)
  upcoming.json                characters announced on the home page
  <category>/<slug>/
    meta.json                  number, title, character line, colour, tags, facts, code files, visualization,
                               "featured": true on the character of the latest video (home page button)
    README.md                  overview: how it thinks         → /<slug>
    implementation.md          walkthrough, <!-- code --> slot → /<slug>/code
    <slug>.ts, <slug>.py       the implementations, pure modules
visualizations/<name>/         framework-free games; they import the real implementation as #algorithms/…
package.json                   maps #algorithms/* to algorithms/*.ts, so plain Node and the website share one import
tests/                         node:test and unittest suites, shared fixtures
website/                       Angular app (standalone components, signals, lazy routes)
  scripts/build-content.mjs    renders the Markdown and code into src/generated/catalog.ts at build time
  src/app/core/                catalog model and service
  src/app/ui/                  shared components: avatar, code viewer, top bar, footer
  src/app/pages/               home, algorithm page with Обзор / Играть / Код tabs, 404
  src/app/visualizations/      Angular hosts for the games, lazily loaded by name
.github/workflows/pages.yml    tests, build, deploy to GitHub Pages on push to main
```

Every game imports the same file that the Code tab shows, and the tests pin the numbers from each video
(A*: 55 cells against 153; Dijkstra: 12 minutes against 20; Minimax: 255 168 games and a draw; Perlin: TypeScript and Python give the same world for one seed; Levenshtein: «превет» is one edit from «привет»),
so the video, the code and the game cannot drift apart.

## Add an algorithm

1. Create `algorithms/<category>/<slug>/` with `meta.json`, `README.md`, `implementation.md` and the code
   (copy `graphs/astar` as a template; `slug` is the folder name, `number` the next one).
2. Add tests under `tests/<category>/`.
3. Optional game: put the engine in `visualizations/<name>/`, a host component in
   `website/src/app/visualizations/`, register it in `registry.ts` and set `"visualization": "<name>"`.
4. Remove the character from `algorithms/upcoming.json` and push to `main`.

## Analytics

Cookie-less [Umami Cloud](https://umami.is), off until `UMAMI_WEBSITE_ID` in
`website/src/app/core/analytics.ts` is set. Only `theonyxdev.github.io` is counted. Besides page views it
reports `game_run`, `game_share`, `code_tab`, `code_copy`, `code_download` and `github_open`.

## Run locally

Node 24 and Python 3.12+.

```
node --test "tests/**/*.test.ts"
python -m unittest discover -s tests -t . -p "test_*.py"

cd website
npm ci
npm start         # dev server on http://localhost:4200
npm run build     # production build in website/dist/browser
```

Code: MIT, see [LICENSE](LICENSE).
