import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { playMechanicalThock } from '../../audio/mechanicalSwitchAudio';
import { KEYCAP_SKILLS, PROJECTS_DATA } from '../../config/portfolioData';
import { SCENE_HOTSPOTS } from '../../config/sceneHotspots';
import { ChapterId, HotspotScreenPos, KeycapSkill, ProjectItem } from '../../types/portfolio';
import { hotspotStore } from '../../utils/hotspotStore';
import { CAMERA_CHAPTERS, COMPACT_FRAMING } from './cameraChapters';
import {
  DEFAULT_TARGET_NODE,
  GRAPH_3D_EDGES,
  GRAPH_3D_NODES,
  type GraphRoute,
} from './dijkstraGraph3D';
import { createSculptedBox } from './geometryHelpers';
import {
  drawUltrawideMonitorScreen,
  makeKeycapTexture,
  makePortraitMonitorTexture,
  makeProjectTileTexture,
} from './proceduralTextures';

interface StudioWorldCanvasProps {
  activeChapter: ChapterId;
  freeOrbit: boolean;
  soundEnabled: boolean;
  /** Physical keycap shortcuts are disabled while a modal owns the keyboard. */
  hotkeysEnabled: boolean;
  /** Stop rendering while a modal covers the scene. */
  suspended: boolean;
  selectedSkill: KeycapSkill;
  /** Increments on every keycap press, so a re-press still gives feedback. */
  skillPressToken: number;
  onSelectSkill: (skill: KeycapSkill) => void;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onNavigateChapter: (chapter: ChapterId) => void;
  route: GraphRoute;
  onChooseTarget: (targetNode: number) => void;
  onSceneReady: (ready: boolean) => void;
}

const DESKTOP_WIDTH = 1024;

/** Font faces the Canvas2D textures need before they are redrawn. */
const TEXTURE_FONTS = [
  '700 62px "Space Grotesk"',
  '600 24px "JetBrains Mono"',
  '500 18px "JetBrains Mono"',
  '700 16px "Space Grotesk"',
  '600 12px "JetBrains Mono"',
];

export const StudioWorldCanvas: React.FC<StudioWorldCanvasProps> = ({
  activeChapter,
  freeOrbit,
  soundEnabled,
  hotkeysEnabled,
  suspended,
  selectedSkill,
  skillPressToken,
  onSelectSkill,
  selectedProject,
  onSelectProject,
  onNavigateChapter,
  route,
  onChooseTarget,
  onSceneReady,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const compactCardTopRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const sceneReadyRef = useRef(false);
  const invalidateRef = useRef<(() => void) | null>(null);

  const activeChapterRef = useRef(activeChapter);
  const freeOrbitRef = useRef(freeOrbit);
  const soundEnabledRef = useRef(soundEnabled);
  const hotkeysEnabledRef = useRef(hotkeysEnabled);
  const suspendedRef = useRef(suspended);
  const stopFrameRef = useRef<(() => void) | null>(null);
  const selectedSkillIdRef = useRef(selectedSkill.id);
  const selectedProjectIdRef = useRef(selectedProject.id);

  const onSelectSkillRef = useRef(onSelectSkill);
  const onSelectProjectRef = useRef(onSelectProject);
  const onNavigateChapterRef = useRef(onNavigateChapter);
  const onChooseTargetRef = useRef(onChooseTarget);
  const onSceneReadyRef = useRef(onSceneReady);

  const controlsRef = useRef<OrbitControls | null>(null);

  const monitorCanvasRef = useRef<{
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    texture: THREE.CanvasTexture;
  } | null>(null);

  const keycapEntriesRef = useRef<
    {
      skill: KeycapSkill;
      group: THREE.Group;
      capMesh: THREE.Mesh;
      topPlaneMat: THREE.MeshBasicMaterial;
      stemMat: THREE.MeshBasicMaterial;
      baseY: number;
      currentPress: number;
      targetPress: number;
      bounceImpulse: number;
    }[]
  >([]);

  const monolithMatsRef = useRef<
    { id: string; borderMat: THREE.MeshStandardMaterial; group: THREE.Group; baseY: number }[]
  >([]);

  const algoStateRef = useRef({ route, waveTime: 0 });

  useEffect(() => {
    activeChapterRef.current = activeChapter;
    invalidateRef.current?.();
  }, [activeChapter]);

  useEffect(() => {
    freeOrbitRef.current = freeOrbit;
    if (controlsRef.current) {
      controlsRef.current.enabled = freeOrbit && sceneReadyRef.current;
      const domElement = controlsRef.current.domElement;
      if (domElement) domElement.style.touchAction = freeOrbit ? 'none' : 'pan-y pinch-zoom';
    }
    invalidateRef.current?.();
  }, [freeOrbit]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    hotkeysEnabledRef.current = hotkeysEnabled;
  }, [hotkeysEnabled]);

  // A modal blurs a full-screen backdrop over the canvas: stop burning frames
  // behind it, then draw once on resume so the scene is current again.
  useEffect(() => {
    suspendedRef.current = suspended;
    if (suspended) {
      stopFrameRef.current?.();
    } else {
      invalidateRef.current?.();
    }
  }, [suspended]);

  useEffect(() => {
    onSelectSkillRef.current = onSelectSkill;
    onSelectProjectRef.current = onSelectProject;
    onNavigateChapterRef.current = onNavigateChapter;
    onChooseTargetRef.current = onChooseTarget;
    onSceneReadyRef.current = onSceneReady;
  });

  // Selection only moves the highlight; press feedback lives in the effect below.
  useEffect(() => {
    const previousId = selectedSkillIdRef.current;
    selectedSkillIdRef.current = selectedSkill.id;

    keycapEntriesRef.current.forEach((entry) => {
      const wasSelected = entry.skill.id === previousId;
      const isSelected = entry.skill.id === selectedSkill.id;
      if (!wasSelected && !isSelected) return;

      const oldTex = entry.topPlaneMat.map;
      entry.topPlaneMat.map = makeKeycapTexture(entry.skill, isSelected);
      entry.topPlaneMat.needsUpdate = true;
      oldTex?.dispose();

      entry.stemMat.color.set(isSelected ? entry.skill.accent : '#1e293b');
    });
    invalidateRef.current?.();
  }, [selectedSkill]);

  // Every press replays the bounce and the switch sound, including a re-press of
  // the selected keycap: React bails out when the skill object does not change,
  // so the press signal cannot ride on the selection itself.
  useEffect(() => {
    if (skillPressToken === 0) return;

    const entries = keycapEntriesRef.current;
    const idx = entries.findIndex((entry) => entry.skill.id === selectedSkillIdRef.current);
    const entry = entries[idx];
    if (!entry) return;

    entry.bounceImpulse = 0.105;
    if (soundEnabledRef.current) {
      playMechanicalThock(0.92 + (idx % 5) * 0.04);
    }
    invalidateRef.current?.();
  }, [skillPressToken]);

  useEffect(() => {
    selectedProjectIdRef.current = selectedProject.id;
    if (monitorCanvasRef.current) {
      drawUltrawideMonitorScreen(monitorCanvasRef.current.ctx, selectedProject);
      monitorCanvasRef.current.texture.needsUpdate = true;
    }
    monolithMatsRef.current.forEach((m) => {
      const active = m.id === selectedProject.id;
      const proj = PROJECTS_DATA.find((p) => p.id === m.id);
      if (!proj) return;
      m.borderMat.emissive.set(active ? proj.accentColor : '#1e293b');
      m.borderMat.emissiveIntensity = active ? 1.1 : 0.2;
    });
    invalidateRef.current?.();
  }, [selectedProject]);

  useEffect(() => {
    algoStateRef.current = { route, waveTime: 0 };
    invalidateRef.current?.();
  }, [route]);

  // Physical Keyboard Bindings for the 16 3D Mechanical Keycaps
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        !hotkeysEnabledRef.current ||
        e.defaultPrevented ||
        e.isComposing ||
        e.repeat ||
        (activeChapterRef.current !== 'stack' && !freeOrbitRef.current)
      )
        return;
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const matched = KEYCAP_SKILLS.find((s) => s.keyBind === key);
      if (matched) {
        onSelectSkillRef.current(matched);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const pointerPreference = window.matchMedia?.('(pointer: coarse)');
    let reduceMotion = motionPreference?.matches ?? false;
    let isCoarsePointer = pointerPreference?.matches ?? false;

    const reportSceneReady = (ready: boolean) => {
      sceneReadyRef.current = ready;
      setWebglUnavailable(!ready);
      onSceneReadyRef.current(ready);
    };

    const monCanvas = document.createElement('canvas');
    monCanvas.width = 1024;
    monCanvas.height = 512;
    const monCtx = monCanvas.getContext('2d');
    if (!monCtx) {
      reportSceneReady(false);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070b);
    const fog = new THREE.FogExp2(0x06070b, 0.042);
    scene.fog = fog;

    let viewportW = container.clientWidth || window.innerWidth;
    let viewportH = container.clientHeight || window.innerHeight;
    let lowPower = isCoarsePointer || viewportW < DESKTOP_WIDTH;

    const camera = new THREE.PerspectiveCamera(40, viewportW / viewportH, 0.1, 80);
    camera.position.copy(CAMERA_CHAPTERS.hero.pos);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !lowPower,
        powerPreference: lowPower ? 'low-power' : 'default',
      });
    } catch {
      reportSceneReady(false);
      return;
    }

    let pixelRatio = 0;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !reduceMotion;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minDistance = 1.6;
    controls.maxDistance = 14;
    controls.enabled = freeOrbitRef.current;
    controlsRef.current = controls;
    // OrbitControls starts with `touch-action: none`; only Free Cam should
    // capture gestures on the full-viewport canvas.
    renderer.domElement.style.touchAction = freeOrbitRef.current ? 'none' : 'pan-y pinch-zoom';

    // Studio Lighting
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x090d16, 0.85));

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.1);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const monitorGlowLight = new THREE.PointLight(0x38bdf8, 6.5, 6.5);
    monitorGlowLight.position.set(-0.2, 1.25, 0.15);
    scene.add(monitorGlowLight);

    const lampSpot = new THREE.SpotLight(0xfef3c7, 14, 6.5, Math.PI * 0.28, 0.65, 1.4);
    lampSpot.position.set(1.65, 1.62, -0.45);
    lampSpot.target.position.set(0.55, 0.1, 0.5);
    scene.add(lampSpot);
    scene.add(lampSpot.target);

    const rimLight = new THREE.PointLight(0x818cf8, 9, 11);
    rimLight.position.set(-3.2, 2.4, -3.2);
    scene.add(rimLight);

    // Studio Root Group
    const studioGroup = new THREE.Group();
    scene.add(studioGroup);

    const floorDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.8, 0.05, 64),
      new THREE.MeshStandardMaterial({ color: 0x090b12, roughness: 0.85, metalness: 0.2 }),
    );
    floorDisc.position.y = -0.92;
    floorDisc.receiveShadow = true;
    studioGroup.add(floorDisc);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(4.35, 4.38, 96),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      }),
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -0.89;
    studioGroup.add(floorRing);

    // 1. Workstation Desk
    const deskSlab = new THREE.Mesh(
      createSculptedBox(4.75, 0.13, 2.35, 0.14, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x11141d, roughness: 0.42, metalness: 0.35 }),
    );
    deskSlab.castShadow = true;
    deskSlab.receiveShadow = true;
    studioGroup.add(deskSlab);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.28,
      metalness: 0.85,
    });

    [-1.95, 1.95].forEach((lx) => {
      const leg = new THREE.Mesh(createSculptedBox(0.11, 0.88, 1.65, 0.03, 0.01), metalMat);
      leg.position.set(lx, -0.48, 0);
      studioGroup.add(leg);
    });

    const deskMatMesh = new THREE.Mesh(
      createSculptedBox(3.15, 0.018, 1.38, 0.08, 0.005),
      new THREE.MeshStandardMaterial({ color: 0x0b0e16, roughness: 0.9, metalness: 0.05 }),
    );
    deskMatMesh.position.set(0.15, 0.07, 0.32);
    deskMatMesh.receiveShadow = true;
    studioGroup.add(deskMatMesh);

    // 2. Ultrawide Main System Monitor
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.18, 0.07, -0.62);
    studioGroup.add(monitorGroup);

    const standBase = new THREE.Mesh(createSculptedBox(0.68, 0.025, 0.42, 0.05, 0.006), metalMat);
    standBase.position.y = 0.015;
    monitorGroup.add(standBase);

    const standNeck = new THREE.Mesh(createSculptedBox(0.11, 0.78, 0.09, 0.02, 0.008), metalMat);
    standNeck.position.set(0, 0.4, -0.08);
    monitorGroup.add(standNeck);

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0d1017,
      roughness: 0.3,
      metalness: 0.65,
    });
    const monitorBody = new THREE.Mesh(createSculptedBox(2.46, 1.24, 0.07, 0.05, 0.015), bezelMat);
    monitorBody.position.set(0, 1.09, 0);
    monitorBody.castShadow = true;
    monitorBody.userData = { kind: 'hotspot', chapter: 'projects' as ChapterId };
    monitorGroup.add(monitorBody);

    const startProject =
      PROJECTS_DATA.find((p) => p.id === selectedProjectIdRef.current) ?? PROJECTS_DATA[0];
    drawUltrawideMonitorScreen(monCtx, startProject);
    const monTex = new THREE.CanvasTexture(monCanvas);
    monTex.anisotropy = 4;
    monitorCanvasRef.current = { canvas: monCanvas, ctx: monCtx, texture: monTex };

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.34, 1.13),
      new THREE.MeshBasicMaterial({ map: monTex }),
    );
    screenMesh.position.set(0, 1.09, 0.037);
    screenMesh.userData = { kind: 'hotspot', chapter: 'projects' as ChapterId };
    monitorGroup.add(screenMesh);

    // 3. Portrait Secondary C++20 Monitor
    const portraitGroup = new THREE.Group();
    portraitGroup.position.set(-1.78, 1.08, -0.32);
    portraitGroup.rotation.y = 0.38;
    studioGroup.add(portraitGroup);

    const portraitBody = new THREE.Mesh(createSculptedBox(0.84, 1.42, 0.06, 0.04, 0.012), bezelMat);
    portraitBody.castShadow = true;
    portraitBody.userData = { kind: 'hotspot', chapter: 'contact' as ChapterId };
    portraitGroup.add(portraitBody);

    const portraitScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.32),
      new THREE.MeshBasicMaterial({ map: makePortraitMonitorTexture() }),
    );
    portraitScreen.position.z = 0.032;
    portraitScreen.userData = { kind: 'hotspot', chapter: 'contact' as ChapterId };
    portraitGroup.add(portraitScreen);

    // 4. Studio Lamp & Ceramic Mug
    const lampGroup = new THREE.Group();
    lampGroup.position.set(1.88, 0.07, -0.68);
    studioGroup.add(lampGroup);

    lampGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 32), metalMat));

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.48, 16), metalMat);
    lampStem.position.y = 0.74;
    lampGroup.add(lampStem);

    const lampArm = new THREE.Mesh(createSculptedBox(0.82, 0.035, 0.06, 0.015, 0.006), metalMat);
    lampArm.position.set(-0.34, 1.48, 0.14);
    lampArm.rotation.y = -0.35;
    lampGroup.add(lampArm);

    const lampLed = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.035),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide }),
    );
    lampLed.position.set(-0.34, 1.46, 0.14);
    lampLed.rotation.x = Math.PI / 2;
    lampLed.rotation.z = 0.35;
    lampGroup.add(lampLed);

    const mugGroup = new THREE.Group();
    mugGroup.position.set(-1.32, 0.08, 0.48);
    studioGroup.add(mugGroup);

    const mugBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.095, 0.23, 28),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.1 }),
    );
    mugBody.position.y = 0.115;
    mugBody.castShadow = true;
    mugGroup.add(mugBody);

    // 5. Tactile 4x4 3D Mechanical Keycap Deck
    const keyboardDeck = new THREE.Group();
    keyboardDeck.position.set(0.54, 0.11, 0.52);
    keyboardDeck.rotation.x = 0.085;
    studioGroup.add(keyboardDeck);

    const kbCase = new THREE.Mesh(
      createSculptedBox(1.76, 0.11, 1.56, 0.09, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x181d2a, roughness: 0.32, metalness: 0.78 }),
    );
    kbCase.castShadow = true;
    kbCase.receiveShadow = true;
    keyboardDeck.add(kbCase);

    const capGeometry = createSculptedBox(0.32, 0.135, 0.3, 0.045, 0.018);
    const capBodyMat = new THREE.MeshStandardMaterial({
      color: 0x121623,
      roughness: 0.38,
      metalness: 0.25,
    });
    const stemGeo = new THREE.BoxGeometry(0.22, 0.05, 0.22);

    const interactables: THREE.Object3D[] = [monitorBody, screenMesh, portraitBody, portraitScreen];

    const keyEntries: typeof keycapEntriesRef.current = [];

    KEYCAP_SKILLS.forEach((skill, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const x = (col - 1.5) * 0.385;
      const z = (row - 1.5) * 0.35;
      const baseY = 0.105;
      const isSelected = skill.id === selectedSkillIdRef.current;

      const stemMat = new THREE.MeshBasicMaterial({
        color: isSelected ? skill.accent : '#1e293b',
      });
      const stemMesh = new THREE.Mesh(stemGeo, stemMat);
      stemMesh.position.set(x, 0.055, z);
      keyboardDeck.add(stemMesh);

      const capGroup = new THREE.Group();
      capGroup.position.set(x, baseY, z);
      keyboardDeck.add(capGroup);

      const capMesh = new THREE.Mesh(capGeometry, capBodyMat);
      capMesh.castShadow = true;
      capMesh.userData = { kind: 'keycap', skillIndex: idx };
      capGroup.add(capMesh);

      const topPlaneMat = new THREE.MeshBasicMaterial({
        map: makeKeycapTexture(skill, isSelected),
      });
      const topPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.24), topPlaneMat);
      topPlane.rotation.x = -Math.PI / 2;
      topPlane.position.y = 0.069;
      topPlane.userData = { kind: 'keycap', skillIndex: idx };
      capGroup.add(topPlane);

      interactables.push(capMesh, topPlane);
      keyEntries.push({
        skill,
        group: capGroup,
        capMesh,
        topPlaneMat,
        stemMat,
        baseY,
        currentPress: 0,
        targetPress: 0,
        bounceImpulse: 0,
      });
    });

    keycapEntriesRef.current = keyEntries;

    // 6. Floating 3D Project Monolith Tiles
    const monolithEntries: typeof monolithMatsRef.current = [];
    const tileLabelMeshes: { mesh: THREE.Mesh; proj: ProjectItem }[] = [];

    // Centre the row on the same point for any project count, so four tiles
    // land exactly where the original fixed layout put them.
    const tileSpacing = 0.46;
    const tileRowCenter = -0.93;
    const tileStartX = tileRowCenter - ((PROJECTS_DATA.length - 1) * tileSpacing) / 2;

    PROJECTS_DATA.forEach((proj, idx) => {
      const mGroup = new THREE.Group();
      const mx = tileStartX + idx * tileSpacing;
      const my = 1.98;
      const mz = -0.82;
      mGroup.position.set(mx, my, mz);
      studioGroup.add(mGroup);

      const isCurrent = proj.id === selectedProjectIdRef.current;
      const borderMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: new THREE.Color(isCurrent ? proj.accentColor : '#1e293b'),
        emissiveIntensity: isCurrent ? 1.1 : 0.2,
        roughness: 0.25,
        metalness: 0.7,
      });

      const tileMesh = new THREE.Mesh(createSculptedBox(0.38, 0.22, 0.04, 0.03, 0.008), borderMat);
      tileMesh.userData = { kind: 'projectTile', projectId: proj.id };
      mGroup.add(tileMesh);

      const tileLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.18),
        new THREE.MeshBasicMaterial({ map: makeProjectTileTexture(proj) }),
      );
      tileLabel.position.z = 0.022;
      tileLabel.userData = { kind: 'projectTile', projectId: proj.id };
      mGroup.add(tileLabel);
      tileLabelMeshes.push({ mesh: tileLabel, proj });

      interactables.push(tileMesh, tileLabel);
      monolithEntries.push({ id: proj.id, borderMat, group: mGroup, baseY: my });
    });
    monolithMatsRef.current = monolithEntries;

    // Redraw the procedural textures once the self-hosted webfonts are ready
    let disposed = false;
    if (typeof document.fonts?.load === 'function') {
      Promise.all(TEXTURE_FONTS.map((spec) => document.fonts.load(spec)))
        .then(() => {
          if (disposed) return;
          if (monitorCanvasRef.current) {
            const proj =
              PROJECTS_DATA.find((p) => p.id === selectedProjectIdRef.current) || PROJECTS_DATA[0];
            drawUltrawideMonitorScreen(monitorCanvasRef.current.ctx, proj);
            monitorCanvasRef.current.texture.needsUpdate = true;
          }
          const pMat = portraitScreen.material as THREE.MeshBasicMaterial;
          const pOld = pMat.map;
          pMat.map = makePortraitMonitorTexture();
          pMat.needsUpdate = true;
          pOld?.dispose();

          keyEntries.forEach((entry) => {
            const active = entry.skill.id === selectedSkillIdRef.current;
            const prevMap = entry.topPlaneMat.map;
            entry.topPlaneMat.map = makeKeycapTexture(entry.skill, active);
            entry.topPlaneMat.needsUpdate = true;
            prevMap?.dispose();
          });

          tileLabelMeshes.forEach(({ mesh, proj }) => {
            const mat = mesh.material as THREE.MeshBasicMaterial;
            const prev = mat.map;
            mat.map = makeProjectTileTexture(proj);
            mat.needsUpdate = true;
            prev?.dispose();
          });
          invalidateRef.current?.();
        })
        .catch(() => {
          /* fall back to the system fonts already baked into the textures */
        });
    }

    // 7. Compute Server Monolith & Live 3D Dijkstra Graph
    const serverTower = new THREE.Mesh(
      createSculptedBox(0.58, 1.55, 0.58, 0.06, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x0e131f, roughness: 0.32, metalness: 0.75 }),
    );
    serverTower.position.set(3.25, -0.1, -1.35);
    serverTower.castShadow = true;
    serverTower.userData = { kind: 'hotspot', chapter: 'algorithms' as ChapterId };
    studioGroup.add(serverTower);
    interactables.push(serverTower);

    const bladeLedGeo = new THREE.BoxGeometry(0.4, 0.02, 0.02);
    const bladeLedMats = [
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      new THREE.MeshBasicMaterial({ color: 0x34d399 }),
    ];
    for (let s = 0; s < 5; s++) {
      const bladeLed = new THREE.Mesh(bladeLedGeo, bladeLedMats[s % 2]);
      bladeLed.position.set(3.25, 0.35 - s * 0.16, -1.05);
      studioGroup.add(bladeLed);
    }

    const graphNodeMeshes: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
    const nodeSphereGeo = new THREE.IcosahedronGeometry(0.085, lowPower ? 1 : 2);
    const nodePositions = GRAPH_3D_NODES.map((p) => new THREE.Vector3(p.x, p.y, p.z));

    GRAPH_3D_NODES.forEach((_, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? 0x34d399 : 0x38bdf8,
        emissive: new THREE.Color(idx === 0 ? 0x34d399 : 0x1e293b),
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.5,
      });
      const nodeMesh = new THREE.Mesh(nodeSphereGeo, mat);
      nodeMesh.position.copy(nodePositions[idx]);
      nodeMesh.userData = { kind: 'graphNode', nodeIndex: idx };
      studioGroup.add(nodeMesh);
      interactables.push(nodeMesh);
      graphNodeMeshes.push({ mesh: nodeMesh, mat });
    });

    const graphEdgeLines: { a: number; b: number; mat: THREE.LineBasicMaterial }[] = [];
    GRAPH_3D_EDGES.forEach(([a, b]) => {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        nodePositions[a],
        nodePositions[b],
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.45,
      });
      studioGroup.add(new THREE.Line(lineGeo, mat));
      graphEdgeLines.push({ a, b, mat });
    });

    // 8. Soft Floating Studio Dust Motes
    const maxMoteCount = 260;
    const motePositions = new Float32Array(maxMoteCount * 3);
    for (let i = 0; i < maxMoteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 16;
      motePositions[i * 3 + 1] = -0.5 + Math.random() * 5.5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.032,
      transparent: true,
      opacity: 0.35,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Raycasting & Direct 3D Scene Interactions
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
    const hits: THREE.Intersection[] = [];
    const tap = { x: 0, y: 0, valid: false };
    let hoveredKey = -1;

    const pick = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      hits.length = 0;
      raycaster.intersectObjects(interactables, false, hits);
      return hits[0]?.object.userData;
    };

    const setHoveredKey = (index: number) => {
      if (index === hoveredKey) return;
      if (hoveredKey >= 0) keyEntries[hoveredKey].targetPress = 0;
      hoveredKey = index;
      if (index >= 0) keyEntries[index].targetPress = 0.032;
    };

    const resetHover = () => {
      parallax.tx = parallax.ty = 0;
      setHoveredKey(-1);
      renderer.domElement.style.cursor = freeOrbitRef.current ? 'grab' : 'default';
    };

    // Touch can tap to pick, but only a mouse or hovering pen drives parallax.
    const onPointerMove = (e: PointerEvent) => {
      if (tap.valid && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7) tap.valid = false;
      if (!sceneReadyRef.current || e.pointerType === 'touch') return;
      if (e.buttons && freeOrbitRef.current) {
        resetHover();
        return;
      }
      const data = pick(e.clientX, e.clientY);
      if (!reduceMotion && !isCoarsePointer && !freeOrbitRef.current) {
        parallax.tx = pointerNdc.x;
        parallax.ty = pointerNdc.y;
      }
      renderer.domElement.style.cursor = data
        ? 'pointer'
        : freeOrbitRef.current
          ? 'grab'
          : 'default';
      setHoveredKey(!reduceMotion && data?.kind === 'keycap' ? data.skillIndex : -1);
    };

    const onPointerCancel = () => {
      tap.valid = false;
      resetHover();
    };

    const onPointerDown = (e: PointerEvent) => {
      tap.x = e.clientX;
      tap.y = e.clientY;
      tap.valid = e.isPrimary && e.button === 0;
    };

    const onCanvasClick = (e: MouseEvent) => {
      const clicked = tap.valid && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) <= 7;
      tap.valid = false;
      if (!clicked || !sceneReadyRef.current) return;

      const data = pick(e.clientX, e.clientY);
      if (!data) return;
      if (data.kind === 'keycap' && typeof data.skillIndex === 'number') {
        const picked = KEYCAP_SKILLS[data.skillIndex];
        onSelectSkillRef.current(picked);
        if (activeChapterRef.current === 'hero') {
          onNavigateChapterRef.current('stack');
        }
      } else if (data.kind === 'projectTile' && typeof data.projectId === 'string') {
        const proj = PROJECTS_DATA.find((p) => p.id === data.projectId);
        if (proj) {
          onSelectProjectRef.current(proj);
          if (activeChapterRef.current !== 'projects') {
            onNavigateChapterRef.current('projects');
          }
        }
      } else if (data.kind === 'graphNode' && typeof data.nodeIndex === 'number') {
        onChooseTargetRef.current(data.nodeIndex === 0 ? DEFAULT_TARGET_NODE : data.nodeIndex);
        if (soundEnabledRef.current) playMechanicalThock(1.25);
        if (activeChapterRef.current !== 'algorithms') {
          onNavigateChapterRef.current('algorithms');
        }
      } else if (data.kind === 'hotspot' && data.chapter) {
        onNavigateChapterRef.current(data.chapter);
      }
    };

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', resetHover);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('click', onCanvasClick);

    const header =
      document.querySelector('[data-studio-header]') ?? document.querySelector('header');
    const compactCardTop = compactCardTopRef.current;
    let compactFraming = false;
    let frameFraction = 1;
    let frameOffset = 0;
    let maxPixelRatio = 0;
    let projectionDirty = true;
    let lastOrbiting: boolean | undefined;
    let contextLost = false;
    let rafId: number | null = null;
    let lastFrameAt = 0;
    let elapsed = 0;
    let slowFrames = 0;
    let sampledFrames = 0;

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const sizeChanged = w !== viewportW || h !== viewportH;
      viewportW = w;
      viewportH = h;
      lowPower = isCoarsePointer || w < DESKTOP_WIDTH;
      compactFraming = w < DESKTOP_WIDTH && h > 500;

      if (compactFraming) {
        // Keep the camera's subject above the card and clear of the fixed header.
        const bottom = compactCardTop?.clientHeight || Math.max(176, h * 0.48);
        const top = Math.min(bottom - 16, (header?.getBoundingClientRect().bottom ?? 108) + 8);
        frameFraction = Math.max(0.12, (bottom - top - 8) / h);
        frameOffset = (h - top - bottom + 8) / 2;
      }
      fog.density = compactFraming ? 0.026 : 0.042;
      controls.maxDistance = compactFraming ? 34 : 14;
      renderer.shadowMap.enabled = !lowPower;
      moteGeo.setDrawRange(0, lowPower ? 100 : maxMoteCount);

      const nextMax = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);
      if (sizeChanged || nextMax !== maxPixelRatio) {
        if (nextMax !== maxPixelRatio) {
          // Retain an adaptive reduction, but otherwise switch to the new tier's cap.
          pixelRatio = pixelRatio < maxPixelRatio ? Math.min(pixelRatio, nextMax) : nextMax;
        }
        maxPixelRatio = nextMax;
        if (!contextLost) renderer.setDrawingBufferSize(w, h, pixelRatio);
      }
      projectionDirty = true;
      scheduleFrame();
    };

    const applyProjection = (orbiting: boolean) => {
      const aspect = viewportW / viewportH;
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? 52 : 40;
      if (compactFraming && !orbiting) {
        camera.setViewOffset(viewportW, viewportH, 0, frameOffset, viewportW, viewportH);
      } else {
        camera.clearViewOffset();
      }
      projectionDirty = false;
      lastOrbiting = orbiting;
    };

    // Frame Loop
    const smoothLookAt = new THREE.Vector3().copy(CAMERA_CHAPTERS.hero.target);
    const desiredPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const pathRanks = new Int8Array(GRAPH_3D_NODES.length);
    let lastRoute: GraphRoute | undefined;
    let lastStep = -1;
    const hotspots: HotspotScreenPos[] = SCENE_HOTSPOTS.map((hs) => ({
      id: hs.id,
      code: hs.code,
      label: hs.label,
      sublabel: hs.sublabel,
      x: 0,
      y: 0,
      visible: false,
    }));
    const hotspotAnchors = SCENE_HOTSPOTS.map(
      (hs) => new THREE.Vector3(hs.worldPos.x, hs.worldPos.y, hs.worldPos.z),
    );

    let lastHotspotEmit = -Infinity;

    const scheduleFrame = () => {
      if (
        rafId === null &&
        !contextLost &&
        !disposed &&
        !document.hidden &&
        !suspendedRef.current
      ) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const stopFrame = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      lastFrameAt = 0;
    };

    const animate = (now: number) => {
      rafId = null;
      if (!reduceMotion) scheduleFrame();
      const rawDelta = lastFrameAt ? now - lastFrameAt : 0;
      // Allow one millisecond of timer jitter to avoid dropping to 20fps on 60Hz screens.
      if (lowPower && !reduceMotion && lastFrameAt && rawDelta < 32) return;
      const firstFrame = !lastFrameAt;
      const orbiting = freeOrbitRef.current;
      const projectionChanged = projectionDirty || orbiting !== lastOrbiting;
      if (orbiting !== lastOrbiting) resetHover();
      if (projectionChanged) applyProjection(orbiting);
      lastFrameAt = now;

      // Sample rendered frames, not the callbacks skipped by the mobile cap.
      const slowThreshold = lowPower ? 42 : 34;
      if (!reduceMotion && rawDelta > 0 && rawDelta < 500) {
        sampledFrames++;
        if (rawDelta > slowThreshold) slowFrames++;
        if (sampledFrames >= 90) {
          if (slowFrames > 60 && pixelRatio > 1) {
            pixelRatio = Math.max(1, pixelRatio - 0.25);
            renderer.setDrawingBufferSize(viewportW, viewportH, pixelRatio);
          }
          sampledFrames = 0;
          slowFrames = 0;
        }
      }

      const delta = reduceMotion ? 0 : Math.min(rawDelta / 1000, 0.05);
      elapsed += delta;
      parallax.x = reduceMotion ? 0 : THREE.MathUtils.lerp(parallax.x, parallax.tx, delta * 3.5);
      parallax.y = reduceMotion ? 0 : THREE.MathUtils.lerp(parallax.y, parallax.ty, delta * 3.5);

      for (let i = 0; i < keyEntries.length; i++) {
        const k = keyEntries[i];
        k.bounceImpulse = reduceMotion ? 0 : THREE.MathUtils.lerp(k.bounceImpulse, 0, delta * 9.5);
        const goal = Math.max(k.targetPress, k.bounceImpulse);
        k.currentPress = reduceMotion ? 0 : THREE.MathUtils.lerp(k.currentPress, goal, delta * 18);
        k.group.position.y = k.baseY - k.currentPress;
      }

      for (let i = 0; i < monolithEntries.length; i++) {
        const m = monolithEntries[i];
        m.group.position.y =
          m.baseY + (reduceMotion ? 0 : Math.sin(elapsed * 1.6 + i * 0.9) * 0.025);
      }
      motes.rotation.y = reduceMotion ? 0 : elapsed * 0.012;

      // Update graph materials only when the route or the visible step changes.
      const algo = algoStateRef.current;
      const pathArr = algo.route.pathOrder;
      algo.waveTime += delta * 2.8;
      const activeStep = reduceMotion
        ? pathArr.length - 1
        : Math.min(pathArr.length - 1, Math.floor(algo.waveTime % (pathArr.length + 3)));
      const routeChanged = algo.route !== lastRoute;
      if (routeChanged) {
        pathRanks.fill(-1);
        for (let i = 0; i < pathArr.length; i++) pathRanks[pathArr[i]] = i;
        lastRoute = algo.route;
      }
      if (routeChanged || activeStep !== lastStep) {
        lastStep = activeStep;
        for (let idx = 0; idx < graphNodeMeshes.length; idx++) {
          const gn = graphNodeMeshes[idx];
          const isSource = idx === 0;
          const isTarget = idx === algo.route.targetNode;
          const isOnPath = pathRanks[idx] >= 0 && pathRanks[idx] <= activeStep;

          if (isSource) {
            gn.mat.color.setHex(0x34d399);
            gn.mat.emissive.setHex(0x34d399);
            gn.mat.emissiveIntensity = 1.2;
          } else if (isTarget) {
            gn.mat.color.setHex(0xf43f5e);
            gn.mat.emissive.setHex(isOnPath ? 0x38bdf8 : 0xf43f5e);
            gn.mat.emissiveIntensity = 1.3;
          } else if (isOnPath) {
            gn.mat.color.setHex(0x7dd3fc);
            gn.mat.emissive.setHex(0x38bdf8);
            gn.mat.emissiveIntensity = 1.15;
          } else {
            gn.mat.color.setHex(0x475569);
            gn.mat.emissive.setHex(0x0f172a);
            gn.mat.emissiveIntensity = 0.3;
          }
        }

        for (let i = 0; i < graphEdgeLines.length; i++) {
          const edge = graphEdgeLines[i];
          const idxA = pathRanks[edge.a];
          const idxB = pathRanks[edge.b];
          const isPathEdge =
            idxA >= 0 &&
            idxB >= 0 &&
            Math.abs(idxA - idxB) === 1 &&
            Math.max(idxA, idxB) <= activeStep;
          edge.mat.color.setHex(isPathEdge ? 0x38bdf8 : 0x334155);
          edge.mat.opacity = isPathEdge ? 0.95 : 0.32;
        }
      }

      for (let idx = 0; idx < graphNodeMeshes.length; idx++) {
        const { mesh } = graphNodeMeshes[idx];
        const goalScale = pathRanks[idx] >= 0 && pathRanks[idx] <= activeStep ? 1.18 : 1;
        const nextScale = reduceMotion
          ? goalScale
          : THREE.MathUtils.lerp(mesh.scale.x, goalScale, delta * 8);
        if (nextScale !== mesh.scale.x) mesh.scale.setScalar(nextScale);
      }

      if (orbiting) {
        // In static mode OrbitControls already applies input and emits `change`.
        if (!reduceMotion || firstFrame || projectionChanged) controls.update();
      } else {
        const chapter = activeChapterRef.current;
        const chapterCfg = CAMERA_CHAPTERS[chapter];
        desiredPos.copy(chapterCfg.pos);
        desiredTarget.copy(chapterCfg.target);

        if (compactFraming) {
          const frame = COMPACT_FRAMING[chapter];
          const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          const distance =
            Math.max(
              frame.width / (2 * tangent * camera.aspect),
              frame.height / (2 * tangent * frameFraction),
            ) + 0.55;
          desiredTarget.copy(frame.target);
          desiredPos.sub(chapterCfg.target).normalize().multiplyScalar(distance).add(desiredTarget);
        } else if (!isCoarsePointer) {
          desiredPos.x += parallax.x * 0.14;
          desiredPos.y += parallax.y * 0.09;
        }

        const snap = reduceMotion || firstFrame;
        const posAlpha = snap ? 1 : 1 - Math.exp(-delta * 3.4);
        const lookAlpha = snap ? 1 : 1 - Math.exp(-delta * 4.0);
        camera.position.lerp(desiredPos, posAlpha);
        smoothLookAt.lerp(desiredTarget, lookAlpha);
        camera.lookAt(smoothLookAt);
        controls.target.copy(smoothLookAt);
      }

      renderer.render(scene, camera);

      const showHotspots =
        viewportW >= DESKTOP_WIDTH &&
        (orbiting || activeChapterRef.current === 'hero' || activeChapterRef.current === 'contact');
      if (!showHotspots) {
        // Force a publication when the overlay becomes visible again, even if the
        // projection hasn't moved enough to cross the normal publishing threshold.
        lastHotspotEmit = -Infinity;
      } else if (reduceMotion || projectionChanged || now - lastHotspotEmit > 45) {
        let changed = lastHotspotEmit === -Infinity;
        lastHotspotEmit = now;

        for (let i = 0; i < hotspotAnchors.length; i++) {
          const target = hotspots[i];
          projVec.copy(hotspotAnchors[i]).project(camera);
          const inFront = projVec.z < 1 && projVec.z > -1;
          const sx = (projVec.x * 0.5 + 0.5) * viewportW;
          const sy = (-projVec.y * 0.5 + 0.5) * viewportH;
          const onScreen =
            inFront && sx > 40 && sx < viewportW - 40 && sy > 60 && sy < viewportH - 50;

          if (
            onScreen !== target.visible ||
            Math.abs(sx - target.x) > 0.25 ||
            Math.abs(sy - target.y) > 0.25
          ) {
            changed = true;
          }
          target.x = sx;
          target.y = sy;
          target.visible = onScreen;
        }

        // Re-publish on a static draw: the overlay may just have remounted.
        if (changed || reduceMotion) hotspotStore.publish(hotspots);
      }
    };

    const onControlsChange = () => {
      if (reduceMotion && freeOrbitRef.current) scheduleFrame();
    };
    const onVisibilityChange = () => {
      if (document.hidden) stopFrame();
      else scheduleFrame();
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      controls.enableDamping = !reduceMotion;
      resetHover();
      stopFrame();
      scheduleFrame();
    };
    const onPointerPreferenceChange = (event: MediaQueryListEvent) => {
      isCoarsePointer = event.matches;
      resetHover();
      handleResize();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      controls.enabled = false;
      onPointerCancel();
      stopFrame();
      lastHotspotEmit = -Infinity;
      for (const hotspot of hotspots) hotspot.visible = false;
      hotspotStore.publish(hotspots);
      reportSceneReady(false);
    };
    const onContextRestored = () => {
      contextLost = false;
      renderer.setDrawingBufferSize(viewportW, viewportH, pixelRatio);
      controls.enabled = freeOrbitRef.current;
      projectionDirty = true;
      scheduleFrame();
      reportSceneReady(true);
    };

    const frameObserver =
      typeof ResizeObserver === 'function' ? new ResizeObserver(handleResize) : null;
    if (header) frameObserver?.observe(header);
    if (compactCardTop) frameObserver?.observe(compactCardTop);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionPreference?.addEventListener('change', onMotionChange);
    pointerPreference?.addEventListener('change', onPointerPreferenceChange);
    controls.addEventListener('change', onControlsChange);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    invalidateRef.current = scheduleFrame;
    stopFrameRef.current = stopFrame;
    handleResize();
    reportSceneReady(true);

    return () => {
      disposed = true;
      stopFrame();
      frameObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionPreference?.removeEventListener('change', onMotionChange);
      pointerPreference?.removeEventListener('change', onPointerPreferenceChange);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', resetHover);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        if (!(
          object instanceof THREE.Mesh ||
          object instanceof THREE.Line ||
          object instanceof THREE.Points
        ))
          return;
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material)
          ? object.material
          : [object.material]) {
          materials.add(material);
          if ('map' in material && material.map instanceof THREE.Texture)
            textures.add(material.map);
        }
      });
      textures.forEach((texture) => texture.dispose());
      materials.forEach((material) => material.dispose());
      geometries.forEach((geometry) => geometry.dispose());
      keyLight.shadow.dispose();
      renderer.dispose();
      for (const hotspot of hotspots) hotspot.visible = false;
      hotspotStore.publish(hotspots);

      sceneReadyRef.current = false;
      invalidateRef.current = null;
      stopFrameRef.current = null;
      controlsRef.current = null;
      monitorCanvasRef.current = null;
      keycapEntriesRef.current = [];
      monolithMatsRef.current = [];
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 no-print"
      style={
        webglUnavailable
          ? {
              background:
                'radial-gradient(circle at 62% 45%, #0d1b2e 0%, #06070b 62%, #05060a 100%)',
            }
          : undefined
      }
    >
      <div
        ref={containerRef}
        aria-hidden="true"
        className={`absolute inset-0 ${webglUnavailable ? 'invisible' : ''}`}
      />
      <div
        ref={compactCardTopRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute w-0"
        // Mirror the mobile chapter's top padding, including the small viewport unit.
        style={{ height: 'max(11rem, 48svh)' }}
      />
      {webglUnavailable && (
        <p
          role="status"
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full studio-pill px-4 py-2 font-mono text-[11px] text-slate-400"
        >
          3D studio unavailable — every section still works.
        </p>
      )}
    </div>
  );
};
