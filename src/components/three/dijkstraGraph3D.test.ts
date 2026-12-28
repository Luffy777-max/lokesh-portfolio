import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TARGET_NODE,
  GRAPH_3D_EDGES,
  GRAPH_3D_NODES,
  solveShortestPath3D,
} from './dijkstraGraph3D';

const weightBetween = (a: number, b: number): number | undefined => {
  const edge = GRAPH_3D_EDGES.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return edge?.[2];
};

/** Independent reference solver: repeated relaxation, no priority queue. */
const referenceDistances = (): number[] => {
  const n = GRAPH_3D_NODES.length;
  const dist = Array<number>(n).fill(Infinity);
  dist[0] = 0;

  for (let pass = 0; pass < n; pass++) {
    for (const [a, b, weight] of GRAPH_3D_EDGES) {
      if (dist[a] + weight < dist[b]) dist[b] = dist[a] + weight;
      if (dist[b] + weight < dist[a]) dist[a] = dist[b] + weight;
    }
  }
  return dist;
};

describe('solveShortestPath3D', () => {
  it('agrees with a reference solver for every target', () => {
    const expected = referenceDistances();

    for (let target = 0; target < GRAPH_3D_NODES.length; target++) {
      const route = solveShortestPath3D(target);
      expect(route.targetNode).toBe(target);
      expect(route.distance).toBe(expected[target]);
    }
  });

  it('returns a connected path whose weights sum to the reported distance', () => {
    for (let target = 0; target < GRAPH_3D_NODES.length; target++) {
      const { pathOrder, distance, hops } = solveShortestPath3D(target);

      expect(pathOrder[0]).toBe(0);
      expect(pathOrder[pathOrder.length - 1]).toBe(target);
      expect(hops).toBe(pathOrder.length - 1);

      let total = 0;
      for (let i = 1; i < pathOrder.length; i++) {
        const weight = weightBetween(pathOrder[i - 1], pathOrder[i]);
        expect(weight).toBeTypeOf('number');
        total += weight as number;
      }
      expect(total).toBe(distance);
    }
  });

  it('treats the source as a zero-cost, zero-hop route', () => {
    expect(solveShortestPath3D(0)).toEqual({
      targetNode: 0,
      pathOrder: [0],
      distance: 0,
      hops: 0,
    });
  });

  it('solves the default target used on first paint', () => {
    const route = solveShortestPath3D(DEFAULT_TARGET_NODE);
    expect(route.pathOrder.length).toBeGreaterThan(1);
    expect(Number.isFinite(route.distance)).toBe(true);
  });

  it('rejects targets outside the graph', () => {
    for (const target of [-1, GRAPH_3D_NODES.length, 1.5, Number.NaN]) {
      expect(solveShortestPath3D(target)).toEqual({
        targetNode: target,
        pathOrder: [],
        distance: Infinity,
        hops: 0,
      });
    }
  });
});
