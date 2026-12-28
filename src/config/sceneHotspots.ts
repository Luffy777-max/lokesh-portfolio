import { ChapterId } from '../types/portfolio';
import { PROJECTS_DATA } from './portfolioData';

/**
 * World-space anchors for the projected 2D hotspot pins.
 *
 * Kept free of three.js so the DOM overlay (and the first paint) does not pull
 * the WebGL bundle in; the canvas converts these to vectors once.
 */
export const SCENE_HOTSPOTS: {
  id: ChapterId;
  code: string;
  label: string;
  sublabel: string;
  worldPos: { x: number; y: number; z: number };
}[] = [
  {
    id: 'stack',
    code: '02',
    label: '3D Keycap Deck',
    sublabel: 'Click Keys',
    worldPos: { x: 0.55, y: 0.35, z: 1.25 },
  },
  {
    id: 'projects',
    code: '03',
    label: 'System Monitor',
    sublabel: `${PROJECTS_DATA.length} ${PROJECTS_DATA.length === 1 ? 'Project' : 'Projects'}`,
    worldPos: { x: -0.18, y: 1.82, z: -0.58 },
  },
  {
    id: 'algorithms',
    code: '04',
    label: '3D Graph Engine',
    sublabel: 'Dijkstra',
    worldPos: { x: 3.35, y: 1.92, z: -0.55 },
  },
];
