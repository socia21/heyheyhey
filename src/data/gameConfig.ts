export type FactionId = 'vanguard' | 'syndicate' | 'aether';

export interface FactionDef {
  id: FactionId;
  name: string;
  shortName: string;
  color: string;
  accentHex: string;
  bonusLabel: string;
  hqCoords: { x: number; z: number };
  description: string;
}

export interface DistrictDef {
  id: string;
  name: string;
  center: { x: number; z: number };
  radius: number;
  incomeMultiplier: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Extreme';
}

export interface PropertyDef {
  id: string;
  name: string;
  districtId: string;
  districtName: string;
  type: 'Logistics Hub' | 'Bank Vault' | 'Defense Bastion' | 'Trade Tower' | 'Arms Depot';
  baseCost: number;
  incomePerTick: number;
  maxLevel: number;
  convoyCapacityBonus: number;
  coords: { x: number; z: number };
  footprint: { w: number; d: number };
}

export interface ConvoyUnitTier {
  sizeIndex: number;
  name: string;
  role: string;
  baseHp: number;
  baseDps: number;
  unlockCost: number;
  robuxFastUnlock?: number;
}

export interface GamePassDef {
  id: string;
  robloxPlaceholderId: number;
  name: string;
  robuxPrice: number;
  benefitSummary: string;
  codeHook: string;
  category: 'Progression' | 'Economy' | 'Combat';
}

export interface DevProductDef {
  id: string;
  robloxPlaceholderId: number;
  name: string;
  robuxPrice: number;
  benefitSummary: string;
  repeatableHook: string;
  conversionDriver: string;
}

export const FACTIONS: FactionDef[] = [
  {
    id: 'vanguard',
    name: 'Vanguard Directorate',
    shortName: 'Vanguard',
    color: '#06B6D4',
    accentHex: '06B6D4',
    bonusLabel: '+15% Convoy Shielding & Turret Accuracy',
    hqCoords: { x: -72, z: -64 },
    description: 'Corporate security conglomerate controlling Uptown Vaults and heavy orbital logistics.'
  },
  {
    id: 'syndicate',
    name: 'Iron Syndicate',
    shortName: 'Syndicate',
    color: '#F59E0B',
    accentHex: 'F59E0B',
    bonusLabel: '+20% Convoy Cargo Payouts & Hauler Armor',
    hqCoords: { x: 74, z: -56 },
    description: 'Industrial armored-freight guild dominating the Port Docks and heavy manufacturing belt.'
  },
  {
    id: 'aether',
    name: 'Aether Cartel',
    shortName: 'Aether',
    color: '#EF4444',
    accentHex: 'EF4444',
    bonusLabel: '+25% Raid Bounty & Convoy Speed',
    hqCoords: { x: 0, z: 78 },
    description: 'Fast-strike urban syndicate running black-market convoys and rapid ambush squadrons.'
  }
];

export const DISTRICTS: DistrictDef[] = [
  { id: 'downtown', name: 'Financial Core', center: { x: 0, z: 0 }, radius: 34, incomeMultiplier: 1.5, riskLevel: 'High' },
  { id: 'port', name: 'Deepwater Port', center: { x: 58, z: 18 }, radius: 28, incomeMultiplier: 1.35, riskLevel: 'Medium' },
  { id: 'industrial', name: 'Ironworks Belt', center: { x: 52, z: -48 }, radius: 28, incomeMultiplier: 1.25, riskLevel: 'Medium' },
  { id: 'citadel', name: 'Citadel Heights', center: { x: -58, z: -44 }, radius: 28, incomeMultiplier: 1.3, riskLevel: 'Low' },
  { id: 'skyway', name: 'Westgate Loop', center: { x: -56, z: 38 }, radius: 28, incomeMultiplier: 1.4, riskLevel: 'Extreme' }
];

export const PROPERTIES: PropertyDef[] = [
  { id: 'prop_central_reserve', name: 'Central Metro Reserve', districtId: 'downtown', districtName: 'Financial Core', type: 'Bank Vault', baseCost: 12000, incomePerTick: 420, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: -12, z: -10 }, footprint: { w: 12, d: 12 } },
  { id: 'prop_apex_exchange', name: 'Apex Skyscraper Exchange', districtId: 'downtown', districtName: 'Financial Core', type: 'Trade Tower', baseCost: 24000, incomePerTick: 850, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: 14, z: 12 }, footprint: { w: 13, d: 13 } },
  { id: 'prop_vault_nine', name: 'Sub-Zero Bullion Vault', districtId: 'downtown', districtName: 'Financial Core', type: 'Bank Vault', baseCost: 42000, incomePerTick: 1480, maxLevel: 5, convoyCapacityBonus: 2, coords: { x: 14, z: -14 }, footprint: { w: 11, d: 11 } },
  { id: 'prop_harbor_crane', name: 'Pier 7 Freight Terminal', districtId: 'port', districtName: 'Deepwater Port', type: 'Logistics Hub', baseCost: 5500, incomePerTick: 210, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: 54, z: 10 }, footprint: { w: 12, d: 10 } },
  { id: 'prop_drydock_yard', name: 'Drydock Armored Yard', districtId: 'port', districtName: 'Deepwater Port', type: 'Arms Depot', baseCost: 16500, incomePerTick: 590, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: 64, z: 32 }, footprint: { w: 13, d: 11 } },
  { id: 'prop_foundry_six', name: 'Foundry Heavy Works', districtId: 'industrial', districtName: 'Ironworks Belt', type: 'Arms Depot', baseCost: 3500, incomePerTick: 140, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: 42, z: -44 }, footprint: { w: 12, d: 12 } },
  { id: 'prop_refinery_hub', name: 'North Refinery Depot', districtId: 'industrial', districtName: 'Ironworks Belt', type: 'Logistics Hub', baseCost: 9200, incomePerTick: 340, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: 62, z: -32 }, footprint: { w: 11, d: 11 } },
  { id: 'prop_citadel_garrison', name: 'Citadel North Bastion', districtId: 'citadel', districtName: 'Citadel Heights', type: 'Defense Bastion', baseCost: 4800, incomePerTick: 185, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: -48, z: -42 }, footprint: { w: 11, d: 11 } },
  { id: 'prop_penthouse_spire', name: 'Crown Heights Penthouse', districtId: 'citadel', districtName: 'Citadel Heights', type: 'Trade Tower', baseCost: 32000, incomePerTick: 1150, maxLevel: 5, convoyCapacityBonus: 2, coords: { x: -64, z: -22 }, footprint: { w: 12, d: 12 } },
  { id: 'prop_westgate_toll', name: 'Westgate Highway Gate', districtId: 'skyway', districtName: 'Westgate Loop', type: 'Defense Bastion', baseCost: 8400, incomePerTick: 310, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: -52, z: 24 }, footprint: { w: 10, d: 10 } },
  { id: 'prop_black_market_depot', name: 'Overpass Munitions Hub', districtId: 'skyway', districtName: 'Westgate Loop', type: 'Arms Depot', baseCost: 19500, incomePerTick: 720, maxLevel: 5, convoyCapacityBonus: 1, coords: { x: -62, z: 48 }, footprint: { w: 12, d: 12 } },
  { id: 'prop_skyway_relay', name: 'Metro Command Relay', districtId: 'skyway', districtName: 'Westgate Loop', type: 'Logistics Hub', baseCost: 54000, incomePerTick: 1920, maxLevel: 5, convoyCapacityBonus: 2, coords: { x: -24, z: 54 }, footprint: { w: 13, d: 13 } }
];

export const CONVOY_UNIT_TIERS: ConvoyUnitTier[] = [
  { sizeIndex: 1, name: 'Recon Interceptor', role: 'Lead Scout', baseHp: 350, baseDps: 28, unlockCost: 0 },
  { sizeIndex: 2, name: 'Bulwark Cargo Hauler', role: 'Primary Freight', baseHp: 900, baseDps: 36, unlockCost: 2500 },
  { sizeIndex: 3, name: 'Valkyrie Escort APC', role: 'Flank Support', baseHp: 750, baseDps: 65, unlockCost: 7500 },
  { sizeIndex: 4, name: 'Bastion AA Guntruck', role: 'Heavy Firepower', baseHp: 1100, baseDps: 110, unlockCost: 18500 },
  { sizeIndex: 5, name: 'Titan Armored Rig', role: 'Super Hauler', baseHp: 2100, baseDps: 145, unlockCost: 42000, robuxFastUnlock: 799 },
  { sizeIndex: 6, name: 'Sovereign Dreadnought', role: 'Command Fortress', baseHp: 3400, baseDps: 240, unlockCost: 95000, robuxFastUnlock: 799 }
];

export const GAME_PASSES: GamePassDef[] = [
  {
    id: 'gp_vip_crown',
    robloxPlaceholderId: 900001,
    name: 'Syndicate VIP Crown',
    robuxPrice: 499,
    benefitSummary: '2x Cash from all Convoys & Properties, Gold Leaderboard Tag, +1 Bonus Fleet Slot',
    codeHook: 'MonetizationService:HasPass(player, "VIPCrown")',
    category: 'Economy'
  },
  {
    id: 'gp_heavy_escort',
    robloxPlaceholderId: 900002,
    name: 'Heavy Escort License',
    robuxPrice: 799,
    benefitSummary: 'Instantly unlocks Tier 5 Titan Rig & Tier 6 Sovereign Dreadnought convoy units',
    codeHook: 'MonetizationService:HasPass(player, "HeavyEscort")',
    category: 'Combat'
  },
  {
    id: 'gp_auto_collector',
    robloxPlaceholderId: 900003,
    name: 'Auto-Collector Drone',
    robuxPrice: 299,
    benefitSummary: 'Automatically deposits property vault earnings directly into cash every 5 seconds',
    codeHook: 'MonetizationService:HasPass(player, "AutoCollector")',
    category: 'Progression'
  },
  {
    id: 'gp_real_estate',
    robloxPlaceholderId: 900004,
    name: 'Executive Real Estate Magnate',
    robuxPrice: 649,
    benefitSummary: '20% permanent discount on buying and upgrading all 12 city properties',
    codeHook: 'MonetizationService:HasPass(player, "RealEstateMagnate")',
    category: 'Economy'
  },
  {
    id: 'gp_railgun_arsenal',
    robloxPlaceholderId: 900005,
    name: 'Tactical Railgun Arsenal',
    robuxPrice: 399,
    benefitSummary: '+35% Convoy Turret DPS & Reactive Shield Plating on every dispatched vehicle',
    codeHook: 'MonetizationService:HasPass(player, "RailgunArsenal")',
    category: 'Combat'
  }
];

export const DEV_PRODUCTS: DevProductDef[] = [
  {
    id: 'dp_instant_max_convoy',
    robloxPlaceholderId: 800001,
    name: 'Instant Max-Strength Convoy',
    robuxPrice: 99,
    benefitSummary: 'Immediately dispatches a 6-vehicle Golden Armored Convoy with +50% shields & 2x payout',
    repeatableHook: 'ConvoyService:SpawnPremiumConvoy(player)',
    conversionDriver: 'Impulse combat & comeback spike during faction wars'
  },
  {
    id: 'dp_server_rush',
    robloxPlaceholderId: 800002,
    name: '2x Server Convoy Rush (15m)',
    robuxPrice: 199,
    benefitSummary: 'Doubles convoy payouts for the entire server for 15 minutes & announces buyer name',
    repeatableHook: 'FactionService:TriggerServerRush(player, 900)',
    conversionDriver: 'Social proof & leaderboard prestige triggers chain purchases'
  },
  {
    id: 'dp_warchest_250k',
    robloxPlaceholderId: 800003,
    name: 'Armored Warchest ($250,000)',
    robuxPrice: 149,
    benefitSummary: 'Instant $250,000 cash injection to buy Downtown properties or upgrade hull strength',
    repeatableHook: 'DataManager:AddCash(player, 250000)',
    conversionDriver: 'Bridges mid-game property price jumps'
  },
  {
    id: 'dp_tycoon_vault_1500k',
    robloxPlaceholderId: 800004,
    name: 'Metropolis Treasury ($1,500,000)',
    robuxPrice: 599,
    benefitSummary: 'Instant $1,500,000 cash vault for rapid empire expansion & Tier 6 upgrades',
    repeatableHook: 'DataManager:AddCash(player, 1500000)',
    conversionDriver: 'High-ticket whale bundle with 2.4x cash efficiency'
  },
  {
    id: 'dp_mercenary_strike',
    robloxPlaceholderId: 800005,
    name: 'Faction Mercenary Strike',
    robuxPrice: 129,
    benefitSummary: 'Deploys AI gunships to clear rival ambushers and awards +250 Faction Influence',
    repeatableHook: 'FactionService:DeployMercenaryStrike(player)',
    conversionDriver: 'Competitive faction dominance & territory flips'
  },
  {
    id: 'dp_upgrade_overdrive',
    robloxPlaceholderId: 800006,
    name: 'Instant Upgrade Overdrive',
    robuxPrice: 49,
    benefitSummary: 'Grants +2 Strength Levels (Armor & Firepower) + repairs all active convoy vehicles',
    repeatableHook: 'ConvoyService:GrantOverdriveUpgrade(player)',
    conversionDriver: 'Low-friction 49 R$ microtransaction for quick power boost'
  }
];
