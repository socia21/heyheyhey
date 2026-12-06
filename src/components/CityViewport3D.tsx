import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  DISTRICTS,
  FACTIONS,
  FactionId,
  PROPERTIES,
  PropertyDef,
} from '../data/gameConfig';

export interface SimConvoy {
  uid: string;
  isPlayer: boolean;
  isPremium: boolean;
  faction: FactionId;
  size: number;
  hp: number;
  maxHp: number;
  dps: number;
  speed: number;
  t: number;
}

interface CityViewport3DProps {
  playerFaction: FactionId;
  ownedProperties: Record<string, number>;
  selectedPropertyId: string | null;
  onSelectProperty: (prop: PropertyDef) => void;
  convoys: SimConvoy[];
  followConvoy: boolean;
  shieldLevel: number;
  firepowerLevel: number;
}

const HIGHWAY_POINTS = [
  new THREE.Vector3(0, 0.3, -60),
  new THREE.Vector3(38, 0.3, -60),
  new THREE.Vector3(65, 0.3, -44),
  new THREE.Vector3(70, 0.3, -12),
  new THREE.Vector3(70, 0.3, 22),
  new THREE.Vector3(56, 0.3, 52),
  new THREE.Vector3(24, 0.3, 62),
  new THREE.Vector3(-12, 0.3, 62),
  new THREE.Vector3(-46, 0.3, 54),
  new THREE.Vector3(-68, 0.3, 28),
  new THREE.Vector3(-68, 0.3, -6),
  new THREE.Vector3(-62, 0.3, -38),
  new THREE.Vector3(-36, 0.3, -58),
  new THREE.Vector3(-16, 0.3, -28),
  new THREE.Vector3(0, 0.3, 0),
  new THREE.Vector3(0, 0.3, -32),
];

interface CityBuilding {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  crownColor: string;
}

const CITY_BUILDINGS: CityBuilding[] = (() => {
  const highwayCurve = new THREE.CatmullRomCurve3(HIGHWAY_POINTS, true, 'catmullrom', 0.28);
  const roadSamples = highwayCurve.getSpacedPoints(180);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const isNearClearedZone = (x: number, z: number) => {
    for (const prop of PROPERTIES) {
      if (Math.hypot(x - prop.coords.x, z - prop.coords.z) < 14) return true;
    }
    for (const fac of FACTIONS) {
      if (Math.hypot(x - fac.hqCoords.x, z - fac.hqCoords.z) < 16) return true;
    }
    for (const pt of roadSamples) {
      if (Math.hypot(x - pt.x, z - pt.z) < 9.5) return true;
    }
    return false;
  };
  const crownPalette = ['#06B6D4', '#F59E0B', '#38BDF8', '#94A3B8'];
  const list: CityBuilding[] = [];
  for (let i = 0; i < 95; i++) {
    const x = (rand() - 0.5) * 184;
    const z = (rand() - 0.5) * 184;
    if (isNearClearedZone(x, z)) continue;
    const distCenter = Math.hypot(x, z);
    const h = Math.max(7, 36 - distCenter * 0.25 + rand() * 14);
    const w = 4.2 + rand() * 4.5;
    const d = 4.2 + rand() * 4.5;
    list.push({ x, z, w, d, h, crownColor: crownPalette[i % crownPalette.length] });
  }
  return list;
})();

export const CityViewport3D: React.FC<CityViewport3DProps> = ({
  playerFaction,
  ownedProperties,
  selectedPropertyId,
  onSelectProperty,
  convoys,
  followConvoy,
  shieldLevel,
  firepowerLevel,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvas2dRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  // Default to the hardware-agnostic 2.5D Isometric City engine so the map always renders immediately
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');

  // Refs synced into animation loops
  const convoysRef = useRef<SimConvoy[]>(convoys);
  const ownedPropsRef = useRef<Record<string, number>>(ownedProperties);
  const playerFactionRef = useRef<FactionId>(playerFaction);
  const selectedPropRef = useRef<string | null>(selectedPropertyId);
  const followConvoyRef = useRef<boolean>(followConvoy);
  const shieldLevelRef = useRef<number>(shieldLevel);
  const firepowerLevelRef = useRef<number>(firepowerLevel);
  const onSelectPropertyRef = useRef(onSelectProperty);

  useEffect(() => {
    convoysRef.current = convoys;
  }, [convoys]);

  useEffect(() => {
    ownedPropsRef.current = ownedProperties;
  }, [ownedProperties]);

  useEffect(() => {
    playerFactionRef.current = playerFaction;
  }, [playerFaction]);

  useEffect(() => {
    selectedPropRef.current = selectedPropertyId;
  }, [selectedPropertyId]);

  useEffect(() => {
    followConvoyRef.current = followConvoy;
  }, [followConvoy]);

  useEffect(() => {
    shieldLevelRef.current = shieldLevel;
    firepowerLevelRef.current = firepowerLevel;
  }, [shieldLevel, firepowerLevel]);

  useEffect(() => {
    onSelectPropertyRef.current = onSelectProperty;
  }, [onSelectProperty]);

  // 3D WebGL Renderer (available via toggle; uses Lambert materials for broad compatibility)
  useEffect(() => {
    if (viewMode !== '3d' || webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'default',
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglFailed(true);
      setViewMode('2d');
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
      setViewMode('2d');
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const initW = Math.max(container.clientWidth, 400);
    const initH = Math.max(container.clientHeight, 400);
    renderer.setSize(initW, initH, false);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);

    const camera = new THREE.PerspectiveCamera(50, initW / initH, 0.5, 700);
    camera.position.set(0, 88, 108);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 24;
    controls.maxDistance = 190;

    scene.add(new THREE.AmbientLight(0xdbeafe, 1.1));
    scene.add(new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.2));
    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.8);
    keyLight.position.set(70, 120, 60);
    scene.add(keyLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshLambertMaterial({ color: 0x0f172a })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const grid = new THREE.GridHelper(220, 44, 0x253552, 0x162033);
    grid.position.y = 0.04;
    scene.add(grid);

    const highwayCurve = new THREE.CatmullRomCurve3(HIGHWAY_POINTS, true, 'catmullrom', 0.28);
    const roadSamples = highwayCurve.getSpacedPoints(240);
    const roadGroup = new THREE.Group();
    scene.add(roadGroup);

    const roadMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const laneLineMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    for (let i = 0; i < roadSamples.length - 1; i++) {
      const p1 = roadSamples[i];
      const p2 = roadSamples[i + 1];
      const segLen = p1.distanceTo(p2);
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

      const seg = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, segLen + 0.6), roadMat);
      seg.position.copy(mid);
      seg.lookAt(p2);
      roadGroup.add(seg);

      if (i % 2 === 0) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, segLen * 0.65), laneLineMat);
        line.position.copy(mid);
        line.lookAt(p2);
        roadGroup.add(line);
      }
    }

    const towerMatBase = new THREE.MeshLambertMaterial({ color: 0x243656 });
    for (const b of CITY_BUILDINGS) {
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), towerMatBase);
      bldg.position.set(b.x, b.h / 2, b.z);
      scene.add(bldg);

      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.2, 0.6, b.d + 0.2),
        new THREE.MeshBasicMaterial({ color: b.crownColor })
      );
      crown.position.set(b.x, b.h - 0.8, b.z);
      scene.add(crown);
    }

    FACTIONS.forEach((f) => {
      const hqColor = new THREE.Color(f.color);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(13, 1.2, 13),
        new THREE.MeshLambertMaterial({ color: 0x162033 })
      );
      base.position.set(f.hqCoords.x, 0.6, f.hqCoords.z);
      scene.add(base);

      const citadel = new THREE.Mesh(
        new THREE.BoxGeometry(7, 13, 7),
        new THREE.MeshLambertMaterial({ color: 0x253552 })
      );
      citadel.position.set(f.hqCoords.x, 7, f.hqCoords.z);
      scene.add(citadel);

      const beacon = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 1.0, 7.6),
        new THREE.MeshBasicMaterial({ color: hqColor })
      );
      beacon.position.set(f.hqCoords.x, 13.8, f.hqCoords.z);
      scene.add(beacon);
    });

    interface PropVisual {
      def: PropertyDef;
      trimMat: THREE.MeshBasicMaterial;
      tower: THREE.Mesh;
      crownMat: THREE.MeshBasicMaterial;
      turret: THREE.Mesh;
      ring: THREE.Mesh;
    }

    const propertyVisuals: PropVisual[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    PROPERTIES.forEach((prop) => {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(prop.footprint.w * 0.82, 0.5, prop.footprint.d * 0.82),
        new THREE.MeshLambertMaterial({ color: 0x2a3b58 })
      );
      pad.position.set(prop.coords.x, 0.25, prop.coords.z);
      pad.userData = { propertyId: prop.id };
      scene.add(pad);
      clickableMeshes.push(pad);

      const trimMat = new THREE.MeshBasicMaterial({ color: 0x64748b });
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(prop.footprint.w * 0.88, 0.25, prop.footprint.d * 0.88),
        trimMat
      );
      trim.position.set(prop.coords.x, 0.14, prop.coords.z);
      scene.add(trim);

      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(prop.footprint.w * 0.52, 1, prop.footprint.d * 0.52),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      tower.position.set(prop.coords.x, 0.5, prop.coords.z);
      tower.visible = false;
      tower.userData = { propertyId: prop.id };
      scene.add(tower);
      clickableMeshes.push(tower);

      const crownMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(prop.footprint.w * 0.56, 0.55, prop.footprint.d * 0.56),
        crownMat
      );
      crown.position.set(0, 0.45, 0);
      tower.add(crown);

      const turret = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.1, 2.8),
        new THREE.MeshLambertMaterial({ color: 0x0f172a })
      );
      turret.position.set(0, 0.9, 0);
      turret.visible = false;
      tower.add(turret);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(prop.footprint.w * 0.56, prop.footprint.w * 0.65, 32),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(prop.coords.x, 0.36, prop.coords.z);
      ring.visible = false;
      scene.add(ring);

      propertyVisuals.push({ def: prop, trimMat, tower, crownMat, turret, ring });
    });

    const convoyMeshes = new Map<string, THREE.Group>();
    const lasersGroup = new THREE.Group();
    scene.add(lasersGroup);

    const buildConvoyGroup = (c: SimConvoy): THREE.Group => {
      const grp = new THREE.Group();
      const factionColor = new THREE.Color(
        FACTIONS.find((f) => f.id === c.faction)?.color ?? '#06B6D4'
      );

      for (let i = 0; i < c.size; i++) {
        const unitGrp = new THREE.Group();
        const isHeavy = i >= 3;
        const scaleW = isHeavy ? 2.1 : 1.55;
        const scaleH = isHeavy ? 1.5 : 1.15;
        const scaleL = isHeavy ? 4.2 : 3.1;

        const chassis = new THREE.Mesh(
          new THREE.BoxGeometry(scaleW, scaleH, scaleL),
          new THREE.MeshLambertMaterial({
            color: c.isPremium ? 0xfacc15 : 0x334155,
          })
        );
        chassis.position.y = scaleH / 2 + 0.35;
        unitGrp.add(chassis);

        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(scaleW + 0.14, 0.28, scaleL * 0.85),
          new THREE.MeshBasicMaterial({ color: factionColor })
        );
        strip.position.y = scaleH * 0.75 + 0.35;
        unitGrp.add(strip);

        if (i >= 2) {
          const turret = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.55, 1.5),
            new THREE.MeshLambertMaterial({ color: 0x0f172a })
          );
          turret.position.y = scaleH + 0.55;
          unitGrp.add(turret);
        }

        if (c.isPlayer && shieldLevelRef.current >= 2) {
          const shield = new THREE.Mesh(
            new THREE.SphereGeometry(scaleL * 0.62, 16, 12),
            new THREE.MeshBasicMaterial({
              color: factionColor,
              transparent: true,
              opacity: 0.18,
              wireframe: true,
            })
          );
          shield.position.y = scaleH * 0.6 + 0.35;
          unitGrp.add(shield);
        }

        grp.add(unitGrp);
      }
      return grp;
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const propId = hits[0].object.userData?.propertyId;
        const found = PROPERTIES.find((p) => p.id === propId);
        if (found) onSelectPropertyRef.current(found);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', onResize);

    let animId = 0;
    let frameCount = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const owned = ownedPropsRef.current;
      const pFacColor = new THREE.Color(
        FACTIONS.find((f) => f.id === playerFactionRef.current)?.color ?? '#06B6D4'
      );

      for (const pv of propertyVisuals) {
        const lv = owned[pv.def.id] || 0;
        pv.ring.visible = selectedPropRef.current === pv.def.id;
        if (lv > 0) {
          pv.trimMat.color.copy(pFacColor);
          pv.crownMat.color.copy(pFacColor);
          pv.tower.visible = true;
          const targetH = 3.5 + lv * 3.4;
          pv.tower.scale.y = targetH;
          pv.tower.position.y = targetH / 2 + 0.5;
          pv.turret.visible = lv >= 3;
          if (lv >= 3) pv.turret.rotation.y = elapsed * 1.1;
        } else {
          pv.trimMat.color.setHex(0x475569);
          pv.tower.visible = false;
        }
      }

      const activeList = convoysRef.current;
      const activeIds = new Set(activeList.map((c) => c.uid));
      for (const [uid, grp] of convoyMeshes.entries()) {
        if (!activeIds.has(uid)) {
          scene.remove(grp);
          convoyMeshes.delete(uid);
        }
      }

      let playerLeadPos: THREE.Vector3 | null = null;
      for (const c of activeList) {
        let grp = convoyMeshes.get(c.uid);
        if (!grp || grp.children.length !== c.size) {
          if (grp) scene.remove(grp);
          grp = buildConvoyGroup(c);
          scene.add(grp);
          convoyMeshes.set(c.uid, grp);
        }
        grp.children.forEach((unitObj, uIdx) => {
          const tUnit = ((c.t - uIdx * 0.013) % 1 + 1) % 1;
          const pos = highwayCurve.getPointAt(tUnit);
          const ahead = highwayCurve.getPointAt((tUnit + 0.005) % 1);
          unitObj.position.copy(pos);
          unitObj.lookAt(ahead);
          if (c.isPlayer && uIdx === 0) playerLeadPos = pos.clone();
        });
      }

      while (lasersGroup.children.length > 0) {
        lasersGroup.remove(lasersGroup.children[0]);
      }
      for (let i = 0; i < activeList.length; i++) {
        for (let j = i + 1; j < activeList.length; j++) {
          const a = activeList[i];
          const b = activeList[j];
          if (a.faction === b.faction) continue;
          const posA = highwayCurve.getPointAt(((a.t % 1) + 1) % 1);
          const posB = highwayCurve.getPointAt(((b.t % 1) + 1) % 1);
          if (posA.distanceTo(posB) < 26 && Math.sin(elapsed * 22 + i) > 0.1) {
            const facColor = FACTIONS.find((f) => f.id === a.faction)?.color ?? '#F59E0B';
            const lineGeo = new THREE.BufferGeometry().setFromPoints([
              posA.clone().add(new THREE.Vector3(0, 2, 0)),
              posB.clone().add(new THREE.Vector3(0, 1.5, 0)),
            ]);
            lasersGroup.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: facColor })));
          }
        }
      }

      if (followConvoyRef.current && playerLeadPos) {
        const targetVec = playerLeadPos as THREE.Vector3;
        controls.target.lerp(targetVec, 0.08);
        const desiredCam = targetVec.clone().add(new THREE.Vector3(24, 24, 28));
        camera.position.lerp(desiredCam, 0.04);
      }

      controls.update();

      try {
        renderer.render(scene, camera);
      } catch {
        setWebglFailed(true);
        setViewMode('2d');
        return;
      }

      frameCount += 1;
      if (frameCount === 5) {
        try {
          const gl = renderer.getContext();
          const w = renderer.domElement.width;
          const h = renderer.domElement.height;
          if (!gl || w < 10 || h < 10) {
            setWebglFailed(true);
            setViewMode('2d');
            return;
          }
          const samples = [
            [0.5, 0.5],
            [0.25, 0.25],
            [0.75, 0.25],
            [0.35, 0.7],
            [0.65, 0.7],
          ];
          const colors = new Set<string>();
          const buf = new Uint8Array(4);
          for (const [fx, fy] of samples) {
            gl.readPixels(Math.floor(w * fx), Math.floor(h * fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
            colors.add(`${buf[0]},${buf[1]},${buf[2]}`);
          }
          if (colors.size <= 1) {
            setWebglFailed(true);
            setViewMode('2d');
            return;
          }
        } catch {
          setWebglFailed(true);
          setViewMode('2d');
          return;
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [viewMode, webglFailed]);

  // 2.5D Isometric HTML5 Canvas City Renderer (pan, zoom, 3D-extruded skyscrapers, directional convoys)
  const show2D = webglFailed || viewMode === '2d';

  useEffect(() => {
    if (!show2D) return;
    const canvas = canvas2dRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const highwayCurve = new THREE.CatmullRomCurve3(HIGHWAY_POINTS, true, 'catmullrom', 0.28);
    const roadSamples = highwayCurve.getSpacedPoints(200);

    // Interactive pan & zoom state for 2.5D map
    let zoom = 1.08;
    let panX = 0;
    let panY = 0;
    let isDragging = false;
    let dragMoved = false;
    let lastMouse = { x: 0, y: 0 };
    let hoveredPropId: string | null = null;

    const project = (x: number, y: number, z: number, cw: number, ch: number) => {
      const baseScale = (Math.min(cw, ch) / 210) * zoom;
      const isoX = (x - z * 0.28) * baseScale + cw * 0.5 + panX;
      const isoY = (z * 0.72 + x * 0.16 - y * 1.15) * baseScale + ch * 0.54 + panY;
      return { sx: isoX, sy: isoY, scale: baseScale };
    };

    const drawExtrudedBox = (
      x: number,
      z: number,
      w: number,
      d: number,
      h: number,
      cw: number,
      ch: number,
      colors: { roof: string; front: string; side: string; crown?: string }
    ) => {
      const hw = w / 2;
      const hd = d / 2;
      const bFL = project(x - hw, 0, z + hd, cw, ch);
      const bFR = project(x + hw, 0, z + hd, cw, ch);
      const bBR = project(x + hw, 0, z - hd, cw, ch);

      const tFL = project(x - hw, h, z + hd, cw, ch);
      const tFR = project(x + hw, h, z + hd, cw, ch);
      const tBR = project(x + hw, h, z - hd, cw, ch);
      const tBL = project(x - hw, h, z - hd, cw, ch);

      // Front face (South)
      ctx.fillStyle = colors.front;
      ctx.beginPath();
      ctx.moveTo(bFL.sx, bFL.sy);
      ctx.lineTo(bFR.sx, bFR.sy);
      ctx.lineTo(tFR.sx, tFR.sy);
      ctx.lineTo(tFL.sx, tFL.sy);
      ctx.closePath();
      ctx.fill();

      // Right side face (East)
      ctx.fillStyle = colors.side;
      ctx.beginPath();
      ctx.moveTo(bFR.sx, bFR.sy);
      ctx.lineTo(bBR.sx, bBR.sy);
      ctx.lineTo(tBR.sx, tBR.sy);
      ctx.lineTo(tFR.sx, tFR.sy);
      ctx.closePath();
      ctx.fill();

      // Roof face
      ctx.fillStyle = colors.roof;
      ctx.beginPath();
      ctx.moveTo(tFL.sx, tFL.sy);
      ctx.lineTo(tFR.sx, tFR.sy);
      ctx.lineTo(tBR.sx, tBR.sy);
      ctx.lineTo(tBL.sx, tBL.sy);
      ctx.closePath();
      ctx.fill();

      if (colors.crown) {
        ctx.strokeStyle = colors.crown;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(parent.clientWidth, 320);
      const h = Math.max(parent.clientHeight, 320);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      dragMoved = false;
      lastMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (isDragging) {
        const dx = e.clientX - lastMouse.x;
        const dy = e.clientY - lastMouse.y;
        if (Math.hypot(dx, dy) > 2) dragMoved = true;
        panX += dx;
        panY += dy;
        lastMouse = { x: e.clientX, y: e.clientY };
        return;
      }

      let found: string | null = null;
      let best = 26;
      for (const prop of PROPERTIES) {
        const p = project(prop.coords.x, 1, prop.coords.z, rect.width, rect.height);
        const dist = Math.hypot(mx - p.sx, my - p.sy);
        if (dist < best) {
          best = dist;
          found = prop.id;
        }
      }
      hoveredPropId = found;
      canvas.style.cursor = found ? 'pointer' : 'grab';
    };

    const onMouseUp = (e: MouseEvent) => {
      isDragging = false;
      if (dragMoved) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let closest: PropertyDef | null = null;
      let bestDist = 30;
      for (const prop of PROPERTIES) {
        const { sx, sy } = project(prop.coords.x, 1, prop.coords.z, rect.width, rect.height);
        const d = Math.hypot(mx - sx, my - sy);
        if (d < bestDist) {
          bestDist = d;
          closest = prop;
        }
      }
      if (closest) onSelectPropertyRef.current(closest);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.92 : 1.09;
      zoom = Math.max(0.65, Math.min(2.6, zoom * delta));
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    let rafId = 0;
    const drawFrame = (timeMs: number) => {
      rafId = requestAnimationFrame(drawFrame);
      const cw = canvas.clientWidth || canvas.parentElement?.clientWidth || 800;
      const ch = canvas.clientHeight || canvas.parentElement?.clientHeight || 600;

      // Optional Follow Convoy camera centering
      const active = convoysRef.current;
      if (followConvoyRef.current) {
        const playerConvoy = active.find((c) => c.isPlayer);
        if (playerConvoy) {
          const pt = highwayCurve.getPointAt(((playerConvoy.t % 1) + 1) % 1);
          const baseScale = (Math.min(cw, ch) / 210) * zoom;
          const targetPanX = -(pt.x - pt.z * 0.28) * baseScale;
          const targetPanY = -(pt.z * 0.72 + pt.x * 0.16) * baseScale;
          panX += (targetPanX - panX) * 0.08;
          panY += (targetPanY - panY) * 0.08;
        }
      }

      // 1. Deep Atmospheric Metro Backdrop
      const bgGrad = ctx.createRadialGradient(cw * 0.5, ch * 0.48, 30, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.7);
      bgGrad.addColorStop(0, '#101A2E');
      bgGrad.addColorStop(1, '#070B12');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cw, ch);

      // 2. City Foundation Slab & Tactical Grid
      const c1 = project(-102, 0, -102, cw, ch);
      const c2 = project(102, 0, -102, cw, ch);
      const c3 = project(102, 0, 102, cw, ch);
      const c4 = project(-102, 0, 102, cw, ch);
      ctx.fillStyle = '#0D1526';
      ctx.beginPath();
      ctx.moveTo(c1.sx, c1.sy);
      ctx.lineTo(c2.sx, c2.sy);
      ctx.lineTo(c3.sx, c3.sy);
      ctx.lineTo(c4.sx, c4.sy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
      ctx.lineWidth = 1;
      for (let g = -90; g <= 90; g += 18) {
        const a = project(g, 0, -96, cw, ch);
        const b = project(g, 0, 96, cw, ch);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();

        const c = project(-96, 0, g, cw, ch);
        const d = project(96, 0, g, cw, ch);
        ctx.beginPath();
        ctx.moveTo(c.sx, c.sy);
        ctx.lineTo(d.sx, d.sy);
        ctx.stroke();
      }

      // 3. District Plazas
      for (const d of DISTRICTS) {
        const p = project(d.center.x, 0, d.center.z, cw, ch);
        ctx.fillStyle = 'rgba(30, 41, 59, 0.42)';
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, d.radius * p.scale, d.radius * 0.65 * p.scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
        ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.name.toUpperCase(), p.sx, p.sy + d.radius * 0.56 * p.scale);
      }

      // 4. Arterial Highway Loop
      ctx.beginPath();
      roadSamples.forEach((pt, idx) => {
        const p = project(pt.x, 0, pt.z, cw, ch);
        if (idx === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.closePath();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(12, 18 * zoom);
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#253552';
      ctx.lineWidth = Math.max(9, 13 * zoom);
      ctx.stroke();

      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 7]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 5. Depth-Sorted 3D Isometric Skyscrapers
      const sortedBldgs = [...CITY_BUILDINGS].sort((a, b) => a.z + a.x * 0.22 - (b.z + b.x * 0.22));
      for (const b of sortedBldgs) {
        drawExtrudedBox(b.x, b.z, b.w, b.d, b.h * 0.52, cw, ch, {
          roof: '#273A5C',
          front: '#1A2742',
          side: '#131D33',
          crown: b.crownColor,
        });
      }

      // 6. 3 Faction Citadels
      for (const f of FACTIONS) {
        drawExtrudedBox(f.hqCoords.x, f.hqCoords.z, 12, 12, 1.5, cw, ch, {
          roof: '#1E293B',
          front: '#141D2E',
          side: '#0F172A',
          crown: f.color,
        });
        drawExtrudedBox(f.hqCoords.x, f.hqCoords.z, 7, 7, 11, cw, ch, {
          roof: f.color,
          front: '#243554',
          side: '#18243D',
          crown: f.color,
        });
        const labelPt = project(f.hqCoords.x, 14, f.hqCoords.z, cw, ch);
        ctx.fillStyle = f.color;
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${f.shortName} HQ`, labelPt.sx, labelPt.sy - 4);
      }

      // 7. 12 Interactive Purchasable Property Plots
      const owned = ownedPropsRef.current;
      const pFacColor = FACTIONS.find((f) => f.id === playerFactionRef.current)?.color ?? '#06B6D4';
      const sortedProps = [...PROPERTIES].sort(
        (a, b) => a.coords.z + a.coords.x * 0.22 - (b.coords.z + b.coords.x * 0.22)
      );

      for (const prop of sortedProps) {
        const lv = owned[prop.id] || 0;
        const isSel = selectedPropRef.current === prop.id;
        const isHover = hoveredPropId === prop.id;

        drawExtrudedBox(prop.coords.x, prop.coords.z, prop.footprint.w * 0.65, prop.footprint.d * 0.65, 1.1, cw, ch, {
          roof: lv > 0 ? '#1C3657' : '#26344E',
          front: '#162136',
          side: '#101829',
          crown: isSel ? '#F59E0B' : isHover ? '#FFFFFF' : lv > 0 ? pFacColor : '#64748B',
        });

        if (lv > 0) {
          const towerH = 3.2 + lv * 2.6;
          drawExtrudedBox(prop.coords.x, prop.coords.z, prop.footprint.w * 0.36, prop.footprint.d * 0.36, towerH, cw, ch, {
            roof: pFacColor,
            front: '#1E3A5F',
            side: '#152A47',
            crown: pFacColor,
          });
        }

        const p = project(prop.coords.x, lv > 0 ? 4 + lv * 2.6 : 2, prop.coords.z, cw, ch);
        if (isSel || isHover) {
          ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
          const tag = `${prop.name} (${lv > 0 ? `Lv ${lv}` : 'Buy'})`;
          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          const tw = ctx.measureText(tag).width + 12;
          ctx.fillRect(p.sx - tw / 2, p.sy - 24, tw, 17);
          ctx.strokeStyle = isSel ? '#F59E0B' : '#94A3B8';
          ctx.lineWidth = 1;
          ctx.strokeRect(p.sx - tw / 2, p.sy - 24, tw, 17);
          ctx.fillStyle = '#F8FAFC';
          ctx.textAlign = 'center';
          ctx.fillText(tag, p.sx, p.sy - 12);
        } else {
          ctx.fillStyle = lv > 0 ? '#F8FAFC' : '#CBD5E1';
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lv > 0 ? `Lv${lv}` : '$', p.sx, p.sy - 3);
        }
      }

      // 8. Directional Multi-Vehicle Convoys
      for (const c of active) {
        const fColor = c.isPremium
          ? '#FACC15'
          : FACTIONS.find((f) => f.id === c.faction)?.color ?? '#06B6D4';

        for (let u = 0; u < c.size; u++) {
          const tUnit = ((c.t - u * 0.014) % 1 + 1) % 1;
          const pt = highwayCurve.getPointAt(tUnit);
          const ahead = highwayCurve.getPointAt((tUnit + 0.006) % 1);
          const pos = project(pt.x, 1.1, pt.z, cw, ch);
          const posAhead = project(ahead.x, 1.1, ahead.z, cw, ch);
          const angle = Math.atan2(posAhead.sy - pos.sy, posAhead.sx - pos.sx);

          ctx.save();
          ctx.translate(pos.sx, pos.sy);
          ctx.rotate(angle);

          const len = (u === 0 ? 13 : 10) * Math.max(0.85, zoom * 0.9);
          const wid = (u === 0 ? 7 : 5.5) * Math.max(0.85, zoom * 0.9);

          ctx.fillStyle = '#0F172A';
          ctx.fillRect(-len / 2 - 1, -wid / 2 - 1, len + 2, wid + 2);
          ctx.fillStyle = fColor;
          ctx.fillRect(-len / 2, -wid / 2, len, wid);

          // Headlight / lead marker
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(len / 2 - 2.5, -wid * 0.3, 2, wid * 0.6);
          ctx.restore();

          if (c.isPlayer && u === 0 && shieldLevelRef.current >= 2) {
            ctx.strokeStyle = fColor;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(pos.sx, pos.sy, 11 * Math.max(0.9, zoom), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // 9. Skirmish Tracer Beams
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          const a = active[i];
          const b = active[j];
          if (a.faction === b.faction) continue;
          const ptA = highwayCurve.getPointAt(((a.t % 1) + 1) % 1);
          const ptB = highwayCurve.getPointAt(((b.t % 1) + 1) % 1);
          if (ptA.distanceTo(ptB) < 26 && Math.sin(timeMs * 0.024) > 0) {
            const pA = project(ptA.x, 2, ptA.z, cw, ch);
            const pB = project(ptB.x, 2, ptB.z, cw, ch);
            ctx.strokeStyle = FACTIONS.find((f) => f.id === a.faction)?.color ?? '#F59E0B';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(pA.sx, pA.sy);
            ctx.lineTo(pB.sx, pB.sy);
            ctx.stroke();
          }
        }
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [show2D]);

  return (
    <div className="relative w-full h-full min-h-[540px] bg-[#090D16]">
      {!show2D ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <canvas ref={canvas2dRef} className="w-full h-full block" />
      )}

      {!webglFailed && (
        <div className="pointer-events-auto absolute top-20 right-4 flex items-center gap-1 p-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10">
          <button
            onClick={() => setViewMode('2d')}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === '2d' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            2.5D City
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === '3d' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            3D WebGL
          </button>
        </div>
      )}
    </div>
  );
};
