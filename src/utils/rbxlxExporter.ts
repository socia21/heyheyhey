import { CARGO_ZONES, DISTRICTS, FACTIONS, PLAYER_BASE_COORDS, PROPERTIES, ROUNDABOUTS } from '../data/gameConfig';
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
  const zx = -dx / len;
  const zy = -dy / len;
  const zz = -dz / len;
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

function makeEulerMatrix(rxDeg = 0, ryDeg = 0, rzDeg = 0): number[] {
  const rx = (rxDeg * Math.PI) / 180;
  const ry = (ryDeg * Math.PI) / 180;
  const rz = (rzDeg * Math.PI) / 180;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Ry * Rx * Rz
  return [
    cy * cz + sy * sx * sz,
    -cy * sz + sy * sx * cz,
    sy * cx,
    cx * sz,
    cx * cz,
    -sx,
    -sy * cz + cy * sx * sz,
    sy * sz + cy * sx * cz,
    cy * cx,
  ];
}

// Roblox Material tokens: SmoothPlastic=272, Neon=288, Concrete=816, Granite=832, Metal=1088, DiamondPlate=1056, Grass=1280, Glass=1568, Asphalt=1376, Wood=512
function makePartXml(opts: {
  name: string;
  size: Vec3;
  pos: Vec3;
  colorUint8: number;
  materialToken?: number;
  canCollide?: boolean;
  transparency?: number;
  reflectance?: number;
  shapeToken?: number; // 0=Ball, 1=Block, 2=Cylinder
  lookAt?: Vec3;
  eulerDeg?: { rx?: number; ry?: number; rz?: number };
  className?: 'Part' | 'SpawnLocation';
  extraProps?: string;
  childrenXml?: string;
}): string {
  const m = opts.lookAt
    ? makeLookAtMatrix(opts.pos, opts.lookAt)
    : opts.eulerDeg
    ? makeEulerMatrix(opts.eulerDeg.rx, opts.eulerDeg.ry, opts.eulerDeg.rz)
    : [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const cls = opts.className ?? 'Part';
  const mat = opts.materialToken ?? 272;
  const collide = opts.canCollide ?? true;
  const trans = opts.transparency ?? 0;
  const refl = opts.reflectance ?? 0;
  const shape = opts.shapeToken ?? 1;

  return `        <Item class="${cls}" referent="${nextRef('PART')}">
          <Properties>
            <string name="Name">${escapeXmlAttr(opts.name)}</string>
            <bool name="Anchored">true</bool>
            <bool name="CanCollide">${collide}</bool>
            <bool name="CastShadow">true</bool>
            <bool name="archivable">true</bool>
            <float name="Reflectance">${refl}</float>
            <float name="Transparency">${trans}</float>
            <token name="Material">${mat}</token>
            <token name="TopSurface">0</token>
            <token name="BottomSurface">0</token>
            <token name="formFactorRaw">1</token>
            <token name="shape">${shape}</token>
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

const AVENUES = [-810, -540, -270, 0, 270, 540, 810];
const SCALE = 5;

function buildCityMapXml(): { spawnXml: string; cityMapXml: string } {
  const parts: string[] = [];

  // 1. 3000x3000 Coastal Metropolis Base, Sandy Beach, Turquoise Ocean & Marina
  parts.push(
    makePartXml({
      name: 'CityGround',
      size: { x: 2650, y: 6, z: 2570 },
      pos: { x: -275, y: -3, z: 260 },
      colorUint8: rgbToColor3Uint8(32, 40, 54),
      materialToken: 816,
    })
  );

  // Coastal Sandy Beach & Turquoise Vice Ocean (East & South)
  parts.push(
    makePartXml({
      name: 'SandyBeachEast',
      size: { x: 180, y: 1.6, z: 2570 },
      pos: { x: 1135, y: -0.45, z: 260 },
      colorUint8: rgbToColor3Uint8(232, 206, 158),
      materialToken: 1296,
    }),
    makePartXml({
      name: 'SandyBeachSouth',
      size: { x: 2650, y: 1.6, z: 140 },
      pos: { x: -275, y: -0.45, z: 1615 },
      colorUint8: rgbToColor3Uint8(232, 206, 158),
      materialToken: 1296,
    }),
    makePartXml({
      name: 'OceanWaterEast',
      size: { x: 1200, y: 2.2, z: 3650 },
      pos: { x: 1810, y: -1.6, z: 480 },
      colorUint8: rgbToColor3Uint8(14, 152, 198),
      materialToken: 1568,
      transparency: 0.18,
      reflectance: 0.55,
    }),
    makePartXml({
      name: 'OceanWaterSouth',
      size: { x: 3000, y: 2.2, z: 1100 },
      pos: { x: -275, y: -1.6, z: 2220 },
      colorUint8: rgbToColor3Uint8(14, 152, 198),
      materialToken: 1568,
      transparency: 0.18,
      reflectance: 0.55,
    })
  );

  // Scenic Metro Parks + Palm Boulevards
  const parkSpots = [
    { x: -135, z: 135 },
    { x: 135, z: -405 },
    { x: -405, z: -135 },
    { x: 405, z: 405 },
  ];
  const treeParts: string[] = [];
  parkSpots.forEach((pk, idx) => {
    parts.push(
      makePartXml({
        name: `MetroPark_${idx + 1}`,
        size: { x: 96, y: 0.5, z: 96 },
        pos: { x: pk.x, y: 0.25, z: pk.z },
        colorUint8: rgbToColor3Uint8(48, 122, 76),
        materialToken: 1280,
      })
    );
    [
      [-28, -28],
      [28, -28],
      [-28, 28],
      [28, 28],
    ].forEach(([ox, oz], tIdx) => {
      treeParts.push(
        makePartXml({
          name: `ParkTrunk_${idx}_${tIdx}`,
          size: { x: 14, y: 2.6, z: 2.6 },
          pos: { x: pk.x + ox, y: 7, z: pk.z + oz },
          colorUint8: rgbToColor3Uint8(92, 64, 42),
          materialToken: 512,
          shapeToken: 2,
          eulerDeg: { rz: 90 },
        }),
        makePartXml({
          name: `ParkCanopy_${idx}_${tIdx}`,
          size: { x: 14, y: 12, z: 14 },
          pos: { x: pk.x + ox, y: 15, z: pk.z + oz },
          colorUint8: rgbToColor3Uint8(52, 134, 78),
          materialToken: 1280,
          shapeToken: 0,
        })
      );
    });
  });

  // Tropical Vice-Coast Palm Trees along Ocean Drive, Airport Blvd & Mall Promenade
  const palmSpots: Array<[number, number]> = [];
  for (let pz = -720; pz <= 840; pz += 130) {
    palmSpots.push([972, pz], [1042, pz]);
  }
  for (let px = -920; px <= 760; px += 160) {
    palmSpots.push([px, 926]);
  }
  palmSpots.push([-1120, -40], [-1120, 120], [-1120, -110], [-1120, 190]);
  palmSpots.forEach(([px, pz], idx) => {
    treeParts.push(
      makePartXml({
        name: `PalmTrunk_${idx}`,
        size: { x: 24, y: 2.1, z: 2.1 },
        pos: { x: px, y: 12, z: pz },
        colorUint8: rgbToColor3Uint8(122, 92, 62),
        materialToken: 512,
        shapeToken: 2,
        eulerDeg: { rz: 85 },
      }),
      makePartXml({
        name: `PalmFrondsA_${idx}`,
        size: { x: 15, y: 1.4, z: 4.5 },
        pos: { x: px, y: 24, z: pz },
        colorUint8: rgbToColor3Uint8(42, 146, 72),
        materialToken: 1280,
        canCollide: false,
      }),
      makePartXml({
        name: `PalmFrondsB_${idx}`,
        size: { x: 4.5, y: 1.4, z: 15 },
        pos: { x: px, y: 24, z: pz },
        colorUint8: rgbToColor3Uint8(54, 158, 82),
        materialToken: 1280,
        canCollide: false,
      })
    );
  });

  const districtPlazas = DISTRICTS.map((d, i) =>
    makePartXml({
      name: `DistrictPlaza_${d.id}`,
      size: { x: d.radius * 4.5, y: 0.35, z: d.radius * 4.5 },
      pos: { x: d.center.x * SCALE, y: 0.12, z: d.center.z * SCALE },
      colorUint8: rgbToColor3Uint8(38 + i * 3, 48 + i * 3, 64 + i * 3),
      materialToken: 832,
    })
  ).join('\n');

  // 2. Multi-Avenue Asphalt Road Grid + Clean Block Sidewalks + Intersection Pads + 4-Way Crosswalks + Traffic Lights
  const roadParts: string[] = [];
  const nearRoundabout = (x: number, z: number, extraPad = 14) =>
    ROUNDABOUTS.some((rb) => Math.hypot(x - rb.x * SCALE, z - rb.z * SCALE) < rb.outerRadius * SCALE + extraPad);

  for (const coord of AVENUES) {
    // East-West Avenue
    roadParts.push(
      makePartXml({
        name: `AveEW_${coord}`,
        size: { x: 2040, y: 0.6, z: 40 },
        pos: { x: 0, y: 0.25, z: coord },
        colorUint8: rgbToColor3Uint8(36, 41, 51),
        materialToken: 1376,
      }),
      makePartXml({
        name: `LaneEW_${coord}`,
        size: { x: 2020, y: 0.66, z: 1.0 },
        pos: { x: 0, y: 0.28, z: coord },
        colorUint8: rgbToColor3Uint8(245, 158, 11),
        materialToken: 288,
        canCollide: false,
      })
    );

    // North-South Avenue
    roadParts.push(
      makePartXml({
        name: `AveNS_${coord}`,
        size: { x: 40, y: 0.6, z: 2040 },
        pos: { x: coord, y: 0.25, z: 0 },
        colorUint8: rgbToColor3Uint8(36, 41, 51),
        materialToken: 1376,
      }),
      makePartXml({
        name: `LaneNS_${coord}`,
        size: { x: 1.0, y: 0.66, z: 2020 },
        pos: { x: coord, y: 0.28, z: 0 },
        colorUint8: rgbToColor3Uint8(245, 158, 11),
        materialToken: 288,
        canCollide: false,
      })
    );
  }

  // Raised Block Sidewalk Aprons between avenues (never crossing streets)
  const innerBlockCenters = [-675, -405, -135, 135, 405, 675];
  innerBlockCenters.forEach((bx, bxi) => {
    innerBlockCenters.forEach((bz, bzi) => {
      roadParts.push(
        makePartXml({
          name: `BlockSidewalk_${bxi}_${bzi}`,
          size: { x: 226, y: 0.72, z: 226 },
          pos: { x: bx, y: 0.3, z: bz },
          colorUint8: rgbToColor3Uint8(86, 96, 114),
          materialToken: 816,
        })
      );
    });
  });

  // Clean Intersection Pads (covering yellow lines inside junctions) + Crosswalks + Cantilever Traffic Lights
  for (const ix of AVENUES) {
    for (const iz of AVENUES) {
      if (nearRoundabout(ix, iz, 10)) continue;
      roadParts.push(
        makePartXml({
          name: `IntersectionPad_${ix}_${iz}`,
          size: { x: 44, y: 0.66, z: 44 },
          pos: { x: ix, y: 0.295, z: iz },
          colorUint8: rgbToColor3Uint8(38, 43, 54),
          materialToken: 1376,
        })
      );

      const isMajorGrid = Math.abs(ix) <= 540 && Math.abs(iz) <= 540;
      if (isMajorGrid) {
        // 4-Way Zebra Crosswalk Stripes & Stop Bars
        for (let st = -12; st <= 12; st += 6) {
          roadParts.push(
            makePartXml({
              name: `ZebraE_${ix}_${iz}_${st}`,
              size: { x: 8, y: 0.68, z: 2.2 },
              pos: { x: ix + 25, y: 0.31, z: iz + st },
              colorUint8: rgbToColor3Uint8(226, 232, 240),
              materialToken: 272,
              canCollide: false,
            }),
            makePartXml({
              name: `ZebraW_${ix}_${iz}_${st}`,
              size: { x: 8, y: 0.68, z: 2.2 },
              pos: { x: ix - 25, y: 0.31, z: iz + st },
              colorUint8: rgbToColor3Uint8(226, 232, 240),
              materialToken: 272,
              canCollide: false,
            }),
            makePartXml({
              name: `ZebraS_${ix}_${iz}_${st}`,
              size: { x: 2.2, y: 0.68, z: 8 },
              pos: { x: ix + st, y: 0.31, z: iz + 25 },
              colorUint8: rgbToColor3Uint8(226, 232, 240),
              materialToken: 272,
              canCollide: false,
            }),
            makePartXml({
              name: `ZebraN_${ix}_${iz}_${st}`,
              size: { x: 2.2, y: 0.68, z: 8 },
              pos: { x: ix + st, y: 0.31, z: iz - 25 },
              colorUint8: rgbToColor3Uint8(226, 232, 240),
              materialToken: 272,
              canCollide: false,
            })
          );
        }

        // Streetlamp + Cantilever Traffic Signal + Hydrant at downtown corners
        const isLitCorner = (Math.abs(ix) + Math.abs(iz)) % 540 === 0;
        roadParts.push(
          makePartXml({
            name: `TrafficPole_${ix}_${iz}`,
            size: { x: 1.4, y: 21, z: 1.4 },
            pos: { x: ix + 24, y: 10.5, z: iz + 24 },
            colorUint8: rgbToColor3Uint8(28, 36, 50),
            materialToken: 1088,
          }),
          makePartXml({
            name: `TrafficArm_${ix}_${iz}`,
            size: { x: 18, y: 1.0, z: 1.0 },
            pos: { x: ix + 15, y: 19.5, z: iz + 24 },
            colorUint8: rgbToColor3Uint8(38, 48, 66),
            materialToken: 1088,
          }),
          makePartXml({
            name: `TrafficHousing_${ix}_${iz}`,
            size: { x: 2.2, y: 5.2, z: 1.8 },
            pos: { x: ix + 11, y: 17.4, z: iz + 24 },
            colorUint8: rgbToColor3Uint8(15, 23, 42),
            materialToken: 1088,
          }),
          makePartXml({
            name: `TrafficGreen_${ix}_${iz}`,
            size: { x: 1.2, y: 1.2, z: 2.0 },
            pos: { x: ix + 11, y: 15.8, z: iz + 24 },
            colorUint8: rgbToColor3Uint8(34, 197, 94),
            materialToken: 288,
            canCollide: false,
          }),
          makePartXml({
            name: `TrafficRed_${ix}_${iz}`,
            size: { x: 1.2, y: 1.2, z: 2.0 },
            pos: { x: ix + 11, y: 19.0, z: iz + 24 },
            colorUint8: rgbToColor3Uint8(239, 68, 68),
            materialToken: 288,
            canCollide: false,
          }),
          makePartXml({
            name: `Hydrant_${ix}_${iz}`,
            size: { x: 1.3, y: 3.2, z: 1.3 },
            pos: { x: ix - 24, y: 2.2, z: iz - 24 },
            colorUint8: rgbToColor3Uint8(220, 38, 38),
            materialToken: 1088,
            shapeToken: 2,
            eulerDeg: { rz: 90 },
          })
        );
        if (isLitCorner) {
          roadParts.push(
            makePartXml({
              name: `LampBulb_${ix}_${iz}`,
              size: { x: 3.2, y: 1.2, z: 3.2 },
              pos: { x: ix + 24, y: 21.2, z: iz + 24 },
              colorUint8: rgbToColor3Uint8(255, 232, 168),
              materialToken: 288,
              canCollide: false,
              childrenXml: `\n          <Item class="PointLight" referent="${nextRef('LGT')}">
            <Properties>
              <string name="Name">StreetLight</string>
              <float name="Range">56</float>
              <float name="Brightness">2.0</float>
              <Color3 name="Color"><R>1</R><G>0.91</G><B>0.74</B></Color3>
            </Properties>
          </Item>`,
            })
          );
        }
      }
    }
  }

  // Connector Boulevards: Airport Blvd (z=960), Mall Ave (x=-1080), Ocean Drive (x=1005), West Extension (z=0)
  roadParts.push(
    makePartXml({
      name: 'AirportBlvd',
      size: { x: 2300, y: 0.62, z: 44 },
      pos: { x: -130, y: 0.25, z: 960 },
      colorUint8: rgbToColor3Uint8(36, 41, 51),
      materialToken: 1376,
    }),
    makePartXml({
      name: 'AirportBlvdCenter',
      size: { x: 2280, y: 0.68, z: 1.2 },
      pos: { x: -130, y: 0.28, z: 960 },
      colorUint8: rgbToColor3Uint8(245, 158, 11),
      materialToken: 288,
      canCollide: false,
    }),
    makePartXml({
      name: 'MallAve',
      size: { x: 42, y: 0.62, z: 1840 },
      pos: { x: -1080, y: 0.25, z: 50 },
      colorUint8: rgbToColor3Uint8(36, 41, 51),
      materialToken: 1376,
    }),
    makePartXml({
      name: 'MallConnectorZ0',
      size: { x: 420, y: 0.62, z: 42 },
      pos: { x: -1000, y: 0.25, z: 0 },
      colorUint8: rgbToColor3Uint8(36, 41, 51),
      materialToken: 1376,
    }),
    makePartXml({
      name: 'OceanDrive',
      size: { x: 40, y: 0.62, z: 1850 },
      pos: { x: 1005, y: 0.25, z: 40 },
      colorUint8: rgbToColor3Uint8(38, 43, 54),
      materialToken: 1376,
    })
  );

  // North-South Connector Links down to Airport Blvd
  for (const ax of [-810, -270, 0, 270, 540, 810]) {
    roadParts.push(
      makePartXml({
        name: `AirportLinkNS_${ax}`,
        size: { x: 40, y: 0.6, z: 320 },
        pos: { x: ax, y: 0.25, z: 860 },
        colorUint8: rgbToColor3Uint8(36, 41, 51),
        materialToken: 1376,
      })
    );
  }

  // Overhead Interstate Highway Sign Gantries
  const gantrySpecs = [
    { x: 0, z: 680, rotY: 0 },
    { x: 0, z: -680, rotY: 0 },
    { x: -940, z: 0, rotY: 90 },
    { x: 680, z: 0, rotY: 90 },
  ];
  gantrySpecs.forEach((g, gi) => {
    roadParts.push(
      makePartXml({
        name: `GantryPillarL_${gi}`,
        size: { x: 2.2, y: 24, z: 2.2 },
        pos: { x: g.x - (g.rotY === 0 ? 25 : 0), y: 12, z: g.z - (g.rotY === 90 ? 25 : 0) },
        colorUint8: rgbToColor3Uint8(148, 163, 184),
        materialToken: 1088,
      }),
      makePartXml({
        name: `GantryPillarR_${gi}`,
        size: { x: 2.2, y: 24, z: 2.2 },
        pos: { x: g.x + (g.rotY === 0 ? 25 : 0), y: 12, z: g.z + (g.rotY === 90 ? 25 : 0) },
        colorUint8: rgbToColor3Uint8(148, 163, 184),
        materialToken: 1088,
      }),
      makePartXml({
        name: `GantrySpan_${gi}`,
        size: { x: 54, y: 2.2, z: 2.2 },
        pos: { x: g.x, y: 24, z: g.z },
        colorUint8: rgbToColor3Uint8(148, 163, 184),
        materialToken: 1088,
        eulerDeg: { ry: g.rotY },
      }),
      makePartXml({
        name: `GantryBoard_${gi}`,
        size: { x: 30, y: 6.5, z: 1.0 },
        pos: { x: g.x, y: 24, z: g.z },
        colorUint8: rgbToColor3Uint8(12, 110, 68),
        materialToken: 272,
        eulerDeg: { ry: g.rotY },
      })
    );
  });

  // 3. Three Grand Roundabouts (Ring Segments + Monument Island + Water Fountain Ring)
  const roundaboutParts: string[] = [];
  ROUNDABOUTS.forEach((rb) => {
    const rx = rb.x * SCALE;
    const rz = rb.z * SCALE;
    const midR = ((rb.outerRadius + rb.innerRadius) / 2) * SCALE;
    const ringW = (rb.outerRadius - rb.innerRadius) * SCALE;
    const segs = 20;
    for (let s = 0; s < segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      const sx = rx + Math.sin(ang) * midR;
      const sz = rz + Math.cos(ang) * midR;
      const deg = (ang * 180) / Math.PI;
      roundaboutParts.push(
        makePartXml({
          name: `RB_${rb.id}_Seg_${s}`,
          size: { x: 34, y: 0.72, z: ringW },
          pos: { x: sx, y: 0.35, z: sz },
          colorUint8: rgbToColor3Uint8(38, 44, 56),
          materialToken: 1376,
          eulerDeg: { ry: deg },
        })
      );
    }
    // Center curbed green island + illuminated architectural spire
    roundaboutParts.push(
      makePartXml({
        name: `RB_${rb.id}_Island`,
        size: { x: 10, y: rb.innerRadius * SCALE * 1.9, z: rb.innerRadius * SCALE * 1.9 },
        pos: { x: rx, y: 0.6, z: rz },
        colorUint8: rgbToColor3Uint8(48, 112, 74),
        materialToken: 1280,
        shapeToken: 2,
        eulerDeg: { rz: 90 },
      })
    );
    roundaboutParts.push(
      makePartXml({
        name: `RB_${rb.id}_Monument`,
        size: { x: 14, y: 18, z: 14 },
        pos: { x: rx, y: 9.5, z: rz },
        colorUint8: rgbToColor3Uint8(148, 163, 184),
        materialToken: 832,
      })
    );
    roundaboutParts.push(
      makePartXml({
        name: `RB_${rb.id}_Beacon`,
        size: { x: 16, y: 1.6, z: 16 },
        pos: { x: rx, y: 19, z: rz },
        colorUint8: rgbToColor3Uint8(56, 189, 248),
        materialToken: 288,
        canCollide: false,
      })
    );
  });

  // 4. Elevated Expressways & Drivable Highway On/Off Ramps (y = 26 studs above cross avenues!)
  const expresswayParts: string[] = [];
  // Outer Beltway Elevated Expressway (North-South at x = -270 & x = 270, elevated deck along middle stretch)
  for (const exX of [-270, 270]) {
    expresswayParts.push(
      makePartXml({
        name: `ExpressDeck_${exX}`,
        size: { x: 34, y: 2.4, z: 760 },
        pos: { x: exX, y: 26, z: 0 },
        colorUint8: rgbToColor3Uint8(42, 48, 60),
        materialToken: 1376,
      })
    );
    expresswayParts.push(
      makePartXml({
        name: `ExpressStripe_${exX}`,
        size: { x: 1.0, y: 2.5, z: 750 },
        pos: { x: exX, y: 26.1, z: 0 },
        colorUint8: rgbToColor3Uint8(250, 204, 21),
        materialToken: 288,
        canCollide: false,
      })
    );
    // Steel Guardrails + Center Concrete Jersey Barrier
    expresswayParts.push(
      makePartXml({
        name: `ExpressJersey_${exX}`,
        size: { x: 1.8, y: 2.6, z: 760 },
        pos: { x: exX, y: 28.4, z: 0 },
        colorUint8: rgbToColor3Uint8(100, 112, 128),
        materialToken: 816,
      })
    );
    for (const side of [-16.5, 16.5]) {
      expresswayParts.push(
        makePartXml({
          name: `ExpressRail_${exX}_${side}`,
          size: { x: 1.5, y: 3.5, z: 760 },
          pos: { x: exX + side, y: 28.5, z: 0 },
          colorUint8: rgbToColor3Uint8(148, 163, 184),
          materialToken: 1088,
        })
      );
    }
    // Concrete Support Piers every 180 studs
    for (let pz = -360; pz <= 360; pz += 180) {
      expresswayParts.push(
        makePartXml({
          name: `ExpressPier_${exX}_${pz}`,
          size: { x: 12, y: 25, z: 12 },
          pos: { x: exX, y: 12.5, z: pz },
          colorUint8: rgbToColor3Uint8(64, 74, 92),
          materialToken: 816,
        })
      );
    }
    // Drivable Sloped On/Off Ramps at North (+465) and South (-465) ends
    expresswayParts.push(
      makePartXml({
        name: `ExpressRampN_${exX}`,
        size: { x: 34, y: 2.4, z: 180 },
        pos: { x: exX, y: 13.5, z: 466 },
        colorUint8: rgbToColor3Uint8(44, 50, 62),
        materialToken: 1376,
        eulerDeg: { rx: -8.3 },
      })
    );
    expresswayParts.push(
      makePartXml({
        name: `ExpressRampS_${exX}`,
        size: { x: 34, y: 2.4, z: 180 },
        pos: { x: exX, y: 13.5, z: -466 },
        colorUint8: rgbToColor3Uint8(44, 50, 62),
        materialToken: 1376,
        eulerDeg: { rx: 8.3 },
      })
    );
  }

  // 5. Stepped-Setback Glass-Curtain Skyscrapers
  let seed = 8842;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const isCleared = (x: number, z: number) => {
    if (Math.hypot(x - 0, z - -95) < 70) return true;
    if (z > 905 || x < -975 || x > 955) return true; // Keep Airport, Mega Mall & Ocean Drive clear
    for (const ave of AVENUES) {
      if (Math.abs(x - ave) < 48 || Math.abs(z - ave) < 48) return true;
    }
    for (const rb of ROUNDABOUTS) {
      if (Math.hypot(x - rb.x * SCALE, z - rb.z * SCALE) < rb.outerRadius * SCALE + 24) return true;
    }
    for (const p of PROPERTIES) {
      if (Math.hypot(x - p.coords.x * SCALE, z - p.coords.z * SCALE) < 88) return true;
    }
    if (Math.hypot(x - PLAYER_BASE_COORDS.x * SCALE, z - PLAYER_BASE_COORDS.z * SCALE) < 105) return true;
    for (const f of FACTIONS) {
      if (Math.hypot(x - f.hqCoords.x * SCALE, z - f.hqCoords.z * SCALE) < 105) return true;
    }
    for (const cz of CARGO_ZONES) {
      if (Math.hypot(x - cz.coords.x * SCALE, z - cz.coords.z * SCALE) < 62) return true;
    }
    for (const pk of parkSpots) {
      if (Math.hypot(x - pk.x, z - pk.z) < 76) return true;
    }
    return false;
  };

  const skyscraperParts: string[] = [];
  const crownPalette = [
    rgbToColor3Uint8(6, 182, 212),
    rgbToColor3Uint8(245, 158, 11),
    rgbToColor3Uint8(56, 189, 248),
    rgbToColor3Uint8(244, 114, 182),
  ];

  const blockCenters = [-945, -675, -405, -135, 135, 405, 675, 945];
  let bIdx = 0;
  for (const bx of blockCenters) {
    for (const bz of blockCenters) {
      for (let sub = 0; sub < 2; sub++) {
        bIdx += 1;
        const x = bx + (rand() - 0.5) * 115;
        const z = bz + (rand() - 0.5) * 115;
        if (isCleared(x, z)) continue;

        const dist = Math.hypot(x, z);
        const totalH = Math.max(64, Math.min(295, 248 - dist * 0.18 + rand() * 55));
        const w = 36 + rand() * 24;
        const d = 36 + rand() * 24;
        const shade = Math.floor(rand() * 18);
        const isArtDeco = x > 320 || bIdx % 3 === 0;

        skyscraperParts.push(
          makePartXml({
            name: `TowerPodium_${bIdx}`,
            size: { x: w + 8, y: 18, z: d + 8 },
            pos: { x, y: 9, z },
            colorUint8: isArtDeco
              ? rgbToColor3Uint8(216 - shade, 196 - shade, 172 - shade)
              : rgbToColor3Uint8(56 + shade, 64 + shade, 82 + shade),
            materialToken: 832,
          }),
          makePartXml({
            name: `TowerStorefront_${bIdx}`,
            size: { x: w + 9.2, y: 5.5, z: d + 9.2 },
            pos: { x, y: 4.5, z },
            colorUint8: bIdx % 2 === 0 ? rgbToColor3Uint8(252, 211, 138) : rgbToColor3Uint8(103, 232, 249),
            materialToken: 1568,
            reflectance: 0.42,
            canCollide: false,
          }),
          makePartXml({
            name: `TowerShaft_${bIdx}`,
            size: { x: w, y: totalH - 18, z: d },
            pos: { x, y: 18 + (totalH - 18) / 2, z },
            colorUint8: isArtDeco
              ? rgbToColor3Uint8(218 - shade, 188 - shade, 164 - shade)
              : rgbToColor3Uint8(44 + shade, 64 + shade, 96 + shade),
            materialToken: isArtDeco ? 816 : 1568,
            reflectance: isArtDeco ? 0.08 : 0.3,
          }),
          makePartXml({
            name: `TowerPenthouse_${bIdx}`,
            size: { x: w * 0.72, y: 18, z: d * 0.72 },
            pos: { x, y: totalH + 9, z },
            colorUint8: rgbToColor3Uint8(56 + shade, 72 + shade, 98 + shade),
            materialToken: 1088,
            reflectance: 0.22,
          }),
          makePartXml({
            name: `TowerHVAC_${bIdx}`,
            size: { x: w * 0.24, y: 4.5, z: d * 0.24 },
            pos: { x: x - w * 0.16, y: totalH + 20.2, z: z + d * 0.14 },
            colorUint8: rgbToColor3Uint8(118, 128, 144),
            materialToken: 1056,
          }),
          makePartXml({
            name: `TowerCrown_${bIdx}`,
            size: { x: w * 0.75, y: 2.2, z: d * 0.75 },
            pos: { x, y: totalH + 18, z },
            colorUint8: crownPalette[bIdx % crownPalette.length],
            materialToken: 288,
            canCollide: false,
          })
        );
        if (totalH > 155) {
          skyscraperParts.push(
            makePartXml({
              name: `TowerSpire_${bIdx}`,
              size: { x: 2.2, y: 38, z: 2.2 },
              pos: { x, y: totalH + 37, z },
              colorUint8: rgbToColor3Uint8(168, 180, 200),
              materialToken: 1088,
            })
          );
        }
      }
    }
  }

  // 6. Three Fortified Faction Base Compounds (Blast Walls, 4 Towers, Citadel, Helipad, Faction SpawnLocation)
  const hqModels = FACTIONS.map((f) => {
    const hx = f.hqCoords.x * SCALE;
    const hz = f.hqCoords.z * SCALE;
    const fColor = hexToColor3Uint8(f.color);
    const towerCoords: Array<[number, number]> = [
      [-64, -64],
      [64, -64],
      [-64, 64],
      [64, 64],
    ];
    const towersXml = towerCoords
      .map(
        ([ox, oz], ti) => `${makePartXml({
          name: `CornerTower_${ti + 1}`,
          size: { x: 14, y: 34, z: 14 },
          pos: { x: hx + ox, y: 17, z: hz + oz },
          colorUint8: rgbToColor3Uint8(48, 58, 78),
          materialToken: 816,
        })}
${makePartXml({
  name: `TowerBeacon_${ti + 1}`,
  size: { x: 15.5, y: 2.2, z: 15.5 },
  pos: { x: hx + ox, y: 35.1, z: hz + oz },
  colorUint8: fColor,
  materialToken: 288,
  canCollide: false,
})}`
      )
      .join('\n');

    return `      <Item class="Model" referent="${nextRef('HQ')}">
        <Properties>
          <string name="Name">HQ_${f.id}</string>
          <bool name="archivable">true</bool>
        </Properties>
${makePartXml({
  name: 'HQCompoundSlab',
  size: { x: 140, y: 3, z: 140 },
  pos: { x: hx, y: 1.5, z: hz },
  colorUint8: rgbToColor3Uint8(38, 46, 62),
  materialToken: 816,
})}
${makePartXml({
  name: 'BlastWallNorth',
  size: { x: 140, y: 14, z: 5 },
  pos: { x: hx, y: 8.5, z: hz - 67.5 },
  colorUint8: rgbToColor3Uint8(44, 54, 72),
  materialToken: 816,
})}
${makePartXml({
  name: 'BlastWallWest',
  size: { x: 5, y: 14, z: 130 },
  pos: { x: hx - 67.5, y: 8.5, z: hz },
  colorUint8: rgbToColor3Uint8(44, 54, 72),
  materialToken: 816,
})}
${makePartXml({
  name: 'BlastWallEast',
  size: { x: 5, y: 14, z: 130 },
  pos: { x: hx + 67.5, y: 8.5, z: hz },
  colorUint8: rgbToColor3Uint8(44, 54, 72),
  materialToken: 816,
})}
${makePartXml({
  name: 'BlastWallSouthL',
  size: { x: 48, y: 14, z: 5 },
  pos: { x: hx - 46, y: 8.5, z: hz + 67.5 },
  colorUint8: rgbToColor3Uint8(44, 54, 72),
  materialToken: 816,
})}
${makePartXml({
  name: 'BlastWallSouthR',
  size: { x: 48, y: 14, z: 5 },
  pos: { x: hx + 46, y: 8.5, z: hz + 67.5 },
  colorUint8: rgbToColor3Uint8(44, 54, 72),
  materialToken: 816,
})}
${towersXml}
${makePartXml({
  name: 'HQCitadel',
  size: { x: 44, y: 86, z: 44 },
  pos: { x: hx - 20, y: 45, z: hz - 22 },
  colorUint8: rgbToColor3Uint8(42, 56, 84),
  materialToken: 1568,
  reflectance: 0.25,
})}
${makePartXml({
  name: 'HQBeacon',
  size: { x: 46, y: 3.8, z: 46 },
  pos: { x: hx - 20, y: 89.5, z: hz - 22 },
  colorUint8: fColor,
  materialToken: 288,
})}
${makePartXml({
  name: 'HQHelipad',
  size: { x: 42, y: 1.5, z: 42 },
  pos: { x: hx + 34, y: 3.4, z: hz - 28 },
  colorUint8: rgbToColor3Uint8(30, 41, 59),
  materialToken: 1056,
})}
${makePartXml({
  name: 'HeliH_Cross',
  size: { x: 18, y: 0.4, z: 4 },
  pos: { x: hx + 34, y: 4.3, z: hz - 28 },
  colorUint8: rgbToColor3Uint8(245, 158, 11),
  materialToken: 288,
  canCollide: false,
})}
${makePartXml({
  name: `Spawn_${f.id}`,
  className: 'SpawnLocation',
  size: { x: 22, y: 1.2, z: 22 },
  pos: { x: hx + 32, y: 3.3, z: hz + 28 },
  colorUint8: fColor,
  materialToken: 288,
  extraProps: `\n            <bool name="Neutral">false</bool>\n            <int name="Duration">0</int>`,
})}
      </Item>`;
  }).join('\n');

  // 6b. Player Personal Base Compound (Upgradeable Levels 1-5)
  const pbx = PLAYER_BASE_COORDS.x * SCALE;
  const pbz = PLAYER_BASE_COORDS.z * SCALE;
  const playerBaseXml = `      <Item class="Model" referent="${nextRef('PBASE')}">
        <Properties>
          <string name="Name">PlayerBase</string>
          <bool name="archivable">true</bool>
        </Properties>
${makePartXml({
  name: 'BaseCompoundSlab',
  size: { x: 140, y: 3, z: 140 },
  pos: { x: pbx, y: 1.5, z: pbz },
  colorUint8: rgbToColor3Uint8(42, 52, 68),
  materialToken: 816,
})}
${makePartXml({
  name: 'BaseWallNorth',
  size: { x: 140, y: 12, z: 5 },
  pos: { x: pbx, y: 7.5, z: pbz - 67.5 },
  colorUint8: rgbToColor3Uint8(50, 62, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'BaseWallWest',
  size: { x: 5, y: 12, z: 130 },
  pos: { x: pbx - 67.5, y: 7.5, z: pbz },
  colorUint8: rgbToColor3Uint8(50, 62, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'BaseWallEast',
  size: { x: 5, y: 12, z: 130 },
  pos: { x: pbx + 67.5, y: 7.5, z: pbz },
  colorUint8: rgbToColor3Uint8(50, 62, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'BaseWallSouthL',
  size: { x: 46, y: 12, z: 5 },
  pos: { x: pbx - 47, y: 7.5, z: pbz + 67.5 },
  colorUint8: rgbToColor3Uint8(50, 62, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'BaseWallSouthR',
  size: { x: 46, y: 12, z: 5 },
  pos: { x: pbx + 47, y: 7.5, z: pbz + 67.5 },
  colorUint8: rgbToColor3Uint8(50, 62, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'GarageFloorSlab',
  size: { x: 50, y: 0.6, z: 46 },
  pos: { x: pbx - 30, y: 3.3, z: pbz - 26 },
  colorUint8: rgbToColor3Uint8(48, 56, 68),
  materialToken: 1056,
})}
${makePartXml({
  name: 'GarageBackWall',
  size: { x: 50, y: 22, z: 3 },
  pos: { x: pbx - 30, y: 14, z: pbz - 47.5 },
  colorUint8: rgbToColor3Uint8(44, 58, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'GarageSideWallL',
  size: { x: 3, y: 22, z: 46 },
  pos: { x: pbx - 53.5, y: 14, z: pbz - 26 },
  colorUint8: rgbToColor3Uint8(44, 58, 82),
  materialToken: 816,
})}
${makePartXml({
  name: 'GarageSideWallR',
  size: { x: 3, y: 22, z: 46 },
  pos: { x: pbx - 6.5, y: 14, z: pbz - 26 },
  colorUint8: rgbToColor3Uint8(44, 62, 92),
  materialToken: 1568,
  reflectance: 0.25,
})}
${makePartXml({
  name: 'ServiceGarageBay',
  size: { x: 50, y: 2.4, z: 46 },
  pos: { x: pbx - 30, y: 25.8, z: pbz - 26 },
  colorUint8: rgbToColor3Uint8(32, 42, 58),
  materialToken: 1088,
})}
${makePartXml({
  name: 'HydraulicLiftPostL',
  size: { x: 2.2, y: 14, z: 2.2 },
  pos: { x: pbx - 38, y: 10, z: pbz - 28 },
  colorUint8: rgbToColor3Uint8(245, 158, 11),
  materialToken: 1088,
})}
${makePartXml({
  name: 'HydraulicLiftPostR',
  size: { x: 2.2, y: 14, z: 2.2 },
  pos: { x: pbx - 22, y: 10, z: pbz - 28 },
  colorUint8: rgbToColor3Uint8(245, 158, 11),
  materialToken: 1088,
})}
${makePartXml({
  name: 'BaseTerminal',
  size: { x: 8, y: 4.5, z: 4 },
  pos: { x: pbx - 10, y: 5, z: pbz + 24 },
  colorUint8: rgbToColor3Uint8(245, 158, 11),
  materialToken: 1088,
})}
        <Item class="Folder" referent="${nextRef('PBLV')}">
          <Properties><string name="Name">BaseLevels</string><bool name="archivable">true</bool></Properties>
          <Item class="Folder" referent="${nextRef('PBL2')}">
            <Properties><string name="Name">Level_2</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'ArmoryBackWall',
  size: { x: 38, y: 20, z: 3 },
  pos: { x: pbx + 34, y: 13, z: pbz - 45.5 },
  colorUint8: rgbToColor3Uint8(84, 96, 118),
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'ArmoryRoof',
  size: { x: 38, y: 2.4, z: 38 },
  pos: { x: pbx + 34, y: 22.8, z: pbz - 28 },
  colorUint8: rgbToColor3Uint8(64, 74, 92),
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'ArmoryBunker',
  size: { x: 16, y: 7, z: 3.5 },
  pos: { x: pbx + 34, y: 6.5, z: pbz - 41 },
  colorUint8: rgbToColor3Uint8(245, 158, 11),
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'GarageToolBench',
  size: { x: 14, y: 4.2, z: 4.5 },
  pos: { x: pbx - 30, y: 5.5, z: pbz - 43 },
  colorUint8: rgbToColor3Uint8(220, 38, 38),
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('PBL3')}">
            <Properties><string name="Name">Level_3</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'GateTurretL',
  size: { x: 10, y: 7, z: 16 },
  pos: { x: pbx - 48, y: 17, z: pbz + 58 },
  colorUint8: rgbToColor3Uint8(148, 163, 184),
  materialToken: 1056,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'GateTurretR',
  size: { x: 10, y: 7, z: 16 },
  pos: { x: pbx + 48, y: 17, z: pbz + 58 },
  colorUint8: rgbToColor3Uint8(148, 163, 184),
  materialToken: 1056,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('PBL4')}">
            <Properties><string name="Name">Level_4</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'ExecutiveHelipad',
  size: { x: 42, y: 2, z: 42 },
  pos: { x: pbx + 34, y: 24, z: pbz - 28 },
  colorUint8: rgbToColor3Uint8(30, 41, 59),
  materialToken: 1056,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('PBL5')}">
            <Properties><string name="Name">Level_5</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'SovereignGoldCrown',
  size: { x: 54, y: 4.5, z: 50 },
  pos: { x: pbx - 30, y: 29, z: pbz - 26 },
  colorUint8: rgbToColor3Uint8(250, 204, 21),
  materialToken: 288,
  transparency: 1,
  canCollide: false,
})}
          </Item>
        </Item>
      </Item>`;

  // 7. All 12 Walk-In Buildings with 5 Upgradeable Physical Interiors
  const propModels = PROPERTIES.map((prop) => {
    const px = prop.coords.x * SCALE;
    const pz = prop.coords.z * SCALE;
    const bw = prop.footprint.w * 4.2;
    const bd = prop.footprint.d * 4.2;
    const bh = prop.footprint.h * 3.4;

    const lv1Color = rgbToColor3Uint8(6, 182, 212);
    const lv2Color = rgbToColor3Uint8(56, 189, 248);
    const lv3Color = rgbToColor3Uint8(245, 158, 11);
    const lv4Color = rgbToColor3Uint8(250, 204, 21);
    const lv5Color = rgbToColor3Uint8(168, 85, 247);

    return `      <Item class="Model" referent="${nextRef('PROP')}">
        <Properties>
          <string name="Name">${escapeXmlAttr(prop.id)}</string>
          <bool name="archivable">true</bool>
        </Properties>
${makePartXml({
  name: 'PlotPad',
  size: { x: bw + 10, y: 2, z: bd + 10 },
  pos: { x: px, y: 1, z: pz },
  colorUint8: rgbToColor3Uint8(52, 64, 84),
  materialToken: 832,
})}
${makePartXml({
  name: 'FloorInterior',
  size: { x: bw - 4, y: 0.6, z: bd - 4 },
  pos: { x: px, y: 2.2, z: pz },
  colorUint8: rgbToColor3Uint8(30, 41, 59),
  materialToken: 832,
})}
${makePartXml({
  name: 'WallBack',
  size: { x: bw, y: bh, z: 3 },
  pos: { x: px, y: bh / 2 + 2, z: pz - bd / 2 },
  colorUint8: rgbToColor3Uint8(42, 54, 76),
  materialToken: 816,
})}
${makePartXml({
  name: 'WallLeft',
  size: { x: 3, y: bh, z: bd },
  pos: { x: px - bw / 2, y: bh / 2 + 2, z: pz },
  colorUint8: rgbToColor3Uint8(48, 66, 94),
  materialToken: 1568,
  reflectance: 0.25,
})}
${makePartXml({
  name: 'WallRight',
  size: { x: 3, y: bh, z: bd },
  pos: { x: px + bw / 2, y: bh / 2 + 2, z: pz },
  colorUint8: rgbToColor3Uint8(48, 66, 94),
  materialToken: 1568,
  reflectance: 0.25,
})}
${makePartXml({
  name: 'FrontColumnL',
  size: { x: bw * 0.3, y: bh, z: 3 },
  pos: { x: px - bw * 0.35, y: bh / 2 + 2, z: pz + bd / 2 },
  colorUint8: rgbToColor3Uint8(42, 54, 76),
  materialToken: 816,
})}
${makePartXml({
  name: 'FrontColumnR',
  size: { x: bw * 0.3, y: bh, z: 3 },
  pos: { x: px + bw * 0.35, y: bh / 2 + 2, z: pz + bd / 2 },
  colorUint8: rgbToColor3Uint8(42, 54, 76),
  materialToken: 816,
})}
${makePartXml({
  name: 'FrontHeader',
  size: { x: bw * 0.42, y: bh - 16, z: 3 },
  pos: { x: px, y: 18 + (bh - 16) / 2, z: pz + bd / 2 },
  colorUint8: rgbToColor3Uint8(48, 66, 94),
  materialToken: 1568,
  reflectance: 0.25,
})}
${makePartXml({
  name: 'Roof',
  size: { x: bw + 4, y: 3, z: bd + 4 },
  pos: { x: px, y: bh + 3.5, z: pz },
  colorUint8: rgbToColor3Uint8(26, 34, 48),
  materialToken: 1088,
})}
${makePartXml({
  name: 'PlotNeonTrim',
  size: { x: bw + 6, y: 2.2, z: bd + 6 },
  pos: { x: px, y: bh + 5.6, z: pz },
  colorUint8: rgbToColor3Uint8(148, 163, 184),
  materialToken: 288,
  canCollide: false,
})}
${makePartXml({
  name: 'ClaimTerminal',
  size: { x: 8, y: 4.5, z: 4 },
  pos: { x: px, y: 4.2, z: pz + bd * 0.25 },
  colorUint8: rgbToColor3Uint8(15, 23, 42),
  materialToken: 1088,
})}
        <Item class="Folder" referent="${nextRef('INT')}">
          <Properties>
            <string name="Name">Interior</string>
            <bool name="archivable">true</bool>
          </Properties>
          <Item class="Folder" referent="${nextRef('INT1')}">
            <Properties><string name="Name">Level_1</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'OpsDesk',
  size: { x: 14, y: 3.5, z: 5 },
  pos: { x: px, y: 4.2, z: pz - 8 },
  colorUint8: lv1Color,
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'OpsMonitorWall',
  size: { x: 16, y: 6.5, z: 1.2 },
  pos: { x: px, y: 9.5, z: pz - bd * 0.42 },
  colorUint8: rgbToColor3Uint8(56, 189, 248),
  materialToken: 288,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'LoungeSofa',
  size: { x: 12, y: 3.2, z: 4.5 },
  pos: { x: px - bw * 0.25, y: 4.1, z: pz + 2 },
  colorUint8: rgbToColor3Uint8(51, 65, 85),
  materialToken: 272,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'CoffeeTable',
  size: { x: 6, y: 1.8, z: 3.5 },
  pos: { x: px - bw * 0.25, y: 3.4, z: pz + 8 },
  colorUint8: rgbToColor3Uint8(148, 163, 184),
  materialToken: 1568,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('INT2')}">
            <Properties><string name="Name">Level_2</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'ServerRackA',
  size: { x: 6, y: 10, z: 4 },
  pos: { x: px - 14, y: 7.5, z: pz - 12 },
  colorUint8: lv2Color,
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'ServerRackB',
  size: { x: 6, y: 10, z: 4 },
  pos: { x: px + 14, y: 7.5, z: pz - 12 },
  colorUint8: lv2Color,
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'RackNeonStripA',
  size: { x: 1.2, y: 8, z: 4.2 },
  pos: { x: px - 14, y: 7.5, z: pz - 12 },
  colorUint8: rgbToColor3Uint8(34, 211, 238),
  materialToken: 288,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'RackNeonStripB',
  size: { x: 1.2, y: 8, z: 4.2 },
  pos: { x: px + 14, y: 7.5, z: pz - 12 },
  colorUint8: rgbToColor3Uint8(34, 211, 238),
  materialToken: 288,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'ConferenceTable',
  size: { x: 12, y: 3.2, z: 6 },
  pos: { x: px + bw * 0.24, y: 4.1, z: pz + 4 },
  colorUint8: rgbToColor3Uint8(71, 85, 105),
  materialToken: 512,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('INT3')}">
            <Properties><string name="Name">Level_3</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'RoofDefenseTurret',
  size: { x: 10, y: 6, z: 14 },
  pos: { x: px, y: bh + 9, z: pz },
  colorUint8: lv3Color,
  materialToken: 1056,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'RoofTurretBarrel',
  size: { x: 2.2, y: 2.2, z: 14 },
  pos: { x: px, y: bh + 10.5, z: pz + 10 },
  colorUint8: rgbToColor3Uint8(226, 232, 240),
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('INT4')}">
            <Properties><string name="Name">Level_4</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'BullionVaultStack',
  size: { x: 12, y: 7, z: 10 },
  pos: { x: px, y: 6.0, z: pz - bd * 0.28 },
  colorUint8: lv4Color,
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'BullionVaultDoor',
  size: { x: 2.4, y: 7.5, z: 7.5 },
  pos: { x: px, y: 6.2, z: pz - bd * 0.28 + 5.2 },
  colorUint8: rgbToColor3Uint8(203, 213, 225),
  materialToken: 1088,
  shapeToken: 2,
  eulerDeg: { ry: 90 },
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'BullionPalletA',
  size: { x: 5, y: 3, z: 4 },
  pos: { x: px - 10, y: 4.0, z: pz - bd * 0.22 },
  colorUint8: rgbToColor3Uint8(250, 204, 21),
  materialToken: 1088,
  transparency: 1,
  canCollide: false,
})}
          </Item>
          <Item class="Folder" referent="${nextRef('INT5')}">
            <Properties><string name="Name">Level_5</string><bool name="archivable">true</bool></Properties>
${makePartXml({
  name: 'CommandHologram',
  size: { x: 8, y: 8, z: 8 },
  pos: { x: px, y: 12.5, z: pz },
  colorUint8: lv5Color,
  materialToken: 288,
  transparency: 1,
  canCollide: false,
})}
${makePartXml({
  name: 'RooftopPenthouseGlass',
  size: { x: bw * 0.6, y: 10, z: bd * 0.5 },
  pos: { x: px, y: bh + 10, z: pz - 4 },
  colorUint8: rgbToColor3Uint8(250, 204, 21),
  materialToken: 1568,
  reflectance: 0.35,
  transparency: 1,
  canCollide: false,
})}
          </Item>
        </Item>
      </Item>`;
  }).join('\n');

  // 8. Super Large Ironcrown International Airport (Dual Runways, Open Walk-In Glass Terminal + Jetbridges, ATC Tower, Hangars, Jumbo Jets)
  const airportParts: string[] = [
    makePartXml({
      name: 'AirportApron',
      size: { x: 1620, y: 0.8, z: 580 },
      pos: { x: -200, y: 0.35, z: 1245 },
      colorUint8: rgbToColor3Uint8(54, 60, 72),
      materialToken: 816,
    }),
    makePartXml({
      name: 'Runway_09L',
      size: { x: 1500, y: 0.95, z: 92 },
      pos: { x: -200, y: 0.45, z: 1275 },
      colorUint8: rgbToColor3Uint8(26, 30, 38),
      materialToken: 1376,
    }),
    makePartXml({
      name: 'Runway_09R',
      size: { x: 1500, y: 0.95, z: 92 },
      pos: { x: -200, y: 0.45, z: 1415 },
      colorUint8: rgbToColor3Uint8(26, 30, 38),
      materialToken: 1376,
    }),
    makePartXml({
      name: 'ConcourseFloor',
      size: { x: 480, y: 1.0, z: 86 },
      pos: { x: -200, y: 0.6, z: 1030 },
      colorUint8: rgbToColor3Uint8(203, 213, 225),
      materialToken: 832,
    }),
    makePartXml({
      name: 'ConcourseWallNorthL',
      size: { x: 190, y: 36, z: 3 },
      pos: { x: -345, y: 18, z: 988 },
      colorUint8: rgbToColor3Uint8(56, 84, 122),
      materialToken: 1568,
      transparency: 0.58,
      reflectance: 0.32,
    }),
    makePartXml({
      name: 'ConcourseWallNorthR',
      size: { x: 190, y: 36, z: 3 },
      pos: { x: -55, y: 18, z: 988 },
      colorUint8: rgbToColor3Uint8(56, 84, 122),
      materialToken: 1568,
      transparency: 0.58,
      reflectance: 0.32,
    }),
    makePartXml({
      name: 'TerminalConcourse',
      size: { x: 480, y: 36, z: 3 },
      pos: { x: -200, y: 18, z: 1072 },
      colorUint8: rgbToColor3Uint8(56, 84, 122),
      materialToken: 1568,
      transparency: 0.55,
      reflectance: 0.32,
    }),
    makePartXml({
      name: 'DepartureBoard',
      size: { x: 70, y: 10, z: 2.2 },
      pos: { x: -200, y: 20, z: 1068 },
      colorUint8: rgbToColor3Uint8(14, 165, 233),
      materialToken: 288,
      canCollide: false,
    }),
    ...[-340, -250, -150, -60].map((cx, ci) =>
      makePartXml({
        name: `CheckInCounter_${ci + 1}`,
        size: { x: 32, y: 4.5, z: 8 },
        pos: { x: cx, y: 3.2, z: 1038 },
        colorUint8: rgbToColor3Uint8(226, 232, 240),
        materialToken: 272,
      })
    ),
    ...[-320, -200, -80].map((bx, bi) =>
      makePartXml({
        name: `WaitingBench_${bi + 1}`,
        size: { x: 24, y: 2.5, z: 6 },
        pos: { x: bx, y: 2.2, z: 1014 },
        colorUint8: rgbToColor3Uint8(30, 41, 59),
        materialToken: 1088,
      })
    ),
    makePartXml({
      name: 'TerminalRoofCanopy',
      size: { x: 510, y: 5, z: 104 },
      pos: { x: -200, y: 38, z: 1030 },
      colorUint8: rgbToColor3Uint8(226, 232, 240),
      materialToken: 1088,
      reflectance: 0.2,
    }),
    makePartXml({
      name: 'TerminalNeonSign',
      size: { x: 260, y: 4, z: 2.5 },
      pos: { x: -200, y: 34, z: 985 },
      colorUint8: rgbToColor3Uint8(56, 189, 248),
      materialToken: 288,
      canCollide: false,
    }),
    makePartXml({
      name: 'ATCTowerShaft',
      size: { x: 26, y: 130, z: 26 },
      pos: { x: 135, y: 65, z: 1065 },
      colorUint8: rgbToColor3Uint8(168, 176, 190),
      materialToken: 816,
    }),
    makePartXml({
      name: 'ATCTowerCab',
      size: { x: 48, y: 20, z: 48 },
      pos: { x: 135, y: 138, z: 1065 },
      colorUint8: rgbToColor3Uint8(42, 74, 108),
      materialToken: 1568,
      reflectance: 0.35,
    }),
    makePartXml({
      name: 'ATCTowerRoofBeacon',
      size: { x: 52, y: 3, z: 52 },
      pos: { x: 135, y: 149, z: 1065 },
      colorUint8: rgbToColor3Uint8(245, 158, 11),
      materialToken: 288,
      canCollide: false,
    }),
  ];

  // Runway Centerlines & Threshold Bars
  for (const rz of [1275, 1415]) {
    for (let dx = -880; dx <= 480; dx += 65) {
      airportParts.push(
        makePartXml({
          name: `RWYMark_${rz}_${dx}`,
          size: { x: 32, y: 1.0, z: 3 },
          pos: { x: dx, y: 0.5, z: rz },
          colorUint8: rgbToColor3Uint8(241, 245, 249),
          materialToken: 272,
          canCollide: false,
        })
      );
    }
  }

  // 4 Boarding Jetbridges + 3 Widebody Hangars + 3 Parked Commercial Jumbo Jets
  [-360, -250, -140, -30].forEach((jx, idx) => {
    airportParts.push(
      makePartXml({
        name: `Jetbridge_${idx + 1}`,
        size: { x: 11, y: 8, z: 62 },
        pos: { x: jx, y: 16, z: 1102 },
        colorUint8: rgbToColor3Uint8(203, 213, 225),
        materialToken: 1088,
      })
    );
  });

  [-780, -640, -500].forEach((hx, idx) => {
    airportParts.push(
      makePartXml({
        name: `AirportHangar_${idx + 1}`,
        size: { x: 105, y: 42, z: 115 },
        pos: { x: hx, y: 21, z: 1065 },
        colorUint8: rgbToColor3Uint8(71, 85, 105),
        materialToken: 1056,
      })
    );
  });

  [-360, -140, 260].forEach((px, idx) => {
    const pz = idx === 2 ? 1275 : 1165;
    airportParts.push(
      makePartXml({
        name: `JumboFuselage_${idx + 1}`,
        size: { x: 98, y: 16, z: 16 },
        pos: { x: px, y: 11, z: pz },
        colorUint8: rgbToColor3Uint8(241, 245, 249),
        materialToken: 272,
        shapeToken: 2,
        eulerDeg: { ry: idx === 2 ? 0 : 90 },
      }),
      makePartXml({
        name: `JumboWings_${idx + 1}`,
        size: { x: idx === 2 ? 22 : 110, y: 2.2, z: idx === 2 ? 110 : 22 },
        pos: { x: px, y: 10, z: pz },
        colorUint8: rgbToColor3Uint8(203, 213, 225),
        materialToken: 1088,
      }),
      makePartXml({
        name: `JumboTail_${idx + 1}`,
        size: { x: 4, y: 24, z: 16 },
        pos: { x: px + (idx === 2 ? -42 : 0), y: 24, z: pz + (idx === 2 ? 0 : -42) },
        colorUint8: rgbToColor3Uint8(14, 165, 233),
        materialToken: 272,
      })
    );
  });

  // 9. Vice Crown Mega Mall (Skylight Atrium, Fountain Courtyard, Neon Fascia & 4-Level Parking Deck)
  const mallParts: string[] = [
    makePartXml({
      name: 'MallPlazaSlab',
      size: { x: 370, y: 1.0, z: 390 },
      pos: { x: -1275, y: 0.4, z: 40 },
      colorUint8: rgbToColor3Uint8(58, 66, 82),
      materialToken: 832,
    }),
    makePartXml({
      name: 'MallWestWing',
      size: { x: 160, y: 58, z: 240 },
      pos: { x: -1330, y: 29, z: 40 },
      colorUint8: rgbToColor3Uint8(232, 216, 198),
      materialToken: 816,
    }),
    makePartXml({
      name: 'MallAtriumFloor',
      size: { x: 120, y: 1.0, z: 190 },
      pos: { x: -1225, y: 1.2, z: 40 },
      colorUint8: rgbToColor3Uint8(226, 232, 240),
      materialToken: 832,
    }),
    makePartXml({
      name: 'MallSkylightAtrium',
      size: { x: 120, y: 68, z: 190 },
      pos: { x: -1225, y: 34, z: 40 },
      colorUint8: rgbToColor3Uint8(68, 132, 186),
      materialToken: 1568,
      transparency: 0.62,
      canCollide: false,
      reflectance: 0.35,
    }),
    makePartXml({
      name: 'MallBalconyL1',
      size: { x: 26, y: 2.2, z: 180 },
      pos: { x: -1255, y: 22, z: 40 },
      colorUint8: rgbToColor3Uint8(244, 114, 182),
      materialToken: 288,
      canCollide: false,
    }),
    makePartXml({
      name: 'MallBalconyL2',
      size: { x: 26, y: 2.2, z: 180 },
      pos: { x: -1255, y: 42, z: 40 },
      colorUint8: rgbToColor3Uint8(56, 189, 248),
      materialToken: 288,
      canCollide: false,
    }),
    makePartXml({
      name: 'MallNeonSignEast',
      size: { x: 3.5, y: 7, z: 170 },
      pos: { x: -1163, y: 58, z: 40 },
      colorUint8: rgbToColor3Uint8(244, 114, 182),
      materialToken: 288,
      canCollide: false,
    }),
    makePartXml({
      name: 'MallFountainPool',
      size: { x: 52, y: 2.2, z: 96 },
      pos: { x: -1135, y: 1.4, z: 40 },
      colorUint8: rgbToColor3Uint8(14, 165, 233),
      materialToken: 1568,
      reflectance: 0.45,
    }),
  ];

  // 4-Level Parking Garage Deck
  for (let lv = 0; lv < 4; lv++) {
    mallParts.push(
      makePartXml({
        name: `MallParkingDeck_${lv + 1}`,
        size: { x: 170, y: 2.2, z: 120 },
        pos: { x: -1275, y: 2 + lv * 14, z: -155 },
        colorUint8: rgbToColor3Uint8(74, 82, 98),
        materialToken: 816,
      })
    );
  }

  // 10. Coastal Marina Piers, Luxury Yachts & Causeway Bridge
  const marinaParts: string[] = [
    makePartXml({
      name: 'MarinaPierNorth',
      size: { x: 240, y: 2.0, z: 22 },
      pos: { x: 1265, y: 1.2, z: 120 },
      colorUint8: rgbToColor3Uint8(138, 102, 68),
      materialToken: 512,
    }),
    makePartXml({
      name: 'MarinaPierSouth',
      size: { x: 240, y: 2.0, z: 22 },
      pos: { x: 1265, y: 1.2, z: 260 },
      colorUint8: rgbToColor3Uint8(138, 102, 68),
      materialToken: 512,
    }),
    makePartXml({
      name: 'CausewayBridgeDeck',
      size: { x: 640, y: 3.0, z: 48 },
      pos: { x: 1360, y: 8.5, z: -220 },
      colorUint8: rgbToColor3Uint8(64, 72, 88),
      materialToken: 1376,
    }),
    makePartXml({
      name: 'CausewayApproachRamp',
      size: { x: 140, y: 3.0, z: 48 },
      pos: { x: 1045, y: 4.5, z: -220 },
      colorUint8: rgbToColor3Uint8(64, 72, 88),
      materialToken: 1376,
      eulerDeg: { rz: 3.6 },
    }),
  ];

  [
    [1310, 68],
    [1330, 190],
    [1290, 315],
  ].forEach(([yx, yz], idx) => {
    marinaParts.push(
      makePartXml({
        name: `LuxuryYachtHull_${idx + 1}`,
        size: { x: 68, y: 10, z: 20 },
        pos: { x: yx, y: 4, z: yz },
        colorUint8: rgbToColor3Uint8(248, 250, 252),
        materialToken: 272,
      }),
      makePartXml({
        name: `LuxuryYachtCabin_${idx + 1}`,
        size: { x: 38, y: 9, z: 15 },
        pos: { x: yx - 4, y: 12, z: yz },
        colorUint8: rgbToColor3Uint8(24, 48, 76),
        materialToken: 1568,
        reflectance: 0.35,
      })
    );
  });

  const cargoZoneParts = CARGO_ZONES.map((cz) =>
    makePartXml({
      name: `CargoZone_${cz.id}`,
      size: { x: 46, y: 1.2, z: 46 },
      pos: { x: cz.coords.x * SCALE, y: 0.7, z: cz.coords.z * SCALE },
      colorUint8: rgbToColor3Uint8(16, 185, 129),
      materialToken: 288,
      canCollide: false,
      transparency: 0.45,
    })
  ).join('\n');

  const spawnXml = makePartXml({
    name: 'MetroSpawn',
    className: 'SpawnLocation',
    size: { x: 24, y: 1, z: 24 },
    pos: { x: pbx + 28, y: 3.5, z: pbz + 28 },
    colorUint8: rgbToColor3Uint8(245, 158, 11),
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
        <Properties><string name="Name">Roads</string><bool name="archivable">true</bool></Properties>
${roadParts.join('\n')}
${roundaboutParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('EXPRESS')}">
        <Properties><string name="Name">Expressways</string><bool name="archivable">true</bool></Properties>
${expresswayParts.join('\n')}
      </Item>
      <Item class="Model" referent="${nextRef('AIRPORT')}">
        <Properties><string name="Name">InternationalAirport</string><bool name="archivable">true</bool></Properties>
${airportParts.join('\n')}
      </Item>
      <Item class="Model" referent="${nextRef('MALL')}">
        <Properties><string name="Name">ViceCrownMegaMall</string><bool name="archivable">true</bool></Properties>
${mallParts.join('\n')}
      </Item>
      <Item class="Model" referent="${nextRef('MARINA')}">
        <Properties><string name="Name">ViceBayMarina</string><bool name="archivable">true</bool></Properties>
${marinaParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('TREES')}">
        <Properties><string name="Name">Nature</string><bool name="archivable">true</bool></Properties>
${treeParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('CARGOZONES')}">
        <Properties><string name="Name">CargoZones</string><bool name="archivable">true</bool></Properties>
${cargoZoneParts}
      </Item>
      <Item class="Folder" referent="${nextRef('SKYLINE')}">
        <Properties><string name="Name">Skyscrapers</string><bool name="archivable">true</bool></Properties>
${skyscraperParts.join('\n')}
      </Item>
      <Item class="Folder" referent="${nextRef('HQS')}">
        <Properties><string name="Name">FactionHQs</string><bool name="archivable">true</bool></Properties>
${hqModels}
      </Item>
${playerBaseXml}
      <Item class="Folder" referent="${nextRef('PROPS')}">
        <Properties><string name="Name">Properties</string><bool name="archivable">true</bool></Properties>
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
  const weaponService = ROBLOX_SCRIPTS.find((s) => s.id === 'weapon_service')!;
  const factionService = ROBLOX_SCRIPTS.find((s) => s.id === 'faction_service')!;
  const monetizationService = ROBLOX_SCRIPTS.find((s) => s.id === 'monetization_service')!;
  const clientHud = ROBLOX_SCRIPTS.find((s) => s.id === 'client_hud')!;

  const remoteEvents = [
    'StateSync',
    'DispatchConvoy',
    'UpgradeConvoySize',
    'UpgradeConvoyStat',
    'BuyVehicle',
    'EquipVehicle',
    'VehicleBoost',
    'CompleteDelivery',
    'BuyOrUpgradeProperty',
    'CollectPropertyVault',
    'SwitchFaction',
    'FireWeapon',
    'BuyWeapon',
    'EquipWeapon',
    'ClaimDailyReward',
    'ServerToast',
    'FactionStateSync',
    'UpgradePlayerBase',
    'SetSpawnPoint',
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
  const camPos = { x: 0, y: 120, z: 210 };
  const camMat = makeLookAtMatrix(camPos, { x: 0, y: 18, z: -20 });

  return `<roblox xmlns:xmime="http://www.roblox.com/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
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
          <Y>18</Y>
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
  <Item class="SoundService" referent="RBX_SOUNDS">
    <Properties><string name="Name">SoundService</string><bool name="archivable">true</bool></Properties>
  </Item>
  <Item class="Players" referent="RBX_PLAYERS">
    <Properties><string name="Name">Players</string><bool name="archivable">true</bool><bool name="CharacterAutoLoads">true</bool></Properties>
  </Item>
  <Item class="ReplicatedFirst" referent="RBX_REPFIRST">
    <Properties><string name="Name">ReplicatedFirst</string><bool name="archivable">true</bool></Properties>
  </Item>
  <Item class="MaterialService" referent="RBX_MATSERVICE">
    <Properties><string name="Name">MaterialService</string><bool name="archivable">true</bool></Properties>
  </Item>
  <Item class="Lighting" referent="RBX_LIGHTING">
    <Properties>
      <string name="Name">Lighting</string>
      <bool name="archivable">true</bool>
      <float name="Brightness">3.1</float>
      <bool name="GlobalShadows">true</bool>
      <float name="FogStart">0</float>
      <float name="FogEnd">100000</float>
      <string name="TimeOfDay">17:15:00</string>
      <token name="Technology">4</token>
      <Color3 name="Ambient"><R>0.33</R><G>0.38</G><B>0.50</B></Color3>
      <Color3 name="OutdoorAmbient"><R>0.66</R><G>0.64</G><B>0.74</B></Color3>
    </Properties>
    <Item class="Sky" referent="RBX_SKY">
      <Properties><string name="Name">Sky</string><bool name="archivable">true</bool><bool name="CelestialBodiesShown">true</bool><int name="StarCount">3000</int></Properties>
    </Item>
    <Item class="Atmosphere" referent="RBX_ATMO">
      <Properties>
        <string name="Name">Atmosphere</string>
        <float name="Density">0.24</float>
        <float name="Offset">0.14</float>
        <float name="Glare">0.62</float>
        <float name="Haze">1.45</float>
        <Color3 name="Color"><R>1.0</R><G>0.81</G><B>0.66</B></Color3>
        <Color3 name="Decay"><R>0.64</R><G>0.50</G><B>0.65</B></Color3>
      </Properties>
    </Item>
    <Item class="BloomEffect" referent="RBX_BLOOM">
      <Properties><string name="Name">Bloom</string><bool name="Enabled">true</bool><float name="Intensity">0.45</float><float name="Size">26</float><float name="Threshold">1.05</float></Properties>
    </Item>
    <Item class="SunRaysEffect" referent="RBX_SUNRAYS">
      <Properties><string name="Name">SunRays</string><bool name="Enabled">true</bool><float name="Intensity">0.18</float><float name="Spread">0.78</float></Properties>
    </Item>
    <Item class="DepthOfFieldEffect" referent="RBX_DOF">
      <Properties><string name="Name">DepthOfField</string><bool name="Enabled">true</bool><float name="FarIntensity">0.16</float><float name="FocusDistance">95</float><float name="InFocusRadius">120</float><float name="NearIntensity">0.04</float></Properties>
    </Item>
  </Item>
  <Item class="ReplicatedStorage" referent="RBX_REP">
    <Properties><string name="Name">ReplicatedStorage</string><bool name="archivable">true</bool></Properties>
    <Item class="Folder" referent="RBX_REP_MODS">
      <Properties><string name="Name">Modules</string><bool name="archivable">true</bool></Properties>
${makeScriptXml(sharedConfig, 'RBX_MOD_SHARED')}
${makeScriptXml(signalSetup, 'RBX_MOD_SIGNAL')}
    </Item>
    <Item class="Folder" referent="RBX_REP_REM">
      <Properties><string name="Name">Remotes</string><bool name="archivable">true</bool></Properties>
${remotesXml}
    </Item>
  </Item>
  <Item class="ServerScriptService" referent="RBX_SSS">
    <Properties><string name="Name">ServerScriptService</string><bool name="archivable">true</bool></Properties>
    <Item class="Folder" referent="RBX_SSS_CORE">
      <Properties><string name="Name">Core</string><bool name="archivable">true</bool></Properties>
${makeScriptXml(cityBuilder, 'RBX_SRV_CITY')}
${makeScriptXml(dataManager, 'RBX_SRV_DATA')}
    </Item>
    <Item class="Folder" referent="RBX_SSS_SYS">
      <Properties><string name="Name">Systems</string><bool name="archivable">true</bool></Properties>
${makeScriptXml(convoyService, 'RBX_SRV_CONVOY')}
${makeScriptXml(propertyService, 'RBX_SRV_PROP')}
${makeScriptXml(weaponService, 'RBX_SRV_WEAPON')}
${makeScriptXml(factionService, 'RBX_SRV_FACTION')}
    </Item>
    <Item class="Folder" referent="RBX_SSS_MON">
      <Properties><string name="Name">Monetization</string><bool name="archivable">true</bool></Properties>
${makeScriptXml(monetizationService, 'RBX_SRV_MONETIZE')}
    </Item>
  </Item>
  <Item class="ServerStorage" referent="RBX_SERVERSTORAGE">
    <Properties><string name="Name">ServerStorage</string><bool name="archivable">true</bool></Properties>
  </Item>
  <Item class="StarterGui" referent="RBX_STARTERGUI">
    <Properties><string name="Name">StarterGui</string><bool name="archivable">true</bool></Properties>
  </Item>
  <Item class="StarterPack" referent="RBX_STARTERPACK">
    <Properties><string name="Name">StarterPack</string><bool name="archivable">true</bool></Properties>
  </Item>
  <Item class="StarterPlayer" referent="RBX_SP">
    <Properties><string name="Name">StarterPlayer</string><bool name="archivable">true</bool></Properties>
    <Item class="StarterPlayerScripts" referent="RBX_SPS">
      <Properties><string name="Name">StarterPlayerScripts</string><bool name="archivable">true</bool></Properties>
${makeScriptXml(clientHud, 'RBX_CLI_HUD')}
    </Item>
    <Item class="StarterCharacterScripts" referent="RBX_SCS">
      <Properties><string name="Name">StarterCharacterScripts</string><bool name="archivable">true</bool></Properties>
    </Item>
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
