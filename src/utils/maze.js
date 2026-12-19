import * as THREE from 'three';
import { mulberry32 } from './random';

// Procedural maze: recursive-backtracker generation + BFS route to the centre.
// Built once at module load and shared by the maze meshes, the particle system
// (which samples the wall surfaces) and the camera (which flies the route).

export const MAZE_COLS = 13;
export const MAZE_ROWS = 13;
export const CELL = 2.6;
export const WALL_H = 2.8;
export const WALL_T = 0.22;
export const FLOOR_Y = -2.2;
export const EYE_Y = -1.05;

function generate(cols, rows, seed) {
  const rand = mulberry32(seed);
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cells.push({ c, r, n: true, s: true, e: true, w: true, visited: false });
    }
  }
  const at = (c, r) => (c < 0 || r < 0 || c >= cols || r >= rows ? null : cells[r * cols + c]);
  const stack = [at(0, rows - 1)];
  stack[0].visited = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const options = [
      ['n', 0, -1, 's'],
      ['s', 0, 1, 'n'],
      ['e', 1, 0, 'w'],
      ['w', -1, 0, 'e'],
    ].filter(([, dc, dr]) => {
      const nb = at(cur.c + dc, cur.r + dr);
      return nb && !nb.visited;
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const [dir, dc, dr, opposite] = options[Math.floor(rand() * options.length)];
    const next = at(cur.c + dc, cur.r + dr);
    cur[dir] = false;
    next[opposite] = false;
    next.visited = true;
    stack.push(next);
  }

  // Open a handful of extra passages: real business processes have loops too,
  // and it gives the camera richer intersections to look down.
  for (let i = 0; i < 14; i += 1) {
    const c = 1 + Math.floor(rand() * (cols - 2));
    const r = 1 + Math.floor(rand() * (rows - 2));
    const cell = at(c, r);
    if (rand() > 0.5 && cell.e) {
      cell.e = false;
      at(c + 1, r).w = false;
    } else if (cell.s) {
      cell.s = false;
      at(c, r + 1).n = false;
    }
  }

  // Entrance on the south edge.
  at(0, rows - 1).s = false;
  return { cells, at };
}

function bfs(maze, cols, rows, start, goal) {
  const key = (c, r) => r * cols + c;
  const prev = new Map();
  const queue = [start];
  prev.set(key(...start), null);
  while (queue.length) {
    const [c, r] = queue.shift();
    if (c === goal[0] && r === goal[1]) break;
    const cell = maze.at(c, r);
    const moves = [];
    if (!cell.n) moves.push([c, r - 1]);
    if (!cell.s) moves.push([c, r + 1]);
    if (!cell.e) moves.push([c + 1, r]);
    if (!cell.w) moves.push([c - 1, r]);
    for (const m of moves) {
      if (m[0] < 0 || m[1] < 0 || m[0] >= cols || m[1] >= rows) continue;
      const k = key(...m);
      if (!prev.has(k)) {
        prev.set(k, [c, r]);
        queue.push(m);
      }
    }
  }
  const path = [];
  let cur = goal;
  while (cur) {
    path.unshift(cur);
    cur = prev.get(key(...cur));
  }
  return path;
}

export const cellToWorld = (c, r) => [
  (c - (MAZE_COLS - 1) / 2) * CELL,
  (r - (MAZE_ROWS - 1) / 2) * CELL,
];

function build() {
  const maze = generate(MAZE_COLS, MAZE_ROWS, 20251209);
  const walls = [];
  const half = CELL / 2;
  const centre = [(MAZE_COLS - 1) / 2, (MAZE_ROWS - 1) / 2];

  const pushWall = (x, z, horizontal) => {
    walls.push({
      x,
      z,
      len: CELL + WALL_T,
      rotY: horizontal ? 0 : Math.PI / 2,
      dist: Math.hypot(x, z),
    });
  };

  for (const cell of maze.cells) {
    const [x, z] = cellToWorld(cell.c, cell.r);
    if (cell.n) pushWall(x, z - half, true);
    if (cell.w) pushWall(x - half, z, false);
    if (cell.r === MAZE_ROWS - 1 && cell.s) pushWall(x, z + half, true);
    if (cell.c === MAZE_COLS - 1 && cell.e) pushWall(x + half, z, false);
  }

  // Clear the centre cell so the silhouette (and later the AI core) has room.
  const [cx, cz] = cellToWorld(centre[0], centre[1]);
  const cleared = walls.filter((w) => Math.abs(w.x - cx) > half * 0.6 || Math.abs(w.z - cz) > half * 0.6);

  const maxDist = cleared.reduce((m, w) => Math.max(m, w.dist), 0);
  cleared.forEach((w) => {
    w.distN = w.dist / maxDist;
  });

  const route = bfs(maze, MAZE_COLS, MAZE_ROWS, [0, MAZE_ROWS - 1], centre);
  // Fly only the last few cells of the route: a short run past two or three
  // walls, so the figure in the centre (and the next caption) arrives quickly.
  const tail = route.slice(Math.max(0, route.length - 6), route.length - 1);
  const pathPoints = tail.map(([c, r]) => {
    const [x, z] = cellToWorld(c, r);
    return new THREE.Vector3(x, EYE_Y, z);
  });
  const cameraPath = new THREE.CatmullRomCurve3(pathPoints, false, 'centripetal');

  const corridorCells = maze.cells.map((c) => cellToWorld(c.c, c.r));

  return {
    walls: cleared,
    cameraPath,
    corridorCells,
    size: MAZE_COLS * CELL,
  };
}

export const MAZE = build();
