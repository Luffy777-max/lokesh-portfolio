export interface GraphPoint {
  x: number;
  y: number;
  z: number;
}

/**
 * Plain coordinates on purpose: the solver is imported by the 2D chapters, so
 * it must not drag the whole three.js bundle into the first paint.
 */
export const GRAPH_3D_NODES: GraphPoint[] = [
  { x: 2.35, y: 0.65, z: 0.25 }, // 0 (Source)
  { x: 2.75, y: 1.25, z: 0.15 }, // 1
  { x: 2.7, y: 0.55, z: -0.45 }, // 2
  { x: 3.15, y: 1.68, z: -0.15 }, // 3
  { x: 3.2, y: 1.02, z: -0.35 }, // 4
  { x: 3.18, y: 0.48, z: -0.95 }, // 5
  { x: 3.65, y: 1.48, z: -0.55 }, // 6
  { x: 3.68, y: 0.82, z: -0.75 }, // 7
  { x: 4.05, y: 1.82, z: -0.35 }, // 8
  { x: 4.12, y: 1.18, z: -0.95 }, // 9 (Default Target)
];

// [nodeA, nodeB, edgeWeight]
export const GRAPH_3D_EDGES: [number, number, number][] = [
  [0, 1, 2],
  [0, 2, 3],
  [1, 3, 2],
  [1, 4, 2],
  [2, 4, 1],
  [2, 5, 4],
  [3, 6, 2],
  [4, 6, 3],
  [4, 7, 1],
  [5, 7, 2],
  [6, 8, 2],
  [6, 9, 3],
  [7, 9, 2],
  [8, 9, 1],
];

export const DEFAULT_TARGET_NODE = 9;

export interface GraphRoute {
  targetNode: number;
  pathOrder: number[];
  distance: number;
  hops: number;
}

const adjacency = GRAPH_3D_NODES.map(() => [] as [node: number, weight: number][]);
for (const [a, b, weight] of GRAPH_3D_EDGES) {
  adjacency[a].push([b, weight]);
  adjacency[b].push([a, weight]);
}

/**
 * Dijkstra with a linear scan for the next vertex: O(V² + E), which is the
 * right trade for a 10-node graph that has to stay readable.
 */
export function solveShortestPath3D(targetNode: number): GraphRoute {
  const n = GRAPH_3D_NODES.length;
  if (!Number.isInteger(targetNode) || targetNode < 0 || targetNode >= n) {
    return { targetNode, pathOrder: [], distance: Infinity, hops: 0 };
  }

  const dist = Array<number>(n).fill(Infinity);
  const prev = Array<number | null>(n).fill(null);
  const used = Array<boolean>(n).fill(false);
  dist[0] = 0;

  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity || u === targetNode) break;
    used[u] = true;

    for (const [v, weight] of adjacency[u]) {
      const candidate = dist[u] + weight;
      if (candidate < dist[v]) {
        dist[v] = candidate;
        prev[v] = u;
      }
    }
  }

  const pathOrder: number[] = [];
  if (dist[targetNode] !== Infinity) {
    for (let cur: number | null = targetNode; cur !== null; cur = prev[cur]) {
      pathOrder.push(cur);
    }
    pathOrder.reverse();
  }

  return {
    targetNode,
    pathOrder,
    distance: dist[targetNode],
    hops: Math.max(0, pathOrder.length - 1),
  };
}
