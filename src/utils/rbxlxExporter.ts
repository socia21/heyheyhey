import { DISTRICTS, FACTIONS, PROPERTIES } from '../data/gameConfig';
import { ROBLOX_SCRIPTS, RobloxScriptFile } from '../data/robloxScripts';

function escapeCdata(source: string): string {
  return source.replace(/\]\]>/g, ']]]]><![CDATA[>');
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rgbToColor3Uint8(r: number, g: number, b: number): number {
  return (((255 << 24) | (r << 16) | (g << 8) | b) >>> 0);
}

function hexToColor3Uint8(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return rgbToColor3Uint8(r, g, b);
}

let refCounter = 100;
function nextRef(prefix = 'RBX'): string {
  refCounter += 1;
  return `${prefix}_${refCounter}`;
}

function makeScriptXml(script: RobloxScriptFile, referentId: string): string {
  const disabledLine =
    script.robloxClass === 'Script' || script.robloxClass === 'LocalScript'
      ? `\n          <bool name="Disabled">false</bool>`
      : '';
  return `      <Item class="${script.robloxClass}" referent="${referentId}">
        <Properties>
          <string name="Name">${escapeXmlAttr(script.name)}</string>
          <bool name="archivable">true</bool>${disabledLine}
          <ProtectedString name="Source"><![CDATA[${escapeCdata(script.source)}]]></ProtectedString>
        </Properties>
      </Item>`;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function makeLookAtMatrix(pos: Vec3, target: Vec3): number[] {
  const dx = target.x - pos.x;
  const dy = target.y - pos.y;
  const dz = target.z - pos.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  // Roblox -Z is forward
  const zx = -dx / len;
  const zy = -dy / len;
  const zz = -dz / len;
  // up = (0, 1, 0), right = up x back
  let rx = 1 * zz - 0 * zy;
  let ry = 0 * zx - 0 * zz;
  let rz = 0 * zy - 1 * zx;
  const rLen = Math.hypot(rx, ry, rz) || 1;
  rx /= rLen;
  ry /= rLen;
  rz /= rLen;
  const ux = zy * rz - zz * ry;
  const uy = zz * rx - zx * rz;
  const uz = zx * ry - zy * rx;
  return [rx, ux, zx, ry, uy, zy, rz, uz, zz];
}

function makePartXml(opts: {
  name: string;
  size: Vec3;
  pos: Vec3;
  colorUint8: number;
  materialToken?: number; // 272=SmoothPlastic, 288=Neon, 816=Concrete, 1088=Metal, 1568=Glass
  canCollide?: boolean;
  transparency?: number;
  lookAt?: Vec3;
  className?: 'Part' | 'SpawnLocation';
  extraProps?: string;
  childrenXml?: string;
}): string {
  const m = opts.lookAt
    ? makeLookAtMatrix(opts.pos, opts.lookAt)
    : [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const cls = opts.className ?? 'Part';
  const mat = opts.materialToken ?? 272;
  const collide = opts.canCollide ?? true;
  const trans = opts.transparency ?? 0;

  return `        <Item class="${cls}" referent="${nextRef('PART')}">
          <Properties>
            <string name="Name">${escapeXmlAttr(opts.name)}</string>
            <bool name="Anchored">true</bool>
            <bool name="CanCollide">${collide}</bool>
            <bool name="CastShadow">true</bool>
            <bool name="archivable">true</bool>
            <float name="Reflectance">0</float>
            <float name="Transparency">${trans}</float>
            <token name="Material">${mat}</token>
            <token name="TopSurface">0</token>
            <token name="BottomSurface">0</token>
            <token name="formFactorRaw">1</token>
            <token name="shape">1</token>
            <CoordinateFrame name="CFrame">
              <X>${opts.pos.x.toFixed(2)}</X>
              <Y>${opts.pos.y.toFixed(2)}</Y>
              <Z>${opts.pos.z.toFixed(2)}</Z>
              <R00>${m[0].toFixed(4)}</R00>
              <R01>${m[1].toFixed(4)}</R01>
              <R02>${m[2].toFixed(4)}</R02>
              <R10>${m[3].toFixed(4)}</R10>
              <R11>${m[4].toFixed(4)}</R11>
              <R12>${m[5].toFixed(4)}</R12>
              <R20>${m[6].toFixed(4)}</R20>
              <R21>${m[7].toFixed(4)}</R21>
              <R22>${m[8].toFixed(4)}</R22>
            </CoordinateFrame>
            <Vector3 name="size">
              <X>${opts.size.x.toFixed(2)}</X>
              <Y>${opts.size.y.toFixed(2)}</Y>
              <Z>${opts.size.z.toFixed(2)}</Z>
            </Vector3>
            <Color3uint8 name="Color3uint8">${opts.colorUint8}</Color3uint8>${opts.extraProps ?? ''}
          </Properties>${opts.childrenXml ?? ''}
        </Item>`;
}

const WAYPOINTS: Vec3[] = [
  { x: 0, y: 3, z: -240 },
  { x: 140, y: 3, z: -240 },
  { x: 260, y: 3, z: -180 },
  { x: 280, y: 3, z: -60 },
  { x: 280, y: 3, z: 80 },
  { x: 230, y: 3, z: 210 },
  { x: 100, y: 3, z: 248 },
  { x: -40, y: 3, z: 248 },
  { x: -180, y: 3, z: 220 },
  { x: -268, y: 3, z: 120 },
  { x: -268, y: 3, z: -20 },
  { x: -250, y: 3, z: -150 },
  { x: -150, y: 3, z: -236 },
  { x: -60, y: 3, z: -120 },
  { x: 0, y: 3, z: 0 },
  { x: 0, y: 3, z: -130 },
];

function buildCityMapXml(): { spawnXml: string; cityMapXml: string } {
  const parts: string[] = [];

  // 1. Base City Ground
  parts.push(
    makePartXml({
      name: 'CityGround',
      size: { x: 960, y: 4, z: 960 },
      pos: { x: 0, y: -2, z: 0 },
      colorUint8: rgbToColor3Uint8(26, 33, 49),
      materialToken: 816,
    })
  );

  // District Plazas so each zone is visually distinct
  const districtPlazas = DISTRICTS.map((d, i) =>
    makePartXml({
      name: `DistrictPlaza_${d.id}`,
      size: { x: d.radius * 4.4, y: 0.4, z: d.radius * 4.4 },
      pos: { x: d.center.x * 4, y: 0.15, z: d.center.z * 4 },
      colorUint8: rgbToColor3Uint8(32 + i * 3, 42 + i * 3, 62 + i * 3),
      materialToken: 816,
    })
  ).join('\n');

  // 2. Highway Circuit & Waypoints
  const roadParts: string[] = [];
  const wpParts: string[] = [];

  for (let i = 0; i < WAYPOINTS.length; i++) {
    const wp = WAYPOINTS[i];
    const nextWp = WAYPOINTS[(i + 1) % WAYPOINTS.length];
    const dist = Math.hypot(nextWp.x - wp.x, nextWp.z - wp.z);
    const mid = { x: (wp.x + nextWp.x) / 2, y: 0.35, z: (wp.z + nextWp.z) / 2 };

    wpParts.push(
      makePartXml({
        name: `WP_${String(i + 1).padStart(2, '0')}`,
        size: { x: 6, y: 1, z: 6 },
        pos: wp,
        colorUint8: rgbToColor3Uint8(245, 158, 11),
        materialToken: 288,
        canCollide: false,
        transparency: 0.8,
      })
    );

    roadParts.push(
      makePartXml({
        name: `HighwaySegment_${i + 1}`,
        size: { x: 28, y: 0.6, z: dist + 14 },
        pos: mid,
        lookAt: { x: nextWp.x, y: 0.35, z: nextWp.z },
        colorUint8: rgbToColor3Uint8(42, 50, 68),
        materialToken: 816,
      })
    );

    roadParts.push(
      makePartXml({
        name: `LaneLine_${i + 1}`,
        size: { x: 1.0, y: 0.72, z: dist },
        pos: mid,
        lookAt: { x: nextWp.x, y: 0.35, z: nextWp.z },
        colorUint8: rgbToColor3Uint8(245, 158, 11),
        materialToken: 288,
        canCollide: false,
      })
    );
  }

  // 3. Procedural Skyscrapers (deterministic seed, clear of roads, properties, HQs, and spawn)
  let seed = 4207;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const isCleared = (x: number, z: number) => {
    if (Math.hypot(x - 0, z - -76) < 42) return true; // MetroSpawn plaza
    for (const p of PROPERTIES) {
      if (Math.hypot(x - p.coords.x * 4, z - p.coords.z * 4) < 52) return true;
    }
    for (const f of FACTIONS) {
      if (Math.hypot(x - f.hqCoords.x * 4, z - f.hqCoords.z * 4) < 60) return true;
    }
    for (const wp of WAYPOINTS) {
      if (Math.hypot(x - wp.x, z - wp.z) < 44) return true;
    }
    // Check distance to road segments
    for (let i = 0; i < WAYPOINTS.length; i++) {
      const a = WAYPOINTS[i];
      const b = WAYPOINTS[(i + 1) % WAYPOINTS.length];
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        const sx = a.x + (b.x - a.x) * t;
        const sz = a.z + (b.z - a.z) * t;
        if (Math.hypot(x - sx, z - sz) < 34) return true;
      }
    }
    return false;
  };

  const skyscraperParts: string[] = [];
  const crownPalette = [
    rgbToColor3Uint8(6, 182, 212),
    rgbToColor3Uint8(245, 158, 11),
    rgbToColor3Uint8(56, 189, 248),
    rgbToColor3Uint8(239, 68, 68),
  ];

  for (let i = 0; i < 110; i++) {
    const x = (rand() - 0.5) * 740;
    const z = (rand() - 0.5) * 740;
    if (isCleared(x, z)) continue;

    const dist = Math.hypot(x, z);
    const height = Math.max(42, Math.min(250, 215 - dist * 0.36 + rand() * 55));
    const width = 22 + rand() * 18;
    const depth = 22 + rand() * 18;
    const shade = Math.floor(rand() * 20);

    skyscraperParts.push(
      makePartXml({
        name: `Skyscraper_${i + 1}`,
        size: { x: width, y: height, z: depth },
        pos: { x, y: height / 2, z },
        colorUint8: rgbToColor3Uint8(38 + shade, 48 + shade, 72 + shade),
        materialToken: 1568,
      })
    );

    skyscraperParts.push(
      makePartXml({
        name: `CrownLight_${i + 1}`,
        size: { x: width + 0.8, y: 2.6, z: depth + 0.8 },
        pos: { x, y: height - 3.5, z },
        colorUint8: crownPalette[i % crownPalette.length],
        materialToken: 288,
        canCollide: false,
      })
    );
  }

  // 4. Three Faction Headquarters
  const hqModels = FACTIONS.map((f) => {
    const hx = f.hqCoords.x * 4;
    const hz = f.hqCoords.z * 4;
    const fColor = hexToColor3Uint8(f.color);
    return `      <Item class="Model" referent="${nextRef('HQ')}">
        <Properties>
          <string name="Name">HQ_${f.id}</string>
          <bool name="archivable">true</bool>
        </Properties>
${makePartXml({
  name: 'HQBase',
  size: { x: 56, y: 4, z: 56 },
  pos: { x: hx, y: 2, z: hz },
  colorUint8: rgbToColor3Uint8(32, 41, 60),
  materialToken: 1088,
})}
${makePartXml({
  name: 'HQCitadel',
  size: { x: 30, y: 52, z: 30 },
  pos: { x: hx, y: 28, z: hz },
  colorUint8: rgbToColor3Uint8(45, 56, 80),
  materialToken: 1088,
})}
${makePartXml({
  name: 'HQBeacon',
  size: { x: 32, y: 3, z: 32 },
  pos: { x: hx, y: 55, z: hz },
  colorUint8: fColor,
  materialToken: 288,
})}
      </Item>`;
  }).join('\n');

  // 5. Twelve Interactive Property Plots
  const propModels = PROPERTIES.map((prop) => {
    const px = prop.coords.x * 4;
    const pz = prop.coords.z * 4;
    const sw = prop.footprint.w * 3.6;
    const sd = prop.footprint.d * 3.6;
    return `      <Item class="Model" referent="${nextRef('PROP')}">
        <Properties>
          <string name="Name">${escapeXmlAttr(prop.id)}</string>
          <bool name="archivable">true</bool>
        </Properties>
${makePartXml({
  name: 'PlotPad',
  size: { x: sw, y: 2, z: sd },
  pos: { x: px, y: 1, z: pz },
  colorUint8: rgbToColor3Uint8(54, 67, 90),
  materialToken: 816,
})}
${makePartXml({
  name: 'PlotNeonTrim',
  size: { x: sw + 2.4, y: 0.9, z: sd + 2.4 },
  pos: { x: px, y: 0.65, z: pz },
  colorUint8: rgbToColor3Uint8(245, 158, 11),
  materialToken: 288,
  canCollide: false,
})}
      </Item>`;
  }).join('\n');

  // 6. Central SpawnLocation (placed directly in Workspace)
  const spawnXml = makePartXml({
    name: 'MetroSpawn',
    className: 'SpawnLocation',
    size: { x: 20, y: 1, z: 20 },
    pos: { x: 0, y: 1.0, z: -76 },
    colorUint8: rgbToColor3Uint8(6, 182, 212),
    materialToken: 288,
    extraProps: `\n            <int name="Duration">0</int>`,
  });

  return {
    spawnXml,
    cityMapXml: `    <Item class="Folder" referent="${nextRef('CITYMAP')}">
      <Properties>
        <string name="Name">CityMap</string>
        <bool name="archivable">true</bool>
      </Properties>
${parts.join('\n')}
${districtPlazas}
      <Item class="Folder" referent="${nextRef('ROADS')}">
        <Properties>
          <string name="Name">Roads</string>
          <bool name="archivable">true</bool>
        </Properties>
${roadParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('WPS')}">
        <Properties>
          <string name="Name">Waypoints</string>
          <bool name="archivable">true</bool>
        </Properties>
${wpParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('SKYLINE')}">
        <Properties>
          <string name="Name">Skyscrapers</string>
          <bool name="archivable">true</bool>
        </Properties>
${skyscraperParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('HQS')}">
        <Properties>
          <string name="Name">FactionHQs</string>
          <bool name="archivable">true</bool>
        </Properties>
${hqModels}
      </Item>
      <Item class="Folder" referent="${nextRef('PROPS')}">
        <Properties>
          <string name="Name">Properties</string>
          <bool name="archivable">true</bool>
        </Properties>
${propModels}
      </Item>
    </Item>`,
  };
}

export function generateRbxlxXml(): string {
  refCounter = 100;

  const sharedConfig = ROBLOX_SCRIPTS.find((s) => s.id === 'shared_config')!;
  const signalSetup = ROBLOX_SCRIPTS.find((s) => s.id === 'signal_setup')!;
  const cityBuilder = ROBLOX_SCRIPTS.find((s) => s.id === 'city_builder')!;
  const dataManager = ROBLOX_SCRIPTS.find((s) => s.id === 'data_manager')!;
  const convoyService = ROBLOX_SCRIPTS.find((s) => s.id === 'convoy_service')!;
  const propertyService = ROBLOX_SCRIPTS.find((s) => s.id === 'property_service')!;
  const factionService = ROBLOX_SCRIPTS.find((s) => s.id === 'faction_service')!;
  const monetizationService = ROBLOX_SCRIPTS.find((s) => s.id === 'monetization_service')!;
  const clientHud = ROBLOX_SCRIPTS.find((s) => s.id === 'client_hud')!;

  const remoteEvents = [
    'StateSync',
    'DispatchConvoy',
    'UpgradeConvoySize',
    'UpgradeConvoyStat',
    'BuyOrUpgradeProperty',
    'CollectPropertyVault',
    'SwitchFaction',
    'RaidRivalConvoy',
    'ClaimDailyReward',
    'PromptMonetization',
    'ServerToast',
    'FactionStateSync',
  ];

  const remotesXml = remoteEvents
    .map(
      (name, i) => `      <Item class="RemoteEvent" referent="RBX_REM_${i}">
        <Properties>
          <string name="Name">${name}</string>
          <bool name="archivable">true</bool>
        </Properties>
      </Item>`
    )
    .join('\n');

  const { spawnXml, cityMapXml } = buildCityMapXml();
  const camPos = { x: 0, y: 95, z: 145 };
  const camMat = makeLookAtMatrix(camPos, { x: 0, y: 12, z: -20 });

  return `<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
  <External>null</External>
  <External>nil</External>
  <Item class="Workspace" referent="RBX_WORKSPACE">
    <Properties>
      <string name="Name">Workspace</string>
      <bool name="archivable">true</bool>
      <bool name="FilteringEnabled">true</bool>
      <bool name="StreamingEnabled">false</bool>
      <float name="FallenPartsDestroyHeight">-500</float>
      <Ref name="CurrentCamera">RBX_CAMERA</Ref>
    </Properties>
    <Item class="Camera" referent="RBX_CAMERA">
      <Properties>
        <string name="Name">Camera</string>
        <bool name="archivable">true</bool>
        <CoordinateFrame name="CFrame">
          <X>${camPos.x}</X>
          <Y>${camPos.y}</Y>
          <Z>${camPos.z}</Z>
          <R00>${camMat[0].toFixed(4)}</R00>
          <R01>${camMat[1].toFixed(4)}</R01>
          <R02>${camMat[2].toFixed(4)}</R02>
          <R10>${camMat[3].toFixed(4)}</R10>
          <R11>${camMat[4].toFixed(4)}</R11>
          <R12>${camMat[5].toFixed(4)}</R12>
          <R20>${camMat[6].toFixed(4)}</R20>
          <R21>${camMat[7].toFixed(4)}</R21>
          <R22>${camMat[8].toFixed(4)}</R22>
        </CoordinateFrame>
        <CoordinateFrame name="Focus">
          <X>0</X>
          <Y>12</Y>
          <Z>-20</Z>
          <R00>1</R00>
          <R01>0</R01>
          <R02>0</R02>
          <R10>0</R10>
          <R11>1</R11>
          <R12>0</R12>
          <R20>0</R20>
          <R21>0</R21>
          <R22>1</R22>
        </CoordinateFrame>
        <Ref name="CameraSubject">null</Ref>
        <token name="CameraType">0</token>
        <float name="FieldOfView">70</float>
        <bool name="HeadLocked">true</bool>
        <float name="HeadScale">1</float>
      </Properties>
    </Item>
    <Item class="Terrain" referent="RBX_TERRAIN">
      <Properties>
        <string name="Name">Terrain</string>
        <bool name="Anchored">true</bool>
        <bool name="CanCollide">true</bool>
        <bool name="Locked">true</bool>
        <bool name="archivable">true</bool>
        <BinaryString name="PhysicsGrid">AQU=</BinaryString>
        <BinaryString name="SmoothGrid">AQU=</BinaryString>
        <Vector3 name="size">
          <X>2044</X>
          <Y>252</Y>
          <Z>2044</Z>
        </Vector3>
      </Properties>
    </Item>
${spawnXml}
${cityMapXml}
  </Item>
  <Item class="Players" referent="RBX_PLAYERS">
    <Properties>
      <string name="Name">Players</string>
      <bool name="archivable">true</bool>
      <bool name="CharacterAutoLoads">true</bool>
    </Properties>
  </Item>
  <Item class="ReplicatedFirst" referent="RBX_REPFIRST">
    <Properties>
      <string name="Name">ReplicatedFirst</string>
      <bool name="archivable">true</bool>
    </Properties>
  </Item>
  <Item class="MaterialService" referent="RBX_MATSERVICE">
    <Properties>
      <string name="Name">MaterialService</string>
      <bool name="archivable">true</bool>
    </Properties>
  </Item>
  <Item class="Lighting" referent="RBX_LIGHTING">
    <Properties>
      <string name="Name">Lighting</string>
      <bool name="archivable">true</bool>
      <float name="Brightness">2.5</float>
      <bool name="GlobalShadows">true</bool>
      <float name="FogStart">0</float>
      <float name="FogEnd">100000</float>
      <Color3 name="FogColor">
        <R>0.55</R>
        <G>0.65</G>
        <B>0.78</B>
      </Color3>
      <string name="TimeOfDay">14:00:00</string>
      <token name="Technology">3</token>
      <Color3 name="Ambient">
        <R>0.38</R>
        <G>0.42</G>
        <B>0.52</B>
      </Color3>
      <Color3 name="OutdoorAmbient">
        <R>0.58</R>
        <G>0.64</G>
        <B>0.76</B>
      </Color3>
    </Properties>
    <Item class="Sky" referent="RBX_SKY">
      <Properties>
        <string name="Name">Sky</string>
        <bool name="archivable">true</bool>
        <bool name="CelestialBodiesShown">true</bool>
        <int name="StarCount">3000</int>
      </Properties>
    </Item>
  </Item>
  <Item class="ReplicatedStorage" referent="RBX_REP">
    <Properties>
      <string name="Name">ReplicatedStorage</string>
      <bool name="archivable">true</bool>
    </Properties>
    <Item class="Folder" referent="RBX_REP_MODS">
      <Properties>
        <string name="Name">Modules</string>
        <bool name="archivable">true</bool>
      </Properties>
${makeScriptXml(sharedConfig, 'RBX_MOD_SHARED')}
${makeScriptXml(signalSetup, 'RBX_MOD_SIGNAL')}
    </Item>
    <Item class="Folder" referent="RBX_REP_REM">
      <Properties>
        <string name="Name">Remotes</string>
        <bool name="archivable">true</bool>
      </Properties>
${remotesXml}
    </Item>
  </Item>
  <Item class="ServerScriptService" referent="RBX_SSS">
    <Properties>
      <string name="Name">ServerScriptService</string>
      <bool name="archivable">true</bool>
    </Properties>
    <Item class="Folder" referent="RBX_SSS_CORE">
      <Properties>
        <string name="Name">Core</string>
        <bool name="archivable">true</bool>
      </Properties>
${makeScriptXml(cityBuilder, 'RBX_SRV_CITY')}
${makeScriptXml(dataManager, 'RBX_SRV_DATA')}
    </Item>
    <Item class="Folder" referent="RBX_SSS_SYS">
      <Properties>
        <string name="Name">Systems</string>
        <bool name="archivable">true</bool>
      </Properties>
${makeScriptXml(convoyService, 'RBX_SRV_CONVOY')}
${makeScriptXml(propertyService, 'RBX_SRV_PROP')}
${makeScriptXml(factionService, 'RBX_SRV_FACTION')}
    </Item>
    <Item class="Folder" referent="RBX_SSS_MON">
      <Properties>
        <string name="Name">Monetization</string>
        <bool name="archivable">true</bool>
      </Properties>
${makeScriptXml(monetizationService, 'RBX_SRV_MONETIZE')}
    </Item>
  </Item>
  <Item class="ServerStorage" referent="RBX_SERVERSTORAGE">
    <Properties>
      <string name="Name">ServerStorage</string>
      <bool name="archivable">true</bool>
    </Properties>
  </Item>
  <Item class="StarterGui" referent="RBX_STARTERGUI">
    <Properties>
      <string name="Name">StarterGui</string>
      <bool name="archivable">true</bool>
    </Properties>
  </Item>
  <Item class="StarterPack" referent="RBX_STARTERPACK">
    <Properties>
      <string name="Name">StarterPack</string>
      <bool name="archivable">true</bool>
    </Properties>
  </Item>
  <Item class="StarterPlayer" referent="RBX_SP">
    <Properties>
      <string name="Name">StarterPlayer</string>
      <bool name="archivable">true</bool>
    </Properties>
    <Item class="StarterPlayerScripts" referent="RBX_SPS">
      <Properties>
        <string name="Name">StarterPlayerScripts</string>
        <bool name="archivable">true</bool>
      </Properties>
${makeScriptXml(clientHud, 'RBX_CLI_HUD')}
    </Item>
    <Item class="StarterCharacterScripts" referent="RBX_SCS">
      <Properties>
        <string name="Name">StarterCharacterScripts</string>
        <bool name="archivable">true</bool>
      </Properties>
    </Item>
  </Item>
  <Item class="SoundService" referent="RBX_SOUNDS">
    <Properties>
      <string name="Name">SoundService</string>
      <bool name="archivable">true</bool>
    </Properties>
  </Item>
</roblox>`;
}

export function downloadRbxlxPlace(filename = 'IroncrownMetro.rbxlx') {
  const xml = generateRbxlxXml();
  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSingleLuau(script: RobloxScriptFile) {
  const ext =
    script.robloxClass === 'Script'
      ? '.server.luau'
      : script.robloxClass === 'LocalScript'
      ? '.client.luau'
      : '.luau';
  const blob = new Blob([script.source], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${script.name}${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
