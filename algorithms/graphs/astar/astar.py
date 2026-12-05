"""A* on a grid — the enemy who already knows the way.

For every cell on the search frontier it adds up
    g — steps walked from the start (exact)
    h — steps roughly left to the goal (a guess that ignores walls)
and always expands the cell with the smallest g + h.

Same algorithm as astar.ts. Run this file to see the map from the video.
"""
from __future__ import annotations

import heapq
from collections import deque
from dataclasses import dataclass
from typing import Iterator

Cell = tuple[int, int]

DIRECTIONS: tuple[Cell, ...] = ((1, 0), (-1, 0), (0, 1), (0, -1))


@dataclass(frozen=True)
class Grid:
    rows: tuple[str, ...]   # "#" wall, "E" enemy (start), "Y" you (goal)

    @property
    def width(self) -> int:
        return len(self.rows[0])

    @property
    def height(self) -> int:
        return len(self.rows)

    def find(self, ch: str) -> Cell:
        for y, row in enumerate(self.rows):
            if ch in row:
                return row.index(ch), y
        raise ValueError(f'no "{ch}" on the map')

    def neighbours(self, cell: Cell) -> Iterator[Cell]:
        """Cells up, down, left and right that are inside the grid and not a wall."""
        x, y = cell
        for dx, dy in DIRECTIONS:
            nx, ny = x + dx, y + dy
            if 0 <= nx < self.width and 0 <= ny < self.height and self.rows[ny][nx] != "#":
                yield nx, ny


@dataclass(frozen=True)
class SearchResult:
    path: list[Cell] | None   # start-to-goal cells, None when the goal is walled off
    checked: list[Cell]       # every cell the search had to check, in order


def heuristic(a: Cell, b: Cell) -> int:
    """Manhattan distance: steps it would take with no walls. Never overestimates."""
    return abs(a[0] - b[0]) + abs(a[1] - b[1])


def astar(grid: Grid, start: Cell, goal: Cell) -> SearchResult:
    walked = {start: 0}                 # g
    came_from: dict[Cell, Cell] = {}
    closed: set[Cell] = set()
    checked: list[Cell] = []
    # Heap entries: (g + h, h, insertion order, cell). Ties go to the cell closer to the goal.
    frontier = [(heuristic(start, goal), heuristic(start, goal), 0, start)]
    order = 0

    while frontier:
        *_, current = heapq.heappop(frontier)
        if current in closed:
            continue
        closed.add(current)
        checked.append(current)
        if current == goal:
            return SearchResult(trace_path(came_from, start, goal), checked)

        for nxt in grid.neighbours(current):
            g = walked[current] + 1
            if g < walked.get(nxt, float("inf")):
                walked[nxt] = g
                came_from[nxt] = current
                h = heuristic(nxt, goal)
                order += 1
                heapq.heappush(frontier, (g + h, h, order, nxt))
    return SearchResult(None, checked)


def bfs(grid: Grid, start: Cell, goal: Cell) -> SearchResult:
    """The "dumb" enemy for comparison: breadth-first, ring after ring in every direction."""
    came_from: dict[Cell, Cell] = {}
    seen = {start}
    queue = deque([start])
    checked: list[Cell] = []
    while queue:
        current = queue.popleft()
        checked.append(current)
        if current == goal:
            return SearchResult(trace_path(came_from, start, goal), checked)
        for nxt in grid.neighbours(current):
            if nxt not in seen:
                seen.add(nxt)
                came_from[nxt] = current
                queue.append(nxt)
    return SearchResult(None, checked)


def trace_path(came_from: dict[Cell, Cell], start: Cell, goal: Cell) -> list[Cell]:
    path = [goal]
    while path[-1] != start:
        path.append(came_from[path[-1]])
    return path[::-1]


# The map from the video.
VIDEO_MAP = Grid((
    ".............",
    ".............",
    ".............",
    ".............",
    "..........#..",
    "..........#..",
    ".E........#Y.",
    "..........#..",
    "..........#..",
    "..........###",
    ".............",
    ".............",
    ".............",
))

if __name__ == "__main__":
    start, goal = VIDEO_MAP.find("E"), VIDEO_MAP.find("Y")
    smart, dumb = astar(VIDEO_MAP, start, goal), bfs(VIDEO_MAP, start, goal)
    print(f"A*:  checked {len(smart.checked)} cells, path {len(smart.path) - 1} steps")
    print(f"BFS: checked {len(dumb.checked)} cells")
