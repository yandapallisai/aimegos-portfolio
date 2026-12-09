# Prompt 03 — Autonomous vs human-guided maze algorithms

Implement two fair demonstrations using the same generated maze, entrance and exit.

A. Autonomous exploration: use DFS with a reproducible neighbor-order strategy. Emit events for start, move, dead end/backtrack and found exit.

B. Guided route: use BFS to calculate a shortest valid path when the maze layout is known. Explain that the human contribution is defining the goal, context and constraints; BFS is the route-finding algorithm.

Animate both journeys with the existing AI particle system. Calculate real metrics from the events/path: unique cells visited, forward moves, backtracks, path length and total movement steps. Do not invent metrics or claim the guided method is always better. Explain the information available to each solver and keep the comparison scientifically fair.
