import * as THREE from 'three';

/**
 * Generates a sculpted rounded-rectangle extruded 3D box with beveled edges
 * so studio lighting catches realistic edge highlights.
 */
export function createSculptedBox(
  width: number,
  height: number,
  depth: number,
  radius = 0.06,
  bevel = 0.02,
): THREE.BufferGeometry {
  const w = Math.max(0.01, width - bevel * 2);
  const d = Math.max(0.01, depth - bevel * 2);
  const r = Math.min(radius, w * 0.45, d * 0.45);

  const shape = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const extrudeDepth = Math.max(0.01, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });

  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}
