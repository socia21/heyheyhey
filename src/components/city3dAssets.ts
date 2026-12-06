import * as THREE from 'three';
import { FactionDef, VehicleDef, WeaponDef } from '../data/gameConfig';

export interface ProceduralCityTextures {
  glassMap: THREE.CanvasTexture;
  artDecoMap: THREE.CanvasTexture;
  roadMap: THREE.CanvasTexture;
  roadBump: THREE.CanvasTexture;
  runwayMap: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  helipadMap: THREE.CanvasTexture;
  shadowMap: THREE.CanvasTexture;
}

export function createProceduralCityTextures(maxAniso: number): ProceduralCityTextures {
  // 1. Curtain-Wall Skyscraper Glass (golden-hour interior warmth + crisp sky reflections)
  const gc = document.createElement('canvas');
  gc.width = 256;
  gc.height = 512;
  const gctx = gc.getContext('2d')!;
  const grad = gctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#33537d');
  grad.addColorStop(0.55, '#1e3554');
  grad.addColorStop(1, '#101d33');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 256, 512);

  gctx.fillStyle = '#0b1322';
  for (let y = 0; y < 512; y += 32) {
    gctx.fillRect(0, y, 256, 4);
  }
  for (let y = 6; y < 504; y += 32) {
    for (let x = 6; x < 248; x += 26) {
      const h = (x * 13 + y * 7) % 13;
      const lit = h > 4;
      gctx.fillStyle = lit
        ? h % 2 === 0
          ? 'rgba(254, 215, 140, 0.85)'
          : 'rgba(125, 211, 252, 0.78)'
        : '#182b47';
      gctx.fillRect(x, y, 18, 22);
      gctx.fillStyle = 'rgba(255,255,255,0.18)';
      gctx.fillRect(x, y, 4, 22);
    }
  }
  const glassMap = new THREE.CanvasTexture(gc);
  glassMap.colorSpace = THREE.SRGBColorSpace;
  glassMap.wrapS = THREE.RepeatWrapping;
  glassMap.wrapT = THREE.RepeatWrapping;
  glassMap.anisotropy = maxAniso;

  // 1b. Vice / Miami Art-Deco Limestone & Warm Coral Facade Texture
  const ac = document.createElement('canvas');
  ac.width = 256;
  ac.height = 512;
  const actx = ac.getContext('2d')!;
  const agrad = actx.createLinearGradient(0, 0, 0, 512);
  agrad.addColorStop(0, '#dfd6c8');
  agrad.addColorStop(1, '#b8aa98');
  actx.fillStyle = agrad;
  actx.fillRect(0, 0, 256, 512);
  actx.fillStyle = 'rgba(24, 34, 52, 0.82)';
  for (let y = 12; y < 500; y += 36) {
    for (let x = 14; x < 240; x += 38) {
      actx.fillRect(x, y, 24, 20);
      actx.fillStyle = 'rgba(253, 224, 156, 0.45)';
      actx.fillRect(x + 2, y + 2, 8, 16);
      actx.fillStyle = 'rgba(24, 34, 52, 0.82)';
    }
  }
  const artDecoMap = new THREE.CanvasTexture(ac);
  artDecoMap.colorSpace = THREE.SRGBColorSpace;
  artDecoMap.wrapS = THREE.RepeatWrapping;
  artDecoMap.wrapT = THREE.RepeatWrapping;
  artDecoMap.anisotropy = maxAniso;

  // 2. Micro-Asphalt Road Albedo & Bump Texture
  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;
  rctx.fillStyle = '#202836';
  rctx.fillRect(0, 0, 512, 512);

  rctx.fillStyle = 'rgba(12, 16, 24, 0.35)';
  rctx.fillRect(104, 0, 64, 512);
  rctx.fillRect(344, 0, 64, 512);

  for (let i = 0; i < 7500; i++) {
    const px = (i * 73) % 512;
    const py = (i * 139 + Math.floor(i / 7) * 29) % 512;
    const v = 28 + (i % 28);
    rctx.fillStyle = `rgb(${v}, ${v + 5}, ${v + 12})`;
    rctx.fillRect(px, py, 2, 2);
  }

  rctx.fillStyle = '#f59e0b';
  rctx.fillRect(247, 0, 5, 512);
  rctx.fillRect(260, 0, 5, 512);
  rctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  for (let y = 16; y < 512; y += 64) {
    rctx.fillRect(128, y, 4, 34);
    rctx.fillRect(380, y, 4, 34);
  }
  rctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
  rctx.fillRect(10, 0, 4, 512);
  rctx.fillRect(498, 0, 4, 512);

  const roadMap = new THREE.CanvasTexture(rc);
  roadMap.colorSpace = THREE.SRGBColorSpace;
  roadMap.wrapS = THREE.RepeatWrapping;
  roadMap.wrapT = THREE.RepeatWrapping;
  roadMap.anisotropy = maxAniso;

  const bc = document.createElement('canvas');
  bc.width = 256;
  bc.height = 256;
  const bctx = bc.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const px = (i * 59) % 256;
    const py = (i * 97 + Math.floor(i / 5) * 19) % 256;
    const shade = 92 + (i % 72);
    bctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bctx.fillRect(px, py, 2, 2);
  }
  const roadBump = new THREE.CanvasTexture(bc);
  roadBump.wrapS = THREE.RepeatWrapping;
  roadBump.wrapT = THREE.RepeatWrapping;
  roadBump.anisotropy = maxAniso;

  // 2b. International Airport Runway Texture (Threshold Piano Keys + Centerline + Edge Bars)
  const rwc = document.createElement('canvas');
  rwc.width = 1024;
  rwc.height = 256;
  const rwctx = rwc.getContext('2d')!;
  rwctx.fillStyle = '#1d2432';
  rwctx.fillRect(0, 0, 1024, 256);
  // Rubber skid marks near touchdown
  rwctx.fillStyle = 'rgba(10, 12, 18, 0.48)';
  rwctx.fillRect(140, 82, 220, 92);
  rwctx.fillRect(664, 82, 220, 92);
  // White Runway Border Lines
  rwctx.fillStyle = '#e2e8f0';
  rwctx.fillRect(12, 10, 1000, 6);
  rwctx.fillRect(12, 240, 1000, 6);
  // Piano-Key Threshold Bars at both ends
  for (let y = 26; y <= 214; y += 22) {
    rwctx.fillRect(24, y, 42, 12);
    rwctx.fillRect(958, y, 42, 12);
  }
  // Runway Centerline Dashes
  for (let x = 140; x < 880; x += 58) {
    rwctx.fillRect(x, 124, 34, 8);
  }
  // Runway Number "09L" / "27R"
  rwctx.fillStyle = '#f8fafc';
  rwctx.font = 'bold 28px monospace';
  rwctx.fillText('09L', 80, 138);
  rwctx.fillText('27R', 892, 138);

  const runwayMap = new THREE.CanvasTexture(rwc);
  runwayMap.colorSpace = THREE.SRGBColorSpace;
  runwayMap.anisotropy = maxAniso;

  // 3. Architectural Concrete Paver Texture
  const cc = document.createElement('canvas');
  cc.width = 256;
  cc.height = 256;
  const cctx = cc.getContext('2d')!;
  cctx.fillStyle = '#475569';
  cctx.fillRect(0, 0, 256, 256);
  cctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
  cctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 64) {
    cctx.beginPath();
    cctx.moveTo(g, 0);
    cctx.lineTo(g, 256);
    cctx.stroke();
    cctx.beginPath();
    cctx.moveTo(0, g);
    cctx.lineTo(256, g);
    cctx.stroke();
  }
  const concreteMap = new THREE.CanvasTexture(cc);
  concreteMap.colorSpace = THREE.SRGBColorSpace;
  concreteMap.wrapS = THREE.RepeatWrapping;
  concreteMap.wrapT = THREE.RepeatWrapping;
  concreteMap.anisotropy = maxAniso;

  // 3b. Coastal Ocean Ripple Bump Map
  const wc = document.createElement('canvas');
  wc.width = 256;
  wc.height = 256;
  const wctx = wc.getContext('2d')!;
  wctx.fillStyle = '#808080';
  wctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const wave =
        Math.sin((x / 256) * Math.PI * 6 + Math.cos((y / 256) * Math.PI * 4)) * 0.5 +
        Math.cos((y / 256) * Math.PI * 8) * 0.5;
      const val = Math.floor(128 + wave * 52);
      wctx.fillStyle = `rgb(${val},${val},${val})`;
      wctx.fillRect(x, y, 4, 4);
    }
  }
  const waterBump = new THREE.CanvasTexture(wc);
  waterBump.wrapS = THREE.RepeatWrapping;
  waterBump.wrapT = THREE.RepeatWrapping;
  waterBump.repeat.set(14, 18);
  waterBump.anisotropy = maxAniso;

  // 4. Illuminated Helipad Texture
  const hc = document.createElement('canvas');
  hc.width = 256;
  hc.height = 256;
  const hctx = hc.getContext('2d')!;
  hctx.fillStyle = '#1e293b';
  hctx.fillRect(0, 0, 256, 256);
  hctx.strokeStyle = '#f59e0b';
  hctx.lineWidth = 10;
  hctx.beginPath();
  hctx.arc(128, 128, 96, 0, Math.PI * 2);
  hctx.stroke();
  hctx.fillStyle = '#f8fafc';
  hctx.fillRect(78, 70, 22, 116);
  hctx.fillRect(156, 70, 22, 116);
  hctx.fillRect(78, 117, 100, 22);
  const helipadMap = new THREE.CanvasTexture(hc);
  helipadMap.colorSpace = THREE.SRGBColorSpace;
  helipadMap.anisotropy = maxAniso;

  // 5. Soft Contact Shadow Texture
  const sc = document.createElement('canvas');
  sc.width = 128;
  sc.height = 128;
  const sctx = sc.getContext('2d')!;
  const sg = sctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  sg.addColorStop(0, 'rgba(0,0,0,0.72)');
  sg.addColorStop(0.65, 'rgba(0,0,0,0.32)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 128, 128);
  const shadowMap = new THREE.CanvasTexture(sc);
  shadowMap.colorSpace = THREE.SRGBColorSpace;

  return {
    glassMap,
    artDecoMap,
    roadMap,
    roadBump,
    runwayMap,
    concreteMap,
    waterBump,
    helipadMap,
    shadowMap,
  };
}

// Golden-Hour Coastal Sunset SkyDome (GTA 6 Vice Horizon Atmosphere)
export function createSkyDome(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(780, 32, 22);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x16325e) },
      uMidColor: { value: new THREE.Color(0x3a70a6) },
      uHorizonColor: { value: new THREE.Color(0xe59868) },
      uSunDir: { value: new THREE.Vector3(180, 140, 110).normalize() },
      uSunGlow: { value: new THREE.Color(0xffc978) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunGlow;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        sky = mix(sky, uTopColor, smoothstep(0.22, 0.85, h));
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        sky += uSunGlow * pow(sunAmt, 10.0) * 0.45;
        sky += vec3(1.0, 0.95, 0.84) * pow(sunAmt, 120.0) * 0.95;
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

// Hyper-Detailed 3D Firearm Builder (12-18 Parts, Forged Receiver, M-LOK Handguard, Optics, Bipods, Spinning Vulcan)
export function buildHyperGunMesh(
  wpn: WeaponDef,
  scale = 1
): { group: THREE.Group; rotaryBarrels: THREE.Group | null } {
  const grp = new THREE.Group();
  let rotaryBarrels: THREE.Group | null = null;

  const gunMetal = new THREE.MeshPhysicalMaterial({
    color: 0x2c3442,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.3,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x161b22,
    metalness: 0.88,
    roughness: 0.34,
  });
  const polymer = new THREE.MeshStandardMaterial({
    color: wpn.shape === 'battle_rifle' ? 0xa3875c : 0x1e242d,
    metalness: 0.08,
    roughness: 0.78,
  });
  const opticGlass = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.2,
    roughness: 0.05,
    clearcoat: 1.0,
    emissive: new THREE.Color(wpn.tracerColor),
    emissiveIntensity: 0.55,
  });

  if (wpn.shape === 'pistol') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.88), gunMetal);
    slide.position.set(0, 0.24, 0.06);
    grp.add(slide);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.10, 0.80), polymer);
    frame.position.set(0, 0.12, 0.04);
    grp.add(frame);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.24), polymer);
    grip.position.set(0, -0.08, -0.22);
    grip.rotation.x = 0.22;
    grp.add(grip);

    const magPlate = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.26), darkSteel);
    magPlate.position.set(0, -0.29, -0.26);
    grp.add(magPlate);

    const tacLight = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), darkSteel);
    tacLight.rotation.x = Math.PI / 2;
    tacLight.position.set(0, 0.05, 0.32);
    grp.add(tacLight);

    const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.48, 12), darkSteel);
    suppressor.rotation.x = Math.PI / 2;
    suppressor.position.set(0, 0.23, 0.72);
    grp.add(suppressor);

    const redDot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.16), opticGlass);
    redDot.position.set(0, 0.36, -0.05);
    grp.add(redDot);
  } else if (wpn.shape === 'rotary') {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.76, 16), darkSteel);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(0, 0.26, -0.15);
    grp.add(housing);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 12), gunMetal);
    motor.rotation.x = Math.PI / 2;
    motor.position.set(0, 0.56, -0.2);
    grp.add(motor);

    const feeder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.44), polymer);
    feeder.position.set(0.28, 0.12, -0.12);
    grp.add(feeder);

    const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.48, 14), polymer);
    ammoDrum.position.set(0.36, -0.18, -0.1);
    grp.add(ammoDrum);

    const spadeHandle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), darkSteel);
    spadeHandle.position.set(0, 0.38, -0.58);
    grp.add(spadeHandle);

    const barrelCluster = new THREE.Group();
    barrelCluster.position.set(0, 0.26, 0.92);
    const barGeo = new THREE.CylinderGeometry(0.038, 0.038, 1.62, 8);
    barGeo.rotateX(Math.PI / 2);
    for (let b = 0; b < 6; b++) {
      const ang = (b / 6) * Math.PI * 2;
      const bar = new THREE.Mesh(barGeo, gunMetal);
      bar.position.set(Math.cos(ang) * 0.145, Math.sin(ang) * 0.145, 0);
      barrelCluster.add(bar);
    }
    const clampMid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 14), darkSteel);
    clampMid.rotation.x = Math.PI / 2;
    clampMid.position.z = 0.22;
    const clampTip = clampMid.clone();
    clampTip.position.z = 0.72;
    barrelCluster.add(clampMid, clampTip);
    grp.add(barrelCluster);
    rotaryBarrels = barrelCluster;
  } else {
    const isSniper = wpn.shape === 'sniper';
    const isSmg = wpn.shape === 'smg';
    const barrelLen = isSniper ? 1.8 : isSmg ? 0.68 : 1.15;

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.9), polymer);
    upper.position.set(0, 0.24, 0);
    grp.add(upper);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.9), darkSteel);
    rail.position.set(0, 0.37, 0.08);
    grp.add(rail);

    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.2, barrelLen * 0.66), polymer);
    handguard.position.set(0, 0.24, 0.44 + barrelLen * 0.3);
    grp.add(handguard);

    const foregrip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.28, 10), darkSteel);
    foregrip.position.set(0, 0.02, 0.62);
    foregrip.rotation.x = -0.15;
    grp.add(foregrip);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, barrelLen, 10), gunMetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.25, 0.44 + barrelLen * 0.5);
    grp.add(barrel);

    const muzzle = new THREE.Mesh(
      new THREE.BoxGeometry(isSniper ? 0.17 : 0.11, isSniper ? 0.12 : 0.11, 0.3),
      darkSteel
    );
    muzzle.position.set(0, 0.25, 0.47 + barrelLen);
    grp.add(muzzle);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.2), polymer);
    grip.position.set(0, 0.02, -0.22);
    grip.rotation.x = 0.25;
    grp.add(grip);

    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, isSniper ? 0.28 : 0.5, isSniper ? 0.34 : 0.2),
      darkSteel
    );
    mag.position.set(0, -0.07, 0.16);
    mag.rotation.x = isSmg || wpn.shape === 'carbine' ? -0.18 : 0;
    grp.add(mag);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.64), polymer);
    stock.position.set(0, 0.2, -0.72);
    grp.add(stock);

    const cheekRiser = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.32), darkSteel);
    cheekRiser.position.set(0, 0.35, -0.68);
    grp.add(cheekRiser);

    const scopeTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.088, isSniper ? 0.7 : 0.36, 12),
      darkSteel
    );
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0, 0.47, 0.04);
    grp.add(scopeTube);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 12), opticGlass);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.47, isSniper ? 0.39 : 0.22);
    grp.add(lens);

    if (isSniper) {
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.48, 8), darkSteel);
        leg.position.set(side * 0.17, -0.02, 1.15);
        leg.rotation.z = side * 0.35;
        grp.add(leg);
      }
    }
  }

  grp.scale.setScalar(scale);
  return { group: grp, rotaryBarrels };
}

function makeCarSilhouetteGeometry(
  style: VehicleDef['bodyStyle'],
  len: number,
  wid: number,
  bodyH: number
): THREE.ExtrudeGeometry {
  const hl = len / 2;
  const s = new THREE.Shape();

  // Lower sculpted beltline & hood/trunk hull (cabin greenhouse is built separately with thin pillars + visible interior!)
  if (style === 'super_wedge' || style === 'hypercar') {
    s.moveTo(-hl * 0.96, 0.14);
    s.lineTo(hl * 0.95, 0.11);
    s.lineTo(hl, 0.25);
    s.lineTo(hl * 0.88, bodyH * 0.62);
    s.lineTo(hl * 0.42, bodyH * 0.92);
    s.lineTo(-hl * 0.35, bodyH * 0.98);
    s.lineTo(-hl * 0.94, bodyH * 1.02);
    s.lineTo(-hl, 0.68);
    s.closePath();
  } else if (style === 'sport_muscle' || style === 'sport_coupe') {
    s.moveTo(-hl * 0.96, 0.15);
    s.lineTo(hl * 0.96, 0.15);
    s.lineTo(hl, 0.48);
    s.lineTo(hl * 0.88, bodyH * 0.85);
    s.lineTo(hl * 0.36, bodyH * 1.02);
    s.lineTo(-hl * 0.48, bodyH * 1.04);
    s.lineTo(-hl * 0.96, bodyH * 0.98);
    s.lineTo(-hl, 0.62);
    s.closePath();
  } else if (style === 'hauler') {
    s.moveTo(-hl * 0.96, 0.26);
    s.lineTo(hl * 0.96, 0.26);
    s.lineTo(hl, bodyH * 0.72);
    s.lineTo(hl * 0.56, bodyH * 0.92);
    s.lineTo(hl * 0.42, bodyH * 1.06);
    s.lineTo(-hl * 0.24, bodyH * 1.06);
    s.lineTo(-hl * 0.28, bodyH * 0.54);
    s.lineTo(-hl, 0.54);
    s.closePath();
  } else if (style === 'military_4x4' || style === 'military_mrap' || style === 'premium_dreadnought') {
    s.moveTo(-hl * 0.96, 0.3);
    s.lineTo(hl * 0.95, 0.3);
    s.lineTo(hl, bodyH * 0.78);
    s.lineTo(hl * 0.5, bodyH * 1.02);
    s.lineTo(-hl * 0.92, bodyH * 1.04);
    s.lineTo(-hl, bodyH * 0.82);
    s.closePath();
  } else if (style === 'suv') {
    s.moveTo(-hl * 0.96, 0.18);
    s.lineTo(hl * 0.96, 0.18);
    s.lineTo(hl, bodyH * 0.76);
    s.lineTo(hl * 0.46, bodyH * 1.02);
    s.lineTo(-hl * 0.94, bodyH * 1.02);
    s.lineTo(-hl, 0.72);
    s.closePath();
  } else {
    s.moveTo(-hl * 0.96, 0.15);
    s.lineTo(hl * 0.96, 0.15);
    s.lineTo(hl, bodyH * 0.68);
    s.lineTo(hl * 0.42, bodyH * 0.96);
    s.lineTo(-hl * 0.55, bodyH * 0.98);
    s.lineTo(-hl * 0.96, bodyH * 0.96);
    s.lineTo(-hl, 0.58);
    s.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: wid * 0.86,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.08,
    bevelSegments: 3,
    steps: 1,
  });
  geo.translate(0, 0, -(wid * 0.86) / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export interface HyperVehicleBuildResult {
  group: THREE.Group;
  chassisPivot: THREE.Group;
  frontSteerPivots: THREE.Group[];
  wheels: THREE.Mesh[];
  brakeMaterials: THREE.MeshStandardMaterial[];
  nitroFlames: THREE.Mesh[];
  rotaryBarrels: THREE.Group | null;
}

// Showroom-Grade Real-Life Modeled Vehicle Builder (Hollow Cabin + Detailed Interior + Model-Specific Trim + Articulated Wheels)
export function buildHyperVehicleMesh(
  veh: VehicleDef,
  factionColor: THREE.Color,
  isPremium: boolean,
  hasShield: boolean,
  equippedWeapon: WeaponDef | null,
  shadowTex: THREE.CanvasTexture
): HyperVehicleBuildResult {
  const grp = new THREE.Group();
  const chassisPivot = new THREE.Group();
  grp.add(chassisPivot);

  const frontSteerPivots: THREE.Group[] = [];
  const wheels: THREE.Mesh[] = [];
  const brakeMaterials: THREE.MeshStandardMaterial[] = [];
  const nitroFlames: THREE.Mesh[] = [];

  const isMil = veh.category === 'Military';
  const isSuper = veh.category === 'Super';
  const isSport = veh.category === 'Sport';
  const isLimo = veh.bodyStyle === 'premium_limo';
  const isHauler = veh.bodyStyle === 'hauler';
  const isDread = veh.bodyStyle === 'premium_dreadnought';
  const isMrap = veh.bodyStyle === 'military_mrap' || isDread;
  const isSuv = veh.bodyStyle === 'suv';

  const len = isLimo ? 6.1 : isMrap || isHauler ? 5.55 : isSuper ? 4.5 : 4.7;
  const wid = isMrap || isHauler ? 2.28 : isSuper ? 2.16 : 2.02;
  const bodyH = isSuper ? 0.56 : isMrap || isHauler ? 1.02 : isMil ? 0.88 : isSuv ? 0.84 : 0.7;

  const paintHex = isPremium ? '#D4A520' : veh.primaryColor;
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paintHex,
    metalness: isMil ? 0.25 : 0.88,
    roughness: isMil ? 0.62 : 0.14,
    clearcoat: isMil ? 0.12 : 1.0,
    clearcoatRoughness: 0.04,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: isPremium ? 0xfacc15 : veh.accentColor,
    metalness: 0.72,
    roughness: 0.2,
    clearcoat: 0.9,
  });
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f141e,
    metalness: 0.42,
    roughness: 0.26,
    clearcoat: 0.85,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: isPremium ? 0xfacc15 : 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.1,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: isLimo ? 0x2c1e16 : isSuper ? 0x181c24 : 0x1f242d,
    roughness: 0.72,
    metalness: 0.08,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x102138,
    metalness: 0.1,
    roughness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.42,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.86, metalness: 0.06 });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: isPremium ? 0xfacc15 : isSuper ? 0xef4444 : 0x06b6d4,
    metalness: 0.55,
    roughness: 0.25,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const drlMat = new THREE.MeshBasicMaterial({ color: isSuper ? 0x38bdf8 : 0xf8fafc });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: new THREE.Color(0xef4444),
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  brakeMaterials.push(brakeMat);

  // 1. Soft Contact Shadow (stays flat on road plane)
  const cShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(wid * 1.65, len * 1.32),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.78 })
  );
  cShadow.rotation.x = -Math.PI / 2;
  cShadow.position.y = 0.06;
  grp.add(cShadow);

  // 2. Sculpted Lower Beltline Hull
  const hullGeo = makeCarSilhouetteGeometry(veh.bodyStyle, len, wid, bodyH);
  const hullMesh = new THREE.Mesh(hullGeo, paintMat);
  hullMesh.position.y = 0.28;
  hullMesh.castShadow = true;
  chassisPivot.add(hullMesh);

  // 3. Carbon Side Skirts, Fender Flares & Aero Front Splitter
  for (const xSide of [-wid * 0.48, wid * 0.48]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, len * 0.7), carbonMat);
    skirt.position.set(xSide, 0.34, 0);
    chassisPivot.add(skirt);
  }
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.99, 0.08, 0.46), carbonMat);
  splitter.position.set(0, 0.31, len * 0.49);
  chassisPivot.add(splitter);

  // 4. Hollow Greenhouse Cabin + Detailed Interior (Seats, Dashboard, Gauge Cluster, Steering Wheel, Pillars)
  const cabZ = isHauler ? len * 0.12 : isSuper ? -len * 0.04 : -len * 0.06;
  const cabLen = isLimo
    ? len * 0.56
    : isSuv || isMrap
    ? len * 0.54
    : isHauler
    ? len * 0.36
    : len * 0.42;
  const cabW = wid * 0.82;
  const roofY = 0.3 + bodyH * (isSuper ? 1.56 : isHauler ? 2.15 : 1.72);
  const beltY = 0.3 + bodyH * 0.96;
  const pillarH = Math.max(0.36, roofY - beltY);

  // Cabin Floor Pan & Center Console
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.92, 0.08, cabLen * 0.9), carbonMat);
  cabFloor.position.set(0, beltY - 0.16, cabZ);
  chassisPivot.add(cabFloor);

  const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, cabLen * 0.65), carbonMat);
  centerConsole.position.set(0, beltY - 0.02, cabZ + 0.05);
  chassisPivot.add(centerConsole);

  // Dashboard + Illuminated Digital Instrument Cluster + Steering Wheel
  const dashZ = cabZ + cabLen * 0.34;
  const dashboard = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.88, 0.22, 0.36), carbonMat);
  dashboard.position.set(0, beltY + 0.08, dashZ);
  chassisPivot.add(dashboard);

  const gaugeScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.11, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  gaugeScreen.position.set(-cabW * 0.24, beltY + 0.16, dashZ - 0.18);
  chassisPivot.add(gaugeScreen);

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 8, 16), carbonMat);
  steeringWheel.position.set(-cabW * 0.24, beltY + 0.17, dashZ - 0.3);
  steeringWheel.rotation.x = 0.42;
  chassisPivot.add(steeringWheel);

  // Twin Sculpted Bucket Seats + Headrests
  for (const sx of [-cabW * 0.24, cabW * 0.24]) {
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.42), leatherMat);
    seatBase.position.set(sx, beltY - 0.05, cabZ - 0.05);
    chassisPivot.add(seatBase);

    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.12), leatherMat);
    seatBack.position.set(sx, beltY + 0.18, cabZ - 0.24);
    seatBack.rotation.x = -0.18;
    chassisPivot.add(seatBack);

    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.1), accentMat);
    headrest.position.set(sx, beltY + 0.44, cabZ - 0.29);
    chassisPivot.add(headrest);
  }

  // Roof Cap (carbon on Sport/Super, painted on sedans/SUVs)
  const roofMat = veh.bodyStyle === 'sport_coupe' || isSuper ? carbonMat : paintMat;
  const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.88, 0.08, cabLen * 0.72), roofMat);
  roofPanel.position.set(0, roofY, cabZ - cabLen * 0.05);
  roofPanel.castShadow = true;
  chassisPivot.add(roofPanel);

  // Thin Structural A / B / C Window Pillars
  const pillarX = cabW * 0.42;
  for (const px of [-pillarX, pillarX]) {
    // Sloped A-Pillar
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.065, pillarH * 1.15, 0.08), carbonMat);
    aPillar.position.set(px, beltY + pillarH * 0.48, cabZ + cabLen * 0.36);
    aPillar.rotation.x = isSuper ? -0.68 : -0.45;
    chassisPivot.add(aPillar);

    // B-Pillar
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.065, pillarH, 0.09), carbonMat);
    bPillar.position.set(px, beltY + pillarH * 0.48, cabZ - cabLen * 0.05);
    chassisPivot.add(bPillar);

    // Sloped C-Pillar
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, pillarH * 1.1, 0.1), paintMat);
    cPillar.position.set(px, beltY + pillarH * 0.48, cabZ - cabLen * 0.42);
    cPillar.rotation.x = isSuv || isHauler ? 0.15 : 0.56;
    chassisPivot.add(cPillar);
  }

  // Translucent Glass Windshield, Side Windows & Rear Window
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(cabW * 0.82, 0.03, pillarH * 1.18),
    glassMat
  );
  windshield.position.set(0, beltY + pillarH * 0.49, cabZ + cabLen * 0.35);
  windshield.rotation.x = isSuper ? 0.88 : 1.05;
  chassisPivot.add(windshield);

  for (const gx of [-cabW * 0.435, cabW * 0.435]) {
    const sideWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, pillarH * 0.82, cabLen * 0.72),
      glassMat
    );
    sideWin.position.set(gx, beltY + pillarH * 0.46, cabZ - cabLen * 0.04);
    chassisPivot.add(sideWin);
  }

  // 5. Aerodynamic Side Mirrors & Flush Door Handles
  for (const xSide of [-1, 1]) {
    const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), carbonMat);
    mirrorArm.position.set(xSide * (wid * 0.49), beltY + 0.04, cabZ + cabLen * 0.28);
    chassisPivot.add(mirrorArm);

    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.16), paintMat);
    mirrorCap.position.set(xSide * (wid * 0.58), beltY + 0.07, cabZ + cabLen * 0.25);
    chassisPivot.add(mirrorCap);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.22), chromeMat);
    handle.position.set(xSide * (wid * 0.48), beltY - 0.16, cabZ);
    chassisPivot.add(handle);
  }

  // 6. Real-Life Model-Specific Front Fascia, Grille, Lights & Bodywork
  const frontZ = len * 0.505;
  const rearZ = -len * 0.505;
  const lightY = 0.42 + bodyH * 0.34;

  if (veh.bodyStyle === 'sport_coupe') {
    // Bavaria M4 Competition: Twin-Kidney Grille + Quad Angel-Eye DRLs
    for (const kx of [-0.24, 0.24]) {
      const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.36, bodyH * 0.42, 0.12), carbonMat);
      kidney.position.set(kx, 0.4 + bodyH * 0.24, frontZ);
      chassisPivot.add(kidney);
    }
  } else if (veh.bodyStyle === 'hypercar') {
    // Aurelia W16 Chiron: Horseshoe Center Grille + Iconic C-Pillar Silver Arcs
    const horseshoe = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 16, Math.PI), chromeMat);
    horseshoe.position.set(0, 0.38 + bodyH * 0.24, frontZ);
    chassisPivot.add(horseshoe);

    const horseshoeCore = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.3, 0.1), carbonMat);
    horseshoeCore.position.set(0, 0.38 + bodyH * 0.2, frontZ - 0.02);
    chassisPivot.add(horseshoeCore);

    for (const cx of [-wid * 0.47, wid * 0.47]) {
      const cArc = new THREE.Mesh(
        new THREE.TorusGeometry(bodyH * 0.72, 0.055, 8, 18, Math.PI),
        accentMat
      );
      cArc.rotation.y = Math.PI / 2;
      cArc.rotation.z = Math.PI / 2;
      cArc.position.set(cx, beltY + 0.04, cabZ - 0.15);
      chassisPivot.add(cArc);
    }
  } else {
    // Standard / Luxury / Muscle Grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.58, bodyH * 0.38, 0.12), carbonMat);
    grille.position.set(0, 0.4 + bodyH * 0.24, frontZ);
    chassisPivot.add(grille);

    const grilleBars = veh.bodyStyle === 'premium_limo' || veh.bodyStyle === 'suv' ? 4 : 2;
    for (let g = 0; g < grilleBars; g++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(
          veh.bodyStyle === 'premium_limo' ? 0.04 : wid * 0.56,
          veh.bodyStyle === 'premium_limo' ? bodyH * 0.34 : 0.04,
          0.14
        ),
        chromeMat
      );
      if (veh.bodyStyle === 'premium_limo') {
        bar.position.set((g - 1.5) * 0.18, 0.4 + bodyH * 0.24, frontZ + 0.01);
      } else {
        bar.position.set(0, 0.32 + bodyH * 0.18 + g * 0.14, frontZ + 0.01);
      }
      chassisPivot.add(bar);
    }
  }

  // Headlights (Vertical Blades on Escalade, Quad-LED on Chiron, Y-DRL on Huracan, Sleek on others)
  for (const xSide of [-wid * 0.36, wid * 0.36]) {
    if (isSuv) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.1), headlightMat);
      blade.position.set(xSide * 1.06, lightY + 0.04, frontZ);
      chassisPivot.add(blade);
    } else if (veh.bodyStyle === 'super_wedge') {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.1), headlightMat);
      hl.position.set(xSide, lightY, frontZ);
      chassisPivot.add(hl);
      const yArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.12), drlMat);
      yArm.position.set(xSide * 0.85, lightY + 0.08, frontZ);
      yArm.rotation.z = xSide > 0 ? 0.45 : -0.45;
      chassisPivot.add(yArm);
    } else {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.1), headlightMat);
      hl.position.set(xSide, lightY, frontZ);
      chassisPivot.add(hl);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.12), drlMat);
      drl.position.set(xSide, lightY - 0.07, frontZ + 0.01);
      chassisPivot.add(drl);
    }
  }

  // Model-Specific Hood, Roof & Rear Signatures
  if (veh.bodyStyle === 'sedan') {
    // Crown Victoria Police Cruiser: Pushbar + R/B Roof Lightbar + Pillar Spotlight
    const pushbar = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.54, 0.34, 0.24), carbonMat);
    pushbar.position.set(0, 0.46, frontZ + 0.12);
    chassisPivot.add(pushbar);

    const barRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.14, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    barRed.position.set(-0.32, roofY + 0.11, cabZ);
    chassisPivot.add(barRed);

    const barBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.14, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    barBlue.position.set(0.32, roofY + 0.11, cabZ);
    chassisPivot.add(barBlue);
  }

  if (veh.bodyStyle === 'sport_muscle') {
    // Mustang GT-500: Power Hood Scoop + Dual Racing Stripes + Tri-Bar Taillights
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.72), carbonMat);
    scoop.position.set(0, beltY + 0.06, len * 0.28);
    chassisPivot.add(scoop);

    for (const sx of [-0.22, 0.22]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, len * 0.88), chromeMat);
      stripe.position.set(sx, beltY + 0.02, 0.04);
      chassisPivot.add(stripe);
    }
  }

  if (veh.bodyStyle === 'super_wedge') {
    // Veloce Huracan: Glass Engine Bay Slats showing V10 Block Ribs
    for (let l = 0; l < 4; l++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.52, 0.05, 0.16), carbonMat);
      louver.position.set(0, beltY + 0.06, -len * 0.18 - l * 0.24);
      louver.rotation.x = 0.22;
      chassisPivot.add(louver);
    }
  }

  if (isSuv) {
    // Escalade Roof Rails
    for (const rx of [-cabW * 0.36, cabW * 0.36]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, cabLen * 0.78), chromeMat);
      rail.position.set(rx, roofY + 0.08, cabZ - 0.1);
      chassisPivot.add(rail);
    }
  }

  if (isLimo) {
    // Maybach Pullman Gold Coachline Flanks
    for (const sx of [-wid * 0.485, wid * 0.485]) {
      const coachline = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, len * 0.82), accentMat);
      coachline.position.set(sx, beltY - 0.08, 0);
      chassisPivot.add(coachline);
    }
  }

  if (isSport || isSuper) {
    for (const sx of [-wid * 0.28, wid * 0.28]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.22), carbonMat);
      pylon.position.set(sx, beltY + 0.18, -len * 0.41);
      chassisPivot.add(pylon);
    }
    const wing = new THREE.Mesh(new THREE.BoxGeometry(wid * 1.04, 0.07, 0.38), carbonMat);
    wing.position.set(0, beltY + 0.38, -len * 0.43);
    chassisPivot.add(wing);
  }

  if (isHauler) {
    // Freightliner Cascadia Roof Fairing, Fifth Wheel Hitch & Vertical Stacks
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.82, 0.34, 0.75), paintMat);
    fairing.position.set(0, roofY + 0.16, cabZ - 0.15);
    fairing.rotation.x = -0.25;
    chassisPivot.add(fairing);

    const fifthWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.14, 14), carbonMat);
    fifthWheel.position.set(0, 0.86, -len * 0.3);
    chassisPivot.add(fifthWheel);

    for (const sx of [-wid * 0.44, wid * 0.44]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, bodyH * 1.75, 10), chromeMat);
      stack.position.set(sx, 0.4 + bodyH * 1.35, cabZ - cabLen * 0.52);
      chassisPivot.add(stack);
    }
  }

  if (isMil || isDread) {
    const bullbar = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.94, 0.48, 0.24), carbonMat);
    bullbar.position.set(0, 0.58, len * 0.54);
    chassisPivot.add(bullbar);
  }

  if (isDread) {
    const bullionPod = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.84, bodyH * 0.7, len * 0.36), carbonMat);
    bullionPod.position.set(0, beltY + bodyH * 0.25, -len * 0.24);
    chassisPivot.add(bullionPod);

    const goldBand = new THREE.Mesh(
      new THREE.BoxGeometry(wid * 0.87, 0.12, len * 0.38),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    goldBand.position.set(0, beltY + bodyH * 0.45, -len * 0.24);
    chassisPivot.add(goldBand);
  }

  // 7. Rear Diffuser + Quad Exhaust Tips + Dynamic Brake Lights + Nitro Exhaust Cones
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.88, 0.22, 0.2), carbonMat);
  diffuser.position.set(0, 0.38, -len * 0.49);
  chassisPivot.add(diffuser);
  for (const fx of [-0.3, 0, 0.3]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.22), carbonMat);
    fin.position.set(fx, 0.35, -len * 0.51);
    chassisPivot.add(fin);
  }

  if (veh.bodyStyle === 'sport_muscle') {
    for (const side of [-1, 1]) {
      for (let b = 0; b < 3; b++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.09), brakeMat);
        bar.position.set(side * (wid * 0.24 + b * 0.14), 0.44 + bodyH * 0.46, rearZ);
        chassisPivot.add(bar);
      }
    }
  } else {
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.88, 0.11, 0.09), brakeMat);
    tailBar.position.set(0, 0.44 + bodyH * 0.48, rearZ);
    chassisPivot.add(tailBar);
  }

  const flameMat = new THREE.MeshBasicMaterial({
    color: isPremium ? 0xfacc15 : 0x38bdf8,
    transparent: true,
    opacity: 0.9,
  });
  for (const ex of [-wid * 0.32, -wid * 0.22, wid * 0.22, wid * 0.32]) {
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 10), chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.35, -len * 0.53);
    chassisPivot.add(tip);

    if (Math.abs(ex) > wid * 0.26) {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 8), flameMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(ex, 0.35, -len * 0.72);
      flame.visible = false;
      chassisPivot.add(flame);
      nitroFlames.push(flame);
    }
  }

  // 8. Flared Fender Arches + Articulated Front Steer Hubs + 5-Spoke Alloy Wheels + Brembo Calipers
  const axleOffsets = isMrap || isHauler ? [-len * 0.35, -len * 0.08, len * 0.34] : [-len * 0.32, len * 0.33];
  const wheelR = isMrap || isHauler ? 0.52 : 0.42;
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.32, 20);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.64, wheelR * 0.64, 0.33, 14);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.35, wheelR * 1.18, 0.06);
  const fenderGeo = new THREE.TorusGeometry(wheelR + 0.1, 0.08, 8, 14, Math.PI);

  for (let aIdx = 0; aIdx < axleOffsets.length; aIdx++) {
    const zOff = axleOffsets[aIdx];
    const isFrontAxle = aIdx === axleOffsets.length - 1;
    for (const xSide of [-wid * 0.5, wid * 0.5]) {
      const fender = new THREE.Mesh(fenderGeo, carbonMat);
      fender.rotation.y = Math.PI / 2;
      fender.position.set(xSide * 0.94, wheelR, zOff);
      chassisPivot.add(fender);

      const steerPivot = new THREE.Group();
      steerPivot.position.set(xSide, wheelR, zOff);
      grp.add(steerPivot);
      if (isFrontAxle) {
        frontSteerPivots.push(steerPivot);
      }

      const tire = new THREE.Mesh(tireGeo, tireMat);
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      tire.add(rim);

      for (let sp = 0; sp < 3; sp++) {
        const spoke = new THREE.Mesh(spokeGeo, carbonMat);
        spoke.rotation.x = (sp / 3) * Math.PI;
        tire.add(spoke);
      }

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.16), caliperMat);
      caliper.position.set(xSide > 0 ? 0.09 : -0.09, 0.08, -0.14);
      steerPivot.add(caliper);

      steerPivot.add(tire);
      wheels.push(tire);
    }
  }

  // 9. Roof-Mounted 3D Firearm
  let rotaryBarrels: THREE.Group | null = null;
  if (equippedWeapon) {
    const mountRing = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.12, 14), carbonMat);
    mountRing.position.set(0, roofY + 0.09, cabZ - 0.15);
    chassisPivot.add(mountRing);

    const gun = buildHyperGunMesh(equippedWeapon, 0.72);
    gun.group.position.set(0, roofY + 0.24, cabZ - 0.15);
    chassisPivot.add(gun.group);
    rotaryBarrels = gun.rotaryBarrels;
  }

  // 10. Shield Halo
  if (hasShield) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(wid * 0.95, 0.06, 8, 32),
      new THREE.MeshBasicMaterial({ color: factionColor })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.24;
    grp.add(ring);
  }

  return {
    group: grp,
    chassisPivot,
    frontSteerPivots,
    wheels,
    brakeMaterials,
    nitroFlames,
    rotaryBarrels,
  };
}

// Walk-In Property Builder with Transparent Lobby & Visible Furnished Level 1-5 Interiors
export interface WalkInPropertyVisual {
  group: THREE.Group;
  clickTargets: THREE.Object3D[];
  trimMat: THREE.MeshBasicMaterial;
  facadeMat: THREE.MeshPhysicalMaterial;
  interiorL1: THREE.Group;
  interiorL2: THREE.Group;
  interiorL3Turret: THREE.Mesh;
  interiorL4Vault: THREE.Group;
  interiorL5Penthouse: THREE.Group;
  ring: THREE.Mesh;
}

export function buildWalkInPropertyMesh(
  bw: number,
  bd: number,
  bh: number,
  textures: ProceduralCityTextures
): WalkInPropertyVisual {
  const grp = new THREE.Group();
  const clickTargets: THREE.Object3D[] = [];

  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    color: 0x475569,
    roughness: 0.78,
    metalness: 0.18,
  });
  const lobbyFloorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.25,
  });
  const facadeMat = new THREE.MeshPhysicalMaterial({
    map: textures.glassMap,
    color: 0xcbd5e1,
    roughness: 0.18,
    metalness: 0.5,
    clearcoat: 0.85,
  });
  const lobbyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.34,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 });
  const trimMat = new THREE.MeshBasicMaterial({ color: 0x64748b });

  // Ground Lobby Plaza + Walk-In Lobby Shell (transparent glass curtain so interior is clearly visible!)
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(bw + 2.4, 0.45, bd + 2.4), concreteMat);
  plaza.position.y = 0.22;
  plaza.receiveShadow = true;
  grp.add(plaza);
  clickTargets.push(plaza);

  const floorTile = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.8, 0.2, bd - 0.8), lobbyFloorMat);
  floorTile.position.y = 0.48;
  grp.add(floorTile);

  const lobbyH = Math.min(4.8, bh * 0.32);
  // Corner Columns
  for (const [cx, cz] of [
    [-bw * 0.46, -bd * 0.46],
    [bw * 0.46, -bd * 0.46],
    [-bw * 0.46, bd * 0.46],
    [bw * 0.46, bd * 0.46],
  ]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, lobbyH, 0.95), steelMat);
    col.position.set(cx, lobbyH / 2 + 0.45, cz);
    grp.add(col);
  }

  // Open-Entry Lobby Glass Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(bw - 1.2, lobbyH, 0.35), concreteMat);
  backWall.position.set(0, lobbyH / 2 + 0.45, -bd * 0.46);
  grp.add(backWall);

  for (const sx of [-bw * 0.46, bw * 0.46]) {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.24, lobbyH * 0.9, bd * 0.86), lobbyGlassMat);
    sideWin.position.set(sx, lobbyH / 2 + 0.45, 0);
    grp.add(sideWin);
  }

  // Upper Tower Body above Lobby
  const upperH = Math.max(4, bh - lobbyH);
  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(bw, upperH, bd), facadeMat);
  upperBody.position.set(0, lobbyH + upperH / 2 + 0.45, 0);
  upperBody.castShadow = true;
  grp.add(upperBody);
  clickTargets.push(upperBody);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.9, 0.75, bd + 0.9), trimMat);
  trim.position.set(0, bh + 0.8, 0);
  grp.add(trim);

  // Level 1 Interior: Reception Counter + Glowing Dual Monitors + Lounge Sofa
  const interiorL1 = new THREE.Group();
  const desk = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.42, 1.1, 1.3), steelMat);
  desk.position.set(0, 1.1, -bd * 0.16);
  interiorL1.add(desk);
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(bw * 0.3, 0.65, 0.15),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
  );
  screen.position.set(0, 2.0, -bd * 0.16);
  interiorL1.add(screen);
  const sofa = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.8, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
  );
  sofa.position.set(-bw * 0.25, 0.9, bd * 0.16);
  interiorL1.add(sofa);
  grp.add(interiorL1);

  // Level 2 Interior: Twin Illuminated Server Racks + Conference Table
  const interiorL2 = new THREE.Group();
  for (const rx of [-bw * 0.28, bw * 0.28]) {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 })
    );
    rack.position.set(rx, 1.9, -bd * 0.26);
    interiorL2.add(rack);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 2.1, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    led.position.set(rx, 1.9, -bd * 0.26 + 0.62);
    interiorL2.add(led);
  }
  grp.add(interiorL2);

  // Level 3: Rooftop Defense Turret
  const interiorL3Turret = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 3.8), steelMat);
  interiorL3Turret.position.set(0, bh + 1.9, 0);
  interiorL3Turret.visible = false;
  grp.add(interiorL3Turret);

  // Level 4 Interior: Bank Vault Door + Gold Bullion Pallets
  const interiorL4Vault = new THREE.Group();
  const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 16), steelMat);
  vaultDoor.rotation.x = Math.PI / 2;
  vaultDoor.position.set(bw * 0.2, 2.1, -bd * 0.4);
  interiorL4Vault.add(vaultDoor);
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, metalness: 0.95, roughness: 0.15 });
  const goldStack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.8), goldMat);
  goldStack.position.set(bw * 0.22, 1.1, bd * 0.12);
  interiorL4Vault.add(goldStack);
  grp.add(interiorL4Vault);

  // Level 5 Interior: Holographic Command Table + Rooftop Penthouse Crown
  const interiorL5Penthouse = new THREE.Group();
  const holo = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.4, 0.6, 16),
    new THREE.MeshBasicMaterial({ color: 0xa855f7 })
  );
  holo.position.set(0, 2.2, 0.4);
  interiorL5Penthouse.add(holo);
  const penthouseBox = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.64, 2.6, bd * 0.64), facadeMat);
  penthouseBox.position.set(0, bh + 2.4, 0);
  interiorL5Penthouse.add(penthouseBox);
  grp.add(interiorL5Penthouse);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(bw * 0.72, bw * 0.84, 32),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.52;
  ring.visible = false;
  grp.add(ring);

  return {
    group: grp,
    clickTargets,
    trimMat,
    facadeMat,
    interiorL1,
    interiorL2,
    interiorL3Turret,
    interiorL4Vault,
    interiorL5Penthouse,
    ring,
  };
}

// Fortified Faction Base Compound Builder
export function buildFactionBaseGroup(
  faction: FactionDef,
  textures: ProceduralCityTextures
): THREE.Group {
  const grp = new THREE.Group();
  const fColor = new THREE.Color(faction.color);

  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    color: 0x475569,
    roughness: 0.76,
    metalness: 0.18,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    map: textures.glassMap,
    roughness: 0.16,
    metalness: 0.58,
    clearcoat: 0.88,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: fColor });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.3 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 30), concreteMat);
  pad.position.y = 0.3;
  pad.receiveShadow = true;
  grp.add(pad);

  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(30, 2.8, 1.2), concreteMat);
  wallBack.position.set(0, 1.7, -14.4);
  grp.add(wallBack);

  for (const sx of [-14.4, 14.4]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.8, 28), concreteMat);
    sideWall.position.set(sx, 1.7, 0);
    grp.add(sideWall);
  }
  for (const gx of [-9.2, 9.2]) {
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.8, 1.2), concreteMat);
    frontWall.position.set(gx, 1.7, 14.4);
    grp.add(frontWall);
  }

  for (const [tx, tz] of [[-14, -14], [14, -14], [-14, 14], [14, 14]]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.2, 2.8), concreteMat);
    tower.position.set(tx, 3.8, tz);
    tower.castShadow = true;
    grp.add(tower);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.5, 3.1), beaconMat);
    cap.position.set(tx, 7.6, tz);
    grp.add(cap);
  }

  const citadel = new THREE.Mesh(new THREE.BoxGeometry(10, 19, 10), glassMat);
  citadel.position.set(-4, 9.8, -5);
  citadel.castShadow = true;
  grp.add(citadel);

  const spireCrown = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.9, 10.6), beaconMat);
  spireCrown.position.set(-4, 19.6, -5);
  grp.add(spireCrown);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 6.5, 8), steelMat);
  antenna.position.set(-4, 23, -5);
  grp.add(antenna);

  const spawnPad = new THREE.Mesh(new THREE.RingGeometry(2.8, 4.0, 28), beaconMat);
  spawnPad.rotation.x = -Math.PI / 2;
  spawnPad.position.set(6.5, 0.65, 5.5);
  grp.add(spawnPad);

  const heliPad = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 0.4, 9.5),
    new THREE.MeshStandardMaterial({ map: textures.helipadMap, roughness: 0.7 })
  );
  heliPad.position.set(7.5, 0.75, -6.5);
  grp.add(heliPad);

  return grp;
}

// Player Personal Base Compound Builder (Upgradeable Levels 1-5 + Open Service Bay with Car Lift)
export function buildPlayerPersonalBaseGroup(
  textures: ProceduralCityTextures
): {
  group: THREE.Group;
  tier2Group: THREE.Group;
  tier3Turrets: THREE.Mesh[];
  tier4Group: THREE.Group;
  tier5Crown: THREE.Mesh;
} {
  const grp = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    color: 0x475569,
    roughness: 0.76,
    metalness: 0.2,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    map: textures.glassMap,
    roughness: 0.16,
    metalness: 0.6,
    clearcoat: 0.9,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 });
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(30, 0.65, 30), concreteMat);
  pad.position.y = 0.32;
  pad.receiveShadow = true;
  grp.add(pad);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(30, 2.6, 1.1), concreteMat);
  backWall.position.set(0, 1.6, -14.4);
  grp.add(backWall);

  for (const sx of [-14.4, 14.4]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 28), concreteMat);
    sw.position.set(sx, 1.6, 0);
    grp.add(sw);
  }
  for (const gx of [-9.4, 9.4]) {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(10.2, 2.6, 1.1), concreteMat);
    fw.position.set(gx, 1.6, 14.4);
    grp.add(fw);
  }

  // Open-Front Garage Canopy + Hydraulic Lift Posts + Tool Bench inside
  const garageRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.65, 10.4), glassMat);
  garageRoof.position.set(-6.5, 5.2, -5.5);
  garageRoof.castShadow = true;
  grp.add(garageRoof);

  const garageBack = new THREE.Mesh(new THREE.BoxGeometry(11.2, 4.6, 0.6), concreteMat);
  garageBack.position.set(-6.5, 2.7, -10.3);
  grp.add(garageBack);

  for (const px of [-11.8, -1.2]) {
    const gSide = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.6, 10.0), glassMat);
    gSide.position.set(px, 2.7, -5.5);
    grp.add(gSide);
  }
  const liftPostL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 0.45), amberMat);
  liftPostL.position.set(-8.2, 2.2, -5.5);
  const liftPostR = liftPostL.clone();
  liftPostR.position.set(-4.8, 2.2, -5.5);
  grp.add(liftPostL, liftPostR);

  const spawnPad = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 28), amberMat);
  spawnPad.rotation.x = -Math.PI / 2;
  spawnPad.position.set(5.5, 0.68, 5.5);
  grp.add(spawnPad);

  const tier2Group = new THREE.Group();
  const armory = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.4, 8.5), steelMat);
  armory.position.set(7.5, 2.6, -6.5);
  tier2Group.add(armory);
  grp.add(tier2Group);

  const tier3Turrets: THREE.Mesh[] = [];
  for (const tx of [-12, 12]) {
    const turret = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 3.8), steelMat);
    turret.position.set(tx, 3.8, 12);
    grp.add(turret);
    tier3Turrets.push(turret);
  }

  const tier4Group = new THREE.Group();
  const heli = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.5, 9.6),
    new THREE.MeshStandardMaterial({ map: textures.helipadMap, roughness: 0.7 })
  );
  heli.position.set(7.5, 5.1, -6.5);
  tier4Group.add(heli);
  grp.add(tier4Group);

  const tier5Crown = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 1.2, 10.6),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  tier5Crown.position.set(-6.5, 6.2, -5.5);
  grp.add(tier5Crown);

  return { group: grp, tier2Group, tier3Turrets, tier4Group, tier5Crown };
}

// Commercial Airliner Builder for International Airport
function buildJumboJet(paintColor: number): THREE.Group {
  const jet = new THREE.Group();
  const fuselageMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.35,
    roughness: 0.24,
    clearcoat: 0.9,
  });
  const liveryMat = new THREE.MeshPhysicalMaterial({
    color: paintColor,
    metalness: 0.5,
    roughness: 0.25,
    clearcoat: 0.9,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.4 });
  const engineMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 13.5, 16), fuselageMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = 2.2;
  body.castShadow = true;
  jet.add(body);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 16), fuselageMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(8.15, 2.2, 0);
  jet.add(nose);

  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.2), glassMat);
  cockpit.position.set(7.1, 2.65, 0);
  jet.add(cockpit);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.26, 15.2), liveryMat);
  wing.position.set(0.2, 1.9, 0);
  jet.add(wing);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.28), liveryMat);
  tailFin.position.set(-5.8, 4.1, 0);
  tailFin.rotation.z = 0.25;
  jet.add(tailFin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 5.8), fuselageMat);
  hStab.position.set(-6.0, 2.5, 0);
  jet.add(hStab);

  for (const ez of [-4.6, -2.4, 2.4, 4.6]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 2.1, 12), engineMat);
    eng.rotation.z = Math.PI / 2;
    eng.position.set(0.8, 1.45, ez);
    jet.add(eng);
  }
  return jet;
}

// Super Large International Airport Complex (Runways, Walk-In Concourse Interior, ATC Tower, Hangars, Jets)
export function buildInternationalAirport(
  textures: ProceduralCityTextures
): { group: THREE.Group; radarDish: THREE.Object3D } {
  const grp = new THREE.Group();

  const tarmacMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    color: 0x334155,
    roughness: 0.85,
    metalness: 0.08,
  });
  const runwayMat = new THREE.MeshStandardMaterial({
    map: textures.runwayMap,
    bumpMap: textures.roadBump,
    bumpScale: 0.04,
    roughness: 0.72,
    metalness: 0.06,
  });
  const terminalGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.36,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.4 });
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.45 });

  // Huge Airfield Apron Slab (320 x 110)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(320, 0.5, 110), tarmacMat);
  apron.position.y = 0.22;
  apron.receiveShadow = true;
  grp.add(apron);

  // Main Runway 09L/27R + Parallel Runway 09R/27L
  const runwayMain = new THREE.Mesh(new THREE.BoxGeometry(290, 0.6, 18), runwayMat);
  runwayMain.position.set(0, 0.28, 32);
  runwayMain.receiveShadow = true;
  grp.add(runwayMain);

  const runwayAux = new THREE.Mesh(new THREE.BoxGeometry(240, 0.6, 13), runwayMat);
  runwayAux.position.set(-12, 0.28, 10);
  runwayAux.receiveShadow = true;
  grp.add(runwayAux);

  // Yellow Taxiway Connector Strips + Approach Light Beacons
  const taxiMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  for (const tx of [-95, -35, 25, 85]) {
    const conn = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.64, 42), taxiMat);
    conn.position.set(tx, 0.28, 12);
    grp.add(conn);
  }
  const lightWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const lightAmber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  for (let lx = -140; lx <= 140; lx += 28) {
    for (const lz of [22, 42]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), lx > 70 ? lightAmber : lightWhite);
      b.position.set(lx, 0.65, lz);
      grp.add(b);
    }
  }

  // Transparent Concourse Curtain + Furnished Check-In Desks, Waiting Benches & Departure Board Inside
  const terminalGlass = new THREE.Mesh(new THREE.BoxGeometry(92, 9.2, 20), terminalGlassMat);
  terminalGlass.position.set(-22, 5.0, -32);
  grp.add(terminalGlass);

  const concourseFloor = new THREE.Mesh(
    new THREE.BoxGeometry(90, 0.3, 18),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  concourseFloor.position.set(-22, 0.6, -32);
  grp.add(concourseFloor);

  for (let cx = -56; cx <= 12; cx += 16) {
    const checkInDesk = new THREE.Mesh(new THREE.BoxGeometry(7, 1.4, 2.2), roofMat);
    checkInDesk.position.set(cx, 1.4, -36);
    grp.add(checkInDesk);

    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.85, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 })
    );
    bench.position.set(cx, 1.1, -27);
    grp.add(bench);
  }

  const flightBoard = new THREE.Mesh(
    new THREE.BoxGeometry(28, 3.2, 0.4),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  flightBoard.position.set(-22, 6.2, -37);
  grp.add(flightBoard);

  const roofArch = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 96, 14, 1, false, 0, Math.PI), roofMat);
  roofArch.rotation.z = Math.PI / 2;
  roofArch.scale.set(1, 0.35, 1.08);
  roofArch.position.set(-22, 9.8, -32);
  grp.add(roofArch);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(64, 0.7, 7), roofMat);
  canopy.position.set(-22, 4.4, -44);
  grp.add(canopy);

  // 4 Boarding Jetways
  for (const jx of [-52, -32, -12, 8]) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 11), roofMat);
    bridge.position.set(jx, 3.8, -17);
    grp.add(bridge);
  }

  // Air Traffic Control (ATC) Tower + Rotating Radar Dish
  const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.8, 26, 12), roofMat);
  atcShaft.position.set(44, 13.2, -32);
  atcShaft.castShadow = true;
  grp.add(atcShaft);

  const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 4.2, 4.4, 12), terminalGlassMat);
  atcCab.position.set(44, 27.6, -32);
  grp.add(atcCab);

  const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.8, 12), roofMat);
  atcRoof.position.set(44, 30.2, -32);
  grp.add(atcRoof);

  const radarDish = new THREE.Group();
  radarDish.position.set(44, 32.5, -32);
  const dishBar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.3, 0.6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  radarDish.add(dishBar);
  grp.add(radarDish);

  // 3 Wide Aircraft Hangars
  for (const [hx, hz] of [[84, -26], [116, -26], [-108, -26]]) {
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 22), hangarMat);
    hBody.position.set(hx, 4.9, hz);
    hBody.castShadow = true;
    grp.add(hBody);

    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(19, 7.6, 0.6), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    hDoor.position.set(hx, 4.0, hz + 11.1);
    grp.add(hDoor);
  }

  // 3 Parked & Runway-Staging Commercial Jumbo Jets
  const jet1 = buildJumboJet(0x0284c7);
  jet1.position.set(-48, 0.5, -8);
  jet1.rotation.y = Math.PI / 2;
  grp.add(jet1);

  const jet2 = buildJumboJet(0xea580c);
  jet2.position.set(4, 0.5, -8);
  jet2.rotation.y = Math.PI / 2;
  grp.add(jet2);

  const jet3 = buildJumboJet(0xf59e0b);
  jet3.position.set(-96, 0.5, 32);
  grp.add(jet3);

  return { group: grp, radarDish };
}

// Vice Crown Mega Mall & Entertainment Complex (Transparent Atrium Interior + Multi-Tier Balconies + Fountain + 4-Level Garage)
export function buildMegaMall(textures: ProceduralCityTextures): THREE.Group {
  const grp = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.artDecoMap,
    color: 0xf1f5f9,
    roughness: 0.48,
    metalness: 0.15,
  });
  const skylightMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.4,
  });
  const neonPink = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const neonCyan = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
  const poolMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.06,
    metalness: 0.2,
    clearcoat: 1.0,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ map: textures.concreteMap, color: 0x64748b, roughness: 0.82 });

  // Grand Mall Marble Podium Base (70 x 98)
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(70, 0.6, 98), concreteMat);
  plaza.position.y = 0.28;
  plaza.receiveShadow = true;
  grp.add(plaza);

  // Main Galleria Hall + Hollow Glass Atrium East Wing with Visible Interior Store Balconies
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(20, 13, 52), stoneMat);
  mainHall.position.set(-16, 6.8, -12);
  mainHall.castShadow = true;
  grp.add(mainHall);

  const atriumGlass = new THREE.Mesh(new THREE.BoxGeometry(16, 12.6, 48), skylightMat);
  atriumGlass.position.set(2, 6.6, -12);
  grp.add(atriumGlass);

  // Multi-Tier Interior Shopping Balconies + Boutique Glow Strips Visible Inside Atrium
  for (const tierY of [4.4, 8.6]) {
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(14, 0.45, 44), stoneMat);
    balcony.position.set(2, tierY, -12);
    grp.add(balcony);

    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(14.3, 0.25, 44.3), neonCyan);
    glowStrip.position.set(2, tierY - 0.15, -12);
    grp.add(glowStrip);
  }

  const skylightVault = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 46, 14, 1, false, 0, Math.PI),
    skylightMat
  );
  skylightVault.rotation.x = Math.PI / 2;
  skylightVault.scale.set(1.15, 1, 0.42);
  skylightVault.position.set(-8, 13.3, -12);
  grp.add(skylightVault);

  // Neon Miami / Vice Fascia Trim Bands
  const trim1 = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.7, 52.8), neonPink);
  trim1.position.set(-8, 12.8, -12);
  grp.add(trim1);

  const trim2 = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.5, 52.8), neonCyan);
  trim2.position.set(-8, 7.2, -12);
  grp.add(trim2);

  // Valet Entrance Porte-Cochère + Illuminated Fountain Pool
  const fountainBasin = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.9, 24), stoneMat);
  fountainBasin.position.set(20, 0.75, -12);
  grp.add(fountainBasin);

  const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 0.95, 24), poolMat);
  fountainWater.position.set(20, 0.8, -12);
  grp.add(fountainWater);

  const fountainSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 3.6, 12), neonCyan);
  fountainSpire.position.set(20, 2.4, -12);
  grp.add(fountainSpire);

  // 4-Level Multi-Deck Parking Garage (South Wing)
  for (let lv = 0; lv < 4; lv++) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(34, 0.8, 28), concreteMat);
    deck.position.set(-6, 1.2 + lv * 3.4, 31);
    deck.castShadow = true;
    grp.add(deck);
  }
  const garageTrim = new THREE.Mesh(new THREE.BoxGeometry(34.5, 0.6, 28.5), neonCyan);
  garageTrim.position.set(-6, 12.2, 31);
  grp.add(garageTrim);

  return grp;
}

// Coastal Beachfront, Animated Ocean, Causeway Bridge & Marina Yachts (GTA 6 Ocean Drive Feel)
export function buildCoastalWaterfront(
  textures: ProceduralCityTextures
): { group: THREE.Group; oceanMat: THREE.MeshPhysicalMaterial } {
  const grp = new THREE.Group();

  // Golden Sandy Beach Strip (East Coastline)
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xe6c794, roughness: 0.94, metalness: 0.02 });
  const beach = new THREE.Mesh(new THREE.BoxGeometry(28, 0.55, 620), sandMat);
  beach.position.set(222, 0.12, 30);
  beach.receiveShadow = true;
  grp.add(beach);

  // Animated Glistening Turquoise Coastal Ocean
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c88b8,
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    bumpMap: textures.waterBump,
    bumpScale: 0.18,
  });
  const oceanEast = new THREE.Mesh(new THREE.PlaneGeometry(520, 1120), oceanMat);
  oceanEast.rotation.x = -Math.PI / 2;
  oceanEast.position.set(494, -0.05, 40);
  grp.add(oceanEast);

  const oceanSouth = new THREE.Mesh(new THREE.PlaneGeometry(1120, 380), oceanMat);
  oceanSouth.rotation.x = -Math.PI / 2;
  oceanSouth.position.set(0, -0.05, 495);
  grp.add(oceanSouth);

  // Marina Wooden Piers + 4 Luxury Motor Yachts
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x8a6142, roughness: 0.85 });
  const yachtHullMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.16, clearcoat: 1.0 });
  const yachtGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.06, clearcoat: 1.0 });

  for (const pz of [18, 54]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(36, 0.6, 4.2), pierMat);
    pier.position.set(248, 0.48, pz);
    grp.add(pier);

    for (const side of [-8, 8]) {
      const yacht = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.4, 3.6), yachtHullMat);
      hull.position.y = 0.7;
      yacht.add(hull);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 2.9), yachtGlassMat);
      upper.position.set(-0.6, 1.9, 0);
      yacht.add(upper);
      const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.3, 2.7), yachtHullMat);
      sunDeck.position.set(-0.6, 2.65, 0);
      yacht.add(sunDeck);
      yacht.position.set(254, 0, pz + side);
      grp.add(yacht);
    }
  }

  // Harbor Luxury Island (connected to Mumbai Marine Drive by the Bandra-Worli Cable-Stayed Sea Link!)
  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(36, 42, 1.4, 28),
    new THREE.MeshStandardMaterial({ map: textures.concreteMap, color: 0x334155, roughness: 0.8 })
  );
  islandBase.position.set(296, 0.35, -6);
  islandBase.receiveShadow = true;
  grp.add(islandBase);

  const islandLawn = new THREE.Mesh(
    new THREE.CylinderGeometry(31, 33, 0.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x246b42, roughness: 0.9 })
  );
  islandLawn.position.set(296, 1.15, -6);
  grp.add(islandLawn);

  const islandHelipad = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.3, 11),
    new THREE.MeshStandardMaterial({ map: textures.helipadMap, roughness: 0.7 })
  );
  islandLawn.add(islandHelipad);
  islandHelipad.position.set(0, 0.32, 0);

  // Victoria Harbour Traditional Red-Sail Junk Boat (Hong Kong Northeast Bay)
  const junk = new THREE.Group();
  const junkHull = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.4, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 })
  );
  junkHull.position.y = 0.7;
  junk.add(junkHull);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75, side: THREE.DoubleSide });
  for (const sx of [-1.4, 1.5]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.2, 6), pierMat);
    mast.position.set(sx, 3.8, 0);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 4.4), sailMat);
    sail.position.set(sx, 4.1, 0);
    sail.rotation.y = Math.PI / 2;
    junk.add(mast, sail);
  }
  junk.position.set(238, 0, -106);
  junk.rotation.y = 0.45;
  grp.add(junk);

  return { group: grp, oceanMat };
}

export interface SplineRoadMeshResult {
  group: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  length: number;
}

// Builds a smooth extruded asphalt ribbon with curb shoulders, elevated concrete viaduct piers & guardrails
export function buildCurvedRoadRibbon(
  points: Array<{ x: number; y?: number; z: number }>,
  width: number,
  closed: boolean,
  isBridge: boolean,
  roadTexture: THREE.CanvasTexture,
  roadBump: THREE.CanvasTexture,
  curbMat: THREE.Material,
  pierMat: THREE.Material
): SplineRoadMeshResult {
  const grp = new THREE.Group();
  const vecs = points.map((p) => new THREE.Vector3(p.x, p.y ?? 0.24, p.z));
  const curve = new THREE.CatmullRomCurve3(vecs, closed, 'catmullrom', 0.38);
  const length = curve.getLength();
  const segs = Math.max(24, Math.round(length / 4.2));

  const tex = roadTexture.clone();
  tex.needsUpdate = true;
  tex.repeat.set(1, Math.max(2, Math.round(length / 18)));
  const bump = roadBump.clone();
  bump.needsUpdate = true;
  bump.repeat.set(1, Math.max(2, Math.round(length / 18)));

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: bump,
    bumpScale: 0.05,
    roughness: 0.74,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const curbPositions: number[] = [];
  const curbIndices: number[] = [];

  const halfW = width * 0.5;
  const curbW = 0.65;
  const up = new THREE.Vector3(0, 1, 0);
  const pts = curve.getSpacedPoints(segs);

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const pt = pts[i];
    const tangent = curve.getTangentAt(Math.min(0.999, Math.max(0.001, u))).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const lx = pt.x - right.x * halfW;
    const lz = pt.z - right.z * halfW;
    const rx = pt.x + right.x * halfW;
    const rz = pt.z + right.z * halfW;

    positions.push(lx, pt.y + 0.02, lz, rx, pt.y + 0.02, rz);
    uvs.push(0, u, 1, u);

    // Left & Right Curb shoulders
    const lOutX = pt.x - right.x * (halfW + curbW);
    const lOutZ = pt.z - right.z * (halfW + curbW);
    const rOutX = pt.x + right.x * (halfW + curbW);
    const rOutZ = pt.z + right.z * (halfW + curbW);
    const curbH = pt.y + (isBridge ? 0.36 : 0.14);
    curbPositions.push(
      lOutX, curbH, lOutZ,
      lx, curbH, lz,
      rx, curbH, rz,
      rOutX, curbH, rOutZ
    );

    if (i < segs) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      const cb = i * 4;
      curbIndices.push(
        cb, cb + 4, cb + 1, cb + 1, cb + 4, cb + 5,
        cb + 2, cb + 6, cb + 3, cb + 3, cb + 6, cb + 7
      );
    }

    // Elevated deck underside & concrete support piers where road rises above ground
    if (pt.y > 1.3 && i % 8 === 0 && i > 0 && i < segs) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, pt.y + 0.2, 2.2), pierMat);
      pier.position.set(pt.x, pt.y * 0.5, pt.z);
      grp.add(pier);
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);
  roadGeo.computeVertexNormals();
  const roadMesh = new THREE.Mesh(roadGeo, mat);
  roadMesh.receiveShadow = true;
  grp.add(roadMesh);

  const curbGeo = new THREE.BufferGeometry();
  curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbPositions, 3));
  curbGeo.setIndex(curbIndices);
  curbGeo.computeVertexNormals();
  grp.add(new THREE.Mesh(curbGeo, curbMat));

  return { group: grp, curve, length };
}

// Builds Austin's winding Lady Bird / Barton River ribbon + stone embankments
export function buildWindingRiver(
  points: Array<{ x: number; z: number }>,
  oceanMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p.x, 0.06, p.z)));
  const segs = 90;
  const pts = curve.getSpacedPoints(segs);
  const up = new THREE.Vector3(0, 1, 0);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const bankPositions: number[] = [];
  const bankIndices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const pt = pts[i];
    const tan = curve.getTangentAt(Math.min(0.999, Math.max(0.001, u))).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();
    const halfW = 7.2 + Math.sin(u * Math.PI * 3) * 1.4;

    positions.push(
      pt.x - right.x * halfW, 0.08, pt.z - right.z * halfW,
      pt.x + right.x * halfW, 0.08, pt.z + right.z * halfW
    );
    uvs.push(0, u * 8, 1, u * 8);

    const bW = halfW + 2.4;
    bankPositions.push(
      pt.x - right.x * bW, 0.12, pt.z - right.z * bW,
      pt.x - right.x * halfW, 0.12, pt.z - right.z * halfW,
      pt.x + right.x * halfW, 0.12, pt.z + right.z * halfW,
      pt.x + right.x * bW, 0.12, pt.z + right.z * bW
    );

    if (i < segs) {
      const b = i * 2;
      indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      const bb = i * 4;
      bankIndices.push(
        bb, bb + 4, bb + 1, bb + 1, bb + 4, bb + 5,
        bb + 2, bb + 6, bb + 3, bb + 3, bb + 6, bb + 7
      );
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  grp.add(new THREE.Mesh(geo, oceanMat));

  const bankGeo = new THREE.BufferGeometry();
  bankGeo.setAttribute('position', new THREE.Float32BufferAttribute(bankPositions, 3));
  bankGeo.setIndex(bankIndices);
  bankGeo.computeVertexNormals();
  grp.add(
    new THREE.Mesh(
      bankGeo,
      new THREE.MeshStandardMaterial({ color: 0x2f6f44, roughness: 0.92 })
    )
  );

  return grp;
}

export interface FiveCityLandmarksResult {
  group: THREE.Group;
  londonEyeWheel: THREE.Group;
}

// Iconic 5-City Landmarks: NYC Central Park + Flatiron + Times Square, London Big Ben + Eye + Phone Booths,
// Austin Texas Capitol + Pennybacker Arch Bridge, Hong Kong BoC Diagonal Truss + Neon Canyons,
// Mumbai Bandra-Worli Cable-Stayed Sea Link + Gateway of India + Queen's Necklace + Sky Mansion
export function buildFiveCityLandmarks(
  textures: ProceduralCityTextures
): FiveCityLandmarksResult {
  const grp = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.artDecoMap,
    color: 0xe6dccb,
    roughness: 0.55,
    metalness: 0.1,
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    color: 0xc49f72,
    roughness: 0.68,
    metalness: 0.08,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
  const rustSteelMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, metalness: 0.65, roughness: 0.45 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    map: textures.glassMap,
    roughness: 0.14,
    metalness: 0.62,
    clearcoat: 0.9,
  });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x256d42, roughness: 0.9 });

  // =========================================================================
  // 1. NEW YORK CITY: Central Park Lake & Lawn + Flatiron Wedge + Times Square Media
  // =========================================================================
  const centralPark = new THREE.Group();
  centralPark.position.set(0, 0, -68);
  const cpLawn = new THREE.Mesh(new THREE.BoxGeometry(40, 0.35, 36), grassMat);
  cpLawn.position.y = 0.18;
  cpLawn.receiveShadow = true;
  centralPark.add(cpLawn);

  const cpPond = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 9.2, 0.4, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.12, clearcoat: 1.0 })
  );
  cpPond.scale.set(1.35, 1, 0.8);
  cpPond.position.set(0, 0.24, 2);
  centralPark.add(cpPond);

  const cpBridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 14), stoneMat);
  cpBridge.position.set(0, 0.8, 2);
  centralPark.add(cpBridge);
  grp.add(centralPark);

  // Triangular Flatiron Building at Broadway Junction (-24, 24)
  const flatiron = new THREE.Group();
  flatiron.position.set(-24, 0, 24);
  const flatGeo = new THREE.CylinderGeometry(5.8, 6.2, 28, 3);
  const flatMesh = new THREE.Mesh(flatGeo, stoneMat);
  flatMesh.position.y = 14;
  flatMesh.rotation.y = Math.PI / 4;
  flatMesh.castShadow = true;
  flatiron.add(flatMesh);
  const flatCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(6.0, 6.0, 1.2, 3),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  flatCrown.position.y = 28.4;
  flatCrown.rotation.y = Math.PI / 4;
  flatiron.add(flatCrown);
  grp.add(flatiron);

  // Times Square Luminous Media Billboards along Broadway / Fifth Ave
  const billboardColors = [0x38bdf8, 0xf43f5e, 0xfacc15, 0x22d3ee];
  [
    [16, 10, -18, 0],
    [-16, 12, -16, Math.PI / 4],
    [18, 9, 16, -Math.PI / 4],
  ].forEach(([bx, by, bz, ry], idx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(5.8, 8.2, 0.7), steelMat);
    frame.position.set(bx, by, bz);
    frame.rotation.y = ry;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 7.4, 0.82),
      new THREE.MeshBasicMaterial({ color: billboardColors[idx % billboardColors.length] })
    );
    screen.position.set(bx, by, bz);
    screen.rotation.y = ry;
    grp.add(frame, screen);
  });

  // =========================================================================
  // 2. LONDON: Big Ben Elizabeth Tower + Rotating London Eye + Red Phone Booths
  // =========================================================================
  const bigBen = new THREE.Group();
  bigBen.position.set(-116, 0, -64);
  const benBase = new THREE.Mesh(new THREE.BoxGeometry(10, 4.5, 16), stoneMat);
  benBase.position.set(0, 2.25, 0);
  bigBen.add(benBase);

  const benShaft = new THREE.Mesh(new THREE.BoxGeometry(5.2, 30, 5.2), stoneMat);
  benShaft.position.set(0, 17, 0);
  benShaft.castShadow = true;
  bigBen.add(benShaft);

  const benClockBox = new THREE.Mesh(new THREE.BoxGeometry(5.8, 5.6, 5.8), stoneMat);
  benClockBox.position.set(0, 33.5, 0);
  bigBen.add(benClockBox);

  const clockMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  for (const [cx, cz, ry] of [
    [0, 2.95, 0],
    [0, -2.95, 0],
    [2.95, 0, Math.PI / 2],
    [-2.95, 0, Math.PI / 2],
  ]) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.25, 18), clockMat);
    dial.rotation.x = Math.PI / 2;
    dial.rotation.z = ry;
    dial.position.set(cx, 33.5, cz);
    bigBen.add(dial);
  }
  const benSpire = new THREE.Mesh(
    new THREE.ConeGeometry(3.8, 12, 4),
    new THREE.MeshStandardMaterial({ color: 0x1e3a3a, roughness: 0.6, metalness: 0.35 })
  );
  benSpire.rotation.y = Math.PI / 4;
  benSpire.position.set(0, 42.3, 0);
  bigBen.add(benSpire);
  grp.add(bigBen);

  // Rotating London Eye Ferris Wheel (-178, -18)
  const eyeBase = new THREE.Group();
  eyeBase.position.set(-178, 0, -18);
  const legMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.3 });
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 22, 8), legMat);
    leg.position.set(side * 4.5, 10, 0);
    leg.rotation.z = side * 0.26;
    eyeBase.add(leg);
  }
  const londonEyeWheel = new THREE.Group();
  londonEyeWheel.position.set(0, 19.5, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.42, 10, 48), legMat);
  rim.rotation.y = Math.PI / 2;
  londonEyeWheel.add(rim);
  const podMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let p = 0; p < 14; p++) {
    const a = (p / 14) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 13.5, 4), steelMat);
    spoke.position.set(0, Math.sin(a) * 6.75, Math.cos(a) * 6.75);
    spoke.rotation.x = Math.PI / 2 - a;
    londonEyeWheel.add(spoke);

    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 0.85, 4, 8), podMat);
    pod.position.set(0, Math.sin(a) * 14.1, Math.cos(a) * 14.1);
    londonEyeWheel.add(pod);
  }
  eyeBase.add(londonEyeWheel);
  grp.add(eyeBase);

  // Iconic Red Telephone Booths along Regent Crescent
  const redBoothMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.3 });
  for (const [bx, bz] of [[-158, -32], [-118, -94], [-62, -138], [-128, -56]]) {
    const booth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.7, 1.1), redBoothMat);
    booth.position.set(bx, 1.45, bz);
    grp.add(booth);
  }

  // =========================================================================
  // 3. AUSTIN: Texas Limestone Capitol Dome + Pennybacker Steel Arch Bridge + SoCo Neon
  // =========================================================================
  const capitol = new THREE.Group();
  capitol.position.set(-96, 0, 108);
  const capLawn = new THREE.Mesh(new THREE.BoxGeometry(30, 0.35, 24), grassMat);
  capLawn.position.y = 0.18;
  capitol.add(capLawn);

  const sunsetGranite = new THREE.MeshStandardMaterial({ color: 0xd9b89c, roughness: 0.65 });
  const capBody = new THREE.Mesh(new THREE.BoxGeometry(20, 7.5, 11), sunsetGranite);
  capBody.position.y = 4.1;
  capBody.castShadow = true;
  capitol.add(capBody);

  const capDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 7.0, 20), sunsetGranite);
  capDrum.position.y = 11.2;
  capitol.add(capDrum);

  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(4.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    sunsetGranite
  );
  capDome.position.y = 14.6;
  capitol.add(capDome);

  const capLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 1.1, 3.2, 10),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  capLantern.position.y = 20.2;
  capitol.add(capLantern);
  grp.add(capitol);

  // Pennybacker Steel Arch Bridge carrying South Congress over Lady Bird River (-154, 62)
  const penny = new THREE.Group();
  penny.position.set(-154, 0, 62);
  penny.rotation.y = 0.72;
  for (const side of [-4.6, 4.6]) {
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side, 0.4, -14),
      new THREE.Vector3(side, 9.5, -7),
      new THREE.Vector3(side, 12.8, 0),
      new THREE.Vector3(side, 9.5, 7),
      new THREE.Vector3(side, 0.4, 14),
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 20, 0.52, 8, false), rustSteelMat);
    penny.add(arch);
    for (let zOff = -8; zOff <= 8; zOff += 4) {
      const h = 12.4 - (zOff * zOff) * 0.08;
      const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h, 4), steelMat);
      hanger.position.set(side, h * 0.5 + 0.4, zOff);
      penny.add(hanger);
    }
  }
  grp.add(penny);

  // =========================================================================
  // 4. HONG KONG: Bank of China Diagonal-Truss Tower + Two IFC + Neon Sign Canyons
  // =========================================================================
  const boc = new THREE.Group();
  boc.position.set(96, 0, -138);
  const bocPodium = new THREE.Mesh(new THREE.BoxGeometry(15, 4.5, 15), stoneMat);
  bocPodium.position.y = 2.25;
  boc.add(bocPodium);

  const bocTiers = [
    { h: 24, w: 11.5, x: 0, z: 0, y: 16.5 },
    { h: 22, w: 8.6, x: 1.4, z: -1.4, y: 37 },
    { h: 20, w: 5.8, x: 2.2, z: -2.2, y: 55 },
  ];
  for (const tier of bocTiers) {
    const prism = new THREE.Mesh(new THREE.BoxGeometry(tier.w, tier.h, tier.w), glassMat);
    prism.position.set(tier.x, tier.y, tier.z);
    prism.castShadow = true;
    boc.add(prism);

    const truss = new THREE.Mesh(
      new THREE.BoxGeometry(tier.w + 0.45, 0.7, tier.w + 0.45),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    truss.position.set(tier.x, tier.y, tier.z);
    truss.rotation.z = 0.68;
    boc.add(truss);
  }
  const bocSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.35, 14, 6), steelMat);
  bocSpire.position.set(2.2, 72, -2.2);
  boc.add(bocSpire);
  grp.add(boc);

  // Kowloon Stacked Cantilever Neon Street Signs (Hong Kong)
  const hkNeonColors = [0x10b981, 0xf43f5e, 0x38bdf8, 0xf59e0b, 0xa855f7];
  for (let i = 0; i < 14; i++) {
    const sx = 78 + (i % 5) * 11;
    const sz = -132 + Math.floor(i / 5) * 14;
    const sy = 5.5 + (i % 4) * 3.2;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.5, 0.45),
      new THREE.MeshBasicMaterial({ color: hkNeonColors[i % hkNeonColors.length] })
    );
    sign.position.set(sx, sy, sz);
    grp.add(sign);
  }

  // =========================================================================
  // 5. MUMBAI: Bandra-Worli Cable-Stayed Sea Link + Gateway of India + Queen's Necklace + Sky Mansion
  // =========================================================================
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, metalness: 0.2 });

  // Twin Cable-Stayed Diamond Pylons on the Sea Link Bridge
  for (const [px, pz, ry] of [
    [248, -54, 0],
    [288, 52, 0.82],
  ]) {
    const pylonGrp = new THREE.Group();
    pylonGrp.position.set(px, 0, pz);
    pylonGrp.rotation.y = ry;
    for (const side of [-5.2, 5.2]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 31, 2.2), pylonMat);
      leg.position.set(0, 15.5, side);
      leg.rotation.x = side > 0 ? 0.12 : -0.12;
      pylonGrp.add(leg);
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 8.8), pylonMat);
    crossBeam.position.set(0, 26, 0);
    pylonGrp.add(crossBeam);

    const beacon = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.8, 5.2),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    beacon.position.set(0, 31.2, 0);
    pylonGrp.add(beacon);

    // Fan of diagonal stay cables
    for (const side of [-5.2, 5.2]) {
      for (const span of [-22, -16, -10, 10, 16, 22]) {
        const start = new THREE.Vector3(0, 26, side * 0.65);
        const end = new THREE.Vector3(span, 4.2, side);
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
        const len = start.distanceTo(end);
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 4), cableMat);
        cable.position.copy(mid);
        cable.lookAt(end);
        cable.rotateX(Math.PI / 2);
        pylonGrp.add(cable);
      }
    }
    grp.add(pylonGrp);
  }

  // Gateway of India Basalt Stone Monument (Mumbai Waterfront Promenade)
  const gateway = new THREE.Group();
  gateway.position.set(217, 0, 22);
  gateway.rotation.y = Math.PI / 2;
  const gwLeft = new THREE.Mesh(new THREE.BoxGeometry(4.5, 11.5, 4.2), basaltMat);
  gwLeft.position.set(-4.2, 5.75, 0);
  const gwRight = gwLeft.clone();
  gwRight.position.set(4.2, 5.75, 0);
  const gwLint = new THREE.Mesh(new THREE.BoxGeometry(13.5, 3.6, 4.4), basaltMat);
  gwLint.position.set(0, 12.2, 0);
  const gwDome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 14, 10), basaltMat);
  gwDome.position.set(0, 15.2, 0);
  const gwTurretL = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 3.5, 10), basaltMat);
  gwTurretL.position.set(-5.2, 15.2, 0);
  const gwTurretR = gwTurretL.clone();
  gwTurretR.position.set(5.2, 15.2, 0);
  gateway.add(gwLeft, gwRight, gwLint, gwDome, gwTurretL, gwTurretR);
  grp.add(gateway);

  // Mumbai Marine Drive Queen's Necklace Curved Amber Lamps + Coastal Tetrapod Breakwaters
  const amberNecklaceMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const tetraMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const marineCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(174, 0.6, -150),
      new THREE.Vector3(198, 0.6, -104),
      new THREE.Vector3(204, 0.6, -54),
      new THREE.Vector3(212, 0.6, 0),
      new THREE.Vector3(212, 0.6, 58),
      new THREE.Vector3(202, 0.6, 118),
      new THREE.Vector3(168, 0.6, 168),
    ],
    false
  );
  for (let i = 0; i <= 32; i++) {
    const pt = marineCurve.getPointAt(i / 32);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 6), steelMat);
    pole.position.set(pt.x, 2.2, pt.z);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), amberNecklaceMat);
    globe.position.set(pt.x, 4.4, pt.z);
    grp.add(pole, globe);

    if (i % 2 === 0) {
      const tetrapod = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), tetraMat);
      tetrapod.position.set(pt.x + 2.4, 0.55, pt.z);
      tetrapod.rotation.set(i, i * 0.7, 0);
      grp.add(tetrapod);
    }
  }

  // Mumbai Terraced Sky-Mansion Tower (Antilia-Inspired Stacked Cantilevers)
  const antilia = new THREE.Group();
  antilia.position.set(174, 0, 34);
  for (let tier = 0; tier < 6; tier++) {
    const w = 11 - tier * 0.5;
    const h = 6.2;
    const ox = tier % 2 === 0 ? 0.9 : -0.9;
    const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), glassMat);
    block.position.set(ox, 3.1 + tier * 6.3, 0);
    block.castShadow = true;
    const garden = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.5, w + 0.8), grassMat);
    garden.position.set(ox, 6.2 + tier * 6.3, 0);
    antilia.add(block, garden);
  }
  grp.add(antilia);

  return { group: grp, londonEyeWheel };
}

