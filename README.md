# Алгоритмы-персонажи · onyx_algorithms

**Site: https://theonyxdev.github.io/onyx_algorithms/**

Algorithms as characters, from the videos of The Onyx Dev. Each one gets an explanation in Russian,
a playable visualization that works on a phone, and short TypeScript and Python implementations.

*Каждый алгоритм — персонаж из ролика: объяснение, игра-визуализация и код на TypeScript и Python.*

| # | Character | Play | Code |
|---|---|---|---|
| 1 | **A\***, the enemy who already knows the way | [play](https://theonyxdev.github.io/onyx_algorithms/astar/play) | [typescript](algorithms/astar/astar.ts) · [python](algorithms/astar/astar.py) |
| 2 | **Dijkstra**, the navigator who knows how to get you home faster | [play](https://theonyxdev.github.io/onyx_algorithms/dijkstra/play) | [typescript](algorithms/dijkstra/dijkstra.ts) · [python](algorithms/dijkstra/dijkstra.py) |
| 3 | **Minimax**, who never loses at tic-tac-toe | [play](https://theonyxdev.github.io/onyx_algorithms/minimax/play) | [typescript](algorithms/minimax/minimax.ts) · [python](algorithms/minimax/minimax.py) |
| 4 | **Perlin noise**, who builds whole worlds out of one number | [play](https://theonyxdev.github.io/onyx_algorithms/perlin/play) | [typescript](algorithms/perlin/perlin.ts) · [python](algorithms/perlin/perlin.py) |
| 5 | **Levenshtein**, who knows what you meant to type | [play](https://theonyxdev.github.io/onyx_algorithms/levenshtein/play) | [typescript](algorithms/levenshtein/levenshtein.ts) · [python](algorithms/levenshtein/levenshtein.py) |

## Layout

```
algorithms/
  categories.json              what it is used for: graphs, pathfinding, strings, game-ai, … (id → title, display order)
  paradigms.json               how it solves it: greedy, dynamic-programming, brute-force, … (id → title)
  difficulty.json              beginner, intermediate, advanced
  upcoming.json                characters announced on the home page
  <slug>/                      one folder per character, flat: the folder never decides the category
    meta.json                  number, title, character line, colour, categories, paradigms, difficulty,
                               tags, facts, code files, visualization,
                               "featured": true on the character of the latest video (home page button)
    README.md                  overview: how it thinks         → /<slug>
    implementation.md          walkthrough, <!-- code --> slot → /<slug>/code
    <slug>.ts, <slug>.py       the implementations, pure modules
visualizations/<name>/         framework-free games; they import the real implementation as #algorithms/<slug>/<slug>
package.json                   maps #algorithms/* to algorithms/*.ts, so plain Node and the website share one import
tests/<slug>/                  node:test and unittest suites per character; tests/catalog checks every meta.json
tests/fixtures/                shared fixtures (the maps and numbers from the videos)
website/                       Angular app (standalone components, signals, lazy routes)
  scripts/build-content.mjs    validates meta.json and renders Markdown and code into src/generated/catalog.ts
  scripts/content/             catalog-schema.mjs (the build-time checks), markdown, highlighting
  src/app/core/                catalog model, service and catalog-query.ts (search, filters, sorting, related)
  src/app/ui/                  shared components: avatar, code viewer, top bar, footer
  src/app/pages/               catalog home, algorithm page with Обзор / Играть / Код tabs, 404
  src/app/visualizations/      Angular hosts for the games, lazily loaded by name
.github/workflows/pages.yml    tests, build, deploy to GitHub Pages on push to main
```

Every game imports the same file that the Code tab shows, and the tests pin the numbers from each video
(A*: 55 cells against 153; Dijkstra: 12 minutes against 20; Minimax: 255 168 games and a draw; Perlin: TypeScript and Python give the same world for one seed; Levenshtein: «превет» is one edit from «привет»),
so the video, the code and the game cannot drift apart.

## Classification

Three independent dimensions, all in `meta.json`:

- `categories`: what the character is used for. One or more ids from `categories.json`; the first is the main one (breadcrumbs).
- `paradigms`: how it solves the problem. Zero or more ids from `paradigms.json`.
- `difficulty`: how hard it is to learn, one id from `difficulty.json`.

```json
"categories": ["graphs", "pathfinding"],
"paradigms": ["greedy"],
"difficulty": "intermediate"
```

The home page is the catalog: search (name, ability, description, tags, category and paradigm titles), a category row,
paradigm and difficulty filters folded under «Ещё фильтры» on phones, sorting, all kept in the URL
(`/?q=…&cat=graphs&p=greedy&d=intermediate&sort=title`) so a filtered catalog can be shared. Only categories and paradigms
that some character has are shown, and a filter with a single option is hidden. «Похожие персонажи» on an algorithm page
come from shared categories (2 points each) and paradigms (1 point each), never from a hand-written list.

The build fails on an invalid `meta.json`: missing fields, a slug that does not match its folder, a duplicate slug or number,
an unknown category, paradigm or difficulty, a missing code file or visualization, or more than one `"featured": true`.

## Add an algorithm

1. Create `algorithms/<slug>/` with `meta.json`, `README.md`, `implementation.md` and the code
   (copy `astar` as a template; `slug` is the folder name, `number` the next one in the series).
2. Classify it: `categories`, `paradigms`, `difficulty`. A new category or paradigm goes into its JSON file first.
3. Add tests under `tests/<slug>/` (with an empty `__init__.py` for the Python ones).
4. Optional game: put the engine in `visualizations/<name>/`, a host component in
   `website/src/app/visualizations/`, register it in `registry.ts` and set `"visualization": "<name>"`.
5. Remove the character from `algorithms/upcoming.json` and push to `main`.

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
