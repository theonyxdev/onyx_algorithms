import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import {astar, bfs, heuristic, parseGrid} from '../../algorithms/graphs/astar/astar.ts';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/video-map.json', import.meta.url), 'utf8'));

describe('A*', () => {
  const {grid, start, goal} = parseGrid(fixture.rows);

  it('finds the shortest path on the video map', () => {
    const {path} = astar(grid, start, goal);
    assert.ok(path);
    assert.equal(path.length - 1, fixture.expected.pathSteps);
    assert.deepEqual(path[0], start);
    assert.deepEqual(path.at(-1), goal);
  });

  it('checks the same number of cells as in the video', () => {
    assert.equal(astar(grid, start, goal).checked.length, fixture.expected.astarChecked);
    assert.equal(bfs(grid, start, goal).checked.length, fixture.expected.bfsChecked);
  });

  it('walks a path as short as the breadth-first one', () => {
    assert.equal(astar(grid, start, goal).path!.length, bfs(grid, start, goal).path!.length);
  });

  it('never steps into a wall or jumps', () => {
    const {path} = astar(grid, start, goal);
    for (let i = 1; i < path!.length; i++) {
      const [x, y] = path![i];
      assert.equal(grid.isWall(x, y), false);
      assert.equal(heuristic(path![i - 1], path![i]), 1);
    }
  });

  it('returns no path when you are walled in', () => {
    const boxed = parseGrid(['E..#Y#', '...###']);
    assert.equal(astar(boxed.grid, boxed.start, boxed.goal).path, null);
  });
});
