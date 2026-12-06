export type FactionId = 'vanguard' | 'syndicate' | 'aether';

export type VehicleCategory =
  | 'Normal'
  | 'Sport'
  | 'Super'
  | 'Military'
  | 'Premium Convoy';

export type VehicleBodyStyle =
  | 'sedan'
  | 'suv'
  | 'hauler'
  | 'sport_muscle'
  | 'sport_coupe'
  | 'super_wedge'
  | 'hypercar'
  | 'military_4x4'
  | 'military_mrap'
  | 'premium_limo'
  | 'premium_dreadnought';

export type WeaponShape =
  | 'pistol'
  | 'smg'
  | 'carbine'
  | 'battle_rifle'
  | 'sniper'
  | 'rotary';

export interface FactionDef {
  id: FactionId;
  name: string;
  shortName: string;
  color: string;
  accentHex: number;
  bonusLabel: string;
  description: string;
  hqCoords: { x: number; z: number };
}

export interface DistrictDef {
  id: string;
  name: string;
  center: { x: number; z: number };
  radius: number;
  incomeMultiplier: number;
}

export interface RoundaboutDef {
  id: string;
  name: string;
  x: number;
  z: number;
  outerRadius: number;
  innerRadius: number;
}

export interface PropertyDef {
  id: string;
  name: string;
  districtId: string;
  districtName: string;
  type: 'Bank Vault' | 'Logistics Hub' | 'Arms Depot' | 'Trade Tower' | 'Defense Bastion';
  baseCost: number;
  incomePerTick: number;
  maxLevel: number;
  convoyCapacityBonus: number;
  coords: { x: number; z: number };
  footprint: { w: number; d: number; h: number };
  interiorByLevel: string[];
}

export interface VehicleDef {
  id: string;
  name: string;
  category: VehicleCategory;
  bodyStyle: VehicleBodyStyle;
  cost: number;
  topSpeed: number; // simulation mph-equivalent units
  robloxMaxSpeed: number;
  handling: number;
  armorHp: number;
  primaryColor: string;
  accentColor: string;
  requiresVipPass?: boolean;
  description: string;
}

export interface ConvoyUnitDef {
  sizeIndex: number;
  name: string;
  role: string;
  baseHp: number;
  baseDps: number;
  unlockCost: number;
  color: string;
}

export interface WeaponDef {
  id: string;
  name: string;
  category: string;
  shape: WeaponShape;
  caliber: string;
  cost: number;
  damage: number;
  fireRate: number;
  magSize: number;
  range: number;
  tracerColor: string;
  description: string;
}

export interface CargoZoneDef {
  id: string;
  name: string;
  districtName: string;
  coords: { x: number; z: number };
  payoutBase: number;
}

export interface GamePassDef {
  id: string;
  robloxKey: string;
  name: string;
  robuxPrice: number;
  category: 'VIP' | 'Convoy' | 'Automation' | 'Real Estate' | 'Arsenal';
  benefitSummary: string;
  expectedConversionPct: number;
}

export interface DevProductDef {
  id: string;
  robloxKey: string;
  name: string;
  robuxPrice: number;
  benefitSummary: string;
  repeatRatePerPlayer: number;
}

export interface PlayerBaseTierDef {
  level: number;
  name: string;
  cost: number;
  incomeBonusPerTick: number;
  summary: string;
}

export const PLAYER_BASE_COORDS = { x: -27, z: -135 };

export const PLAYER_BASE_TIERS: PlayerBaseTierDef[] = [
  {
    level: 1,
    name: 'Forward Outpost & Garage',
    cost: 0,
    incomeBonusPerTick: 120,
    summary: 'Perimeter blast wall, spawn pad, armored gatehouse, and vehicle service bay.',
  },
  {
    level: 2,
    name: 'Reinforced Armory Bunker',
    cost: 4500,
    incomeBonusPerTick: 280,
    summary: 'Adds tactical firearm armory wall, spare parts lift, and floodlight masts.',
  },
  {
    level: 3,
    name: 'Twin-Turret Defense Grid',
    cost: 11500,
    incomeBonusPerTick: 540,
    summary: 'Deploys automated roof defense turrets on gate towers and armored fuel depot.',
  },
  {
    level: 4,
    name: 'Executive Helipad & Vault',
    cost: 24000,
    incomeBonusPerTick: 960,
    summary: 'Constructs illuminated rooftop helipad, bullion vault core, and repair gantry.',
  },
  {
    level: 5,
    name: 'Sovereign Ironcrown Citadel',
    cost: 48000,
    incomeBonusPerTick: 1650,
    summary: 'Full command spire with gold-trimmed defense perimeter and maximum spawn shielding.',
  },
];

export const FACTIONS: FactionDef[] = [
  {
    id: 'vanguard',
    name: 'Vanguard Directorate',
    shortName: 'Vanguard',
    color: '#06B6D4',
    accentHex: 0x06b6d4,
    bonusLabel: '+15% Convoy Shielding & Gun Accuracy',
    description:
      'High-tech metro security syndicate operating from Citadel Heights Fortress.',
    hqCoords: { x: -135, z: -135 },
  },
  {
    id: 'syndicate',
    name: 'Iron Syndicate',
    shortName: 'Syndicate',
    color: '#F59E0B',
    accentHex: 0xf59e0b,
    bonusLabel: '+20% Cargo Delivery Payouts & Armor',
    description:
      'Industrial freight cartel operating from the Ironworks Freight Fortress.',
    hqCoords: { x: 135, z: -135 },
  },
  {
    id: 'aether',
    name: 'Aether Cartel',
    shortName: 'Aether',
    color: '#EF4444',
    accentHex: 0xef4444,
    bonusLabel: '+22% Top Drive Speed & Raid Bounties',
    description:
      'Street-tuned supercar cartel commanding the South Expressway Complex.',
    hqCoords: { x: 27, z: 135 },
  },
];

export interface LandmarkDef {
  id: string;
  name: string;
  subtitle: string;
  coords: { x: number; z: number };
}

export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'lm_downtown',
    name: 'Manhattan · Broadway & Central Park',
    subtitle: 'NYC Skyline · Flatiron Wedge · Times Square',
    coords: { x: 0, z: 0 },
  },
  {
    id: 'lm_london',
    name: 'London · Westminster & Eye',
    subtitle: 'Big Ben · Regent Crescent · Thames Embankment',
    coords: { x: -112, z: -72 },
  },
  {
    id: 'lm_austin',
    name: 'Austin · Capitol & Pennybacker',
    subtitle: 'Texas Capitol Dome · Barton River Arch',
    coords: { x: -102, z: 86 },
  },
  {
    id: 'lm_hongkong',
    name: 'Hong Kong · Victoria Harbour',
    subtitle: 'Diagonal Truss Tower · Neon Canyons',
    coords: { x: 112, z: -105 },
  },
  {
    id: 'lm_marina',
    name: 'Mumbai · Marine Drive & Sea Link',
    subtitle: 'Queen’s Necklace · Gateway Arch · Cable Bridge',
    coords: { x: 204, z: 24 },
  },
  {
    id: 'lm_airport',
    name: 'Ironcrown Int. Airport',
    subtitle: 'Dual Runways · ATC Tower · Jumbo Jets',
    coords: { x: -40, z: 245 },
  },
  {
    id: 'lm_mall',
    name: 'Vice Crown Mega Mall',
    subtitle: 'Glass Atrium · Plaza · Parking Deck',
    coords: { x: -255, z: 8 },
  },
];

export const DISTRICTS: DistrictDef[] = [
  {
    id: 'downtown',
    name: 'Manhattan Core (NYC)',
    center: { x: 0, z: 0 },
    radius: 72,
    incomeMultiplier: 1.55,
  },
  {
    id: 'citadel',
    name: 'Westminster & Canary Wharf (London)',
    center: { x: -124, z: -92 },
    radius: 64,
    incomeMultiplier: 1.35,
  },
  {
    id: 'skyway',
    name: 'South Congress & Silicon Hills (Austin)',
    center: { x: -116, z: 98 },
    radius: 64,
    incomeMultiplier: 1.4,
  },
  {
    id: 'industrial',
    name: 'Victoria Harbour & Mid-Levels (Hong Kong)',
    center: { x: 120, z: -106 },
    radius: 64,
    incomeMultiplier: 1.45,
  },
  {
    id: 'port',
    name: 'Bandra-Worli Port & BKC (Mumbai)',
    center: { x: 132, z: 48 },
    radius: 60,
    incomeMultiplier: 1.4,
  },
  {
    id: 'oceanfront',
    name: 'Marine Drive & Harbor Island (Mumbai)',
    center: { x: 224, z: 16 },
    radius: 72,
    incomeMultiplier: 1.5,
  },
  {
    id: 'airport',
    name: 'Ironcrown Int. Airport',
    center: { x: -40, z: 245 },
    radius: 95,
    incomeMultiplier: 1.65,
  },
  {
    id: 'mall',
    name: 'Vice Crown Galleria',
    center: { x: -255, z: 8 },
    radius: 55,
    incomeMultiplier: 1.55,
  },
];

export const ROUNDABOUTS: RoundaboutDef[] = [
  {
    id: 'rb_central',
    name: 'Columbus / Times Circle (NYC)',
    x: 0,
    z: 0,
    outerRadius: 16.5,
    innerRadius: 7.2,
  },
  {
    id: 'rb_west',
    name: 'Piccadilly & Westgate Circus (London)',
    x: -108,
    z: 0,
    outerRadius: 14,
    innerRadius: 6,
  },
  {
    id: 'rb_east',
    name: 'Nariman & Victoria Exchange (HK/Mumbai)',
    x: 108,
    z: 0,
    outerRadius: 14,
    innerRadius: 6,
  },
  {
    id: 'rb_marine',
    name: 'Marine Drive Queen’s Rotary (Mumbai)',
    x: 196,
    z: -54,
    outerRadius: 13,
    innerRadius: 5.5,
  },
  {
    id: 'rb_austin',
    name: 'Capitol Congress Circle (Austin)',
    x: -74,
    z: 132,
    outerRadius: 12.5,
    innerRadius: 5.2,
  },
];

export interface RoadSplineDef {
  id: string;
  name: string;
  width: number;
  kind: 'boulevard' | 'highway' | 'bridge' | 'avenue' | 'coastal';
  closed?: boolean;
  points: Array<{ x: number; y?: number; z: number }>;
}

// Organic interconnected 5-City Road Network (curves, diagonals, orbital beltway, Sea Link & river crossings)
export const ROAD_NETWORK_SPLINES: RoadSplineDef[] = [
  {
    id: 'spl_broadway_nyc',
    name: 'Broadway Diagonal Corridor (NYC)',
    width: 9.2,
    kind: 'boulevard',
    points: [
      { x: -176, z: -170 },
      { x: -112, z: -112 },
      { x: -56, z: -52 },
      { x: 0, z: 0 },
      { x: 52, z: 48 },
      { x: 108, z: 96 },
      { x: 176, z: 148 },
    ],
  },
  {
    id: 'spl_regent_london',
    name: 'Regent Crescent & Victoria Embankment (London -> HK)',
    width: 8.8,
    kind: 'boulevard',
    points: [
      { x: -190, z: 22 },
      { x: -168, z: -38 },
      { x: -124, z: -98 },
      { x: -58, z: -148 },
      { x: 24, z: -164 },
      { x: 108, z: -144 },
      { x: 168, z: -92 },
    ],
  },
  {
    id: 'spl_marine_drive',
    name: 'Marine Drive Queen’s Necklace (Mumbai Coast)',
    width: 9.4,
    kind: 'coastal',
    points: [
      { x: 168, z: -158 },
      { x: 192, z: -110 },
      { x: 196, z: -54 },
      { x: 204, z: 0 },
      { x: 204, z: 58 },
      { x: 194, z: 118 },
      { x: 162, z: 170 },
      { x: 84, z: 192 },
    ],
  },
  {
    id: 'spl_austin_congress',
    name: 'South Congress & Lady Bird Curve (Austin -> Airport)',
    width: 8.8,
    kind: 'boulevard',
    points: [
      { x: -216, z: 10 },
      { x: -176, z: 46 },
      { x: -134, z: 84 },
      { x: -74, z: 132 },
      { x: -14, z: 176 },
      { x: 54, z: 192 },
    ],
  },
  {
    id: 'spl_orbital_beltway',
    name: 'Five-Borough Orbital Ringway',
    width: 10.4,
    kind: 'highway',
    closed: true,
    points: [
      { x: 0, z: -124 },
      { x: 88, z: -114 },
      { x: 146, z: -66 },
      { x: 158, z: 0 },
      { x: 144, z: 76 },
      { x: 84, z: 136 },
      { x: 0, z: 152 },
      { x: -86, z: 134 },
      { x: -146, z: 74 },
      { x: -156, z: 0 },
      { x: -142, z: -74 },
      { x: -84, z: -116 },
    ],
  },
  {
    id: 'spl_sea_link_bridge',
    name: 'Bandra-Worli Cable-Stayed Sea Link (Mumbai)',
    width: 10.2,
    kind: 'bridge',
    points: [
      { x: 196, z: -54, y: 0.25 },
      { x: 222, z: -54, y: 3.4 },
      { x: 264, z: -54, y: 4.8 },
      { x: 300, z: -36, y: 4.0 },
      { x: 304, z: 18, y: 2.2 },
      { x: 282, z: 68, y: 3.4 },
      { x: 242, z: 72, y: 2.8 },
      { x: 204, z: 58, y: 0.25 },
    ],
  },
  {
    id: 'spl_elevated_skyway',
    name: 'Cross-Metro Elevated Skyway Viaduct',
    width: 8.6,
    kind: 'highway',
    points: [
      { x: -108, z: -162, y: 0.25 },
      { x: -86, z: -118, y: 4.8 },
      { x: -54, z: -64, y: 6.2 },
      { x: -48, z: 0, y: 6.4 },
      { x: -54, z: 64, y: 6.2 },
      { x: -72, z: 128, y: 4.2 },
      { x: -64, z: 188, y: 0.25 },
    ],
  },
  {
    id: 'spl_hk_skyway_east',
    name: 'Victoria Harbour Elevated Flyover',
    width: 8.6,
    kind: 'highway',
    points: [
      { x: 54, z: -162, y: 0.25 },
      { x: 64, z: -108, y: 5.8 },
      { x: 66, z: 0, y: 6.2 },
      { x: 62, z: 96, y: 5.4 },
      { x: 46, z: 164, y: 0.25 },
    ],
  },
  {
    id: 'spl_east_west_arterial',
    name: 'Cross-City Grand Crosstown',
    width: 8.8,
    kind: 'avenue',
    points: [
      { x: -240, z: 0 },
      { x: -162, z: 0 },
      { x: -108, z: 0 },
      { x: -54, z: 0 },
      { x: 0, z: 0 },
      { x: 54, z: 0 },
      { x: 108, z: 0 },
      { x: 162, z: 0 },
      { x: 204, z: 0 },
    ],
  },
  {
    id: 'spl_north_south_fifth',
    name: 'Fifth Avenue & Harbor Spine',
    width: 8.8,
    kind: 'avenue',
    points: [
      { x: 0, z: -182 },
      { x: 0, z: -108 },
      { x: 0, z: 0 },
      { x: 0, z: 108 },
      { x: 0, z: 192 },
    ],
  },
  {
    id: 'spl_airport_belt',
    name: 'Airport & Galleria Perimeter Expressway',
    width: 9.2,
    kind: 'highway',
    points: [
      { x: -216, z: -110 },
      { x: -216, z: 8 },
      { x: -212, z: 112 },
      { x: -188, z: 176 },
      { x: -120, z: 192 },
      { x: -40, z: 192 },
      { x: 84, z: 192 },
    ],
  },
];

// Austin Lady Bird / Barton Creek winding river channel flowing into South-East Bay
export const RIVER_SPLINE: Array<{ x: number; z: number }> = [
  { x: -245, z: 74 },
  { x: -185, z: 68 },
  { x: -128, z: 54 },
  { x: -64, z: 66 },
  { x: -12, z: 96 },
  { x: 58, z: 114 },
  { x: 138, z: 122 },
  { x: 215, z: 134 },
];


export const VEHICLES: VehicleDef[] = [
  // NORMAL
  {
    id: 'veh_crown_sedan',
    name: 'Crown Victoria Cruiser',
    category: 'Normal',
    bodyStyle: 'sedan',
    cost: 0,
    topSpeed: 38,
    robloxMaxSpeed: 68,
    handling: 2.55,
    armorHp: 500,
    primaryColor: '#334155',
    accentColor: '#94A3B8',
    description: 'Full-size 4-door metro sedan with balanced street handling and solid trunk space.',
  },
  {
    id: 'veh_escalade_suv',
    name: 'Escalade Executive SUV',
    category: 'Normal',
    bodyStyle: 'suv',
    cost: 2800,
    topSpeed: 40,
    robloxMaxSpeed: 74,
    handling: 2.35,
    armorHp: 780,
    primaryColor: '#1E293B',
    accentColor: '#E2E8F0',
    description: 'Full-size luxury 4x4 SUV built for urban avenues, highway merges, and reinforced curbs.',
  },
  {
    id: 'veh_cascadia_rig',
    name: 'Freightliner Cascadia Semi',
    category: 'Normal',
    bodyStyle: 'hauler',
    cost: 6500,
    topSpeed: 34,
    robloxMaxSpeed: 64,
    handling: 2.0,
    armorHp: 1350,
    primaryColor: '#475569',
    accentColor: '#F59E0B',
    description: 'Commercial long-haul tractor with sleeper cab and high-capacity expressway freight armor.',
  },
  // SPORT
  {
    id: 'veh_mustang_gt',
    name: 'Mustang GT-500 Interceptor',
    category: 'Sport',
    bodyStyle: 'sport_muscle',
    cost: 9500,
    topSpeed: 49,
    robloxMaxSpeed: 90,
    handling: 2.8,
    armorHp: 680,
    primaryColor: '#1D4ED8',
    accentColor: '#F8FAFC',
    description: 'Supercharged V8 muscle coupe with dual racing stripes, hood scoop, and rear ducktail wing.',
  },
  {
    id: 'veh_bavaria_m4',
    name: 'Bavaria M4 Competition',
    category: 'Sport',
    bodyStyle: 'sport_coupe',
    cost: 16000,
    topSpeed: 53,
    robloxMaxSpeed: 96,
    handling: 3.1,
    armorHp: 720,
    primaryColor: '#0F766E',
    accentColor: '#38BDF8',
    description: 'Twin-turbo track-tuned sports coupe built for razor-sharp roundabout carving.',
  },
  // SUPER
  {
    id: 'veh_veloce_v10',
    name: 'Veloce V10 Huracan',
    category: 'Super',
    bodyStyle: 'super_wedge',
    cost: 32000,
    topSpeed: 62,
    robloxMaxSpeed: 115,
    handling: 3.25,
    armorHp: 640,
    primaryColor: '#EA580C',
    accentColor: '#0F172A',
    description: 'Low-slung mid-engine wedge supercar with side intakes, glass engine deck, and carbon wing.',
  },
  {
    id: 'veh_aurelia_w16',
    name: 'Aurelia W16 Chiron',
    category: 'Super',
    bodyStyle: 'hypercar',
    cost: 68000,
    topSpeed: 72,
    robloxMaxSpeed: 135,
    handling: 3.35,
    armorHp: 760,
    primaryColor: '#111827',
    accentColor: '#06B6D4',
    description: 'Quad-turbo W16 hypercar engineered for maximum expressway velocity and active aero downforce.',
  },
  // MILITARY
  {
    id: 'veh_jltv_humvee',
    name: 'JLTV Tactical Humvee',
    category: 'Military',
    bodyStyle: 'military_4x4',
    cost: 22000,
    topSpeed: 42,
    robloxMaxSpeed: 78,
    handling: 2.45,
    armorHp: 1850,
    primaryColor: '#4B5320',
    accentColor: '#A3A380',
    description: 'Up-armored military patrol 4x4 with bullbar, roof gun turret ring, and run-flat tires.',
  },
  {
    id: 'veh_cougar_mrap',
    name: 'Cougar 6x6 MRAP',
    category: 'Military',
    bodyStyle: 'military_mrap',
    cost: 48000,
    topSpeed: 39,
    robloxMaxSpeed: 72,
    handling: 2.15,
    armorHp: 3100,
    primaryColor: '#3F4736',
    accentColor: '#F59E0B',
    description: 'Six-wheel V-hull armored infantry carrier with heavy remote weapons station.',
  },
  // PREMIUM CONVOY
  {
    id: 'veh_pullman_guard',
    name: 'Maybach Pullman Guard',
    category: 'Premium Convoy',
    bodyStyle: 'premium_limo',
    cost: 110000,
    topSpeed: 54,
    robloxMaxSpeed: 102,
    handling: 2.65,
    armorHp: 2800,
    primaryColor: '#090D16',
    accentColor: '#FACC15',
    requiresVipPass: true,
    description: 'Ballistic diplomatic flagship limousine with gold trim, VIP aura, and +35% cargo value.',
  },
  {
    id: 'veh_gold_dreadnought',
    name: 'Oshkosh Gold Dreadnought',
    category: 'Premium Convoy',
    bodyStyle: 'premium_dreadnought',
    cost: 145000,
    topSpeed: 48,
    robloxMaxSpeed: 94,
    handling: 2.3,
    armorHp: 4500,
    primaryColor: '#1E293B',
    accentColor: '#FACC15',
    description: '6-axle gold-trimmed sovereign convoy flagship delivering maximum armor and 2x route prestige.',
  },
];

// All 12 properties ALWAYS exist physically in the city; ownership & interior level upgrade dynamically.
export const PROPERTIES: PropertyDef[] = [
  {
    id: 'prop_central_reserve',
    name: 'Central Metro Reserve',
    districtId: 'downtown',
    districtName: 'Financial Core',
    type: 'Bank Vault',
    baseCost: 12000,
    incomePerTick: 420,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: -34, z: -32 },
    footprint: { w: 18, d: 18, h: 24 },
    interiorByLevel: [
      'Unclaimed Lobby Shell',
      'Teller Desk & Safe Deposit Alcove',
      'Armored Cash Vault & Server Racks',
      'Laser-Guarded Bullion Chamber + Roof Turret',
      'Executive Command Atrium & Gold Vaults',
      'Max Security Federal Mint & Helipad',
    ],
  },
  {
    id: 'prop_apex_exchange',
    name: 'Apex Skyscraper Exchange',
    districtId: 'downtown',
    districtName: 'Financial Core',
    type: 'Trade Tower',
    baseCost: 24000,
    incomePerTick: 850,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: 34, z: 32 },
    footprint: { w: 20, d: 20, h: 34 },
    interiorByLevel: [
      'Vacant Glass Atrium',
      'Stock Ticker Desk & Lobby Reception',
      'Algorithmic Trading Floor',
      'Executive Boardroom & Defense Turret',
      'Skyline Lounge & Armored Data Vault',
      'Grand Exchange Spire & Penthouse Suite',
    ],
  },
  {
    id: 'prop_vault_nine',
    name: 'Sub-Zero Bullion Vault',
    districtId: 'downtown',
    districtName: 'Financial Core',
    type: 'Bank Vault',
    baseCost: 42000,
    incomePerTick: 1480,
    maxLevel: 5,
    convoyCapacityBonus: 2,
    coords: { x: 34, z: -34 },
    footprint: { w: 18, d: 18, h: 28 },
    interiorByLevel: [
      'Locked Empty Vault Shell',
      'Cryo-Cooled Entry Desk',
      'Reinforced Gold Pallet Racks',
      'Dual Sentry Vault + Roof Cannon',
      'High-Yield Mint Chamber',
      'Sovereign Treasury Bastion',
    ],
  },
  {
    id: 'prop_harbor_crane',
    name: 'Pier 7 Freight Terminal',
    districtId: 'port',
    districtName: 'Deepwater Port',
    type: 'Logistics Hub',
    baseCost: 5500,
    incomePerTick: 210,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: 132, z: 26 },
    footprint: { w: 18, d: 16, h: 16 },
    interiorByLevel: [
      'Open Cargo Warehouse Bay',
      'Dispatch Desk & Pallet Crates',
      'Automated Container Loader',
      'Armored Freight Gate + Turret',
      'High-Volume Customs Clearing Floor',
      'Automated Mega-Port Command',
    ],
  },
  {
    id: 'prop_drydock_yard',
    name: 'Drydock Armored Yard',
    districtId: 'port',
    districtName: 'Deepwater Port',
    type: 'Arms Depot',
    baseCost: 16500,
    incomePerTick: 590,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: 136, z: 76 },
    footprint: { w: 20, d: 18, h: 18 },
    interiorByLevel: [
      'Empty Munitions Hangar',
      'Gunsmith Bench & Ammo Crates',
      'Armored Plating Assembly Line',
      'Heavy Turret Calibration Bay',
      'Automated Drone Ordnance Floor',
      'Naval Armory & Convoy Drydock',
    ],
  },
  {
    id: 'prop_foundry_six',
    name: 'Foundry Heavy Works',
    districtId: 'industrial',
    districtName: 'Ironworks Belt',
    type: 'Arms Depot',
    baseCost: 3500,
    incomePerTick: 140,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: 84, z: -84 },
    footprint: { w: 18, d: 18, h: 16 },
    interiorByLevel: [
      'Unlit Steelworks Floor',
      'Smelter Desk & Chassis Lift',
      'Hydraulic Armor Press Bay',
      'Automated Turret Forge + Roof Gun',
      'Titanium Alloy Refinery Hall',
      'Sovereign Dreadnought Foundry',
    ],
  },
  {
    id: 'prop_refinery_hub',
    name: 'North Refinery Depot',
    districtId: 'industrial',
    districtName: 'Ironworks Belt',
    type: 'Logistics Hub',
    baseCost: 9200,
    incomePerTick: 340,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: 136, z: -64 },
    footprint: { w: 18, d: 18, h: 18 },
    interiorByLevel: [
      'Empty Fuel Terminal',
      'Pump Control Console',
      'High-Octane Fuel Cell Racks',
      'Pressurized Cargo Manifold + Turret',
      'Automated Fueling Gantry',
      'Metro Energy Syndicate Core',
    ],
  },
  {
    id: 'prop_citadel_garrison',
    name: 'Citadel North Bastion',
    districtId: 'citadel',
    districtName: 'Citadel Heights',
    type: 'Defense Bastion',
    baseCost: 4800,
    incomePerTick: 185,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: -86, z: -82 },
    footprint: { w: 18, d: 18, h: 20 },
    interiorByLevel: [
      'Unmanned Checkpoint Bunker',
      'Tactical Radar Console',
      'Armory Rack & Shield Generator',
      'Heavy Garrison Operations + Turret',
      'Command Tactical War Room',
      'Orbital Defense Citadel',
    ],
  },
  {
    id: 'prop_penthouse_spire',
    name: 'Crown Heights Penthouse',
    districtId: 'citadel',
    districtName: 'Citadel Heights',
    type: 'Trade Tower',
    baseCost: 32000,
    incomePerTick: 1150,
    maxLevel: 5,
    convoyCapacityBonus: 2,
    coords: { x: -136, z: -48 },
    footprint: { w: 20, d: 20, h: 32 },
    interiorByLevel: [
      'Bare Concrete Sky-Lobby',
      'Marble Concierge Reception',
      'Private Vault & Security Suite',
      'Panoramic Command Deck + Turret',
      'Gold-Plated Syndicate Lounge',
      'Apex Sky-Palace & Helipad',
    ],
  },
  {
    id: 'prop_westgate_toll',
    name: 'Westgate Highway Gate',
    districtId: 'skyway',
    districtName: 'Westgate District',
    type: 'Defense Bastion',
    baseCost: 8400,
    incomePerTick: 310,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: -132, z: 48 },
    footprint: { w: 17, d: 17, h: 18 },
    interiorByLevel: [
      'Abandoned Toll Station',
      'Automated Gate Booth',
      'Highway Scanner & Vault',
      'Reinforced Roadblock + Turret',
      'Interceptor Maintenance Garage',
      'Fortified Westgate Stronghold',
    ],
  },
  {
    id: 'prop_black_market_depot',
    name: 'Overpass Munitions Hub',
    districtId: 'skyway',
    districtName: 'Westgate District',
    type: 'Arms Depot',
    baseCost: 19500,
    incomePerTick: 720,
    maxLevel: 5,
    convoyCapacityBonus: 1,
    coords: { x: -135, z: 132 },
    footprint: { w: 18, d: 18, h: 18 },
    interiorByLevel: [
      'Dark Underpass Warehouse',
      'Weapon Crate Counter',
      'Custom Gunsmith Workshop',
      'Ballistic Testing Range + Turret',
      'Heavy Ordnance Bunker',
      'Black-Market Arms Empire',
    ],
  },
  {
    id: 'prop_skyway_relay',
    name: 'Metro Command Relay',
    districtId: 'skyway',
    districtName: 'Westgate District',
    type: 'Logistics Hub',
    baseCost: 54000,
    incomePerTick: 1920,
    maxLevel: 5,
    convoyCapacityBonus: 2,
    coords: { x: -27, z: 132 },
    footprint: { w: 20, d: 20, h: 28 },
    interiorByLevel: [
      'Offline Relay Shell',
      'Comms Uplink Terminal',
      'Encrypted Cargo Routing Core',
      'Satellite Uplink Floor + Turret',
      'Metropolis Grid Control Center',
      'Master Ironcrown Command Nexus',
    ],
  },
];

export const CONVOY_UNIT_TIERS: ConvoyUnitDef[] = [
  {
    sizeIndex: 1,
    name: 'Lead Vehicle Slot',
    role: 'Player-Driven Garage Chassis',
    baseHp: 500,
    baseDps: 32,
    unlockCost: 0,
    color: '#38BDF8',
  },
  {
    sizeIndex: 2,
    name: 'Escalade Escort SUV',
    role: 'Armored Flank Escort',
    baseHp: 950,
    baseDps: 42,
    unlockCost: 2500,
    color: '#F59E0B',
  },
  {
    sizeIndex: 3,
    name: 'Mustang Interceptor Wing',
    role: 'High-Speed Pursuit Escort',
    baseHp: 850,
    baseDps: 76,
    unlockCost: 7500,
    color: '#10B981',
  },
  {
    sizeIndex: 4,
    name: 'JLTV Guntruck Escort',
    role: 'Roof-Turret Overwatch',
    baseHp: 1350,
    baseDps: 120,
    unlockCost: 18500,
    color: '#F97316',
  },
  {
    sizeIndex: 5,
    name: 'Cougar 6x6 MRAP',
    role: 'Heavy Armor Support',
    baseHp: 2400,
    baseDps: 165,
    unlockCost: 42000,
    color: '#A855F7',
  },
  {
    sizeIndex: 6,
    name: 'Oshkosh Gold Dreadnought',
    role: 'Apex War Hauler',
    baseHp: 3900,
    baseDps: 260,
    unlockCost: 95000,
    color: '#FACC15',
  },
];

export const WEAPONS: WeaponDef[] = [
  {
    id: 'wpn_glock19',
    name: 'G19 Tactical 9mm',
    category: 'Service Sidearm',
    shape: 'pistol',
    caliber: '9x19mm NATO',
    cost: 0,
    damage: 22,
    fireRate: 0.16,
    magSize: 17,
    range: 190,
    tracerColor: '#38BDF8',
    description: 'Polymer-frame duty sidearm with machined slide, rail flashlight, and crisp semi-auto trigger.',
  },
  {
    id: 'wpn_mp5',
    name: 'MP5-K Tactical SMG',
    category: 'Submachine Gun',
    shape: 'smg',
    caliber: '9x19mm +P+',
    cost: 3500,
    damage: 26,
    fireRate: 0.085,
    magSize: 30,
    range: 240,
    tracerColor: '#F59E0B',
    description: 'Roller-delayed compact SMG with curved 30-round magazine, tri-rail forend, and collapsing stock.',
  },
  {
    id: 'wpn_mk18',
    name: 'MK18 CQBR 5.56 Carbine',
    category: 'Assault Carbine',
    shape: 'carbine',
    caliber: '5.56x45mm NATO',
    cost: 8800,
    damage: 42,
    fireRate: 0.1,
    magSize: 30,
    range: 330,
    tracerColor: '#FACC15',
    description: 'Quad-rail special-operations carbine fitted with holographic optic, suppressor, and STANAG mag.',
  },
  {
    id: 'wpn_scar',
    name: 'SCAR-H 7.62 Battle Rifle',
    category: 'Heavy Rifle',
    shape: 'battle_rifle',
    caliber: '7.62x51mm AP',
    cost: 19500,
    damage: 68,
    fireRate: 0.16,
    magSize: 20,
    range: 420,
    tracerColor: '#10B981',
    description: 'Heavy monolithic-upper battle rifle with ACOG optic, folding stock, and armor-piercing rounds.',
  },
  {
    id: 'wpn_barrett',
    name: 'M82A1 .50 Anti-Materiel',
    category: 'Anti-Armor Rifle',
    shape: 'sniper',
    caliber: '.50 BMG',
    cost: 38000,
    damage: 165,
    fireRate: 0.65,
    magSize: 10,
    range: 580,
    tracerColor: '#06B6D4',
    description: 'Long-range .50 BMG sniper platform with fluted barrel, tank-style muzzle brake, and bipod.',
  },
  {
    id: 'wpn_m134',
    name: 'M134 Vulcan Rotary Cannon',
    category: 'Heavy Support',
    shape: 'rotary',
    caliber: '7.62mm Six-Barrel',
    cost: 64000,
    damage: 245,
    fireRate: 0.55,
    magSize: 60,
    range: 480,
    tracerColor: '#EF4444',
    description: 'Six-barrel motorized rotary cannon with twin spade grips engineered to shred rival convoys.',
  },
];

export const CARGO_ZONES: CargoZoneDef[] = [
  {
    id: 'cargo_downtown',
    name: 'Crown Plaza Bullion Hub',
    districtName: 'Financial Core',
    coords: { x: 0, z: -26 },
    payoutBase: 2800,
  },
  {
    id: 'cargo_port',
    name: 'Deepwater Pier 9',
    districtName: 'Deepwater Port',
    coords: { x: 136, z: 46 },
    payoutBase: 3400,
  },
  {
    id: 'cargo_industrial',
    name: 'Ironworks Express Ramp',
    districtName: 'Ironworks Belt',
    coords: { x: 118, z: -116 },
    payoutBase: 2900,
  },
  {
    id: 'cargo_skyway',
    name: 'Westgate Freight Interchange',
    districtName: 'Westgate District',
    coords: { x: -124, z: 82 },
    payoutBase: 3600,
  },
  {
    id: 'cargo_airport',
    name: 'Airport Air-Freight Hangar',
    districtName: 'Ironcrown Int. Airport',
    coords: { x: -40, z: 215 },
    payoutBase: 4800,
  },
  {
    id: 'cargo_mall',
    name: 'Vice Crown Mall Valet Plaza',
    districtName: 'Vice Crown Galleria',
    coords: { x: -222, z: 8 },
    payoutBase: 4100,
  },
];

export const GAME_PASSES: GamePassDef[] = [
  {
    id: 'gp_vip_crown',
    robloxKey: 'VIPCrown',
    name: 'Syndicate VIP Crown',
    robuxPrice: 499,
    category: 'VIP',
    benefitSummary: 'Unlocks Maybach Pullman Guard, 2x delivery & property cash, and +20% convoy speed.',
    expectedConversionPct: 3.4,
  },
  {
    id: 'gp_heavy_escort',
    robloxKey: 'HeavyEscort',
    name: 'Heavy Escort License',
    robuxPrice: 799,
    category: 'Convoy',
    benefitSummary: 'Unlocks Cougar 6x6 MRAP & Gold Dreadnought escort formation slots without Cash.',
    expectedConversionPct: 2.1,
  },
  {
    id: 'gp_auto_collector',
    robloxKey: 'AutoCollector',
    name: 'Auto-Collector Drone',
    robuxPrice: 299,
    category: 'Automation',
    benefitSummary: 'Automatically deposits all owned building vault revenue directly into your wallet.',
    expectedConversionPct: 5.2,
  },
  {
    id: 'gp_real_estate',
    robloxKey: 'RealEstateMagnate',
    name: 'Executive Real Estate Magnate',
    robuxPrice: 649,
    category: 'Real Estate',
    benefitSummary: '20% discount on every building & interior upgrade + +25% bonus vault yield.',
    expectedConversionPct: 1.8,
  },
  {
    id: 'gp_railgun_arsenal',
    robloxKey: 'RailgunArsenal',
    name: 'Special Ops Armory Pass',
    robuxPrice: 399,
    category: 'Arsenal',
    benefitSummary: '+35% firearm & turret damage, faster fire rate, and armor-piercing rounds.',
    expectedConversionPct: 2.9,
  },
];

export const DEV_PRODUCTS: DevProductDef[] = [
  {
    id: 'dp_instant_max_convoy',
    robloxKey: 'InstantMaxConvoy',
    name: 'Instant Gold Dreadnought Fleet',
    robuxPrice: 99,
    benefitSummary: 'Deploys the Oshkosh Gold Dreadnought with a full 6-vehicle escort and 2x payouts.',
    repeatRatePerPlayer: 0.45,
  },
  {
    id: 'dp_server_rush',
    robloxKey: 'ServerConvoyRush',
    name: '2x Server Cargo Rush (15m)',
    robuxPrice: 199,
    benefitSummary: 'Doubles convoy delivery & raid cash across the entire Roblox server for 15 minutes.',
    repeatRatePerPlayer: 0.22,
  },
  {
    id: 'dp_warchest_250k',
    robloxKey: 'Warchest250k',
    name: 'Armored Warchest ($250K)',
    robuxPrice: 149,
    benefitSummary: 'Instant $250,000 injection to unlock supercars, military MRAPs, and buildings.',
    repeatRatePerPlayer: 0.35,
  },
  {
    id: 'dp_tycoon_vault_1500k',
    robloxKey: 'Treasury1500k',
    name: 'Metropolis Treasury ($1.5M)',
    robuxPrice: 599,
    benefitSummary: 'Massive $1,500,000 capital bundle for endgame hypercars, weapons, and towers.',
    repeatRatePerPlayer: 0.1,
  },
  {
    id: 'dp_mercenary_strike',
    robloxKey: 'MercenaryStrike',
    name: 'Faction Mercenary Strike',
    robuxPrice: 129,
    benefitSummary: 'Eliminates rival patrols and awards +250 Influence + $35,000 immediately.',
    repeatRatePerPlayer: 0.28,
  },
  {
    id: 'dp_upgrade_overdrive',
    robloxKey: 'UpgradeOverdrive',
    name: 'Instant Drivetrain Overdrive',
    robuxPrice: 49,
    benefitSummary: 'Instantly grants +2 Engine, +2 Hull, +2 Firepower, and +2 Shield levels.',
    repeatRatePerPlayer: 0.65,
  },
];
