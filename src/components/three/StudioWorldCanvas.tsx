import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { playMechanicalThock } from '../../audio/mechanicalSwitchAudio';
import { KEYCAP_SKILLS, PROJECTS_DATA } from '../../config/portfolioData';
import { SCENE_HOTSPOTS } from '../../config/sceneHotspots';
import {
  ChapterId,
  HotspotScreenPos,
  KeycapSkill,
  ProjectItem,
} from '../../types/portfolio';
import { hotspotStore } from '../../utils/hotspotStore';
import { CAMERA_CHAPTERS } from './cameraChapters';
import {
  GRAPH_3D_EDGES,
  GRAPH_3D_NODES,
  solveShortestPath3D,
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
  selectedSkill: KeycapSkill;
  onSelectSkill: (skill: KeycapSkill) => void;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onNavigateChapter: (chapter: ChapterId) => void;
  algoTriggerCount: number;
  onAlgoStatsUpdate?: (info: { targetNode: number; distance: number; hops: number }) => void;
}

/** Font faces the Canvas2D textures need before they are redrawn. */
const TEXTURE_FONTS = [
  '700 62px "Space Grotesk"',
  '600 24px "JetBrains Mono"',
  '500 18px "JetBrains Mono"',
  '700 16px "Space Grotesk"',
  '600 12px "JetBrains Mono"',
];

const DEFAULT_ALGO_TARGET = 9;

export const StudioWorldCanvas: React.FC<StudioWorldCanvasProps> = ({
  activeChapter,
  freeOrbit,
  soundEnabled,
  hotkeysEnabled,
  selectedSkill,
  onSelectSkill,
  selectedProject,
  onSelectProject,
  onNavigateChapter,
  algoTriggerCount,
  onAlgoStatsUpdate,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activeChapterRef = useRef(activeChapter);
  const freeOrbitRef = useRef(freeOrbit);
  const soundEnabledRef = useRef(soundEnabled);
  const hotkeysEnabledRef = useRef(hotkeysEnabled);
  const selectedSkillIdRef = useRef(selectedSkill.id);
  const selectedProjectIdRef = useRef(selectedProject.id);

  const onSelectSkillRef = useRef(onSelectSkill);
  const onSelectProjectRef = useRef(onSelectProject);
  const onNavigateChapterRef = useRef(onNavigateChapter);
  const onAlgoStatsRef = useRef(onAlgoStatsUpdate);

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

  const algoStateRef = useRef<{
    targetIdx: number;
    pathOrder: number[];
    waveTime: number;
  }>({
    targetIdx: DEFAULT_ALGO_TARGET,
    pathOrder: solveShortestPath3D(DEFAULT_ALGO_TARGET).pathOrder,
    waveTime: 0,
  });

  useEffect(() => {
    activeChapterRef.current = activeChapter;
  }, [activeChapter]);

  useEffect(() => {
    freeOrbitRef.current = freeOrbit;
    if (controlsRef.current) {
      controlsRef.current.enabled = freeOrbit;
      const domElement = controlsRef.current.domElement;
      if (domElement) domElement.style.touchAction = freeOrbit ? 'none' : 'pan-y';
    }
  }, [freeOrbit]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    hotkeysEnabledRef.current = hotkeysEnabled;
  }, [hotkeysEnabled]);

  useEffect(() => {
    onSelectSkillRef.current = onSelectSkill;
    onSelectProjectRef.current = onSelectProject;
    onNavigateChapterRef.current = onNavigateChapter;
    onAlgoStatsRef.current = onAlgoStatsUpdate;
  });

  useEffect(() => {
    const previousId = selectedSkillIdRef.current;
    selectedSkillIdRef.current = selectedSkill.id;

    keycapEntriesRef.current.forEach((entry, idx) => {
      const wasSelected = entry.skill.id === previousId;
      const isSelected = entry.skill.id === selectedSkill.id;
      if (!wasSelected && !isSelected) return;

      const oldTex = entry.topPlaneMat.map;
      entry.topPlaneMat.map = makeKeycapTexture(entry.skill, isSelected);
      entry.topPlaneMat.needsUpdate = true;
      oldTex?.dispose();

      entry.stemMat.color.set(isSelected ? entry.skill.accent : '#1e293b');
      if (isSelected) {
        entry.bounceImpulse = 0.105;
        if (soundEnabledRef.current) {
          playMechanicalThock(0.92 + (idx % 5) * 0.04);
        }
      }
    });
  }, [selectedSkill]);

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
  }, [selectedProject]);

  useEffect(() => {
    if (algoTriggerCount === 0) return;
    const nextTarget = 5 + ((algoStateRef.current.targetIdx + 1) % 5);
    const solved = solveShortestPath3D(nextTarget);
    algoStateRef.current = {
      targetIdx: nextTarget,
      pathOrder: solved.pathOrder,
      waveTime: 0,
    };
    onAlgoStatsRef.current?.({
      targetNode: nextTarget,
      distance: solved.distance,
      hops: solved.hops,
    });
  }, [algoTriggerCount]);

  // Physical Keyboard Bindings for the 16 3D Mechanical Keycaps
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hotkeysEnabledRef.current || e.repeat) return;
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

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070b);
    scene.fog = new THREE.FogExp2(0x06070b, 0.042);

    let viewportW = container.clientWidth || window.innerWidth;
    let viewportH = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(40, viewportW / viewportH, 0.1, 80);
    camera.position.copy(CAMERA_CHAPTERS.hero.pos);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isCoarsePointer,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const maxPixelRatio = isCoarsePointer ? 1.5 : 2;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
    renderer.setSize(viewportW, viewportH);
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minDistance = 1.6;
    controls.maxDistance = 14;
    controls.enabled = freeOrbitRef.current;
    controlsRef.current = controls;
    // OrbitControls forces `touch-action: none`, which would swallow every
    // touch on the full-viewport canvas and make the page unscrollable on a
    // phone. Outside Free Cam the canvas must let vertical pans through.
    renderer.domElement.style.touchAction = freeOrbitRef.current ? 'none' : 'pan-y';

    // Studio Lighting
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x090d16, 0.85));

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.1);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isCoarsePointer ? 512 : 1024, isCoarsePointer ? 512 : 1024);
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
      new THREE.MeshStandardMaterial({ color: 0x090b12, roughness: 0.85, metalness: 0.2 })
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
      })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -0.89;
    studioGroup.add(floorRing);

    // 1. Workstation Desk
    const deskSlab = new THREE.Mesh(
      createSculptedBox(4.75, 0.13, 2.35, 0.14, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x11141d, roughness: 0.42, metalness: 0.35 })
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
      new THREE.MeshStandardMaterial({ color: 0x0b0e16, roughness: 0.9, metalness: 0.05 })
    );
    deskMatMesh.position.set(0.15, 0.07, 0.32);
    deskMatMesh.receiveShadow = true;
    studioGroup.add(deskMatMesh);

    // 2. Ultrawide Main System Monitor
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.18, 0.07, -0.62);
    studioGroup.add(monitorGroup);

    const standBase = new THREE.Mesh(
      createSculptedBox(0.68, 0.025, 0.42, 0.05, 0.006),
      metalMat
    );
    standBase.position.y = 0.015;
    monitorGroup.add(standBase);

    const standNeck = new THREE.Mesh(
      createSculptedBox(0.11, 0.78, 0.09, 0.02, 0.008),
      metalMat
    );
    standNeck.position.set(0, 0.4, -0.08);
    monitorGroup.add(standNeck);

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0d1017,
      roughness: 0.3,
      metalness: 0.65,
    });
    const monitorBody = new THREE.Mesh(
      createSculptedBox(2.46, 1.24, 0.07, 0.05, 0.015),
      bezelMat
    );
    monitorBody.position.set(0, 1.09, 0);
    monitorBody.castShadow = true;
    monitorBody.userData = { kind: 'hotspot', chapter: 'projects' as ChapterId };
    monitorGroup.add(monitorBody);

    const monCanvas = document.createElement('canvas');
    monCanvas.width = 1024;
    monCanvas.height = 512;
    const monCtx = monCanvas.getContext('2d');
    if (monCtx) {
      const startProject =
        PROJECTS_DATA.find((p) => p.id === selectedProjectIdRef.current) ??
        PROJECTS_DATA[0];
      drawUltrawideMonitorScreen(monCtx, startProject);
    }
    const monTex = new THREE.CanvasTexture(monCanvas);
    monTex.anisotropy = 4;
    monitorCanvasRef.current = { canvas: monCanvas, ctx: monCtx!, texture: monTex };

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.34, 1.13),
      new THREE.MeshBasicMaterial({ map: monTex })
    );
    screenMesh.position.set(0, 1.09, 0.037);
    screenMesh.userData = { kind: 'hotspot', chapter: 'projects' as ChapterId };
    monitorGroup.add(screenMesh);

    // 3. Portrait Secondary C++20 Monitor
    const portraitGroup = new THREE.Group();
    portraitGroup.position.set(-1.78, 1.08, -0.32);
    portraitGroup.rotation.y = 0.38;
    studioGroup.add(portraitGroup);

    const portraitBody = new THREE.Mesh(
      createSculptedBox(0.84, 1.42, 0.06, 0.04, 0.012),
      bezelMat
    );
    portraitBody.castShadow = true;
    portraitBody.userData = { kind: 'hotspot', chapter: 'contact' as ChapterId };
    portraitGroup.add(portraitBody);

    const portraitScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.32),
      new THREE.MeshBasicMaterial({ map: makePortraitMonitorTexture() })
    );
    portraitScreen.position.z = 0.032;
    portraitScreen.userData = { kind: 'hotspot', chapter: 'contact' as ChapterId };
    portraitGroup.add(portraitScreen);

    // 4. Studio Lamp & Ceramic Mug
    const lampGroup = new THREE.Group();
    lampGroup.position.set(1.88, 0.07, -0.68);
    studioGroup.add(lampGroup);

    lampGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 32), metalMat));

    const lampStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.48, 16),
      metalMat
    );
    lampStem.position.y = 0.74;
    lampGroup.add(lampStem);

    const lampArm = new THREE.Mesh(
      createSculptedBox(0.82, 0.035, 0.06, 0.015, 0.006),
      metalMat
    );
    lampArm.position.set(-0.34, 1.48, 0.14);
    lampArm.rotation.y = -0.35;
    lampGroup.add(lampArm);

    const lampLed = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.035),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide })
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
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.1 })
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
      new THREE.MeshStandardMaterial({ color: 0x181d2a, roughness: 0.32, metalness: 0.78 })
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

    const interactables: THREE.Object3D[] = [
      monitorBody,
      screenMesh,
      portraitBody,
      portraitScreen,
    ];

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

    PROJECTS_DATA.forEach((proj, idx) => {
      const mGroup = new THREE.Group();
      const mx = -1.62 + idx * 0.46;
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

      const tileMesh = new THREE.Mesh(
        createSculptedBox(0.38, 0.22, 0.04, 0.03, 0.008),
        borderMat
      );
      tileMesh.userData = { kind: 'projectTile', projectId: proj.id };
      mGroup.add(tileMesh);

      const tileLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.18),
        new THREE.MeshBasicMaterial({ map: makeProjectTileTexture(proj) })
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
              PROJECTS_DATA.find((p) => p.id === selectedProjectIdRef.current) ||
              PROJECTS_DATA[0];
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
        })
        .catch(() => {
          /* fall back to the system fonts already baked into the textures */
        });
    }

    // 7. Compute Server Monolith & Live 3D Dijkstra Graph
    const serverTower = new THREE.Mesh(
      createSculptedBox(0.58, 1.55, 0.58, 0.06, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x0e131f, roughness: 0.32, metalness: 0.75 })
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
    const nodeSphereGeo = new THREE.IcosahedronGeometry(0.085, 2);
    const nodePositions = GRAPH_3D_NODES.map(
      (p) => new THREE.Vector3(p.x, p.y, p.z)
    );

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
    const moteCount = 260;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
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
    const pointerNdc = new THREE.Vector2(-99, -99);
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
    let pointerDownPos = { x: 0, y: 0 };
    let pointerInside = false;

    const setPointerFromEvent = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    // Hover raycasts only run while the pointer is actually over the canvas,
    // so cards and modals never pay for a pick they cannot act on.
    const onPointerMove = (e: PointerEvent) => {
      pointerInside = true;
      setPointerFromEvent(e.clientX, e.clientY);
      parallax.tx = pointerNdc.x;
      parallax.ty = pointerNdc.y;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);

      for (let i = 0; i < keyEntries.length; i++) {
        keyEntries[i].targetPress = 0;
      }

      if (hits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        const data = hits[0].object.userData;
        if (data.kind === 'keycap' && typeof data.skillIndex === 'number') {
          keyEntries[data.skillIndex].targetPress = 0.032;
        }
      } else {
        renderer.domElement.style.cursor = freeOrbitRef.current ? 'grab' : 'default';
      }
    };

    const onPointerLeave = () => {
      pointerInside = false;
      renderer.domElement.style.cursor = 'default';
      for (let i = 0; i < keyEntries.length; i++) {
        keyEntries[i].targetPress = 0;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onCanvasClick = (e: MouseEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 7) {
        return;
      }

      setPointerFromEvent(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length === 0) return;

      const data = hits[0].object.userData;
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
        const targetNode = data.nodeIndex === 0 ? DEFAULT_ALGO_TARGET : data.nodeIndex;
        const solved = solveShortestPath3D(targetNode);
        algoStateRef.current = {
          targetIdx: targetNode,
          pathOrder: solved.pathOrder,
          waveTime: 0,
        };
        if (soundEnabledRef.current) playMechanicalThock(1.25);
        onAlgoStatsRef.current?.({
          targetNode,
          distance: solved.distance,
          hops: solved.hops,
        });
        if (activeChapterRef.current !== 'algorithms') {
          onNavigateChapterRef.current('algorithms');
        }
      } else if (data.kind === 'hotspot' && data.chapter) {
        onNavigateChapterRef.current(data.chapter);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('click', onCanvasClick);

    const handleResize = () => {
      viewportW = container.clientWidth || window.innerWidth;
      viewportH = container.clientHeight || window.innerHeight;
      const aspect = viewportW / viewportH;
      camera.aspect = aspect;
      // A 40° vertical FOV leaves a ~19° horizontal view on a phone in portrait.
      camera.fov = aspect < 1 ? 52 : 40;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
      renderer.setSize(viewportW, viewportH);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // A lost GPU context must not freeze the scene forever.
    let contextLost = false;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Frame Loop
    const clock = new THREE.Clock();
    const smoothLookAt = new THREE.Vector3().copy(CAMERA_CHAPTERS.hero.target);
    const desiredPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const litFlags = new Uint8Array(GRAPH_3D_NODES.length);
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
      (hs) => new THREE.Vector3(hs.worldPos.x, hs.worldPos.y, hs.worldPos.z)
    );

    let lastHotspotEmit = 0;
    let rafId = 0;
    let lastFrameAt = performance.now();
    let slowFrames = 0;
    let sampledFrames = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (contextLost) return;

      const now = performance.now();
      const rawDelta = now - lastFrameAt;
      lastFrameAt = now;

      // Step the pixel ratio down on machines that cannot hold the frame rate.
      if (rawDelta < 500) {
        sampledFrames++;
        if (rawDelta > 34) slowFrames++;
        if (sampledFrames >= 90) {
          if (slowFrames > 60 && pixelRatio > 1) {
            pixelRatio = Math.max(1, pixelRatio - 0.25);
            renderer.setPixelRatio(pixelRatio);
          }
          sampledFrames = 0;
          slowFrames = 0;
        }
      }

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      parallax.x = THREE.MathUtils.lerp(parallax.x, parallax.tx, delta * 3.5);
      parallax.y = THREE.MathUtils.lerp(parallax.y, parallax.ty, delta * 3.5);

      for (let i = 0; i < keyEntries.length; i++) {
        const k = keyEntries[i];
        k.bounceImpulse = THREE.MathUtils.lerp(k.bounceImpulse, 0, delta * 9.5);
        const goal = Math.max(k.targetPress, k.bounceImpulse);
        k.currentPress = THREE.MathUtils.lerp(k.currentPress, goal, delta * 18);
        k.group.position.y = k.baseY - k.currentPress;
      }

      if (!reduceMotion) {
        for (let i = 0; i < monolithEntries.length; i++) {
          const m = monolithEntries[i];
          m.group.position.y = m.baseY + Math.sin(elapsed * 1.6 + i * 0.9) * 0.025;
        }
        motes.rotation.y = elapsed * 0.012;
      }

      // Live 3D Dijkstra Shortest-Path Wavefront
      const algo = algoStateRef.current;
      algo.waveTime += delta * 2.8;
      const pathArr = algo.pathOrder;
      const activeStep = reduceMotion
        ? pathArr.length
        : Math.floor(algo.waveTime % (pathArr.length + 3));
      const litCount = Math.min(activeStep + 1, pathArr.length);
      litFlags.fill(0);
      for (let i = 0; i < litCount; i++) {
        litFlags[pathArr[i]] = 1;
      }

      for (let idx = 0; idx < graphNodeMeshes.length; idx++) {
        const gn = graphNodeMeshes[idx];
        const isSource = idx === 0;
        const isTarget = idx === algo.targetIdx;
        const isOnPath = litFlags[idx] === 1;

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

        const goalScale = isOnPath ? 1.18 : 1.0;
        const nextScale =
          gn.mesh.scale.x + (goalScale - gn.mesh.scale.x) * Math.min(1, delta * 8);
        gn.mesh.scale.setScalar(nextScale);
      }

      for (let i = 0; i < graphEdgeLines.length; i++) {
        const edge = graphEdgeLines[i];
        const idxA = pathArr.indexOf(edge.a);
        const idxB = pathArr.indexOf(edge.b);
        const isPathEdge =
          idxA !== -1 &&
          idxB !== -1 &&
          Math.abs(idxA - idxB) === 1 &&
          Math.max(idxA, idxB) <= activeStep;

        edge.mat.color.setHex(isPathEdge ? 0x38bdf8 : 0x334155);
        edge.mat.opacity = isPathEdge ? 0.95 : 0.32;
      }

      if (freeOrbitRef.current) {
        controls.update();
      } else {
        const chapterCfg = CAMERA_CHAPTERS[activeChapterRef.current];
        const isMobile = viewportW < 900;

        desiredPos.copy(chapterCfg.pos);
        desiredTarget.copy(chapterCfg.target);

        if (isMobile) {
          desiredPos.x = chapterCfg.target.x * 0.7;
          desiredPos.y += 0.55;
          desiredPos.z += 1.15;
        }

        if (!reduceMotion && pointerInside) {
          desiredPos.x += parallax.x * 0.14;
          desiredPos.y += parallax.y * 0.09;
        }

        const posAlpha = reduceMotion ? 1 : 1 - Math.exp(-delta * 3.4);
        const lookAlpha = reduceMotion ? 1 : 1 - Math.exp(-delta * 4.0);
        camera.position.lerp(desiredPos, posAlpha);
        smoothLookAt.lerp(desiredTarget, lookAlpha);
        camera.lookAt(smoothLookAt);
        controls.target.copy(smoothLookAt);
      }

      renderer.render(scene, camera);

      if (now - lastHotspotEmit > 45) {
        lastHotspotEmit = now;
        let changed = false;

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

        if (changed) {
          hotspotStore.publish(hotspots);
        }
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();

      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const materials = Array.isArray(material) ? material : material ? [material] : [];
        materials.forEach((mat) => {
          (mat as THREE.MeshBasicMaterial).map?.dispose();
          mat.dispose();
        });
      });
      renderer.dispose();

      controlsRef.current = null;
      monitorCanvasRef.current = null;
      keycapEntriesRef.current = [];
      monolithMatsRef.current = [];

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        className="fixed inset-0 z-0 no-print"
        style={{
          background:
            'radial-gradient(circle at 62% 45%, #0d1b2e 0%, #06070b 62%, #05060a 100%)',
        }}
      >
        <p
          role="status"
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full studio-pill px-4 py-2 font-mono text-[11px] text-slate-400"
        >
          3D studio unavailable (WebGL is off) — every section still works.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 no-print" />
  );
};
