import * as THREE from 'three';
import { KeycapSkill, ProjectItem } from '../../types/portfolio';

export function makeKeycapTexture(
  skill: KeycapSkill,
  isActive: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, isActive ? '#172033' : '#121521');
  grad.addColorStop(1, isActive ? '#0f1626' : '#0b0d15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = isActive ? skill.accent : 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = isActive ? 7 : 3;
  ctx.strokeRect(18, 18, 220, 220);

  ctx.fillStyle = skill.accent;
  ctx.beginPath();
  ctx.arc(46, 46, isActive ? 11 : 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(skill.keyBind, 214, 54);

  ctx.fillStyle = isActive ? '#ffffff' : '#e2e8f0';
  ctx.font = '700 62px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(skill.keyLabel, 128, 140);

  ctx.fillStyle = isActive ? skill.accent : 'rgba(148, 163, 184, 0.45)';
  ctx.fillRect(68, 204, 120, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function drawUltrawideMonitorScreen(
  ctx: CanvasRenderingContext2D,
  project: ProjectItem
): void {
  const W = 1024;
  const H = 512;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(1, '#0b1120');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(0, 0, W, 46);

  const dots = ['#fb7185', '#fbbf24', '#34d399'];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(28 + i * 22, 23, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`lokesh@iiitu — ${project.id}/architecture`, 110, 29);

  ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
  ctx.fillRect(W - 210, 10, 186, 26);
  ctx.fillStyle = '#34d399';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`● ${project.status.toUpperCase()}`, W - 117, 28);

  ctx.textAlign = 'left';
  ctx.fillStyle = project.accentColor;
  ctx.font = '700 26px "Space Grotesk", sans-serif';
  ctx.fillText(`${project.index} // ${project.shortTitle}`, 36, 94);

  ctx.font = '500 17px "JetBrains Mono", monospace';
  project.monitorCodeLines.forEach((line, idx) => {
    const y = 140 + idx * 38;
    ctx.fillStyle = 'rgba(100, 116, 139, 0.6)';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 36, y);

    if (line.startsWith('//')) {
      ctx.fillStyle = '#64748b';
    } else if (line.includes('AC') || line.includes('OK') || line.includes('CLEAN')) {
      ctx.fillStyle = '#34d399';
    } else if (line.startsWith('POST') || line.startsWith('$')) {
      ctx.fillStyle = '#7dd3fc';
    } else {
      ctx.fillStyle = '#e2e8f0';
    }
    ctx.fillText(line.slice(0, 48), 76, y);
  });

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(605, 64);
  ctx.lineTo(605, H - 26);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('LIVE SYSTEM TOPOLOGY', 635, 90);

  const nodes = project.architecture.nodes;
  const mapX = (nx: number) => 635 + (Math.min(88, Math.max(12, nx)) / 100) * 350;
  const mapY = (ny: number) => 115 + (ny / 100) * 265;

  ctx.strokeStyle = project.accentColor;
  ctx.lineWidth = 2.5;
  project.architecture.edges.forEach((e) => {
    const a = nodes.find((n) => n.id === e.from);
    const b = nodes.find((n) => n.id === e.to);
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(mapX(a.x), mapY(a.y));
    ctx.lineTo(mapX(b.x), mapY(b.y));
    ctx.stroke();
  });

  nodes.forEach((n) => {
    const x = mapX(n.x);
    const y = mapY(n.y);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = project.accentColor;
    ctx.lineWidth = 2;
    ctx.fillRect(x - 44, y - 18, 88, 36);
    ctx.strokeRect(x - 44, y - 18, 88, 36);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(n.label.slice(0, 11), x, y + 4);
  });

  ctx.textAlign = 'left';
  project.metrics.forEach((m, i) => {
    const bx = 635 + i * 122;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(bx, 422, 112, 58);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(m.label.toUpperCase(), bx + 10, 444);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px "Space Grotesk", sans-serif';
    ctx.fillText(m.value, bx + 10, 468);
  });
}

export function makePortraitMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, 420, 720);

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 0, 420, 42);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('runtime.cpp — C++20', 22, 27);

  const code = [
    '#include <bits/stdc++.h>',
    'using namespace sde;',
    '',
    'int main() {',
    '  Engineer lokesh("IIIT Una");',
    '',
    '  while (alive) {',
    '    lokesh.learn();',
    '    lokesh.build();',
    '    lokesh.solve();',
    '    lokesh.fail();',
    '    lokesh.debug();',
    '    lokesh.improve();',
    '  }',
    '  return ACCEPTED;',
    '}',
  ];

  ctx.font = '500 18px "JetBrains Mono", monospace';
  code.forEach((line, i) => {
    const y = 86 + i * 33;
    ctx.fillStyle = 'rgba(100,116,139,0.5)';
    ctx.fillText(String(i + 1).padStart(2, '0'), 18, y);

    if (line.includes('#include') || line.includes('using')) ctx.fillStyle = '#a5b4fc';
    else if (line.includes('while') || line.includes('return')) ctx.fillStyle = '#f472b6';
    else if (line.includes('ACCEPTED')) ctx.fillStyle = '#34d399';
    else ctx.fillStyle = '#e2e8f0';

    ctx.fillText(line, 56, y);
  });

  ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.fillRect(22, 628, 376, 66);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText('VERDICT: ACCEPTED (0.008s)', 38, 656);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('CF @luffy_x • LC @lokesh_777', 38, 680);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeProjectTileTexture(project: ProjectItem): THREE.CanvasTexture {
  const tc = document.createElement('canvas');
  tc.width = 256;
  tc.height = 140;
  const tctx = tc.getContext('2d')!;
  tctx.fillStyle = '#090d16';
  tctx.fillRect(0, 0, 256, 140);
  tctx.fillStyle = project.accentColor;
  tctx.font = '700 28px "JetBrains Mono", monospace';
  tctx.fillText(project.index, 20, 44);
  tctx.fillStyle = '#f8fafc';
  tctx.font = '700 28px "Space Grotesk", sans-serif';
  tctx.fillText(project.shortTitle, 20, 96);
  const tex = new THREE.CanvasTexture(tc);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
