import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Camera,
  Car,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Coins,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  Flame,
  Focus,
  Gauge,
  Home,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Shield,
  ShoppingBag,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  BulletTracer,
  CityViewport3D,
  PlayerDriveState,
  RivalPatrol,
} from './components/CityViewport3D';
import { LuauExplorer } from './components/LuauExplorer';
import { MonetizationPlanner } from './components/MonetizationPlanner';
import { PublishGuide } from './components/PublishGuide';
import {
  CARGO_ZONES,
  CONVOY_UNIT_TIERS,
  DEV_PRODUCTS,
  FACTIONS,
  FactionId,
  GAME_PASSES,
  LANDMARKS,
  PLAYER_BASE_COORDS,
  PLAYER_BASE_TIERS,
  PROPERTIES,
  PropertyDef,
  VEHICLES,
  VehicleCategory,
  VehicleDef,
  WEAPONS,
  WeaponDef,
  WeaponShape,
} from './data/gameConfig';
import { downloadRbxlxPlace } from './utils/rbxlxExporter';

type TopSection = 'city' | 'code' | 'monetization' | 'publish';
type DockTab = 'garage' | 'fleet' | 'armory' | 'buildings' | 'factions';

const SAVE_STORAGE_KEY = 'ironcrown_metro_save_v4';
const LEGACY_SAVE_KEY = 'ironcrown_metro_save_v3';

interface SavedEmpireState {
  cash: number;
  influence: number;
  playerFaction: FactionId;
  baseLevel: number;
  spawnMode: 'personal' | 'faction';
  unlockedVehicles: Record<string, boolean>;
  equippedVehicleId: string;
  convoySize: number;
  engineLevel: number;
  hullLevel: number;
  firepowerLevel: number;
  shieldLevel: number;
  ownedProperties: Record<string, number>;
  vaultCash: number;
  unlockedWeapons: Record<string, boolean>;
  equippedWeaponId: string;
  ownedPasses: Record<string, boolean>;
  deliveriesCompleted: number;
  rivalsDestroyed: number;
  factionScores: Record<FactionId, number>;
  activeCargoIdx: number;
}

const DEFAULT_SAVE: SavedEmpireState = {
  cash: 18500,
  influence: 140,
  playerFaction: 'vanguard',
  baseLevel: 1,
  spawnMode: 'personal',
  unlockedVehicles: { veh_crown_sedan: true },
  equippedVehicleId: 'veh_crown_sedan',
  convoySize: 2,
  engineLevel: 1,
  hullLevel: 1,
  firepowerLevel: 1,
  shieldLevel: 1,
  ownedProperties: { prop_foundry_six: 1 },
  vaultCash: 640,
  unlockedWeapons: { wpn_glock19: true },
  equippedWeaponId: 'wpn_glock19',
  ownedPasses: {},
  deliveriesCompleted: 0,
  rivalsDestroyed: 0,
  factionScores: { vanguard: 360, syndicate: 340, aether: 300 },
  activeCargoIdx: 0,
};

function loadSavedState(): SavedEmpireState {
  try {
    const raw =
      window.localStorage.getItem(SAVE_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<SavedEmpireState>;
    const unlockedWeapons = { wpn_glock19: true, ...(parsed.unlockedWeapons ?? {}) };
    const unlockedVehicles = { veh_crown_sedan: true, ...(parsed.unlockedVehicles ?? {}) };
    const eqWpn = WEAPONS.some((w) => w.id === parsed.equippedWeaponId)
      ? (parsed.equippedWeaponId as string)
      : 'wpn_glock19';
    const eqVeh = VEHICLES.some((v) => v.id === parsed.equippedVehicleId)
      ? (parsed.equippedVehicleId as string)
      : 'veh_crown_sedan';
    const baseLv = Math.max(1, Math.min(5, Number(parsed.baseLevel) || 1));
    const spawnMode = parsed.spawnMode === 'faction' ? 'faction' : 'personal';
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      baseLevel: baseLv,
      spawnMode,
      unlockedVehicles,
      equippedVehicleId: eqVeh,
      ownedProperties: parsed.ownedProperties ?? DEFAULT_SAVE.ownedProperties,
      unlockedWeapons,
      equippedWeaponId: eqWpn,
      ownedPasses: parsed.ownedPasses ?? DEFAULT_SAVE.ownedPasses,
      factionScores: parsed.factionScores ?? DEFAULT_SAVE.factionScores,
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

function calcStrengthUpgradeCost(level: number): number {
  return Math.floor(1200 * Math.pow(1.38, level - 1));
}

function calcPropertyUpgradeCost(
  baseCost: number,
  currentLevel: number,
  hasMagnate: boolean
): number {
  const raw =
    currentLevel === 0 ? baseCost : Math.floor(baseCost * Math.pow(1.65, currentLevel));
  return hasMagnate ? Math.floor(raw * 0.8) : raw;
}

const AVENUE_LOOP: Array<{ x: number; z: number }> = [
  { x: -162, z: -162 },
  { x: 0, z: -162 },
  { x: 162, z: -162 },
  { x: 162, z: 0 },
  { x: 162, z: 162 },
  { x: 0, z: 162 },
  { x: -162, z: 162 },
  { x: -162, z: 0 },
];

function createInitialRivals(playerFaction: FactionId): RivalPatrol[] {
  const rivals = FACTIONS.filter((f) => f.id !== playerFaction);
  return [0, 3, 6].map((wpIdx, idx) => {
    const fac = rivals[idx % rivals.length];
    const wp = AVENUE_LOOP[wpIdx];
    return {
      uid: `rival_init_${idx}`,
      faction: fac.id,
      x: wp.x,
      z: wp.z,
      heading: 0,
      hp: 420 + idx * 140,
      maxHp: 420 + idx * 140,
      size: 2 + (idx % 2),
      wpIdx,
      progress: 0,
    };
  });
}

function pointToSegmentDist(
  px: number,
  pz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number
): number {
  const vx = x2 - x1;
  const vz = z2 - z1;
  const wx = px - x1;
  const wz = pz - z1;
  const c1 = wx * vx + wz * vz;
  if (c1 <= 0) return Math.hypot(px - x1, pz - z1);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - x2, pz - z2);
  const b = c1 / c2;
  return Math.hypot(px - (x1 + b * vx), pz - (z1 + b * vz));
}

const WeaponIllustration: React.FC<{ shape: WeaponShape; color: string }> = ({ shape, color }) => {
  return (
    <svg viewBox="0 0 190 58" className="w-full h-12" aria-hidden="true">
      {shape === 'pistol' && (
        <g>
          <rect x="40" y="13" width="76" height="12" rx="2" fill="#475569" stroke="#64748B" strokeWidth="0.8" />
          <line x1="48" y1="16" x2="48" y2="22" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="52" y1="16" x2="52" y2="22" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="56" y1="16" x2="56" y2="22" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="116" y="15" width="38" height="8" rx="1.5" fill="#1E293B" stroke="#475569" strokeWidth="0.8" />
          <rect x="38" y="25" width="76" height="5" rx="1" fill="#1E293B" />
          <polygon points="44,30 61,30 53,52 36,52" fill="#1E293B" />
          <rect x="68" y="30" width="16" height="9" rx="1.5" fill="none" stroke="#64748B" strokeWidth="1.8" />
          <rect x="92" y="30" width="22" height="5.5" rx="1" fill="#0F172A" />
          <rect x="60" y="8" width="16" height="5" rx="1" fill="#0F172A" />
          <circle cx="68" cy="10.5" r="2" fill={color} />
          <circle cx="152" cy="19" r="1.8" fill={color} />
        </g>
      )}
      {shape === 'smg' && (
        <g>
          <rect x="20" y="20" width="28" height="5" rx="1" fill="#334155" />
          <rect x="16" y="16" width="6" height="15" rx="1" fill="#1E293B" />
          <rect x="46" y="15" width="74" height="14" rx="2" fill="#334155" stroke="#475569" strokeWidth="0.8" />
          <rect x="120" y="17" width="32" height="7" rx="1.5" fill="#1E293B" stroke="#64748B" strokeWidth="0.8" />
          <rect x="64" y="10" width="24" height="5" rx="1" fill="#0F172A" />
          <polygon points="50,29 63,29 56,49 44,49" fill="#1E293B" />
          <path d="M88 29 L97 29 L104 51 L94 51 Z" fill="#0F172A" stroke="#475569" strokeWidth="1" />
          <rect x="108" y="29" width="6" height="11" rx="1" fill="#334155" />
          <circle cx="76" cy="12.5" r="2" fill={color} />
        </g>
      )}
      {shape === 'carbine' && (
        <g>
          <polygon points="14,18 44,18 44,29 12,35" fill="#1E293B" />
          <rect x="44" y="17" width="44" height="13" rx="1.5" fill="#334155" />
          <rect x="88" y="18" width="40" height="10" rx="1" fill="#475569" />
          <line x1="50" y1="15.5" x2="126" y2="15.5" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="128" y="20" width="36" height="6" rx="1" fill="#1E293B" stroke="#64748B" strokeWidth="0.7" />
          <rect x="58" y="9" width="22" height="7" rx="1" fill="#0F172A" />
          <polygon points="48,30 60,30 55,49 44,49" fill="#1E293B" />
          <path d="M72 30 L84 30 L88 51 L75 51 Z" fill="#475569" />
          <rect x="108" y="28" width="8" height="12" rx="1" fill="#1E293B" />
          <circle cx="78" cy="12.5" r="2.1" fill={color} />
        </g>
      )}
      {shape === 'battle_rifle' && (
        <g>
          <polygon points="10,17 42,17 42,29 10,36" fill="#92754E" />
          <rect x="42" y="15" width="68" height="14" rx="1.5" fill="#B4966A" />
          <line x1="46" y1="13.5" x2="108" y2="13.5" stroke="#475569" strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="110" y="19" width="48" height="6" rx="1" fill="#334155" />
          <rect x="156" y="17" width="11" height="9" rx="1" fill="#1E293B" />
          <rect x="58" y="7" width="34" height="7" rx="2" fill="#1E293B" />
          <polygon points="46,29 57,29 52,49 42,49" fill="#1E293B" />
          <rect x="74" y="29" width="17" height="20" rx="1" fill="#334155" />
          <rect x="102" y="29" width="7" height="11" rx="1" fill="#1E293B" />
          <circle cx="90" cy="10.5" r="2.2" fill={color} />
        </g>
      )}
      {shape === 'sniper' && (
        <g>
          <polygon points="8,19 40,19 40,29 8,34" fill="#1E293B" />
          <rect x="40" y="17" width="50" height="12" rx="1.5" fill="#334155" />
          <rect x="90" y="19" width="68" height="5.5" rx="1" fill="#64748B" />
          <polygon points="158,15 174,17 174,26 158,28" fill="#1E293B" />
          <rect x="48" y="7" width="46" height="7.5" rx="2" fill="#0F172A" />
          <rect x="64" y="29" width="20" height="14" rx="1" fill="#475569" />
          <line x1="120" y1="25" x2="135" y2="50" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="120" y1="25" x2="108" y2="50" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="92" cy="10.8" r="2.3" fill={color} />
        </g>
      )}
      {shape === 'rotary' && (
        <g>
          <rect x="18" y="17" width="56" height="22" rx="3" fill="#1E293B" />
          <rect x="12" y="10" width="16" height="7" rx="1" fill="#475569" />
          <rect x="34" y="10" width="18" height="6" rx="1" fill="#475569" />
          <rect x="74" y="19" width="88" height="3.2" fill="#64748B" />
          <rect x="74" y="24.5" width="88" height="3.2" fill="#CBD5E1" />
          <rect x="74" y="30" width="88" height="3.2" fill="#64748B" />
          <rect x="112" y="17" width="7" height="18" rx="1" fill="#334155" />
          <rect x="144" y="17" width="8" height="18" rx="1" fill="#334155" />
          <rect x="34" y="39" width="32" height="12" rx="2" fill="#0F172A" stroke="#475569" strokeWidth="0.8" />
          <circle cx="166" cy="26" r="2.6" fill={color} />
        </g>
      )}
    </svg>
  );
};

const VEHICLE_FILTER_TABS: Array<'All' | VehicleCategory> = [
  'All',
  'Normal',
  'Sport',
  'Super',
  'Military',
  'Premium Convoy',
];

export default function App() {
  const initialSave = useMemo(() => loadSavedState(), []);

  const [section, setSection] = useState<TopSection>('city');
  const [activeDockTab, setActiveDockTab] = useState<DockTab | null>(null);
  const [vehicleFilter, setVehicleFilter] = useState<'All' | VehicleCategory>('All');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [zenHud, setZenHud] = useState<boolean>(false);

  // Persistent Empire State
  const [cash, setCash] = useState<number>(initialSave.cash);
  const [influence, setInfluence] = useState<number>(initialSave.influence);
  const [playerFaction, setPlayerFaction] = useState<FactionId>(initialSave.playerFaction);
  const [baseLevel, setBaseLevel] = useState<number>(initialSave.baseLevel);
  const [spawnMode, setSpawnMode] = useState<'personal' | 'faction'>(initialSave.spawnMode);
  const [unlockedVehicles, setUnlockedVehicles] = useState<Record<string, boolean>>(
    initialSave.unlockedVehicles
  );
  const [equippedVehicleId, setEquippedVehicleId] = useState<string>(initialSave.equippedVehicleId);
  const [convoySize, setConvoySize] = useState<number>(initialSave.convoySize);
  const [engineLevel, setEngineLevel] = useState<number>(initialSave.engineLevel);
  const [hullLevel, setHullLevel] = useState<number>(initialSave.hullLevel);
  const [firepowerLevel, setFirepowerLevel] = useState<number>(initialSave.firepowerLevel);
  const [shieldLevel, setShieldLevel] = useState<number>(initialSave.shieldLevel);
  const [ownedProperties, setOwnedProperties] = useState<Record<string, number>>(
    initialSave.ownedProperties
  );
  const [vaultCash, setVaultCash] = useState<number>(initialSave.vaultCash);
  const [unlockedWeapons, setUnlockedWeapons] = useState<Record<string, boolean>>(
    initialSave.unlockedWeapons
  );
  const [equippedWeaponId, setEquippedWeaponId] = useState<string>(initialSave.equippedWeaponId);
  const [ownedPasses, setOwnedPasses] = useState<Record<string, boolean>>(initialSave.ownedPasses);
  const [deliveriesCompleted, setDeliveriesCompleted] = useState<number>(
    initialSave.deliveriesCompleted
  );
  const [rivalsDestroyed, setRivalsDestroyed] = useState<number>(initialSave.rivalsDestroyed);
  const [factionScores, setFactionScores] = useState<Record<FactionId, number>>(
    initialSave.factionScores
  );
  const [activeCargoIdx, setActiveCargoIdx] = useState<number>(initialSave.activeCargoIdx);

  // Ephemeral Session State
  const [serverRushSeconds, setServerRushSeconds] = useState<number>(0);
  const [devProductPremium, setDevProductPremium] = useState<boolean>(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [selectedBaseTarget, setSelectedBaseTarget] = useState<'personal' | FactionId | null>(null);
  const [followConvoy, setFollowConvoy] = useState<boolean>(true);
  const [inspectMode, setInspectMode] = useState<boolean>(false);
  const [hudDriveStats, setHudDriveStats] = useState<{
    mph: number;
    gear: string;
    rpm: number;
    nitroPct: number;
    braking: boolean;
    drifting: boolean;
  }>({
    mph: 0,
    gear: 'N',
    rpm: 900,
    nitroPct: 100,
    braking: false,
    drifting: false,
  });
  const [cargoDistUnits, setCargoDistUnits] = useState<number>(80);
  const [eventNotice, setEventNotice] = useState<string>(
    'WASD / Arrows Drive · Space Handbrake Drift · Shift Nitro · F or Click Shoot · H Hide HUD'
  );

  // Auto-save empire progress
  useEffect(() => {
    const payload: SavedEmpireState = {
      cash,
      influence,
      playerFaction,
      baseLevel,
      spawnMode,
      unlockedVehicles,
      equippedVehicleId,
      convoySize,
      engineLevel,
      hullLevel,
      firepowerLevel,
      shieldLevel,
      ownedProperties,
      vaultCash,
      unlockedWeapons,
      equippedWeaponId,
      ownedPasses,
      deliveriesCompleted,
      rivalsDestroyed,
      factionScores,
      activeCargoIdx,
    };
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    cash,
    influence,
    playerFaction,
    baseLevel,
    spawnMode,
    unlockedVehicles,
    equippedVehicleId,
    convoySize,
    engineLevel,
    hullLevel,
    firepowerLevel,
    shieldLevel,
    ownedProperties,
    vaultCash,
    unlockedWeapons,
    equippedWeaponId,
    ownedPasses,
    deliveriesCompleted,
    rivalsDestroyed,
    factionScores,
    activeCargoIdx,
  ]);

  const equippedVehicle: VehicleDef = useMemo(
    () => VEHICLES.find((v) => v.id === equippedVehicleId) ?? VEHICLES[0],
    [equippedVehicleId]
  );

  const equippedWeapon: WeaponDef = useMemo(
    () => WEAPONS.find((w) => w.id === equippedWeaponId) ?? WEAPONS[0],
    [equippedWeaponId]
  );

  const isPremiumConvoy = devProductPremium || equippedVehicle.category === 'Premium Convoy';
  const activeCargoTarget = CARGO_ZONES[activeCargoIdx % CARGO_ZONES.length];

  // Real-Time Driving & Combat Mutable Refs (60 Hz) — Starts at Personal Base Compound Gate
  const playerDriveRef = useRef<PlayerDriveState>({
    x: PLAYER_BASE_COORDS.x + 5,
    z: PLAYER_BASE_COORDS.z + 18,
    heading: 0,
    speed: 0,
    steerAngle: 0,
    pitch: 0,
    roll: 0,
    braking: false,
    drifting: false,
    gear: 'N',
    rpm: 900,
    nitroPct: 100,
    boostActive: false,
    trail: Array.from({ length: 48 }, (_, i) => ({
      x: PLAYER_BASE_COORDS.x + 5,
      z: PLAYER_BASE_COORDS.z + 18 - i * 0.75,
      heading: 0,
    })),
  });
  const rivalsRef = useRef<RivalPatrol[]>(createInitialRivals(initialSave.playerFaction));
  const tracersRef = useRef<BulletTracer[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const manualBoostUntilRef = useRef<number>(0);
  const lastShotAtRef = useRef<number>(0);

  const convoyPower = useMemo(() => {
    let total = equippedVehicle.armorHp;
    for (let i = 0; i < convoySize; i++) {
      const unit = CONVOY_UNIT_TIERS[i];
      const hp = unit.baseHp * (1 + (hullLevel - 1) * 0.14);
      const dps = unit.baseDps * (1 + (firepowerLevel - 1) * 0.16);
      total += hp + dps * 10 + engineLevel * 45;
    }
    return Math.floor(total * (1 + (shieldLevel - 1) * 0.1));
  }, [equippedVehicle, convoySize, engineLevel, hullLevel, firepowerLevel, shieldLevel]);

  const passivePerTick = useMemo(() => {
    const vipMult = ownedPasses['gp_vip_crown'] ? 2 : 1;
    const magnateMult = ownedPasses['gp_real_estate'] ? 1.25 : 1;
    const propYield = Object.entries(ownedProperties).reduce((acc, [id, lv]) => {
      const def = PROPERTIES.find((p) => p.id === id);
      if (!def || lv <= 0) return acc;
      return acc + Math.floor(def.incomePerTick * (1 + (lv - 1) * 0.65) * vipMult * magnateMult);
    }, 0);
    const baseBonus =
      (PLAYER_BASE_TIERS[Math.max(0, Math.min(4, baseLevel - 1))]?.incomeBonusPerTick ?? 120) *
      vipMult;
    return propYield + baseBonus;
  }, [ownedProperties, ownedPasses, baseLevel]);

  const simStateRef = useRef({
    playerFaction,
    equippedVehicle,
    convoySize,
    engineLevel,
    hullLevel,
    firepowerLevel,
    shieldLevel,
    ownedPasses,
    serverRushSeconds,
    passivePerTick,
    isPremiumConvoy,
    equippedWeapon,
    activeCargoTarget,
    section,
  });

  useEffect(() => {
    simStateRef.current = {
      playerFaction,
      equippedVehicle,
      convoySize,
      engineLevel,
      hullLevel,
      firepowerLevel,
      shieldLevel,
      ownedPasses,
      serverRushSeconds,
      passivePerTick,
      isPremiumConvoy,
      equippedWeapon,
      activeCargoTarget,
      section,
    };
  }, [
    playerFaction,
    equippedVehicle,
    convoySize,
    engineLevel,
    hullLevel,
    firepowerLevel,
    shieldLevel,
    ownedPasses,
    serverRushSeconds,
    passivePerTick,
    isPremiumConvoy,
    equippedWeapon,
    activeCargoTarget,
    section,
  ]);

  const handleShootAt = useCallback((worldX: number, worldZ: number) => {
    const st = simStateRef.current;
    const now = performance.now();
    const cooldownMs =
      st.equippedWeapon.fireRate * 1000 * (st.ownedPasses['gp_railgun_arsenal'] ? 0.78 : 1);
    if (now - lastShotAtRef.current < cooldownMs) return;
    lastShotAtRef.current = now;

    const pd = playerDriveRef.current;
    const dx = worldX - pd.x;
    const dz = worldZ - pd.z;
    const dist = Math.hypot(dx, dz) || 1;
    const maxRange = st.equippedWeapon.range * 0.3;
    const shotDist = Math.min(dist, maxRange);
    const endX = pd.x + (dx / dist) * shotDist;
    const endZ = pd.z + (dz / dist) * shotDist;

    tracersRef.current = [
      ...tracersRef.current.filter((t) => now - t.bornAt < 260),
      {
        id: `tr_${now}_${Math.random()}`,
        x1: pd.x,
        z1: pd.z,
        x2: endX,
        z2: endZ,
        color: st.equippedWeapon.tracerColor,
        bornAt: now,
      },
    ];

    const dmgMult =
      (1 + (st.firepowerLevel - 1) * 0.12) *
      (st.ownedPasses['gp_railgun_arsenal'] ? 1.35 : 1) *
      (st.playerFaction === 'vanguard' ? 1.15 : 1);
    const totalDmg = Math.floor(st.equippedWeapon.damage * dmgMult);
    const hitRadius = st.equippedWeapon.id === 'wpn_m134' ? 12 : 9;

    let hitCount = 0;
    let bountyEarned = 0;
    let kills = 0;

    rivalsRef.current = rivalsRef.current.map((r) => {
      const segDist = pointToSegmentDist(r.x, r.z, pd.x, pd.z, endX, endZ);
      if (segDist <= hitRadius) {
        hitCount += 1;
        const nextHp = Math.max(0, r.hp - totalDmg);
        if (nextHp === 0) {
          kills += 1;
          const facMult = st.playerFaction === 'aether' ? 1.25 : 1;
          bountyEarned += Math.floor(2100 * r.size * facMult);
          const rivalFactions = FACTIONS.filter((f) => f.id !== st.playerFaction);
          const nextFac = rivalFactions[Math.floor(Math.random() * rivalFactions.length)];
          const spawnIdx = Math.floor(Math.random() * AVENUE_LOOP.length);
          const wp = AVENUE_LOOP[spawnIdx];
          return {
            uid: `rival_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            faction: nextFac.id,
            x: wp.x,
            z: wp.z,
            heading: 0,
            hp: 520 + r.size * 160,
            maxHp: 520 + r.size * 160,
            size: Math.min(5, Math.max(2, st.convoySize)),
            wpIdx: spawnIdx,
            progress: 0,
          };
        }
        return { ...r, hp: nextHp };
      }
      return r;
    });

    if (kills > 0) {
      setCash((c) => c + bountyEarned);
      setInfluence((inf) => inf + 30 * kills);
      setRivalsDestroyed((k) => k + kills);
      setFactionScores((prev) => ({
        ...prev,
        [st.playerFaction]: prev[st.playerFaction] + 35 * kills,
      }));
      setEventNotice(
        `Rival patrol eliminated (${st.equippedWeapon.name}) · +$${bountyEarned.toLocaleString()}`
      );
    } else if (hitCount > 0) {
      setEventNotice(`Hit rival escort for ${totalDmg} DMG · ${st.equippedWeapon.name}`);
    }
  }, []);

  const handleFireSmart = useCallback(() => {
    const pd = playerDriveRef.current;
    let nearest: RivalPatrol | null = null;
    let bestDist = Infinity;
    for (const r of rivalsRef.current) {
      const d = Math.hypot(r.x - pd.x, r.z - pd.z);
      if (d < bestDist) {
        bestDist = d;
        nearest = r;
      }
    }
    if (nearest && bestDist <= simStateRef.current.equippedWeapon.range * 0.35) {
      handleShootAt(nearest.x, nearest.z);
    } else {
      handleShootAt(pd.x + Math.sin(pd.heading) * 65, pd.z + Math.cos(pd.heading) * 65);
    }
  }, [handleShootAt]);

  // Keyboard Controls (WASD Drive, Space Handbrake/Drift, Shift Nitro, F Shoot, H Hide HUD)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (simStateRef.current.section !== 'city') return;

      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      keysRef.current[k] = true;
      if (e.key === 'Shift') keysRef.current['shift'] = true;
      if (k === 'f') handleFireSmart();
      if (k === 'h' && !e.repeat) setZenHud((z) => !z);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = false;
      if (e.key === 'Shift') keysRef.current['shift'] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleFireSmart]);

  // 60 Hz Automotive Physics (Suspension, Steering, Gears, Drift, Nitro Reserve) + Cargo + Rivals
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAcc = 0;

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const st = simStateRef.current;
      const pd = playerDriveRef.current;
      const keys = keysRef.current;

      const throttle =
        (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
      const steer =
        (keys['a'] || keys['arrowleft'] ? 1 : 0) - (keys['d'] || keys['arrowright'] ? 1 : 0);
      const handbrake = Boolean(keys[' ']);

      const wantsBoost = Boolean(keys['shift'] && pd.nitroPct > 2) || now < manualBoostUntilRef.current;
      if (keys['shift'] && Math.abs(pd.speed) > 1 && pd.nitroPct > 0) {
        pd.nitroPct = Math.max(0, pd.nitroPct - 26 * dt);
      } else if (!keys['shift']) {
        pd.nitroPct = Math.min(100, pd.nitroPct + 14 * dt);
      }
      const isBoosting = wantsBoost && pd.nitroPct > 0.5;
      pd.boostActive = isBoosting;

      const factionSpeedMult = st.playerFaction === 'aether' ? 1.22 : 1.0;
      const vipSpeedMult = st.ownedPasses['gp_vip_crown'] ? 1.2 : 1.0;
      const baseMaxSpeed =
        (st.equippedVehicle.topSpeed + (st.engineLevel - 1) * 4.5) * factionSpeedMult * vipSpeedMult;
      const maxSpeed = baseMaxSpeed * (isBoosting ? 1.48 : 1.0);

      const activeBraking = (throttle < 0 && pd.speed > 1.5) || (handbrake && Math.abs(pd.speed) > 1);
      pd.braking = activeBraking;
      pd.drifting = handbrake && Math.abs(pd.speed) > 5 && Math.abs(steer) > 0.1;

      if (handbrake) {
        pd.speed *= Math.pow(0.16, dt);
        if (Math.abs(pd.speed) < 0.3) pd.speed = 0;
      } else if (throttle > 0) {
        const accel = (46 + st.equippedVehicle.topSpeed * 0.52) * (isBoosting ? 1.45 : 1.0);
        pd.speed += throttle * accel * dt;
      } else if (throttle < 0) {
        if (pd.speed > 1.5) {
          pd.speed = Math.max(0, pd.speed - (78 + st.equippedVehicle.topSpeed * 0.5) * dt);
        } else {
          pd.speed += throttle * (34 + st.equippedVehicle.topSpeed * 0.28) * dt;
        }
      } else {
        pd.speed *= Math.pow(0.18, dt);
        if (Math.abs(pd.speed) < 0.25) pd.speed = 0;
      }
      pd.speed = Math.max(-baseMaxSpeed * 0.44, Math.min(maxSpeed, pd.speed));

      // Front Tire Steering Articulation + Speed-Sensitive Turn Response
      const targetSteerAngle = steer * 0.46;
      pd.steerAngle += (targetSteerAngle - pd.steerAngle) * Math.min(1, dt * 12);

      if (Math.abs(pd.speed) > 0.5 && steer !== 0) {
        const turnDir = pd.speed >= 0 ? 1 : -1;
        const speedGrip = Math.min(1.0, Math.abs(pd.speed) / 14 + 0.32);
        const driftBonus = pd.drifting ? 1.38 : 1.0;
        pd.heading += steer * turnDir * st.equippedVehicle.handling * speedGrip * driftBonus * dt;
      }

      // Suspension Pitch (squat/dive) & Cornering Body Roll
      const targetPitch = activeBraking
        ? 0.044
        : throttle > 0
        ? -0.028 * (isBoosting ? 1.45 : 1.0)
        : 0;
      const speedRatio = Math.min(1, Math.abs(pd.speed) / Math.max(1, baseMaxSpeed));
      const targetRoll = steer * speedRatio * 0.056 * (pd.drifting ? 1.35 : 1.0);
      pd.pitch += (targetPitch - pd.pitch) * Math.min(1, dt * 9);
      pd.roll += (targetRoll - pd.roll) * Math.min(1, dt * 9);

      // 6-Speed Automatic Transmission & RPM Curve
      const absSpd = Math.abs(pd.speed);
      if (absSpd < 0.6) {
        pd.gear = 'N';
        pd.rpm = Math.round(900 + (throttle > 0 ? 1800 : 0));
      } else if (pd.speed < -0.6) {
        pd.gear = 'R';
        pd.rpm = Math.round(1400 + Math.min(1, absSpd / (baseMaxSpeed * 0.44)) * 4600);
      } else {
        const norm = Math.min(0.999, absSpd / Math.max(1, baseMaxSpeed));
        const gearIdx = Math.min(6, Math.max(1, Math.floor(norm * 6) + 1));
        pd.gear = String(gearIdx);
        const gearSpan = (norm * 6) % 1;
        pd.rpm = Math.round(2100 + gearSpan * 4900 + (isBoosting ? 450 : 0));
      }

      pd.x = Math.max(-290, Math.min(215, pd.x + Math.sin(pd.heading) * pd.speed * dt));
      pd.z = Math.max(-200, Math.min(295, pd.z + Math.cos(pd.heading) * pd.speed * dt));

      const headPt = pd.trail[0];
      if (!headPt || Math.hypot(pd.x - headPt.x, pd.z - headPt.z) >= 0.75) {
        pd.trail.unshift({ x: pd.x, z: pd.z, heading: pd.heading });
        if (pd.trail.length > 96) pd.trail.length = 96;
      }

      // Check Cargo Delivery
      const cz = st.activeCargoTarget;
      const distToCargo = Math.hypot(pd.x - cz.coords.x, pd.z - cz.coords.z);
      if (distToCargo < 12) {
        const vipMult = st.ownedPasses['gp_vip_crown'] ? 2 : 1;
        const rushMult = st.serverRushSeconds > 0 ? 2 : 1;
        const premMult = st.isPremiumConvoy ? 2 : 1;
        const facMult = st.playerFaction === 'syndicate' ? 1.2 : 1.0;
        const payout = Math.floor(
          cz.payoutBase * (1 + (st.convoySize - 1) * 0.45) * vipMult * rushMult * premMult * facMult
        );

        setCash((c) => c + payout);
        setInfluence((inf) => inf + 40);
        setDeliveriesCompleted((d) => d + 1);
        setActiveCargoIdx((idx) => (idx + 1) % CARGO_ZONES.length);
        setFactionScores((prev) => ({
          ...prev,
          [st.playerFaction]: prev[st.playerFaction] + 25,
        }));
        setEventNotice(`Cargo delivered to ${cz.name} · +$${payout.toLocaleString()}`);
      }

      // Move Rival Patrols along outer avenues
      rivalsRef.current.forEach((r) => {
        const curWp = AVENUE_LOOP[r.wpIdx];
        const nextIdx = (r.wpIdx + 1) % AVENUE_LOOP.length;
        const nextWp = AVENUE_LOOP[nextIdx];
        const segLen = Math.hypot(nextWp.x - curWp.x, nextWp.z - curWp.z) || 1;
        const speedUnits = r.faction === 'aether' ? 25 : 19;
        r.progress += (speedUnits * dt) / segLen;
        if (r.progress >= 1) {
          r.progress -= 1;
          r.wpIdx = nextIdx;
        }
        const a = AVENUE_LOOP[r.wpIdx];
        const b = AVENUE_LOOP[(r.wpIdx + 1) % AVENUE_LOOP.length];
        r.x = a.x + (b.x - a.x) * r.progress;
        r.z = a.z + (b.z - a.z) * r.progress;
        r.heading = Math.atan2(b.x - a.x, b.z - a.z);
      });

      hudSyncAcc += dt;
      if (hudSyncAcc >= 0.08) {
        hudSyncAcc = 0;
        setHudDriveStats({
          mph: Math.round(absSpd * 2.4),
          gear: pd.gear,
          rpm: pd.rpm,
          nitroPct: Math.round(pd.nitroPct),
          braking: pd.braking,
          drifting: pd.drifting,
        });
        setCargoDistUnits(Math.round(distToCargo));
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Passive Income & Server Rush Loop (1 Hz)
  useEffect(() => {
    const tickTimer = window.setInterval(() => {
      const st = simStateRef.current;
      if (st.serverRushSeconds > 0) {
        setServerRushSeconds((s) => Math.max(0, s - 1));
      }
      if (st.passivePerTick > 0) {
        const perSec = Math.round(st.passivePerTick / 3);
        if (st.ownedPasses['gp_auto_collector']) {
          setCash((c) => c + perSec);
        } else {
          setVaultCash((v) => v + perSec);
        }
      }
    }, 1000);

    return () => window.clearInterval(tickTimer);
  }, []);

  // Action Handlers
  const handleDeployAtBase = (mode: 'personal' | 'faction', factionOverride?: FactionId) => {
    const facId = factionOverride ?? playerFaction;
    if (factionOverride && factionOverride !== playerFaction) {
      setPlayerFaction(factionOverride);
      rivalsRef.current = createInitialRivals(factionOverride);
    }
    setSpawnMode(mode);
    const fac = FACTIONS.find((f) => f.id === facId) ?? FACTIONS[0];
    const targetCoords = mode === 'faction' ? fac.hqCoords : PLAYER_BASE_COORDS;
    const sx = targetCoords.x + 5;
    const sz = targetCoords.z + 18;
    playerDriveRef.current = {
      x: sx,
      z: sz,
      heading: 0,
      speed: 0,
      steerAngle: 0,
      pitch: 0,
      roll: 0,
      braking: false,
      drifting: false,
      gear: 'N',
      rpm: 900,
      nitroPct: 100,
      boostActive: false,
      trail: Array.from({ length: 48 }, (_, i) => ({ x: sx, z: sz - i * 0.75, heading: 0 })),
    };
    setEventNotice(
      mode === 'faction'
        ? `Deployed fleet at ${fac.name} Fortified HQ`
        : `Deployed fleet at Personal Command Base (Lv ${baseLevel})`
    );
  };

  const handleRespawnConvoy = () => {
    handleDeployAtBase(spawnMode);
  };

  const handleDeployAtLandmark = (landmarkId: string) => {
    const lm = LANDMARKS.find((l) => l.id === landmarkId);
    if (!lm) return;
    const sx = lm.coords.x;
    const sz = lm.id === 'lm_airport' ? lm.coords.z - 28 : lm.coords.z + 24;
    playerDriveRef.current = {
      x: sx,
      z: sz,
      heading: lm.id === 'lm_airport' ? Math.PI / 2 : 0,
      speed: 0,
      steerAngle: 0,
      pitch: 0,
      roll: 0,
      braking: false,
      drifting: false,
      gear: 'N',
      rpm: 900,
      nitroPct: 100,
      boostActive: false,
      trail: Array.from({ length: 48 }, (_, i) => ({ x: sx, z: sz - i * 0.75, heading: 0 })),
    };
    setEventNotice(`Deployed convoy at ${lm.name} (${lm.subtitle})`);
  };

  const handleUpgradePersonalBase = () => {
    if (baseLevel >= 5) return;
    const nextTier = PLAYER_BASE_TIERS[baseLevel];
    if (!nextTier) return;
    if (cash < nextTier.cost) {
      setEventNotice(`Need $${nextTier.cost.toLocaleString()} for Base Lv ${nextTier.level}`);
      return;
    }
    setCash((c) => c - nextTier.cost);
    setBaseLevel(nextTier.level);
    setInfluence((inf) => inf + 40 * nextTier.level);
    setEventNotice(`Personal Base upgraded to Lv ${nextTier.level}: ${nextTier.name}`);
  };

  const handleTriggerNitro = () => {
    manualBoostUntilRef.current = performance.now() + 2600;
    const pd = playerDriveRef.current;
    if (Math.abs(pd.speed) < 20) pd.speed = equippedVehicle.topSpeed * 0.85;
    setEventNotice('Nitro Overdrive engaged for 2.6 seconds');
  };

  const handleBuyOrEquipVehicle = (veh: VehicleDef) => {
    if (veh.requiresVipPass && !ownedPasses['gp_vip_crown']) {
      setEventNotice(`${veh.name} requires Syndicate VIP Crown GamePass (enable in Factions & Shop)`);
      return;
    }
    if (unlockedVehicles[veh.id]) {
      setEquippedVehicleId(veh.id);
      setEventNotice(`Driving ${veh.name} (${veh.category})`);
      return;
    }
    if (cash < veh.cost) {
      setEventNotice(`Need $${veh.cost.toLocaleString()} for ${veh.name}`);
      return;
    }
    setCash((c) => c - veh.cost);
    setUnlockedVehicles((prev) => ({ ...prev, [veh.id]: true }));
    setEquippedVehicleId(veh.id);
    setEventNotice(`Purchased & deployed ${veh.name}`);
  };

  const handleUpgradeConvoySize = () => {
    if (convoySize >= 6) return;
    const nextTier = CONVOY_UNIT_TIERS[convoySize];
    const freeByPass = nextTier.sizeIndex >= 5 && ownedPasses['gp_heavy_escort'];
    const cost = freeByPass ? 0 : nextTier.unlockCost;
    if (cash < cost) {
      setEventNotice(`Need $${cost.toLocaleString()} to add ${nextTier.name}`);
      return;
    }
    setCash((c) => c - cost);
    setConvoySize((s) => s + 1);
    setEventNotice(`Added ${nextTier.name} (${convoySize + 1}/6 formation)`);
  };

  const handleUpgradeStat = (stat: 'engine' | 'hull' | 'firepower' | 'shield') => {
    const lv =
      stat === 'engine'
        ? engineLevel
        : stat === 'hull'
        ? hullLevel
        : stat === 'firepower'
        ? firepowerLevel
        : shieldLevel;
    const cost = calcStrengthUpgradeCost(lv);
    if (cash < cost) {
      setEventNotice(`Need $${cost.toLocaleString()} for ${stat} upgrade`);
      return;
    }
    setCash((c) => c - cost);
    if (stat === 'engine') setEngineLevel((v) => v + 1);
    if (stat === 'hull') setHullLevel((v) => v + 1);
    if (stat === 'firepower') setFirepowerLevel((v) => v + 1);
    if (stat === 'shield') setShieldLevel((v) => v + 1);
    setEventNotice(`Upgraded ${stat} to Level ${lv + 1}`);
  };

  const handleBuyOrEquipWeapon = (wpn: WeaponDef) => {
    if (unlockedWeapons[wpn.id]) {
      setEquippedWeaponId(wpn.id);
      setEventNotice(`Equipped ${wpn.name}`);
      return;
    }
    if (cash < wpn.cost) {
      setEventNotice(`Need $${wpn.cost.toLocaleString()} to unlock ${wpn.name}`);
      return;
    }
    setCash((c) => c - wpn.cost);
    setUnlockedWeapons((prev) => ({ ...prev, [wpn.id]: true }));
    setEquippedWeaponId(wpn.id);
    setEventNotice(`Purchased & equipped ${wpn.name}`);
  };

  const handleBuyOrUpgradeProperty = (prop: PropertyDef) => {
    const curLv = ownedProperties[prop.id] || 0;
    if (curLv >= prop.maxLevel) return;
    const cost = calcPropertyUpgradeCost(
      prop.baseCost,
      curLv,
      Boolean(ownedPasses['gp_real_estate'])
    );
    if (cash < cost) {
      setEventNotice(`Need $${cost.toLocaleString()} for ${prop.name}`);
      return;
    }
    setCash((c) => c - cost);
    const nextLv = curLv + 1;
    setOwnedProperties((prev) => ({ ...prev, [prop.id]: nextLv }));
    setInfluence((inf) => inf + 25 * nextLv);
    setFactionScores((prev) => ({
      ...prev,
      [playerFaction]: prev[playerFaction] + 30,
    }));
    setEventNotice(
      curLv === 0
        ? `Acquired ${prop.name} · Interior upgraded: ${prop.interiorByLevel[1]}`
        : `Upgraded ${prop.name} to Lv ${nextLv} (${prop.interiorByLevel[nextLv]})`
    );
  };

  const handleCollectVaults = () => {
    if (vaultCash <= 0) return;
    setCash((c) => c + vaultCash);
    setEventNotice(`Collected $${vaultCash.toLocaleString()} from building vaults`);
    setVaultCash(0);
  };

  const handleTogglePass = (passId: string) => {
    const nextOwned = !ownedPasses[passId];
    setOwnedPasses((prev) => ({ ...prev, [passId]: nextOwned }));
    const pass = GAME_PASSES.find((g) => g.id === passId);
    if (pass) {
      setEventNotice(
        nextOwned
          ? `${pass.name} enabled in live simulation`
          : `${pass.name} disabled in simulation`
      );
      if (passId === 'gp_heavy_escort' && nextOwned && convoySize < 5) {
        setConvoySize(5);
      }
    }
  };

  const handleTriggerProduct = (productId: string) => {
    const dp = DEV_PRODUCTS.find((p) => p.id === productId);
    if (!dp) return;
    if (productId === 'dp_instant_max_convoy') {
      setConvoySize(6);
      setDevProductPremium(true);
      setUnlockedVehicles((prev) => ({ ...prev, veh_gold_dreadnought: true }));
      setEquippedVehicleId('veh_gold_dreadnought');
      setEventNotice('Oshkosh Gold Dreadnought 6-Unit Fleet active (2x cargo payouts)');
    } else if (productId === 'dp_server_rush') {
      setServerRushSeconds(900);
      setEventNotice('2x Server Cargo Rush activated for 15 minutes');
    } else if (productId === 'dp_warchest_250k') {
      setCash((c) => c + 250000);
      setEventNotice('Armored Warchest credited +$250,000');
    } else if (productId === 'dp_tycoon_vault_1500k') {
      setCash((c) => c + 1500000);
      setEventNotice('Metropolis Treasury credited +$1,500,000');
    } else if (productId === 'dp_mercenary_strike') {
      setInfluence((inf) => inf + 250);
      setCash((c) => c + 35000);
      setRivalsDestroyed((r) => r + 3);
      setFactionScores((prev) => ({ ...prev, [playerFaction]: prev[playerFaction] + 250 }));
      setEventNotice('Mercenary Strike cleared rival patrols · +250 Influence & +$35,000');
    } else if (productId === 'dp_upgrade_overdrive') {
      setEngineLevel((v) => v + 2);
      setHullLevel((v) => v + 2);
      setFirepowerLevel((v) => v + 2);
      setShieldLevel((v) => v + 2);
      setEventNotice('Upgrade Overdrive: +2 Engine, +2 Hull, +2 Firepower, +2 Shields');
    }
  };

  const handleResetSave = () => {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setCash(DEFAULT_SAVE.cash);
    setInfluence(DEFAULT_SAVE.influence);
    setPlayerFaction(DEFAULT_SAVE.playerFaction);
    setBaseLevel(DEFAULT_SAVE.baseLevel);
    setSpawnMode(DEFAULT_SAVE.spawnMode);
    setUnlockedVehicles(DEFAULT_SAVE.unlockedVehicles);
    setEquippedVehicleId(DEFAULT_SAVE.equippedVehicleId);
    setConvoySize(DEFAULT_SAVE.convoySize);
    setEngineLevel(DEFAULT_SAVE.engineLevel);
    setHullLevel(DEFAULT_SAVE.hullLevel);
    setFirepowerLevel(DEFAULT_SAVE.firepowerLevel);
    setShieldLevel(DEFAULT_SAVE.shieldLevel);
    setOwnedProperties(DEFAULT_SAVE.ownedProperties);
    setVaultCash(DEFAULT_SAVE.vaultCash);
    setUnlockedWeapons(DEFAULT_SAVE.unlockedWeapons);
    setEquippedWeaponId(DEFAULT_SAVE.equippedWeaponId);
    setOwnedPasses(DEFAULT_SAVE.ownedPasses);
    setDeliveriesCompleted(0);
    setRivalsDestroyed(0);
    setFactionScores(DEFAULT_SAVE.factionScores);
    setDevProductPremium(false);
    handleDeployAtBase('personal', DEFAULT_SAVE.playerFaction);
    setEventNotice('Saved progress reset to starting profile');
  };

  const toggleDockTab = (tab: DockTab) => {
    setActiveDockTab((prev) => (prev === tab ? null : tab));
  };

  const filteredVehicles = useMemo(
    () =>
      vehicleFilter === 'All'
        ? VEHICLES
        : VEHICLES.filter((v) => v.category === vehicleFilter),
    [vehicleFilter]
  );

  const selectedProperty = PROPERTIES.find((p) => p.id === selectedPropertyId) ?? null;
  const totalFactionScore =
    factionScores.vanguard + factionScores.syndicate + factionScores.aether;
  const nextUnitTier = convoySize < 6 ? CONVOY_UNIT_TIERS[convoySize] : null;

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col">
      {/* Top Bar Contract: Brand — Nav Links — 1 Primary Action */}
      <header className="h-16 border-b border-white/10 bg-[#0B111E] px-6 flex items-center justify-between gap-8 shrink-0">
        <a
          href="#live-city"
          onClick={(e) => {
            e.preventDefault();
            setSection('city');
          }}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Ironcrown Metro
        </a>

        <nav className="flex items-center gap-6 overflow-x-auto">
          {(
            [
              { id: 'city', label: 'Live City' },
              { id: 'code', label: 'Luau Codebase' },
              { id: 'monetization', label: 'Monetization' },
              { id: 'publish', label: 'Publish Guide' },
            ] as Array<{ id: TopSection; label: string }>
          ).map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`text-sm font-medium py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-amber-400 border-amber-400'
                    : 'text-slate-400 hover:text-slate-100 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            onClick={() => downloadRbxlxPlace()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export .rbxlx Place
          </button>
        </div>
      </header>

      {/* Main Content Router */}
      {section === 'city' && (
        <main className="relative flex-1 h-[calc(100vh-64px)] min-h-[560px] overflow-hidden bg-[#090D16]">
          {/* Full-Bleed Hyperrealistic 3D / Tactical 2D Viewport */}
          <div className="absolute inset-0">
            <CityViewport3D
              playerFaction={playerFaction}
              ownedProperties={ownedProperties}
              selectedPropertyId={selectedPropertyId}
              onSelectProperty={(prop) => {
                setSelectedBaseTarget(null);
                setSelectedPropertyId(prop.id);
              }}
              playerDriveRef={playerDriveRef}
              equippedVehicle={equippedVehicle}
              convoySize={convoySize}
              isPremiumConvoy={isPremiumConvoy}
              shieldLevel={shieldLevel}
              equippedWeapon={equippedWeapon}
              rivalsRef={rivalsRef}
              tracersRef={tracersRef}
              onShootAt={handleShootAt}
              baseLevel={baseLevel}
              inspectMode={inspectMode}
              onSelectBase={(target) => {
                setSelectedPropertyId(null);
                setSelectedBaseTarget(target);
              }}
              followConvoy={followConvoy}
              activeCargoTarget={activeCargoTarget}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </div>

          {/* Slim Top Floating Telemetry & Camera Controls (Solid dark surfaces, zero backdrop-blur) */}
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2.5 z-10">
            {!zenHud ? (
              <div className="pointer-events-auto bg-[#0B111E]/95 border border-white/12 rounded-xl px-4 py-2 flex flex-wrap items-center gap-5 shadow-lg">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Cash</div>
                  <div className="font-display text-base font-bold text-amber-400 tabular-nums">
                    ${cash.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Speed</div>
                  <div className="font-display text-base font-bold text-white tabular-nums flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                    {hudDriveStats.mph} MPH
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {equippedVehicle.category}
                  </div>
                  <div className="text-xs font-semibold text-slate-100 truncate max-w-[170px]">
                    {equippedVehicle.name}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Weapon</div>
                  <div className="text-xs font-semibold text-cyan-300 truncate max-w-[155px]">
                    {equippedWeapon.name}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Cargo Target
                  </div>
                  <div className="text-xs font-medium text-emerald-400 tabular-nums flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {activeCargoTarget.name} · {cargoDistUnits}m
                  </div>
                </div>
              </div>
            ) : (
              <div />
            )}

            <div className="pointer-events-auto flex items-center gap-1.5">
              {serverRushSeconds > 0 && !zenHud && (
                <div className="bg-amber-500 text-slate-950 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 tabular-nums">
                  <Zap className="w-3.5 h-3.5" />
                  2x Rush · {Math.floor(serverRushSeconds / 60)}m {serverRushSeconds % 60}s
                </div>
              )}

              <div className="bg-[#0B111E]/95 border border-white/12 rounded-lg p-1 flex items-center gap-1">
                <button
                  onClick={() => setViewMode('3d')}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === '3d'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  3D City
                </button>
                <button
                  onClick={() => setViewMode('2d')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === '2d'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <MapIcon className="w-3 h-3" />
                  2D Map
                </button>
              </div>

              <button
                onClick={() => {
                  setInspectMode((m) => !m);
                  if (!inspectMode) setFollowConvoy(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  inspectMode
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                    : 'bg-[#0B111E]/95 text-slate-200 border-white/12 hover:bg-[#131C2E]'
                }`}
              >
                <Focus className="w-3.5 h-3.5" />
                {inspectMode ? 'Exit Inspect' : 'Inspect Ride'}
              </button>

              <button
                onClick={() => setFollowConvoy((f) => !f)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  followConvoy && !inspectMode
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                    : 'bg-[#0B111E]/95 text-slate-200 border-white/12 hover:bg-[#131C2E]'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                {followConvoy ? 'Chase Cam' : 'Free Cam'}
              </button>

              <button
                onClick={() => handleDeployAtBase(spawnMode)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 bg-[#0B111E]/95 hover:bg-[#131C2E] text-amber-300 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5" />
                {spawnMode === 'faction' ? 'Faction Base' : 'My Base'}
              </button>

              <button
                onClick={() => setZenHud((z) => !z)}
                title="Toggle HUD (H)"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 bg-[#0B111E]/95 hover:bg-[#131C2E] text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                {zenHud ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {zenHud ? 'Show HUD' : 'Hide HUD'}
              </button>
            </div>
          </div>

          {/* Click-to-Inspect Walk-In Building Card (Dismissible) */}
          {selectedProperty && !zenHud && (
            <div className="pointer-events-auto absolute top-20 right-3 z-20 w-[330px] bg-[#0B111E]/95 border border-white/15 rounded-xl p-3.5 shadow-xl space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400">
                    {selectedProperty.districtName} · {selectedProperty.type}
                  </div>
                  <div className="font-display text-sm font-semibold text-white truncate">
                    {selectedProperty.name}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPropertyId(null)}
                  aria-label="Close building details"
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-xs text-cyan-300">
                Interior Lv {ownedProperties[selectedProperty.id] || 0}/{selectedProperty.maxLevel}:{' '}
                {selectedProperty.interiorByLevel[ownedProperties[selectedProperty.id] || 0]}
              </div>
              <button
                onClick={() => handleBuyOrUpgradeProperty(selectedProperty)}
                disabled={(ownedProperties[selectedProperty.id] || 0) >= selectedProperty.maxLevel}
                className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-white/10 disabled:text-slate-500 text-slate-950 text-xs font-semibold transition-colors cursor-pointer tabular-nums"
              >
                {(ownedProperties[selectedProperty.id] || 0) >= selectedProperty.maxLevel ? (
                  'Max Interior Reached'
                ) : (
                  <>
                    {(ownedProperties[selectedProperty.id] || 0) === 0 ? 'Buy Property' : 'Upgrade Interior'} · $
                    {calcPropertyUpgradeCost(
                      selectedProperty.baseCost,
                      ownedProperties[selectedProperty.id] || 0,
                      Boolean(ownedPasses['gp_real_estate'])
                    ).toLocaleString()}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Click-to-Inspect Base Compound Card (Personal Base Lv 1-5 or Faction HQ) */}
          {selectedBaseTarget && !selectedProperty && !zenHud && (
            <div className="pointer-events-auto absolute top-20 right-3 z-20 w-[330px] bg-[#0B111E]/95 border border-white/15 rounded-xl p-3.5 shadow-xl space-y-2.5">
              {selectedBaseTarget === 'personal' ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] text-amber-400 font-medium">
                        Personal Command Compound · Lv {baseLevel}/5
                      </div>
                      <div className="font-display text-sm font-semibold text-white truncate">
                        {PLAYER_BASE_TIERS[baseLevel - 1]?.name}
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedBaseTarget(null)}
                      aria-label="Close base details"
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-300">
                    {PLAYER_BASE_TIERS[baseLevel - 1]?.summary}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDeployAtBase('personal')}
                      className="flex-1 px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold cursor-pointer"
                    >
                      Set Spawn & Deploy
                    </button>
                    {baseLevel < 5 && (
                      <button
                        onClick={handleUpgradePersonalBase}
                        className="flex-1 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer tabular-nums"
                      >
                        Up Lv {baseLevel + 1} · ${PLAYER_BASE_TIERS[baseLevel].cost.toLocaleString()}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                (() => {
                  const fac = FACTIONS.find((f) => f.id === selectedBaseTarget) ?? FACTIONS[0];
                  return (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium" style={{ color: fac.color }}>
                            Fortified Faction Base HQ
                          </div>
                          <div className="font-display text-sm font-semibold text-white truncate">
                            {fac.name}
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedBaseTarget(null)}
                          aria-label="Close faction base details"
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">{fac.bonusLabel}</p>
                      <button
                        onClick={() => handleDeployAtBase('faction', fac.id)}
                        className="w-full px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        {playerFaction === fac.id ? 'Set Spawn & Deploy Here' : `Join ${fac.shortName} & Deploy`}
                      </button>
                    </>
                  );
                })()
              )}
            </div>
          )}

          {/* Unified Collapsible Bottom Dock */}
          {!zenHud && (
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2">
              {/* Minimal 1-line feedback bar when drawer is closed */}
              {activeDockTab === null && (
                <div className="pointer-events-auto bg-[#0B111E]/92 border border-white/10 rounded-lg px-3.5 py-1.5 text-[11px] text-slate-300 flex items-center gap-2 max-w-[680px]">
                  <Shield className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">{eventNotice}</span>
                </div>
              )}

              <div className="pointer-events-auto w-full max-w-[980px] flex flex-col">
                {/* Expanded Horizontal Tray */}
                {activeDockTab !== null && (
                  <div className="bg-[#0B111E]/95 border border-white/15 border-b-0 rounded-t-xl p-4 max-h-[285px] overflow-y-auto shadow-2xl">
                    {activeDockTab === 'garage' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-white">
                              Metro Vehicle Dealership (11 Real-Life Inspired Models)
                            </h2>
                            <p className="text-[11px] text-slate-400">
                              Active Ride: {equippedVehicle.name} ({equippedVehicle.category})
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1">
                            {VEHICLE_FILTER_TABS.map((cat) => (
                              <button
                                key={cat}
                                onClick={() => setVehicleFilter(cat)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  vehicleFilter === cat
                                    ? 'bg-amber-500 text-slate-950 font-semibold'
                                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {filteredVehicles.map((veh) => {
                            const unlocked = Boolean(unlockedVehicles[veh.id]);
                            const equipped = equippedVehicleId === veh.id;
                            const vipLocked = Boolean(veh.requiresVipPass && !ownedPasses['gp_vip_crown']);
                            return (
                              <div
                                key={veh.id}
                                className={`rounded-lg p-3 border transition-colors flex flex-col justify-between gap-2 ${
                                  equipped
                                    ? 'bg-[#172238] border-amber-500/50'
                                    : 'bg-[#121A2C] border-white/10'
                                }`}
                              >
                                <div className="space-y-1.5">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span
                                          className="w-3 h-3 rounded-sm border border-white/25 shrink-0"
                                          style={{ backgroundColor: veh.primaryColor }}
                                        />
                                        <span className="text-xs font-semibold text-white truncate">
                                          {veh.name}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-cyan-300">{veh.category}</div>
                                    </div>
                                    <button
                                      onClick={() => handleBuyOrEquipVehicle(veh)}
                                      className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                                        equipped
                                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                          : vipLocked
                                          ? 'bg-white/10 text-amber-300'
                                          : unlocked
                                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                      }`}
                                    >
                                      {equipped
                                        ? 'Driving'
                                        : vipLocked
                                        ? 'VIP Pass'
                                        : unlocked
                                        ? 'Drive'
                                        : `$${veh.cost.toLocaleString()}`}
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-slate-400 line-clamp-2">
                                    {veh.description}
                                  </p>
                                </div>
                                <div className="grid grid-cols-3 gap-1 pt-1 border-t border-white/5 text-[10px] font-mono tabular-nums text-slate-300">
                                  <span>SPD {veh.topSpeed}</span>
                                  <span>HP {veh.armorHp}</span>
                                  <span>HDL {veh.handling.toFixed(1)}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeDockTab === 'fleet' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-white">
                              Escort Formation & Drivetrain Upgrades
                            </h2>
                            <p className="text-[11px] text-slate-400 tabular-nums">
                              {convoySize}/6 Units · Fleet Power {convoyPower.toLocaleString()} · {deliveriesCompleted} Deliveries · Influence {influence}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={handleRespawnConvoy}
                              className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
                            >
                              Reset Spawn
                            </button>
                            <button
                              onClick={handleResetSave}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300 text-xs cursor-pointer whitespace-nowrap"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Reset Save
                            </button>
                          </div>
                        </div>

                        {nextUnitTier ? (
                          <div className="bg-[#121A2C] border border-cyan-500/25 rounded-lg p-3 flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-semibold text-white">
                                Expand Escort Slot {convoySize + 1}/6: {nextUnitTier.name}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {nextUnitTier.role} · +{nextUnitTier.baseHp} HP · +{nextUnitTier.baseDps} DPS
                              </div>
                            </div>
                            <button
                              onClick={handleUpgradeConvoySize}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                            >
                              {nextUnitTier.sizeIndex >= 5 && ownedPasses['gp_heavy_escort']
                                ? 'Unlock Free'
                                : `Add Escort $${nextUnitTier.unlockCost.toLocaleString()}`}
                            </button>
                          </div>
                        ) : (
                          <div className="bg-[#121A2C] border border-emerald-500/30 rounded-lg p-2.5 text-xs text-emerald-300">
                            Full 6-Vehicle Escort Formation Active
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                          {(
                            [
                              { key: 'engine', name: 'Twin-Turbo V12', lv: engineLevel, bonus: '+12% Speed' },
                              { key: 'hull', name: 'Ballistic Armor', lv: hullLevel, bonus: '+14% Hull HP' },
                              { key: 'firepower', name: 'Turret Rigs', lv: firepowerLevel, bonus: '+16% Gun DMG' },
                              { key: 'shield', name: 'Shield Array', lv: shieldLevel, bonus: '+10% Power' },
                            ] as const
                          ).map((u) => {
                            const cost = calcStrengthUpgradeCost(u.lv);
                            return (
                              <div
                                key={u.key}
                                className="bg-[#121A2C] border border-white/10 rounded-lg p-2.5 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-white truncate">
                                    {u.name} Lv {u.lv}
                                  </div>
                                  <div className="text-[10px] text-slate-400">{u.bonus}</div>
                                </div>
                                <button
                                  onClick={() => handleUpgradeStat(u.key)}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-amber-300 text-[11px] font-mono font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                                >
                                  ${cost.toLocaleString()}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeDockTab === 'armory' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-white">
                              Tactical Armory · Realistic Firearms ({rivalsDestroyed} Rivals Eliminated)
                            </h2>
                            <p className="text-[11px] text-slate-400">
                              Click anywhere on the 3D city or press F to fire your equipped firearm
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {WEAPONS.map((wpn) => {
                            const unlocked = Boolean(unlockedWeapons[wpn.id]);
                            const equipped = equippedWeaponId === wpn.id;
                            return (
                              <div
                                key={wpn.id}
                                className={`rounded-lg p-3 border transition-colors flex flex-col justify-between gap-2 ${
                                  equipped
                                    ? 'bg-[#172238] border-amber-500/50'
                                    : 'bg-[#121A2C] border-white/10'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate">
                                      {wpn.name}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      {wpn.category} · {wpn.caliber}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleBuyOrEquipWeapon(wpn)}
                                    className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                                      equipped
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                        : unlocked
                                        ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                    }`}
                                  >
                                    {equipped
                                      ? 'Equipped'
                                      : unlocked
                                      ? 'Equip'
                                      : `$${wpn.cost.toLocaleString()}`}
                                  </button>
                                </div>

                                <div className="bg-[#090D16] rounded px-2 py-1 border border-white/5">
                                  <WeaponIllustration shape={wpn.shape} color={wpn.tracerColor} />
                                </div>

                                <div className="grid grid-cols-3 gap-1 text-[10px] font-mono tabular-nums text-slate-300">
                                  <span>DMG {wpn.damage}</span>
                                  <span>MAG {wpn.magSize}</span>
                                  <span>RNG {wpn.range}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeDockTab === 'buildings' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-white">
                              Command Bases, Spawns & Walk-In Buildings ({Object.keys(ownedProperties).length}/12 Owned)
                            </h2>
                            <p className="text-[11px] text-slate-400 tabular-nums">
                              +${passivePerTick.toLocaleString()}/tick · Click any base compound or building in the 3D city
                            </p>
                          </div>
                          <button
                            onClick={handleCollectVaults}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold cursor-pointer tabular-nums whitespace-nowrap"
                          >
                            Collect Vaults ${vaultCash.toLocaleString()}
                          </button>
                        </div>

                        {/* Personal Base & Faction Base Spawn Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          <div className="bg-[#121A2C] border border-amber-500/35 rounded-lg p-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">
                                Personal Base Lv {baseLevel}/5 · {PLAYER_BASE_TIERS[baseLevel - 1]?.name}
                              </div>
                              <div className="text-[10px] text-amber-300 truncate">
                                +${PLAYER_BASE_TIERS[baseLevel - 1]?.incomeBonusPerTick}/tick · {spawnMode === 'personal' ? 'Active Spawn' : 'Reserve Base'}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleDeployAtBase('personal')}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                  spawnMode === 'personal'
                                    ? 'bg-cyan-500 text-slate-950'
                                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                                }`}
                              >
                                Spawn
                              </button>
                              <button
                                onClick={handleUpgradePersonalBase}
                                disabled={baseLevel >= 5}
                                className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 disabled:bg-white/10 disabled:text-slate-500 text-slate-950 text-[11px] font-semibold cursor-pointer tabular-nums"
                              >
                                {baseLevel >= 5
                                  ? 'Max'
                                  : `$${PLAYER_BASE_TIERS[baseLevel].cost.toLocaleString()}`}
                              </button>
                            </div>
                          </div>

                          <div className="bg-[#121A2C] border border-cyan-500/30 rounded-lg p-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">
                                {FACTIONS.find((f) => f.id === playerFaction)?.name} HQ Compound
                              </div>
                              <div className="text-[10px] text-cyan-300 truncate">
                                Fortified Perimeter + Helipad · {spawnMode === 'faction' ? 'Active Spawn' : 'Available HQ'}
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeployAtBase('faction')}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold shrink-0 cursor-pointer ${
                                spawnMode === 'faction'
                                  ? 'bg-cyan-500 text-slate-950'
                                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
                              }`}
                            >
                              Spawn at HQ
                            </button>
                          </div>
                        </div>

                        {/* Fast Drive To Major City Landmarks */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {LANDMARKS.map((lm) => (
                            <button
                              key={lm.id}
                              onClick={() => handleDeployAtLandmark(lm.id)}
                              className="bg-[#121A2C] hover:bg-[#172238] border border-white/10 hover:border-amber-400/50 rounded-lg p-2.5 text-left transition-colors cursor-pointer"
                            >
                              <div className="text-[11px] font-semibold text-amber-300 truncate">
                                {lm.name}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {lm.subtitle}
                              </div>
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {PROPERTIES.map((prop) => {
                            const lv = ownedProperties[prop.id] || 0;
                            const cost = calcPropertyUpgradeCost(
                              prop.baseCost,
                              lv,
                              Boolean(ownedPasses['gp_real_estate'])
                            );
                            return (
                              <div
                                key={prop.id}
                                onClick={() => setSelectedPropertyId(prop.id)}
                                className={`rounded-lg p-2.5 border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                  selectedPropertyId === prop.id
                                    ? 'bg-amber-500/10 border-amber-500/40'
                                    : 'bg-[#121A2C] border-white/10 hover:border-white/25'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-white truncate">
                                    {prop.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    {prop.districtName} · Lv {lv}/{prop.maxLevel}
                                  </div>
                                  <div className="text-[10px] text-cyan-300 truncate">
                                    {prop.interiorByLevel[lv]}
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBuyOrUpgradeProperty(prop);
                                  }}
                                  disabled={lv >= prop.maxLevel}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                                    lv >= prop.maxLevel
                                      ? 'bg-white/5 text-slate-500 cursor-default'
                                      : lv > 0
                                      ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                  }`}
                                >
                                  {lv >= prop.maxLevel
                                    ? 'Max'
                                    : `$${cost.toLocaleString()}`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeDockTab === 'factions' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-slate-300">
                            <span className="font-semibold text-white">
                              City Sector Factions ({Math.round((factionScores[playerFaction] / totalFactionScore) * 100)}% Control)
                            </span>
                            <div className="flex items-center gap-3 text-[11px] text-slate-400 tabular-nums">
                              {FACTIONS.map((f) => (
                                <span key={f.id}>
                                  {f.shortName}: {factionScores[f.id]}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="h-2 w-full rounded overflow-hidden flex bg-[#090D16]">
                            {FACTIONS.map((f) => (
                              <div
                                key={f.id}
                                style={{
                                  width: `${(factionScores[f.id] / totalFactionScore) * 100}%`,
                                  backgroundColor: f.color,
                                }}
                              />
                            ))}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {FACTIONS.map((f) => {
                              const active = playerFaction === f.id;
                              return (
                                <div
                                  key={f.id}
                                  className={`rounded-lg p-2.5 border flex items-start justify-between gap-2 ${
                                    active
                                      ? 'bg-[#172238] border-white/30'
                                      : 'bg-[#121A2C] border-white/10'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                                      <span
                                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                                        style={{ backgroundColor: f.color }}
                                      />
                                      <span className="truncate">{f.name}</span>
                                    </div>
                                    <div className="text-[10px] mt-1" style={{ color: f.color }}>
                                      {f.bonusLabel}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => {
                                      setPlayerFaction(f.id);
                                      rivalsRef.current = createInitialRivals(f.id);
                                      setEventNotice(`Joined ${f.name}`);
                                    }}
                                    className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                                      active
                                        ? 'bg-white/10 text-slate-300'
                                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                    }`}
                                  >
                                    {active ? 'Active' : 'Join'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                          <div className="space-y-1.5">
                            <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                              <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                              GamePasses (Sandbox Toggle)
                            </div>
                            <div className="space-y-1.5">
                              {GAME_PASSES.map((gp) => {
                                const active = Boolean(ownedPasses[gp.id]);
                                return (
                                  <div
                                    key={gp.id}
                                    className="bg-[#121A2C] border border-white/10 rounded-lg p-2 flex items-center justify-between gap-2"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs font-medium text-white truncate">
                                        {gp.name}
                                      </div>
                                      <div className="text-[10px] text-slate-400 truncate">
                                        {gp.benefitSummary}
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => handleTogglePass(gp.id)}
                                      className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                                        active
                                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                      }`}
                                    >
                                      {active ? 'Owned' : `${gp.robuxPrice} R$`}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="text-xs font-semibold text-slate-300">
                              Developer Products
                            </div>
                            <div className="space-y-1.5">
                              {DEV_PRODUCTS.map((dp) => (
                                <div
                                  key={dp.id}
                                  className="bg-[#121A2C] border border-white/10 rounded-lg p-2 flex items-center justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-medium text-white truncate">
                                      {dp.name}
                                    </div>
                                    <div className="text-[10px] text-slate-400 truncate">
                                      {dp.benefitSummary}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleTriggerProduct(dp.id)}
                                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                                  >
                                    {dp.robuxPrice} R$
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Dock Navigation & Combat/Drive Quick Actions */}
                <div
                  className={`bg-[#0B111E]/95 border border-white/15 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-2xl ${
                    activeDockTab !== null ? 'rounded-b-xl' : 'rounded-xl'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'garage', label: 'Garage', icon: Car },
                        { id: 'fleet', label: 'Fleet', icon: Shield },
                        { id: 'armory', label: 'Armory', icon: Crosshair },
                        { id: 'buildings', label: 'Bases & Props', icon: Building2 },
                        { id: 'factions', label: 'Factions & Shop', icon: Users },
                      ] as const
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = activeDockTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => toggleDockTab(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-slate-950 font-semibold'
                              : 'bg-white/5 text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleTriggerNitro}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      Nitro
                    </button>
                    <button
                      onClick={handleFireSmart}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      Shoot
                    </button>
                    {vaultCash > 0 && (
                      <button
                        onClick={handleCollectVaults}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        +${vaultCash.toLocaleString()}
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setActiveDockTab((prev) => (prev === null ? 'garage' : null))
                      }
                      aria-label={activeDockTab ? 'Collapse controls' : 'Expand controls'}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                    >
                      {activeDockTab ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Automotive Driving Instrument Cluster HUD (Bottom-Right Gauge + Gear + Nitro + Drift/Brake Telemetry) */}
          {!zenHud && activeDockTab === null && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-20 hidden md:flex items-center gap-3 bg-[#0B111E]/95 border border-white/15 rounded-xl px-4 py-2.5 shadow-2xl">
              <div className="relative w-20 h-14 flex items-center justify-center">
                <svg viewBox="0 0 100 62" className="w-full h-full">
                  <path
                    d="M 12 52 A 40 40 0 1 1 88 52"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 12 52 A 40 40 0 1 1 88 52"
                    fill="none"
                    stroke={hudDriveStats.rpm > 6200 ? '#EF4444' : '#38BDF8'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="175"
                    strokeDashoffset={175 - Math.min(1, hudDriveStats.rpm / 7400) * 175}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
                  <div className="font-display text-lg font-bold leading-none text-white tabular-nums">
                    {hudDriveStats.mph}
                  </div>
                  <div className="text-[9px] font-mono text-slate-400">MPH</div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 min-w-[116px]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-amber-500 text-slate-950 font-display text-xs font-bold">
                      {hudDriveStats.gear}
                    </span>
                    <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                      {hudDriveStats.rpm} RPM
                    </span>
                  </div>
                  {hudDriveStats.drifting && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                      DRIFT
                    </span>
                  )}
                  {!hudDriveStats.drifting && hudDriveStats.braking && (
                    <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 text-[9px] font-bold">
                      BRK
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-[9px] font-mono text-cyan-300 mb-0.5">
                    <span>NITRO [SHIFT]</span>
                    <span className="tabular-nums">{hudDriveStats.nitroPct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 transition-all duration-75"
                      style={{ width: `${hudDriveStats.nitroPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {section === 'code' && <LuauExplorer />}
      {section === 'monetization' && (
        <MonetizationPlanner
          ownedPasses={ownedPasses}
          onTogglePassTest={handleTogglePass}
          onTriggerProductTest={handleTriggerProduct}
        />
      )}
      {section === 'publish' && <PublishGuide />}
    </div>
  );
}
