import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CARGO_ZONES,
  CargoZoneDef,
  CONVOY_UNIT_TIERS,
  DISTRICTS,
  FACTIONS,
  FactionId,
  PLAYER_BASE_COORDS,
  PROPERTIES,
  PropertyDef,
  RIVER_SPLINE,
  ROAD_NETWORK_SPLINES,
  ROUNDABOUTS,
  VehicleDef,
  WeaponDef,
} from '../data/gameConfig';
import {
  buildCoastalWaterfront,
  buildCurvedRoadRibbon,
  buildFactionBaseGroup,
  buildFiveCityLandmarks,
  buildHyperVehicleMesh,
  buildInternationalAirport,
  buildMegaMall,
  buildPlayerPersonalBaseGroup,
  buildWalkInPropertyMesh,
  buildWindingRiver,
  createProceduralCityTextures,
  createSkyDome,
  WalkInPropertyVisual,
} from './city3dAssets';

export interface PlayerDriveState {
  x: number;
  z: number;
  heading: number;
  speed: number;
  steerAngle: number;
  pitch: number;
  roll: number;
  braking: boolean;
  drifting: boolean;
  gear: string;
  rpm: number;
  nitroPct: number;
  boostActive: boolean;
  trail: Array<{ x: number; z: number; heading: number }>;
}

export interface RivalPatrol {
  uid: string;
  faction: FactionId;
  x: number;
  z: number;
  heading: number;
  hp: number;
  maxHp: number;
  size: number;
  wpIdx: number;
  progress: number;
}

export interface BulletTracer {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  color: string;
  bornAt: number;
}

interface CityViewport3DProps {
  playerFaction: FactionId;
  ownedProperties: Record<string, number>;
  selectedPropertyId: string | null;
  onSelectProperty: (prop: PropertyDef) => void;
  playerDriveRef: React.MutableRefObject<PlayerDriveState>;
  equippedVehicle: VehicleDef;
  convoySize: number;
  isPremiumConvoy: boolean;
  shieldLevel: number;
  equippedWeapon: WeaponDef;
  rivalsRef: React.MutableRefObject<RivalPatrol[]>;
  tracersRef: React.MutableRefObject<BulletTracer[]>;
  onShootAt: (worldX: number, worldZ: number) => void;
  baseLevel: number;
  inspectMode: boolean;
  onSelectBase?: (target: 'personal' | FactionId) => void;
  followConvoy: boolean;
  activeCargoTarget: CargoZoneDef;
  viewMode: '3d' | '2d';
  onViewModeChange: (mode: '3d' | '2d') => void;
}

const SECONDARY_AVENUES = [-108, -54, 54, 108];

interface CityBuilding {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  crownColor: string;
  archetype: 'glass' | 'artdeco' | 'cylindrical';
}

const PARK_SPOTS = [
  { x: -27, z: 27 },
  { x: 27, z: -81 },
  { x: -81, z: -27 },
  { x: 81, z: 81 },
];

// Precompute sampled centerline points of every curved road & river to prevent any skyscraper overlap
const CLEARED_CORRIDOR_SAMPLES: Array<{ x: number; z: number; r: number }> = (() => {
  const out: Array<{ x: number; z: number; r: number }> = [];
  for (const spl of ROAD_NETWORK_SPLINES) {
    const curve = new THREE.CatmullRomCurve3(
      spl.points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      Boolean(spl.closed)
    );
    const steps = Math.max(24, spl.points.length * 10);
    for (let i = 0; i <= steps; i++) {
      const pt = curve.getPointAt(i / steps);
      out.push({ x: pt.x, z: pt.z, r: spl.width * 0.68 + 6.5 });
    }
  }
  const riverCurve = new THREE.CatmullRomCurve3(RIVER_SPLINE.map((p) => new THREE.Vector3(p.x, 0, p.z)));
  for (let i = 0; i <= 50; i++) {
    const pt = riverCurve.getPointAt(i / 50);
    out.push({ x: pt.x, z: pt.z, r: 15.5 });
  }
  // Iconic 5-city landmark exclusion zones
  out.push(
    { x: 0, z: -68, r: 30 },     // NYC Central Park
    { x: -24, z: 24, r: 14 },    // NYC Flatiron Wedge
    { x: -116, z: -64, r: 18 },  // London Big Ben
    { x: -178, z: -18, r: 22 },  // London Eye
    { x: -96, z: 108, r: 24 },   // Austin Capitol
    { x: 96, z: -138, r: 20 },   // Hong Kong Bank of China
    { x: 174, z: 34, r: 18 },    // Mumbai Terraced Sky Mansion
    { x: 217, z: 22, r: 16 }     // Mumbai Gateway of India
  );
  return out;
})();

const CITY_BUILDINGS: CityBuilding[] = (() => {
  let seed = 8842;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const isCleared = (x: number, z: number) => {
    for (const c of CLEARED_CORRIDOR_SAMPLES) {
      if (Math.hypot(x - c.x, z - c.z) < c.r) return true;
    }
    for (const ave of SECONDARY_AVENUES) {
      if (Math.abs(x - ave) < 10.5 || Math.abs(z - ave) < 10.5) return true;
    }
    for (const rb of ROUNDABOUTS) {
      if (Math.hypot(x - rb.x, z - rb.z) < rb.outerRadius + 7) return true;
    }
    for (const p of PROPERTIES) {
      if (Math.hypot(x - p.coords.x, z - p.coords.z) < 19) return true;
    }
    if (Math.hypot(x - PLAYER_BASE_COORDS.x, z - PLAYER_BASE_COORDS.z) < 24) return true;
    for (const f of FACTIONS) {
      if (Math.hypot(x - f.hqCoords.x, z - f.hqCoords.z) < 25) return true;
    }
    for (const cz of CARGO_ZONES) {
      if (Math.hypot(x - cz.coords.x, z - cz.coords.z) < 15) return true;
    }
    for (const pk of PARK_SPOTS) {
      if (Math.hypot(x - pk.x, z - pk.z) < 17) return true;
    }
    if (z > 175 || x < -202 || x > 192) return true;
    return false;
  };

  const palette = ['#06B6D4', '#F59E0B', '#38BDF8', '#F43F5E', '#10B981'];
  const list: CityBuilding[] = [];
  const blockCenters = [-182, -134, -82, -28, 28, 82, 134, 174];
  let idx = 0;
  for (const bx of blockCenters) {
    for (const bz of blockCenters) {
      for (let sub = 0; sub < 3; sub++) {
        idx += 1;
        const x = bx + (rand() - 0.5) * 34;
        const z = bz + (rand() - 0.5) * 34;
        if (isCleared(x, z)) continue;
        const dist = Math.hypot(x, z);
        const isLondon = x < -45 && z < -10;
        const isHK = x > 40 && z < -20;
        const isAustin = x < -40 && z > 20;
        const isMumbai = x > 70 && z >= -20;

        const baseH = isLondon
          ? 16 + rand() * 18
          : isAustin
          ? 14 + rand() * 26
          : isHK
          ? 34 + rand() * 34
          : isMumbai
          ? 24 + rand() * 32
          : Math.max(20, Math.min(68, 60 - dist * 0.14 + rand() * 18));

        const w = isHK ? 6.6 + rand() * 3.6 : 7.8 + rand() * 5.2;
        const d = isHK ? 6.6 + rand() * 3.6 : 7.8 + rand() * 5.2;
        const archetype: CityBuilding['archetype'] =
          isLondon || isAustin || (isMumbai && x > 145)
            ? 'artdeco'
            : idx % 4 === 0
            ? 'cylindrical'
            : 'glass';
        list.push({ x, z, w, d, h: baseH, crownColor: palette[idx % palette.length], archetype });
      }
    }
  }
  return list;
})();

export const CityViewport3D: React.FC<CityViewport3DProps> = ({
  playerFaction,
  ownedProperties,
  selectedPropertyId,
  onSelectProperty,
  playerDriveRef,
  equippedVehicle,
  convoySize,
  isPremiumConvoy,
  shieldLevel,
  equippedWeapon,
  rivalsRef,
  tracersRef,
  onShootAt,
  baseLevel,
  inspectMode,
  onSelectBase,
  followConvoy,
  activeCargoTarget,
  viewMode,
  onViewModeChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvas2dRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const ownedRef = useRef(ownedProperties);
  const factionRef = useRef(playerFaction);
  const selectedRef = useRef(selectedPropertyId);
  const vehicleRef = useRef(equippedVehicle);
  const convoySizeRef = useRef(convoySize);
  const premiumRef = useRef(isPremiumConvoy);
  const shieldRef = useRef(shieldLevel);
  const weaponRef = useRef(equippedWeapon);
  const baseLevelRef = useRef(baseLevel);
  const inspectRef = useRef(inspectMode);
  const followRef = useRef(followConvoy);
  const cargoRef = useRef(activeCargoTarget);
  const onSelectRef = useRef(onSelectProperty);
  const onSelectBaseRef = useRef(onSelectBase);
  const onShootRef = useRef(onShootAt);

  useEffect(() => { ownedRef.current = ownedProperties; }, [ownedProperties]);
  useEffect(() => { factionRef.current = playerFaction; }, [playerFaction]);
  useEffect(() => { selectedRef.current = selectedPropertyId; }, [selectedPropertyId]);
  useEffect(() => { vehicleRef.current = equippedVehicle; }, [equippedVehicle]);
  useEffect(() => { convoySizeRef.current = convoySize; }, [convoySize]);
  useEffect(() => { premiumRef.current = isPremiumConvoy; }, [isPremiumConvoy]);
  useEffect(() => { shieldRef.current = shieldLevel; }, [shieldLevel]);
  useEffect(() => { weaponRef.current = equippedWeapon; }, [equippedWeapon]);
  useEffect(() => { baseLevelRef.current = baseLevel; }, [baseLevel]);
  useEffect(() => { inspectRef.current = inspectMode; }, [inspectMode]);
  useEffect(() => { followRef.current = followConvoy; }, [followConvoy]);
  useEffect(() => { cargoRef.current = activeCargoTarget; }, [activeCargoTarget]);
  useEffect(() => { onSelectRef.current = onSelectProperty; }, [onSelectProperty]);
  useEffect(() => { onSelectBaseRef.current = onSelectBase; }, [onSelectBase]);
  useEffect(() => { onShootRef.current = onShootAt; }, [onShootAt]);

  // 3D WebGL GTA-Style Coastal Metropolis Engine
  useEffect(() => {
    if (viewMode !== '3d' || webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglFailed(true);
      onViewModeChange('2d');
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
      onViewModeChange('2d');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(container.clientWidth, 400);
    const initH = Math.max(container.clientHeight, 400);
    renderer.setSize(initW, initH, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const horizonColor = new THREE.Color(0x527aa6);
    scene.background = horizonColor;
    scene.fog = new THREE.FogExp2(0x527aa6, 0.00145);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(50, initW / initH, 0.5, 1300);
    camera.position.set(16, 46, 128);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 7;
    controls.maxDistance = 360;

    // Golden-Hour Coastal Sunset SkyDome
    const skyDome = createSkyDome();
    scene.add(skyDome);

    // Warm Sun + Cool Sky Hemisphere + Rim Lighting Rig
    const hemi = new THREE.HemisphereLight(0xbce3ff, 0x3b332b, 1.05);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d4, 2.55);
    sun.position.set(180, 145, 110);
    if (!isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.left = -220;
      sun.shadow.camera.right = 220;
      sun.shadow.camera.top = 220;
      sun.shadow.camera.bottom = -220;
      sun.shadow.camera.far = 520;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.02;
    }
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-140, 80, -140);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralCityTextures(maxAniso);
    const glassTex = textures.glassMap;
    const shadowTex = textures.shadowMap;

    // Extended Distant Horizon Ground Skirt + Main Mainland Pavement Slab
    const horizonGround = new THREE.Mesh(
      new THREE.PlaneGeometry(1400, 1400),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.96, metalness: 0.02 })
    );
    horizonGround.rotation.x = -Math.PI / 2;
    horizonGround.position.y = -0.45;
    scene.add(horizonGround);

    const groundMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.05 });
    const ground = new THREE.Mesh(new THREE.BoxGeometry(530, 0.4, 520), groundMat);
    ground.position.set(-55, -0.2, 52);
    ground.receiveShadow = true;
    scene.add(ground);

    // Coastal Beachfront, Animated Ocean, Causeway Bridge & Marina Yachts
    const waterfront = buildCoastalWaterfront(textures);
    scene.add(waterfront.group);

    // Super Large International Airport Complex (Runways, Curved Terminal, ATC Tower, Hangars, Jets)
    const airport = buildInternationalAirport(textures);
    airport.group.position.set(-40, 0, 245);
    scene.add(airport.group);

    // Vice Crown Mega Mall & Entertainment Complex (Skylight Atrium, Fountain Plaza, Parking Garage)
    const megaMall = buildMegaMall(textures);
    megaMall.position.set(-255, 0, 8);
    scene.add(megaMall);

    // Scenic City Parks
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x246b42, roughness: 0.9, metalness: 0.02 });
    PARK_SPOTS.forEach((pk) => {
      const park = new THREE.Mesh(new THREE.BoxGeometry(20, 0.25, 20), grassMat);
      park.position.set(pk.x, 0.12, pk.z);
      park.receiveShadow = true;
      scene.add(park);
    });

    // Instanced Leafy Park Trees + Coastal & Mall Boulevard Palm Trees
    const treePositions: Array<[number, number]> = [];
    PARK_SPOTS.forEach((pk) => {
      treePositions.push([pk.x - 6, pk.z - 6], [pk.x + 6, pk.z - 6], [pk.x - 6, pk.z + 6], [pk.x + 6, pk.z + 6]);
    });
    const palmPositions: Array<[number, number]> = [];
    for (let pz = -170; pz <= 170; pz += 28) {
      palmPositions.push([209, pz]); // Ocean Drive palm boulevard
    }
    for (let pz = -40; pz <= 50; pz += 22) {
      palmPositions.push([-220, pz]); // Mega Mall palm promenade
    }
    for (let px = -140; px <= 60; px += 35) {
      palmPositions.push([px, 186]); // Airport boulevard palms
    }

    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.28, 0.36, 2.8, 7),
      new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9 }),
      treePositions.length
    );
    const crownInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1.75, 9, 8),
      new THREE.MeshStandardMaterial({ color: 0x2f7d4d, roughness: 0.8 }),
      treePositions.length
    );
    const dummy = new THREE.Object3D();
    treePositions.forEach(([tx, tz], i) => {
      dummy.position.set(tx, 1.4, tz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(tx, 3.2, tz);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i, dummy.matrix);
    });
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    scene.add(trunkInst, crownInst);

    // Coastal Palm Trees (tall slender trunks + tropical fan fronds)
    const palmTrunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.34, 6.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x7c5b43, roughness: 0.9 }),
      palmPositions.length
    );
    const palmFrondInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.6, 1.6, 6),
      new THREE.MeshStandardMaterial({ color: 0x2e8b57, roughness: 0.72 }),
      palmPositions.length
    );
    palmPositions.forEach(([tx, tz], i) => {
      dummy.position.set(tx, 3.1, tz);
      dummy.rotation.set(0, i * 0.7, 0.05);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      palmTrunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx + 0.15, 6.2, tz);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      palmFrondInst.setMatrixAt(i, dummy.matrix);
    });
    palmTrunkInst.computeBoundingSphere();
    palmFrondInst.computeBoundingSphere();
    scene.add(palmTrunkInst, palmFrondInst);

    // Winding Lady Bird / Barton River + 5-City Iconic Landmarks (NYC, London, Austin, HK, Mumbai)
    const riverMesh = buildWindingRiver(RIVER_SPLINE, waterfront.oceanMat);
    scene.add(riverMesh);

    const fiveCity = buildFiveCityLandmarks(textures);
    scene.add(fiveCity.group);

    // Interconnected Organic Curved Boulevards, Orbital Ringway, Coastal Corniche & Cable-Stayed Sea Link
    textures.roadMap.repeat.set(1, 22);
    textures.roadBump.repeat.set(1, 22);
    const roadMat = new THREE.MeshStandardMaterial({
      map: textures.roadMap,
      bumpMap: textures.roadBump,
      bumpScale: 0.06,
      roughness: 0.76,
      metalness: 0.08,
    });
    const intersectionMat = new THREE.MeshStandardMaterial({
      color: 0x202836,
      bumpMap: textures.roadBump,
      bumpScale: 0.04,
      roughness: 0.78,
      metalness: 0.06,
    });
    const walkMat = new THREE.MeshStandardMaterial({
      map: textures.concreteMap,
      color: 0x64748b,
      roughness: 0.85,
      metalness: 0.06,
    });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.2 });

    const activeRoadCurves: THREE.CatmullRomCurve3[] = [];
    for (const spl of ROAD_NETWORK_SPLINES) {
      const builtRoad = buildCurvedRoadRibbon(
        spl.points,
        spl.width,
        Boolean(spl.closed),
        spl.kind === 'bridge',
        textures.roadMap,
        textures.roadBump,
        walkMat,
        stoneMat
      );
      scene.add(builtRoad.group);
      if (spl.kind !== 'highway' || spl.closed) {
        activeRoadCurves.push(builtRoad.curve);
      }
    }

    // Secondary Neighborhood Connector Streets (linking every property & block cleanly onto curved arterials)
    for (const c of SECONDARY_AVENUES) {
      const rEW = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.2, 286), roadMat);
      rEW.rotation.y = Math.PI / 2;
      rEW.position.set(0, 0.1, c);
      rEW.receiveShadow = true;
      scene.add(rEW);

      const rNS = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.2, 286), roadMat);
      rNS.position.set(c, 0.1, 0);
      rNS.receiveShadow = true;
      scene.add(rNS);
    }

    // Raised Neighborhood Block Curbs + Crisp Intersection Pads + 4-Way Crosswalks
    const blockMidCoords = [-135, -81, -27, 27, 81, 135];
    const blockAprons: Array<[number, number]> = [];
    for (const bx of blockMidCoords) {
      for (const bz of blockMidCoords) {
        if (ROUNDABOUTS.some((rb) => Math.hypot(bx - rb.x, bz - rb.z) < rb.outerRadius + 16)) continue;
        if (Math.abs(bx) < 28 && bz < -40 && bz > -95) continue; // Keep Central Park green
        blockAprons.push([bx, bz]);
      }
    }
    const apronInst = new THREE.InstancedMesh(new THREE.BoxGeometry(43.2, 0.2, 43.2), walkMat, blockAprons.length);
    apronInst.receiveShadow = true;
    blockAprons.forEach(([bx, bz], idx) => {
      dummy.position.set(bx, 0.08, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      apronInst.setMatrixAt(idx, dummy.matrix);
    });
    apronInst.computeBoundingSphere();
    scene.add(apronInst);

    const interCoords: Array<[number, number]> = [];
    for (const ix of [-108, -54, 0, 54, 108]) {
      for (const iz of [-108, -54, 0, 54, 108]) {
        if (ROUNDABOUTS.some((rb) => Math.hypot(ix - rb.x, iz - rb.z) < rb.outerRadius + 4)) continue;
        interCoords.push([ix, iz]);
      }
    }
    const interInst = new THREE.InstancedMesh(new THREE.BoxGeometry(9.8, 0.24, 9.8), intersectionMat, interCoords.length);
    interInst.receiveShadow = true;
    interCoords.forEach(([ix, iz], idx) => {
      dummy.position.set(ix, 0.13, iz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      interInst.setMatrixAt(idx, dummy.matrix);
    });
    interInst.computeBoundingSphere();
    scene.add(interInst);

    const stripeCoords: Array<{ x: number; z: number; rotY: number; sx: number; sz: number }> = [];
    for (const [ix, iz] of interCoords) {
      for (const side of [-1, 1]) {
        stripeCoords.push({ x: ix, z: iz + side * 6.4, rotY: 0, sx: 6.8, sz: 0.34 });
        stripeCoords.push({ x: ix + side * 6.4, z: iz, rotY: Math.PI / 2, sx: 6.8, sz: 0.34 });
        for (let k = -2; k <= 2; k++) {
          stripeCoords.push({ x: ix + k * 1.35, z: iz + side * 5.3, rotY: 0, sx: 0.54, sz: 1.65 });
          stripeCoords.push({ x: ix + side * 5.3, z: iz + k * 1.35, rotY: Math.PI / 2, sx: 0.54, sz: 1.65 });
        }
      }
    }
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const stripeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.04, 1), stripeMat, stripeCoords.length);
    stripeCoords.forEach((st, idx) => {
      dummy.position.set(st.x, 0.25, st.z);
      dummy.rotation.set(0, st.rotY, 0);
      dummy.scale.set(st.sx, 1, st.sz);
      dummy.updateMatrix();
      stripeInst.setMatrixAt(idx, dummy.matrix);
    });
    stripeInst.computeBoundingSphere();
    scene.add(stripeInst);

    // Instanced Cantilever Traffic Signals + Curved Boulevard Streetlamps + Hydrants & Benches
    const signalCoords: Array<[number, number]> = interCoords.map(([sx, sz]) => [sx + 5.3, sz + 5.3]);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.3 });
    const sigPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.18, 4.8, 8), poleMat, signalCoords.length);
    const sigArmInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.2, 0.16, 0.16), poleMat, signalCoords.length);
    const sigHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 1.05, 0.36), poleMat, signalCoords.length);
    const sigGreenInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.4),
      new THREE.MeshBasicMaterial({ color: 0x10b981 }),
      signalCoords.length
    );
    signalCoords.forEach(([px, pz], idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(px, 2.5, pz);
      dummy.updateMatrix();
      sigPoleInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(px - 1.5, 4.7, pz);
      dummy.updateMatrix();
      sigArmInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(px - 2.4, 4.35, pz);
      dummy.updateMatrix();
      sigHeadInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(px - 2.4, 4.05, pz);
      dummy.updateMatrix();
      sigGreenInst.setMatrixAt(idx, dummy.matrix);
    });
    sigPoleInst.computeBoundingSphere();
    sigArmInst.computeBoundingSphere();
    sigHeadInst.computeBoundingSphere();
    sigGreenInst.computeBoundingSphere();
    scene.add(sigPoleInst, sigArmInst, sigHeadInst, sigGreenInst);

    const lampSpots: Array<[number, number]> = [];
    for (const spl of activeRoadCurves) {
      const nLamps = 12;
      for (let i = 1; i < nLamps; i++) {
        const u = i / nLamps;
        const p = spl.getPointAt(u);
        const tan = spl.getTangentAt(u);
        const rx = -tan.z;
        const rz = tan.x;
        const rl = Math.hypot(rx, rz) || 1;
        lampSpots.push([p.x + (rx / rl) * 5.6, p.z + (rz / rl) * 5.6]);
      }
    }
    const lampPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 6), poleMat, lampSpots.length);
    const lampBulbInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.85, 0.18, 0.35),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
      lampSpots.length
    );
    lampSpots.forEach(([lx, lz], idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(lx, 2.7, lz);
      dummy.updateMatrix();
      lampPoleInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(lx, 5.3, lz);
      dummy.updateMatrix();
      lampBulbInst.setMatrixAt(idx, dummy.matrix);
    });
    lampPoleInst.computeBoundingSphere();
    lampBulbInst.computeBoundingSphere();
    scene.add(lampPoleInst, lampBulbInst);

    // 5 Grand Multi-Road Roundabouts + Illuminated Center Monuments
    ROUNDABOUTS.forEach((rb) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(rb.innerRadius, rb.outerRadius, 40), roadMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(rb.x, 0.27, rb.z);
      scene.add(ring);

      const island = new THREE.Mesh(new THREE.CylinderGeometry(rb.innerRadius, rb.innerRadius, 0.6, 32), grassMat);
      island.position.set(rb.x, 0.3, rb.z);
      scene.add(island);

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.8, 3.6, 16), stoneMat);
      plinth.position.set(rb.x, 2.1, rb.z);
      scene.add(plinth);

      const glow = new THREE.Mesh(
        new THREE.TorusGeometry(rb.innerRadius * 0.55, 0.24, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      glow.rotation.x = Math.PI / 2;
      glow.position.set(rb.x, 0.72, rb.z);
      scene.add(glow);
    });

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85 });

    // Varied Architectural Skyscrapers (Glass Curtain Wall, Miami Art-Deco Limestone, Cylindrical Towers + Storefronts + Rooftop HVAC & Spires)
    const glassMat = new THREE.MeshPhysicalMaterial({
      map: glassTex,
      roughness: 0.16,
      metalness: 0.58,
      clearcoat: 0.88,
      clearcoatRoughness: 0.1,
    });
    const artDecoMat = new THREE.MeshStandardMaterial({
      map: textures.artDecoMap,
      roughness: 0.55,
      metalness: 0.18,
    });
    const podiumMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, metalness: 0.25 });
    const storefrontGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    const hvacMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.4 });

    for (const b of CITY_BUILDINGS) {
      const podium = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.5, 3.8, b.d + 1.5), podiumMat);
      podium.position.set(b.x, 1.9, b.z);
      podium.castShadow = true;
      scene.add(podium);

      // Ground-floor illuminated shopfront ribbon
      const storefront = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 1.65, 1.3, b.d + 1.65),
        storefrontGlowMat
      );
      storefront.position.set(b.x, 1.35, b.z);
      scene.add(storefront);

      if (b.archetype === 'cylindrical') {
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(b.w * 0.48, b.w * 0.54, b.h - 3.8, 16),
          glassMat
        );
        cyl.position.set(b.x, 3.8 + (b.h - 3.8) / 2, b.z);
        cyl.castShadow = true;
        scene.add(cyl);

        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(b.w * 0.36, b.w * 0.36, 0.65, 16),
          new THREE.MeshBasicMaterial({ color: b.crownColor })
        );
        cap.position.set(b.x, b.h + 1.0, b.z);
        scene.add(cap);
      } else {
        const shaftMat = b.archetype === 'artdeco' ? artDecoMat : glassMat;
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h - 3.8, b.d), shaftMat);
        shaft.position.set(b.x, 3.8 + (b.h - 3.8) / 2, b.z);
        shaft.castShadow = true;
        scene.add(shaft);

        const setback = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.72, 3.4, b.d * 0.72), podiumMat);
        setback.position.set(b.x, b.h + 1.7, b.z);
        scene.add(setback);

        const crown = new THREE.Mesh(
          new THREE.BoxGeometry(b.w * 0.74, 0.55, b.d * 0.74),
          new THREE.MeshBasicMaterial({ color: b.crownColor })
        );
        crown.position.set(b.x, b.h + 3.6, b.z);
        scene.add(crown);

        const hvac = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.32, 1.4, b.d * 0.28), hvacMat);
        hvac.position.set(b.x + b.w * 0.14, b.h + 4.4, b.z);
        scene.add(hvac);

        if (b.h > 34) {
          const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 7.5, 6), steelMat);
          spire.position.set(b.x, b.h + 7.4, b.z);
          scene.add(spire);
        }
      }
    }

    const clickableMeshes: THREE.Object3D[] = [];

    // 3 Fortified Faction Base Compounds
    FACTIONS.forEach((f) => {
      const baseGrp = buildFactionBaseGroup(f, textures);
      baseGrp.position.set(f.hqCoords.x, 0, f.hqCoords.z);
      baseGrp.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.userData = { baseTarget: f.id };
          clickableMeshes.push(obj);
        }
      });
      scene.add(baseGrp);
    });

    // Player Personal Base Compound
    const playerBase = buildPlayerPersonalBaseGroup(textures);
    playerBase.group.position.set(PLAYER_BASE_COORDS.x, 0, PLAYER_BASE_COORDS.z);
    playerBase.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.userData = { baseTarget: 'personal' };
        clickableMeshes.push(obj);
      }
    });
    scene.add(playerBase.group);

    // Cargo Delivery Zones
    const cargoMarkers: Record<string, THREE.Mesh> = {};
    CARGO_ZONES.forEach((cz) => {
      const pad = new THREE.Mesh(
        new THREE.RingGeometry(4.8, 6.8, 28),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(cz.coords.x, 0.42, cz.coords.z);
      scene.add(pad);
      cargoMarkers[cz.id] = pad;
    });

    // Always-Existing 12 Walk-In Buildings with Transparent Glass Lobbies & Furnished Level 1-5 Interiors
    interface PropBuildingVisual {
      def: PropertyDef;
      visual: WalkInPropertyVisual;
    }
    const propVisuals: PropBuildingVisual[] = [];

    PROPERTIES.forEach((prop) => {
      const bw = prop.footprint.w * 0.85;
      const bd = prop.footprint.d * 0.85;
      const bh = prop.footprint.h * 0.65;

      const built = buildWalkInPropertyMesh(bw, bd, bh, textures);
      built.group.position.set(prop.coords.x, 0, prop.coords.z);
      for (const ct of built.clickTargets) {
        ct.userData = { propertyId: prop.id };
        clickableMeshes.push(ct);
      }
      scene.add(built.group);
      propVisuals.push({ def: prop, visual: built });
    });

    // Living City: 40 Walking Citizens + 10 Ambient Traffic Cars
    const walkerData: Array<{
      grp: THREE.Group;
      lLeg: THREE.Mesh;
      rLeg: THREE.Mesh;
      axis: 'x' | 'z';
      fixedCoord: number;
      t: number;
      dir: number;
      speed: number;
    }> = [];
    const shirtPalette = [0x3b82f6, 0xeab308, 0x10b981, 0xef4444, 0xe2e8f0, 0x38bdf8];
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6bfa0, roughness: 0.75 });

    for (let i = 0; i < 40; i++) {
      const pGrp = new THREE.Group();
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.62, 0.26),
        new THREE.MeshStandardMaterial({ color: shirtPalette[i % shirtPalette.length], roughness: 0.8 })
      );
      torso.position.y = 0.95;
      pGrp.add(torso);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), skinMat);
      head.position.y = 1.48;
      pGrp.add(head);

      const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.2), pantsMat);
      lLeg.position.set(-0.12, 0.32, 0);
      pGrp.add(lLeg);
      const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.2), pantsMat);
      rLeg.position.set(0.12, 0.32, 0);
      pGrp.add(rLeg);

      scene.add(pGrp);
      const ave = SECONDARY_AVENUES[i % SECONDARY_AVENUES.length];
      walkerData.push({
        grp: pGrp,
        lLeg,
        rLeg,
        axis: i % 2 === 0 ? 'x' : 'z',
        fixedCoord: ave + (i % 3 === 0 ? -4.2 : 4.2),
        t: ((i * 29) % 240) - 120,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 3.4 + (i % 4) * 0.6,
      });
    }

    // Living 5-City Ambient Traffic (NYC Yellow Cabs, London Red Double-Decker Buses, Mumbai Kaali-Peeli, Cruisers)
    const ambientVehicles: Array<{
      grp: THREE.Group;
      curve: THREE.CatmullRomCurve3;
      u: number;
      speedU: number;
    }> = [];
    const trafficPalette = [
      { col: 0xfacc15, tall: false }, // NYC Yellow Cab
      { col: 0xdc2626, tall: true },  // London Red Double-Decker Bus
      { col: 0x111827, tall: false }, // Mumbai Kaali-Peeli / Sedan
      { col: 0xe2e8f0, tall: false }, // Silver Cruiser
      { col: 0x2563eb, tall: false }, // Sport Coupe
    ];
    for (let i = 0; i < 20; i++) {
      const curve = activeRoadCurves[i % Math.max(1, activeRoadCurves.length)];
      const spec = trafficPalette[i % trafficPalette.length];
      const carGrp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, spec.tall ? 1.55 : 0.62, spec.tall ? 5.2 : 3.8),
        new THREE.MeshPhysicalMaterial({
          color: spec.col,
          metalness: spec.tall ? 0.35 : 0.72,
          roughness: 0.25,
          clearcoat: 1.0,
        })
      );
      body.position.y = spec.tall ? 1.0 : 0.56;
      carGrp.add(body);
      if (!spec.tall) {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 1.85), glassMat);
        cab.position.set(0, 1.04, -0.1);
        carGrp.add(cab);
      }
      scene.add(carGrp);
      ambientVehicles.push({
        grp: carGrp,
        curve,
        u: (i * 0.17) % 1,
        speedU: (14 + (i % 4) * 3) / Math.max(80, curve.getLength()),
      });
    }

    // Player's Showroom-Grade Driveable Fleet (Articulated Front Steering + Suspension Body Roll + Active Brakes/Nitro)
    const playerFleetGroup = new THREE.Group();
    scene.add(playerFleetGroup);
    let playerWheels: THREE.Mesh[] = [];
    let leadChassisPivot: THREE.Group | null = null;
    let leadFrontSteerPivots: THREE.Group[] = [];
    let leadBrakeMaterials: THREE.MeshStandardMaterial[] = [];
    let leadNitroFlames: THREE.Mesh[] = [];
    let playerRotaryBarrels: THREE.Group | null = null;
    let builtFleetKey = '';

    const rebuildPlayerFleet = (
      veh: VehicleDef,
      size: number,
      facId: FactionId,
      isPrem: boolean,
      hasShield: boolean,
      eqWeapon: WeaponDef
    ) => {
      while (playerFleetGroup.children.length > 0) {
        playerFleetGroup.remove(playerFleetGroup.children[0]);
      }
      playerWheels = [];
      leadChassisPivot = null;
      leadFrontSteerPivots = [];
      leadBrakeMaterials = [];
      leadNitroFlames = [];
      playerRotaryBarrels = null;
      const fColor = new THREE.Color(FACTIONS.find((f) => f.id === facId)?.color ?? '#06B6D4');

      const lead = buildHyperVehicleMesh(veh, fColor, isPrem, hasShield, eqWeapon, shadowTex);
      playerWheels.push(...lead.wheels);
      leadChassisPivot = lead.chassisPivot;
      leadFrontSteerPivots = lead.frontSteerPivots;
      leadBrakeMaterials = lead.brakeMaterials;
      leadNitroFlames = lead.nitroFlames;
      playerRotaryBarrels = lead.rotaryBarrels;
      playerFleetGroup.add(lead.group);

      for (let i = 1; i < size; i++) {
        const tier = CONVOY_UNIT_TIERS[i];
        const escortVeh: VehicleDef = {
          ...veh,
          id: `escort_${i}`,
          name: tier.name,
          category: i >= 3 ? 'Military' : 'Normal',
          bodyStyle: i >= 4 ? 'military_mrap' : i === 3 ? 'military_4x4' : 'suv',
          primaryColor: isPrem ? '#D4A520' : '#263248',
          accentColor: fColor.getStyle(),
        };
        const esc = buildHyperVehicleMesh(escortVeh, fColor, isPrem, false, null, shadowTex);
        playerWheels.push(...esc.wheels);
        playerFleetGroup.add(esc.group);
      }

      builtFleetKey = `${veh.id}_${size}_${facId}_${isPrem}_${hasShield}_${eqWeapon.id}`;
    };

    const rivalMeshes = new Map<string, THREE.Group>();
    const tracersGroup = new THREE.Group();
    scene.add(tracersGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let downPos = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => { downPos = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        if (ud?.propertyId) {
          const found = PROPERTIES.find((p) => p.id === ud.propertyId);
          if (found) {
            onSelectRef.current(found);
            return;
          }
        }
        if (ud?.baseTarget && onSelectBaseRef.current) {
          onSelectBaseRef.current(ud.baseTarget as 'personal' | FactionId);
          return;
        }
      }
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
        onShootRef.current(hitPt.x, hitPt.z);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let animId = 0;
    let softwareTimerId = 0;
    let disposed = false;
    let frameCount = 0;
    const clock = new THREE.Clock();
    const _targetVec = new THREE.Vector3();
    const _camVec = new THREE.Vector3();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        softwareTimerId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          softwareTimerId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          softwareTimerId = window.setTimeout(cb, 80);
        }
      };
      softwareTimerId = window.setTimeout(poll, 5);
    };

    const animate = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      // Animate Airport Radar Dish, Rotating London Eye & Coastal Ocean Waves
      airport.radarDish.rotation.y += dt * 1.4;
      fiveCity.londonEyeWheel.rotation.x += dt * 0.18;
      textures.waterBump.offset.x += dt * 0.018;
      textures.waterBump.offset.y += dt * 0.012;

      const owned = ownedRef.current;
      const pFacColor = new THREE.Color(FACTIONS.find((f) => f.id === factionRef.current)?.color ?? '#06B6D4');
      for (const pv of propVisuals) {
        const lv = owned[pv.def.id] || 0;
        const vis = pv.visual;
        vis.ring.visible = selectedRef.current === pv.def.id;
        vis.interiorL1.visible = lv >= 1;
        vis.interiorL2.visible = lv >= 2;
        vis.interiorL3Turret.visible = lv >= 3;
        vis.interiorL4Vault.visible = lv >= 4;
        vis.interiorL5Penthouse.visible = lv >= 5;
        if (lv > 0) {
          vis.trimMat.color.copy(pFacColor);
          vis.facadeMat.color.setHex(0xffffff);
          if (lv >= 3) vis.interiorL3Turret.rotation.y = elapsed * 1.2;
        } else {
          vis.trimMat.color.setHex(0x64748b);
          vis.facadeMat.color.setHex(0x94a3b8);
        }
      }

      for (const [id, mesh] of Object.entries(cargoMarkers)) {
        const isTarget = cargoRef.current.id === id;
        const s = isTarget ? 1.15 + Math.sin(elapsed * 5) * 0.14 : 0.85;
        mesh.scale.set(s, s, 1);
      }

      for (const w of walkerData) {
        w.t += w.speed * w.dir * dt;
        if (w.t > 130) { w.t = 130; w.dir = -1; }
        if (w.t < -130) { w.t = -130; w.dir = 1; }
        const wx = w.axis === 'x' ? w.t : w.fixedCoord;
        const wz = w.axis === 'z' ? w.t : w.fixedCoord;
        w.grp.position.set(wx, 0.2, wz);
        w.grp.rotation.y = w.axis === 'x' ? (w.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (w.dir > 0 ? 0 : Math.PI);
        const swing = Math.sin(elapsed * 9 + w.t) * 0.45;
        w.lLeg.rotation.x = swing;
        w.rLeg.rotation.x = -swing;
      }

      for (const c of ambientVehicles) {
        c.u = (c.u + c.speedU * dt) % 1;
        const pt = c.curve.getPointAt(c.u);
        const tan = c.curve.getTangentAt(c.u);
        c.grp.position.set(pt.x, pt.y + 0.04, pt.z);
        c.grp.rotation.y = Math.atan2(tan.x, tan.z);
      }

      const pBaseLv = baseLevelRef.current;
      playerBase.tier2Group.visible = pBaseLv >= 2;
      playerBase.tier3Turrets.forEach((t, ti) => {
        t.visible = pBaseLv >= 3;
        if (pBaseLv >= 3) t.rotation.y = Math.sin(elapsed * 0.9 + ti) * 0.8;
      });
      playerBase.tier4Group.visible = pBaseLv >= 4;
      playerBase.tier5Crown.visible = pBaseLv >= 5;

      const key = `${vehicleRef.current.id}_${convoySizeRef.current}_${factionRef.current}_${premiumRef.current}_${shieldRef.current >= 2}_${weaponRef.current.id}`;
      if (key !== builtFleetKey) {
        rebuildPlayerFleet(
          vehicleRef.current,
          convoySizeRef.current,
          factionRef.current,
          premiumRef.current,
          shieldRef.current >= 2,
          weaponRef.current
        );
      }

      const pd = playerDriveRef.current;
      playerFleetGroup.children.forEach((unitObj, idx) => {
        if (idx === 0) {
          unitObj.position.set(pd.x, 0.28, pd.z);
          unitObj.rotation.y = pd.heading;
        } else {
          const trailIdx = Math.min(pd.trail.length - 1, idx * 8);
          const pt = pd.trail[trailIdx] ?? { x: pd.x, z: pd.z, heading: pd.heading };
          unitObj.position.set(pt.x, 0.28, pt.z);
          unitObj.rotation.y = pt.heading;
        }
      });

      if (leadChassisPivot) {
        leadChassisPivot.rotation.x = pd.pitch;
        leadChassisPivot.rotation.z = pd.roll;
      }
      for (const sp of leadFrontSteerPivots) {
        sp.rotation.y = pd.steerAngle;
      }
      for (const bm of leadBrakeMaterials) {
        bm.emissiveIntensity = pd.braking ? 3.2 : 0.85;
      }
      for (const flame of leadNitroFlames) {
        flame.visible = pd.boostActive;
        if (pd.boostActive) {
          flame.scale.set(1, 0.8 + Math.sin(elapsed * 42) * 0.3, 1);
        }
      }

      for (const wh of playerWheels) {
        wh.rotation.x += pd.speed * dt * 1.4;
      }

      const nowMs = performance.now();
      const firingRecent = tracersRef.current.some((tr) => nowMs - tr.bornAt < 550);
      if (playerRotaryBarrels) {
        playerRotaryBarrels.rotation.z += dt * (firingRecent ? 26 : 1.2);
      }

      const rList = rivalsRef.current;
      const activeIds = new Set(rList.map((r) => r.uid));
      for (const [uid, grp] of rivalMeshes.entries()) {
        if (!activeIds.has(uid)) {
          scene.remove(grp);
          rivalMeshes.delete(uid);
        }
      }
      for (const r of rList) {
        let grp = rivalMeshes.get(r.uid);
        if (!grp) {
          const rc = new THREE.Color(FACTIONS.find((f) => f.id === r.faction)?.color ?? '#EF4444');
          const built = buildHyperVehicleMesh(
            {
              ...vehicleRef.current,
              id: `rival_${r.uid}`,
              category: 'Military',
              bodyStyle: 'military_4x4',
              primaryColor: '#1f2937',
              accentColor: rc.getStyle(),
            },
            rc,
            false,
            false,
            null,
            shadowTex
          );
          grp = built.group;
          scene.add(grp);
          rivalMeshes.set(r.uid, grp);
        }
        grp.position.set(r.x, 0.28, r.z);
        grp.rotation.y = r.heading;
      }

      while (tracersGroup.children.length > 0) tracersGroup.remove(tracersGroup.children[0]);
      for (const tr of tracersRef.current) {
        if (nowMs - tr.bornAt > 240) continue;
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(tr.x1, 1.4, tr.z1),
          new THREE.Vector3(tr.x2, 1.3, tr.z2),
        ]);
        tracersGroup.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: tr.color })));
      }

      if (inspectRef.current) {
        _targetVec.set(pd.x, 1.1, pd.z);
        controls.target.lerp(_targetVec, 1 - Math.exp(-10 * dt));
        const orbitAngle = pd.heading + elapsed * 0.42;
        _camVec.set(pd.x + Math.sin(orbitAngle) * 10.2, 3.2, pd.z + Math.cos(orbitAngle) * 10.2);
        camera.position.lerp(_camVec, 1 - Math.exp(-6 * dt));
      } else if (followRef.current) {
        _targetVec.set(pd.x, 1.2, pd.z);
        controls.target.lerp(_targetVec, 1 - Math.exp(-8 * dt));
        _camVec.set(pd.x - Math.sin(pd.heading) * 23, 14.5, pd.z - Math.cos(pd.heading) * 23);
        camera.position.lerp(_camVec, 1 - Math.exp(-5 * dt));
      }
      controls.update();

      try {
        renderer.render(scene, camera);
      } catch {
        setWebglFailed(true);
        onViewModeChange('2d');
        return;
      }

      frameCount += 1;
      if (frameCount === 5) {
        try {
          const gl = renderer.getContext();
          const w = renderer.domElement.width;
          const h = renderer.domElement.height;
          const buf = new Uint8Array(4);
          const cols = new Set<string>();
          for (const [fx, fy] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.35, 0.7], [0.65, 0.7]]) {
            gl.readPixels(Math.floor(w * fx), Math.floor(h * fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
            cols.add(`${buf[0]},${buf[1]},${buf[2]}`);
          }
          if (cols.size <= 1) {
            setWebglFailed(true);
            onViewModeChange('2d');
            return;
          }
        } catch {
          setWebglFailed(true);
          onViewModeChange('2d');
          return;
        }
      }

      if (isSoftwareGl) afterDraw(animate);
      else animId = requestAnimationFrame(animate);
    };

    if (isSoftwareGl) afterDraw(animate);
    else animId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      window.clearTimeout(softwareTimerId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTex.dispose();
      textures.glassMap.dispose();
      textures.artDecoMap.dispose();
      textures.roadMap.dispose();
      textures.roadBump.dispose();
      textures.runwayMap.dispose();
      textures.concreteMap.dispose();
      textures.waterBump.dispose();
      textures.helipadMap.dispose();
      textures.shadowMap.dispose();
      skyDome.geometry.dispose();
      (skyDome.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [viewMode, webglFailed, onViewModeChange]);

  // Secondary 2.5D Tactical City Map (Includes International Airport, Vice Crown Mega Mall & Ocean Bay)
  const show2D = webglFailed || viewMode === '2d';

  useEffect(() => {
    if (!show2D) return;
    const canvas = canvas2dRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let zoom = 0.86;
    let panX = 0;
    let panY = 0;
    let isDragging = false;
    let dragMoved = false;
    let lastMouse = { x: 0, y: 0 };
    let hoveredPropId: string | null = null;
    let mouseScreen = { x: 0, y: 0 };

    const project = (x: number, y: number, z: number, cw: number, ch: number) => {
      const s = (Math.min(cw, ch) / 560) * zoom;
      const sx = (x - z * 0.24) * s + cw * 0.5 + panX;
      const sy = (z * 0.72 + x * 0.14 - y * 1.15) * s + ch * 0.46 + panY;
      return { sx, sy, s };
    };

    const unprojectGround = (sx: number, sy: number, cw: number, ch: number) => {
      const s = (Math.min(cw, ch) / 560) * zoom;
      const dx = (sx - cw * 0.5 - panX) / s;
      const dy = (sy - ch * 0.46 - panY) / s;
      const det = 0.72 + 0.24 * 0.14;
      const z = (dy - 0.14 * dx) / det;
      const x = dx + 0.24 * z;
      return { x, z };
    };

    const drawBox = (
      x: number,
      z: number,
      w: number,
      d: number,
      h: number,
      cw: number,
      ch: number,
      col: { roof: string; front: string; side: string; crown?: string }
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

      ctx.fillStyle = col.front;
      ctx.beginPath();
      ctx.moveTo(bFL.sx, bFL.sy); ctx.lineTo(bFR.sx, bFR.sy); ctx.lineTo(tFR.sx, tFR.sy); ctx.lineTo(tFL.sx, tFL.sy);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = col.side;
      ctx.beginPath();
      ctx.moveTo(bFR.sx, bFR.sy); ctx.lineTo(bBR.sx, bBR.sy); ctx.lineTo(tBR.sx, tBR.sy); ctx.lineTo(tFR.sx, tFR.sy);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = col.roof;
      ctx.beginPath();
      ctx.moveTo(tFL.sx, tFL.sy); ctx.lineTo(tFR.sx, tFR.sy); ctx.lineTo(tBR.sx, tBR.sy); ctx.lineTo(tBL.sx, tBL.sy);
      ctx.closePath(); ctx.fill();

      if (col.crown) {
        ctx.strokeStyle = col.crown;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    };

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(parent.clientWidth, 320) * dpr;
      canvas.height = Math.max(parent.clientHeight, 320) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onDown = (e: MouseEvent) => { isDragging = true; dragMoved = false; lastMouse = { x: e.clientX, y: e.clientY }; };
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseScreen = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (isDragging) {
        const dx = e.clientX - lastMouse.x;
        const dy = e.clientY - lastMouse.y;
        if (Math.hypot(dx, dy) > 3) dragMoved = true;
        panX += dx;
        panY += dy;
        lastMouse = { x: e.clientX, y: e.clientY };
        return;
      }
      let found: string | null = null;
      let best = 26;
      for (const prop of PROPERTIES) {
        const p = project(prop.coords.x, prop.footprint.h * 0.25, prop.coords.z, rect.width, rect.height);
        const dist = Math.hypot(mouseScreen.x - p.sx, mouseScreen.y - p.sy);
        if (dist < best) { best = dist; found = prop.id; }
      }
      hoveredPropId = found;
      canvas.style.cursor = found ? 'pointer' : 'crosshair';
    };
    const onUp = (e: MouseEvent) => {
      isDragging = false;
      if (dragMoved) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let closest: PropertyDef | null = null;
      let best = 26;
      for (const prop of PROPERTIES) {
        const p = project(prop.coords.x, prop.footprint.h * 0.25, prop.coords.z, rect.width, rect.height);
        const dist = Math.hypot(mx - p.sx, my - p.sy);
        if (dist < best) { best = dist; closest = prop; }
      }
      if (closest) {
        onSelectRef.current(closest);
        return;
      }
      const worldPt = unprojectGround(mx, my, rect.width, rect.height);
      onShootRef.current(worldPt.x, worldPt.z);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom = Math.max(0.55, Math.min(2.6, zoom * (e.deltaY > 0 ? 0.92 : 1.09)));
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    let rafId = 0;
    const draw = (timeMs: number) => {
      rafId = requestAnimationFrame(draw);
      const cw = canvas.clientWidth || canvas.parentElement?.clientWidth || 800;
      const ch = canvas.clientHeight || canvas.parentElement?.clientHeight || 600;
      const pd = playerDriveRef.current;

      if (followRef.current) {
        const s = (Math.min(cw, ch) / 560) * zoom;
        const targetPanX = -(pd.x - pd.z * 0.24) * s;
        const targetPanY = -(pd.z * 0.72 + pd.x * 0.14) * s;
        panX += (targetPanX - panX) * 0.12;
        panY += (targetPanY - panY) * 0.12;
      }

      ctx.fillStyle = '#0b1628';
      ctx.fillRect(0, 0, cw, ch);

      // Coastal Ocean Zone on East & South
      const ocA = project(235, 0, -240, cw, ch);
      const ocB = project(450, 0, 350, cw, ch);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.35)';
      ctx.fillRect(ocA.sx, ocA.sy, ocB.sx - ocA.sx + 260, ocB.sy - ocA.sy + 200);

      for (const d of DISTRICTS) {
        const dp = project(d.center.x, 0, d.center.z, cw, ch);
        ctx.fillStyle = 'rgba(30, 41, 59, 0.38)';
        ctx.beginPath();
        ctx.ellipse(dp.sx, dp.sy, d.radius * dp.s, d.radius * 0.68 * dp.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // International Airport Runways & Terminal
      drawBox(-40, 245, 310, 102, 0.6, cw, ch, {
        roof: '#1E293B',
        front: '#0F172A',
        side: '#162033',
        crown: '#38BDF8',
      });
      drawBox(-62, 213, 92, 20, 7, cw, ch, {
        roof: '#38BDF8',
        front: '#1E3A5F',
        side: '#0F2540',
        crown: '#E0F2FE',
      });

      // Vice Crown Mega Mall
      drawBox(-255, 8, 66, 94, 9, cw, ch, {
        roof: '#2E1F47',
        front: '#1F1633',
        side: '#150F24',
        crown: '#F43F5E',
      });

      // Winding Austin River on 2D Map
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 10 * zoom;
      ctx.lineCap = 'round';
      ctx.beginPath();
      RIVER_SPLINE.forEach((pt, idx) => {
        const rp = project(pt.x, 0, pt.z, cw, ch);
        if (idx === 0) ctx.moveTo(rp.sx, rp.sy);
        else ctx.lineTo(rp.sx, rp.sy);
      });
      ctx.stroke();

      // Secondary Neighborhood Streets
      for (const c of SECONDARY_AVENUES) {
        const ewA = project(-145, 0, c, cw, ch);
        const ewB = project(145, 0, c, cw, ch);
        ctx.strokeStyle = '#1E2738';
        ctx.lineWidth = Math.max(4, 6 * zoom);
        ctx.beginPath(); ctx.moveTo(ewA.sx, ewA.sy); ctx.lineTo(ewB.sx, ewB.sy); ctx.stroke();

        const nsA = project(c, 0, -145, cw, ch);
        const nsB = project(c, 0, 145, cw, ch);
        ctx.beginPath(); ctx.moveTo(nsA.sx, nsA.sy); ctx.lineTo(nsB.sx, nsB.sy); ctx.stroke();
      }

      // Organic 5-City Arterial Splines, Orbital Ringway & Sea Link Bridge
      for (const spl of ROAD_NETWORK_SPLINES) {
        ctx.strokeStyle = spl.kind === 'bridge' ? '#38bdf8' : spl.kind === 'coastal' ? '#f59e0b' : '#334155';
        ctx.lineWidth = Math.max(5, spl.width * 0.8 * zoom);
        ctx.beginPath();
        spl.points.forEach((pt, idx) => {
          const sp = project(pt.x, pt.y ?? 0, pt.z, cw, ch);
          if (idx === 0) ctx.moveTo(sp.sx, sp.sy);
          else ctx.lineTo(sp.sx, sp.sy);
        });
        if (spl.closed) ctx.closePath();
        ctx.stroke();
      }

      for (const rb of ROUNDABOUTS) {
        const rp = project(rb.x, 0.2, rb.z, cw, ch);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 7 * zoom;
        ctx.beginPath(); ctx.ellipse(rp.sx, rp.sy, rb.outerRadius * rp.s, rb.outerRadius * 0.7 * rp.s, 0, 0, Math.PI * 2); ctx.stroke();
      }

      for (const cz of CARGO_ZONES) {
        const p = project(cz.coords.x, 0.3, cz.coords.z, cw, ch);
        const isActive = cargoRef.current.id === cz.id;
        const r = (isActive ? 13 + Math.sin(timeMs * 0.008) * 3 : 8) * zoom;
        ctx.strokeStyle = isActive ? '#10B981' : 'rgba(16, 185, 129, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2); ctx.stroke();
      }

      const owned = ownedRef.current;
      const pFacColor = FACTIONS.find((f) => f.id === factionRef.current)?.color ?? '#06B6D4';

      type RenderItem =
        | { kind: 'bldg'; zSort: number; b: CityBuilding }
        | { kind: 'prop'; zSort: number; p: PropertyDef };

      const items: RenderItem[] = [
        ...CITY_BUILDINGS.map((b) => ({ kind: 'bldg' as const, zSort: b.z + b.x * 0.2, b })),
        ...PROPERTIES.map((p) => ({ kind: 'prop' as const, zSort: p.coords.z + p.coords.x * 0.2, p })),
      ].sort((a, b) => a.zSort - b.zSort);

      drawBox(PLAYER_BASE_COORDS.x, PLAYER_BASE_COORDS.z, 26, 26, 4.5 + baseLevelRef.current * 1.4, cw, ch, {
        roof: '#1E293B',
        front: '#0F172A',
        side: '#17253B',
        crown: '#F59E0B',
      });
      for (const f of FACTIONS) {
        drawBox(f.hqCoords.x, f.hqCoords.z, 26, 26, 10, cw, ch, {
          roof: '#1F2A44',
          front: '#131C31',
          side: '#0D1424',
          crown: f.color,
        });
      }

      for (const it of items) {
        if (it.kind === 'bldg') {
          const b = it.b;
          drawBox(b.x, b.z, b.w, b.d, b.h * 0.45, cw, ch, {
            roof: '#273A5C', front: '#192640', side: '#121C30', crown: b.crownColor,
          });
        } else {
          const prop = it.p;
          const lv = owned[prop.id] || 0;
          const isSel = selectedRef.current === prop.id;
          const isHov = hoveredPropId === prop.id;
          const hVis = prop.footprint.h * 0.45 + lv * 1.1;
          drawBox(prop.coords.x, prop.coords.z, prop.footprint.w * 0.65, prop.footprint.d * 0.65, hVis, cw, ch, {
            roof: lv > 0 ? '#1E3A5F' : '#283650',
            front: lv > 0 ? '#182D4D' : '#1B253A',
            side: lv > 0 ? '#12223B' : '#141C2E',
            crown: isSel ? '#F59E0B' : isHov ? '#FFFFFF' : lv > 0 ? pFacColor : '#64748B',
          });
        }
      }

      for (const r of rivalsRef.current) {
        const rp = project(r.x, 1, r.z, cw, ch);
        const rColor = FACTIONS.find((f) => f.id === r.faction)?.color ?? '#EF4444';
        ctx.fillStyle = rColor;
        ctx.fillRect(rp.sx - 6, rp.sy - 6, 12, 12);
      }

      const sz = convoySizeRef.current;
      const pCol = premiumRef.current ? '#FACC15' : vehicleRef.current.primaryColor;
      for (let u = sz - 1; u >= 0; u--) {
        const pt = u === 0 ? { x: pd.x, z: pd.z, heading: pd.heading } : pd.trail[Math.min(pd.trail.length - 1, u * 8)] ?? pd;
        const pos = project(pt.x, 1.1, pt.z, cw, ch);
        ctx.fillStyle = u === 0 ? pCol : pFacColor;
        ctx.beginPath(); ctx.arc(pos.sx, pos.sy, u === 0 ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
      }

      const nowMs = performance.now();
      for (const tr of tracersRef.current) {
        if (nowMs - tr.bornAt > 240) continue;
        const p1 = project(tr.x1, 1.5, tr.z1, cw, ch);
        const p2 = project(tr.x2, 1.4, tr.z2, cw, ch);
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [show2D]);

  return (
    <div className="relative w-full h-full bg-[#090D16]">
      {!show2D ? (
        <div ref={mountRef} className="w-full h-full cursor-crosshair" />
      ) : (
        <canvas ref={canvas2dRef} className="w-full h-full block cursor-crosshair" />
      )}
    </div>
  );
};
