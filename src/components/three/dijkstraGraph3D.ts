import * as THREE from 'three';

export const GRAPH_3D_NODES: THREE.Vector3[] = [
  new THREE.Vector3(2.35, 0.65, 0.25), // 0 (Source)
  new THREE.Vector3(2.75, 1.25, 0.15), // 1
  new THREE.Vector3(2.7, 0.55, -0.45), // 2
  new THREE.Vector3(3.15, 1.68, -0.15), // 3
  new THREE.Vector3(3.2, 1.02, -0.35), // 4
  new THREE.Vector3(3.18, 0.48, -0.95), // 5
  new THREE.Vector3(3.65, 1.48, -0.55), // 6
  new THREE.Vector3(3.68, 0.82, -0.75), // 7
  new THREE.Vector3(4.05, 1.82, -0.35), // 8
  new THREE.Vector3(4.12, 1.18, -0.95), // 9 (Default Target)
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

export function solveShortestPath3D(targetIdx: number): {
  pathOrder: number[];
  pathNodes: Set<number>;
  distance: number;
  hops: number;
} {
  const n = GRAPH_3D_NODES.length;
  const dist = Array<number>(n).fill(Infinity);
  const prev = Array<number | null>(n).fill(null);
  const used = Array<boolean>(n).fill(false);
  dist[0] = 0;

  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) break;
    used[u] = true;

    for (const [a, b, w] of GRAPH_3D_EDGES) {
      if (a === u && dist[u] + w < dist[b]) {
        dist[b] = dist[u] + w;
        prev[b] = u;
      } else if (b === u && dist[u] + w < dist[a]) {
        dist[a] = dist[u] + w;
        prev[a] = u;
      }
    }
  }

  const pathNodes = new Set<number>();
  const pathOrder: number[] = [];
  let cur: number | null = targetIdx;
  while (cur !== null) {
    pathNodes.add(cur);
    pathOrder.unshift(cur);
    cur = prev[cur];
  }

  return {
    pathOrder,
    pathNodes,
    distance: dist[targetIdx],
    hops: Math.max(0, pathOrder.length - 1),
  };
}
