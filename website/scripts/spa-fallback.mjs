// GitHub Pages has no rewrites: a deep link like /onyx_algorithms/astar/play would 404.
// Serving the app shell as 404.html lets the Angular router take over on any path.
import {copyFileSync} from 'node:fs';

copyFileSync('dist/browser/index.html', 'dist/browser/404.html');
console.log('spa-fallback: dist/browser/404.html');
