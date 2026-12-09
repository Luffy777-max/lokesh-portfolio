import * as THREE from 'three';
import { ChapterId } from '../../types/portfolio';

export const CAMERA_CHAPTERS: Record<
  ChapterId,
  { pos: THREE.Vector3; target: THREE.Vector3 }
> = {
  // Ch 01: UI on Left -> Desk & Studio Island framed cleanly on Center-Right
  hero: {
    pos: new THREE.Vector3(-1.65, 2.35, 6.25),
    target: new THREE.Vector3(-0.95, 0.85, -0.15),
  },
  // Ch 02: UI on Left -> Tactile 4x4 3D Mechanical Keycap Deck zoomed close on Center-Right
  stack: {
    pos: new THREE.Vector3(-0.18, 2.15, 2.58),
    target: new THREE.Vector3(0.06, 0.18, 0.54),
  },
  // Ch 03: UI on Right -> Ultrawide 3D Monitor & Spatial Monoliths framed close on Center-Left
  projects: {
    pos: new THREE.Vector3(0.58, 1.44, 2.95),
    target: new THREE.Vector3(0.28, 1.16, -0.62),
  },
  // Ch 04: UI on Left -> 3D Server Monolith & Live 3D Dijkstra Graph Lattice framed on Center-Right
  algorithms: {
    pos: new THREE.Vector3(1.85, 1.72, 3.85),
    target: new THREE.Vector3(2.25, 1.22, -0.45),
  },
  // Ch 05: UI on Left -> High-Angle Architectural Dusk Panorama of the Whole Studio
  contact: {
    pos: new THREE.Vector3(1.55, 3.25, 7.15),
    target: new THREE.Vector3(-0.75, 0.75, -0.15),
  },
};

/** Subject bounds to fit in the strip between the header and the chapter card. */
export const COMPACT_FRAMING: Record<
  ChapterId,
  { target: THREE.Vector3; width: number; height: number }
> = {
  hero: { target: new THREE.Vector3(0.7, 0.75, -0.25), width: 6.8, height: 2.7 },
  stack: { target: new THREE.Vector3(0.54, 0.24, 0.52), width: 1.9, height: 1.56 },
  projects: { target: new THREE.Vector3(-0.53, 1.28, -0.55), width: 3.5, height: 1.85 },
  algorithms: { target: new THREE.Vector3(3.23, 1.13, -0.44), width: 2.15, height: 1.65 },
  contact: { target: new THREE.Vector3(0.7, 0.65, -0.2), width: 6.8, height: 3.3 },
};
