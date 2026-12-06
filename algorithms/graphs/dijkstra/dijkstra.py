"""Dijkstra on a road map — the navigator who knows how to get you home faster.

Every crossroad gets a label: minutes from you, as far as he knows so far.
He always settles the closest crossroad that is not settled yet and, from it,
rewrites the label at the other end of a road if going through it is faster.
When home is settled, its label is final. Road times must not be negative.

Same algorithm as dijkstra.ts. Run this file to see the map from the video.
"""
from __future__ import annotations

import heapq
from dataclasses import dataclass


@dataclass(frozen=True)
class Road:
    start: str
    end: str
    minutes: int   # roads go both ways


@dataclass(frozen=True)
class Route:
    path: list[str] | None      # crossroads from start to goal, None if unreachable
    minutes: int | None
    settled: list[str]          # the order in which labels became final


def dijkstra(roads: list[Road], start: str, goal: str) -> Route:
    if any(r.minutes < 0 for r in roads):
        raise ValueError("road times must not be negative")

    neighbours: dict[str, list[tuple[str, int]]] = {}
    for r in roads:
        neighbours.setdefault(r.start, []).append((r.end, r.minutes))
        neighbours.setdefault(r.end, []).append((r.start, r.minutes))

    label = {start: 0}
    came_from: dict[str, str] = {}
    settled: list[str] = []
    done: set[str] = set()
    queue = [(0, start)]            # heap of (minutes, crossroad); stale entries are skipped

    while queue:
        minutes, current = heapq.heappop(queue)
        if current in done:
            continue
        done.add(current)
        settled.append(current)
        if current == goal:
            break
        for nxt, cost in neighbours.get(current, []):
            through = minutes + cost
            if nxt not in done and through < label.get(nxt, float("inf")):
                label[nxt] = through
                came_from[nxt] = current
                heapq.heappush(queue, (through, nxt))

    if goal not in done:
        return Route(None, None, settled)
    path = [goal]
    while path[0] != start:
        path.insert(0, came_from[path[0]])
    return Route(path, label[goal], settled)


# The map from the video: straight through the centre is 4 + 16 = 20 minutes (traffic jam),
# the detour you → A → B → D → home is 3 + 4 + 3 + 2 = 12.
VIDEO_MAP = [
    Road("you", "A", 3), Road("A", "B", 4), Road("B", "D", 3), Road("D", "home", 2),
    Road("you", "centre", 4), Road("centre", "home", 16), Road("you", "E", 5), Road("E", "F", 6),
    Road("F", "home", 9), Road("centre", "D", 7), Road("A", "centre", 5),
]

if __name__ == "__main__":
    route = dijkstra(VIDEO_MAP, "you", "home")
    print(f"Dijkstra: {' -> '.join(route.path)}, {route.minutes} min")
    print(f"settled in order: {', '.join(route.settled)}")
