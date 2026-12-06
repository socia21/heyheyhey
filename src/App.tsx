import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Camera,
  ChevronRight,
  Coins,
  Crosshair,
  Download,
  Shield,
  ShoppingBag,
  Truck,
  Users,
  Zap,
} from 'lucide-react';
import { CityViewport3D, SimConvoy } from './components/CityViewport3D';
import { LuauExplorer } from './components/LuauExplorer';
import { MonetizationPlanner } from './components/MonetizationPlanner';
import { PublishGuide } from './components/PublishGuide';
import {
  CONVOY_UNIT_TIERS,
  DEV_PRODUCTS,
  FACTIONS,
  FactionId,
  GAME_PASSES,
  PROPERTIES,
  PropertyDef,
} from './data/gameConfig';
import { downloadRbxlxPlace } from './utils/rbxlxExporter';

type TopSection = 'city' | 'code' | 'monetization' | 'publish';
type CommandTab = 'convoy' | 'properties' | 'factions' | 'shop';

function calcStrengthUpgradeCost(level: number): number {
  return Math.floor(1200 * Math.pow(1.38, level - 1));
}

function calcPropertyUpgradeCost(baseCost: number, currentLevel: number, hasMagnate: boolean): number {
  const raw = currentLevel === 0 ? baseCost : Math.floor(baseCost * Math.pow(1.65, currentLevel));
  return hasMagnate ? Math.floor(raw * 0.8) : raw;
}

export default function App() {
  const [section, setSection] = useState<TopSection>('city');
  const [commandTab, setCommandTab] = useState<CommandTab>('convoy');

  // Playable Simulation State
  const [cash, setCash] = useState<number>(18500);
  const [influence, setInfluence] = useState<number>(140);
  const [playerFaction, setPlayerFaction] = useState<FactionId>('vanguard');
  const [convoySize, setConvoySize] = useState<number>(2);
  const [hullLevel, setHullLevel] = useState<number>(1);
  const [firepowerLevel, setFirepowerLevel] = useState<number>(1);
  const [shieldLevel, setShieldLevel] = useState<number>(1);
  const [ownedProperties, setOwnedProperties] = useState<Record<string, number>>({
    prop_foundry_six: 1,
  });
  const [vaultCash, setVaultCash] = useState<number>(640);
  const [ownedPasses, setOwnedPasses] = useState<Record<string, boolean>>({});
  const [serverRushSeconds, setServerRushSeconds] = useState<number>(0);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>('prop_foundry_six');
  const [followConvoy, setFollowConvoy] = useState<boolean>(false);
  const [eventNotice, setEventNotice] = useState<string>(
    'City simulation active · Click any 3D property plot or dispatch a convoy'
  );
  const [factionScores, setFactionScores] = useState<Record<FactionId, number>>({
    vanguard: 360,
    syndicate: 340,
    aether: 300,
  });

  const [convoys, setConvoys] = useState<SimConvoy[]>(() => [
    {
      uid: 'player_init',
      isPlayer: true,
      isPremium: false,
      faction: 'vanguard',
      size: 2,
      hp: 1250,
      maxHp: 1250,
      dps: 64,
      speed: 0.022,
      t: 0.08,
    },
    {
      uid: 'rival_syndicate_1',
      isPlayer: false,
      isPremium: false,
      faction: 'syndicate',
      size: 3,
      hp: 1650,
      maxHp: 1650,
      dps: 85,
      speed: 0.019,
      t: 0.42,
    },
    {
      uid: 'rival_aether_1',
      isPlayer: false,
      isPremium: false,
      faction: 'aether',
      size: 2,
      hp: 1100,
      maxHp: 1100,
      dps: 72,
      speed: 0.025,
      t: 0.74,
    },
  ]);

  // Live power computation
  const convoyPower = useMemo(() => {
    let total = 0;
    for (let i = 0; i < convoySize; i++) {
      const unit = CONVOY_UNIT_TIERS[i];
      const hp = unit.baseHp * (1 + (hullLevel - 1) * 0.14);
      const dps = unit.baseDps * (1 + (firepowerLevel - 1) * 0.16);
      total += hp + dps * 10;
    }
    return Math.floor(total * (1 + (shieldLevel - 1) * 0.1));
  }, [convoySize, hullLevel, firepowerLevel, shieldLevel]);

  const passivePerTick = useMemo(() => {
    const vipMult = ownedPasses['gp_vip_crown'] ? 2 : 1;
    return Object.entries(ownedProperties).reduce((acc, [id, lv]) => {
      const def = PROPERTIES.find((p) => p.id === id);
      if (!def || lv <= 0) return acc;
      return acc + Math.floor(def.incomePerTick * (1 + (lv - 1) * 0.65) * vipMult);
    }, 0);
  }, [ownedProperties, ownedPasses]);

  const simStateRef = useRef({
    playerFaction,
    convoySize,
    hullLevel,
    firepowerLevel,
    shieldLevel,
    ownedPasses,
    serverRushSeconds,
    passivePerTick,
  });

  useEffect(() => {
    simStateRef.current = {
      playerFaction,
      convoySize,
      hullLevel,
      firepowerLevel,
      shieldLevel,
      ownedPasses,
      serverRushSeconds,
      passivePerTick,
    };
  }, [
    playerFaction,
    convoySize,
    hullLevel,
    firepowerLevel,
    shieldLevel,
    ownedPasses,
    serverRushSeconds,
    passivePerTick,
  ]);

  // Convoy Motion & Skirmish Simulation Loop (20 Hz)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const st = simStateRef.current;
      const dt = 0.05;

      setConvoys((prev) => {
        const next: SimConvoy[] = [];
        for (const c of prev) {
          if (c.hp <= 0) continue;
          const prevT = c.t;
          const nextT = (c.t + c.speed * dt) % 1;

          // Lap completed payout
          if (nextT < prevT && c.isPlayer) {
            const vipMult = st.ownedPasses['gp_vip_crown'] ? 2 : 1;
            const rushMult = st.serverRushSeconds > 0 ? 2 : 1;
            const premMult = c.isPremium ? 2 : 1;
            const facMult = st.playerFaction === 'syndicate' ? 1.2 : 1.0;
            const bonus = Math.floor(2400 * c.size * vipMult * rushMult * premMult * facMult);
            setCash((old) => old + bonus);
            setInfluence((old) => old + 35);
            setEventNotice(`Convoy circuit completed · Credited +$${bonus.toLocaleString()}`);
          }

          next.push({ ...c, t: nextT });
        }

        // Skirmish between nearby rival convoys
        for (let i = 0; i < next.length; i++) {
          for (let j = i + 1; j < next.length; j++) {
            const a = next[i];
            const b = next[j];
            if (a.faction === b.faction) continue;
            const dist = Math.min(Math.abs(a.t - b.t), 1 - Math.abs(a.t - b.t));
            if (dist < 0.045) {
              b.hp = Math.max(0, b.hp - a.dps * dt * 2.4);
              a.hp = Math.max(0, a.hp - b.dps * dt * 2.4);
              if (b.hp === 0 && a.isPlayer) {
                const bounty = 1800 * b.size;
                setCash((old) => old + bounty);
                setInfluence((old) => old + 25);
                setEventNotice(`Rival convoy defeated · +$${bounty.toLocaleString()} bounty`);
              }
            }
          }
        }

        // Keep at least 2 AI rival convoys patrolling city highways
        const aiCount = next.filter((c) => !c.isPlayer).length;
        if (aiCount < 2) {
          const rivals = FACTIONS.filter((f) => f.id !== st.playerFaction);
          const pick = rivals[Math.floor(Math.random() * rivals.length)];
          next.push({
            uid: `rival_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            isPlayer: false,
            isPremium: false,
            faction: pick.id,
            size: Math.min(5, Math.max(2, st.convoySize)),
            hp: 1400,
            maxHp: 1400,
            dps: 75,
            speed: pick.id === 'aether' ? 0.026 : 0.02,
            t: Math.random(),
          });
        }

        return next;
      });
    }, 50);

    return () => window.clearInterval(timer);
  }, []);

  // Passive Income & Server Rush Timer Loop (1 Hz)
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

  // Handlers
  const handleDispatchConvoy = (isPremium = false) => {
    const size = isPremium ? 6 : convoySize;
    const hpBoost = isPremium ? 1.5 : 1.0;
    const fac = FACTIONS.find((f) => f.id === playerFaction)!;
    const totalHp = Math.floor(convoyPower * 0.72 * hpBoost * (playerFaction === 'vanguard' ? 1.15 : 1));
    const totalDps = Math.floor(
      CONVOY_UNIT_TIERS.slice(0, size).reduce((a, u) => a + u.baseDps, 0) *
        (1 + (firepowerLevel - 1) * 0.16) *
        (ownedPasses['gp_railgun_arsenal'] ? 1.35 : 1)
    );

    const newConvoy: SimConvoy = {
      uid: `player_${Date.now()}`,
      isPlayer: true,
      isPremium,
      faction: playerFaction,
      size,
      hp: totalHp,
      maxHp: totalHp,
      dps: totalDps,
      speed: playerFaction === 'aether' ? 0.027 : 0.022,
      t: 0.02,
    };

    setConvoys((prev) => [...prev.filter((c) => !c.isPlayer).slice(0, 3), newConvoy]);
    setEventNotice(
      isPremium
        ? `Golden 6-unit convoy deployed for ${fac.shortName}`
        : `Dispatched ${size}-unit ${fac.shortName} convoy`
    );
  };

  const handleUpgradeConvoySize = () => {
    if (convoySize >= 6) return;
    const nextTier = CONVOY_UNIT_TIERS[convoySize];
    const freeByPass = nextTier.sizeIndex >= 5 && ownedPasses['gp_heavy_escort'];
    const cost = freeByPass ? 0 : nextTier.unlockCost;
    if (cash < cost) {
      setEventNotice(`Need $${cost.toLocaleString()} to unlock ${nextTier.name}`);
      return;
    }
    setCash((c) => c - cost);
    setConvoySize((s) => s + 1);
    setEventNotice(`Expanded convoy to ${convoySize + 1} units (${nextTier.name})`);
  };

  const handleUpgradeStat = (stat: 'hull' | 'firepower' | 'shield') => {
    const lv = stat === 'hull' ? hullLevel : stat === 'firepower' ? firepowerLevel : shieldLevel;
    const cost = calcStrengthUpgradeCost(lv);
    if (cash < cost) {
      setEventNotice(`Need $${cost.toLocaleString()} for ${stat} upgrade`);
      return;
    }
    setCash((c) => c - cost);
    if (stat === 'hull') setHullLevel((v) => v + 1);
    if (stat === 'firepower') setFirepowerLevel((v) => v + 1);
    if (stat === 'shield') setShieldLevel((v) => v + 1);
    setEventNotice(`Upgraded convoy ${stat} to Level ${lv + 1}`);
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
    setOwnedProperties((prev) => ({ ...prev, [prop.id]: curLv + 1 }));
    setInfluence((inf) => inf + 25 * (curLv + 1));
    setFactionScores((prev) => ({
      ...prev,
      [playerFaction]: prev[playerFaction] + 30,
    }));
    setEventNotice(
      curLv === 0
        ? `Acquired ${prop.name} (+$${prop.incomePerTick}/tick)`
        : `Upgraded ${prop.name} to Level ${curLv + 1}`
    );
  };

  const handleCollectVaults = () => {
    if (vaultCash <= 0) return;
    setCash((c) => c + vaultCash);
    setEventNotice(`Collected $${vaultCash.toLocaleString()} from property vaults`);
    setVaultCash(0);
  };

  const handleRaidRival = () => {
    const rival = convoys.find((c) => !c.isPlayer && c.hp > 0);
    if (!rival) {
      setEventNotice('No rival convoy in range — waiting for next patrol');
      return;
    }
    const strikeDmg = Math.floor(320 + convoyPower * 0.12);
    setConvoys((prev) =>
      prev.map((c) => (c.uid === rival.uid ? { ...c, hp: Math.max(0, c.hp - strikeDmg) } : c))
    );
    const loot = Math.floor(950 * (playerFaction === 'aether' ? 1.25 : 1));
    setCash((c) => c + loot);
    setInfluence((inf) => inf + 20);
    setEventNotice(`Struck rival convoy for ${strikeDmg} DMG · Looted +$${loot.toLocaleString()}`);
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
      handleDispatchConvoy(true);
    } else if (productId === 'dp_server_rush') {
      setServerRushSeconds(900);
      setEventNotice('2x Server Convoy Rush activated for 15 minutes');
    } else if (productId === 'dp_warchest_250k') {
      setCash((c) => c + 250000);
      setEventNotice('Armored Warchest credited +$250,000');
    } else if (productId === 'dp_tycoon_vault_1500k') {
      setCash((c) => c + 1500000);
      setEventNotice('Metropolis Treasury credited +$1,500,000');
    } else if (productId === 'dp_mercenary_strike') {
      setInfluence((inf) => inf + 250);
      setCash((c) => c + 35000);
      setFactionScores((prev) => ({ ...prev, [playerFaction]: prev[playerFaction] + 250 }));
      setEventNotice('Mercenary Strike cleared rival sector · +250 Influence & +$35,000');
    } else if (productId === 'dp_upgrade_overdrive') {
      setHullLevel((v) => v + 2);
      setFirepowerLevel((v) => v + 2);
      setShieldLevel((v) => v + 2);
      setEventNotice('Upgrade Overdrive applied: +2 Hull, +2 Firepower, +2 Shields');
    }
  };

  const selectedProperty = PROPERTIES.find((p) => p.id === selectedPropertyId) ?? null;
  const totalFactionScore = factionScores.vanguard + factionScores.syndicate + factionScores.aether;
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
        <main className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-64px)] min-h-[calc(100vh-64px)] overflow-hidden">
          {/* Left Command Console */}
          <aside className="w-full lg:w-[390px] xl:w-[410px] border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0D1320] flex flex-col shrink-0 lg:h-full">
            {/* Compact Tab Bar */}
            <div className="p-3 border-b border-white/10 grid grid-cols-4 gap-1.5 bg-[#0B111E]">
              {(
                [
                  { id: 'convoy', label: 'Convoys', icon: Truck },
                  { id: 'properties', label: 'Properties', icon: Building2 },
                  { id: 'factions', label: 'Factions', icon: Users },
                  { id: 'shop', label: 'Robux', icon: ShoppingBag },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = commandTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setCommandTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {commandTab === 'convoy' && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-semibold text-white">
                        Convoy Column Command
                      </h2>
                      <p className="text-xs text-slate-400">
                        {convoySize} of 6 vehicles · Power {convoyPower.toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDispatchConvoy(false)}
                      className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Dispatch Convoy
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={handleRaidRival}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      Raid Rival Convoy
                    </button>
                    <button
                      onClick={handleCollectVaults}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      Collect ${vaultCash.toLocaleString()}
                    </button>
                  </div>

                  {/* Convoy Size Expansion */}
                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-300">
                        Expand Formation Size
                      </span>
                      <span className="text-xs font-mono tabular-nums text-cyan-400">
                        {convoySize}/6 Units
                      </span>
                    </div>

                    {nextUnitTier ? (
                      <div className="bg-[#131B2E] border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">
                            {nextUnitTier.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {nextUnitTier.role} · +{nextUnitTier.baseHp} HP · +{nextUnitTier.baseDps} DPS
                          </div>
                        </div>
                        <button
                          onClick={handleUpgradeConvoySize}
                          className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                        >
                          {nextUnitTier.sizeIndex >= 5 && ownedPasses['gp_heavy_escort']
                            ? 'Unlock Free'
                            : `Buy $${nextUnitTier.unlockCost.toLocaleString()}`}
                        </button>
                      </div>
                    ) : (
                      <div className="bg-[#131B2E] border border-emerald-500/30 rounded-lg p-3 text-xs text-emerald-300">
                        Maximum 6-Vehicle Dreadnought Formation Unlocked
                      </div>
                    )}
                  </div>

                  {/* Convoy Strength Upgrades */}
                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <span className="text-xs font-medium text-slate-300 block">
                      Convoy Strength Upgrades
                    </span>
                    {(
                      [
                        {
                          key: 'hull',
                          name: 'Composite Hull Armor',
                          lv: hullLevel,
                          bonus: '+14% Vehicle HP',
                        },
                        {
                          key: 'firepower',
                          name: 'Autocannon Turrets',
                          lv: firepowerLevel,
                          bonus: '+16% Convoy DPS',
                        },
                        {
                          key: 'shield',
                          name: 'Reactive Shield Grid',
                          lv: shieldLevel,
                          bonus: '+10% Total Power',
                        },
                      ] as const
                    ).map((u) => {
                      const cost = calcStrengthUpgradeCost(u.lv);
                      return (
                        <div
                          key={u.key}
                          className="bg-[#131B2E] border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-medium text-white">
                              {u.name} · Lv {u.lv}
                            </div>
                            <div className="text-xs text-slate-400">{u.bonus}</div>
                          </div>
                          <button
                            onClick={() => handleUpgradeStat(u.key)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-amber-300 text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                          >
                            ${cost.toLocaleString()}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {commandTab === 'properties' && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-semibold text-white">
                        City Real Estate Portfolio
                      </h2>
                      <p className="text-xs text-slate-400 tabular-nums">
                        {Object.keys(ownedProperties).length}/12 Owned · +${passivePerTick.toLocaleString()}/tick
                      </p>
                    </div>
                    <button
                      onClick={handleCollectVaults}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      Collect ${vaultCash.toLocaleString()}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {PROPERTIES.map((prop) => {
                      const lv = ownedProperties[prop.id] || 0;
                      const cost = calcPropertyUpgradeCost(
                        prop.baseCost,
                        lv,
                        Boolean(ownedPasses['gp_real_estate'])
                      );
                      const selected = selectedPropertyId === prop.id;
                      return (
                        <div
                          key={prop.id}
                          onClick={() => setSelectedPropertyId(prop.id)}
                          className={`rounded-lg p-3 border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                            selected
                              ? 'bg-amber-500/10 border-amber-500/40'
                              : 'bg-[#131B2E] border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {prop.name}
                            </div>
                            <div className="text-xs text-slate-400 truncate">
                              {prop.districtName} · Lv {lv}/{prop.maxLevel} · +${prop.incomePerTick}/tick
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuyOrUpgradeProperty(prop);
                            }}
                            disabled={lv >= prop.maxLevel}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                              lv >= prop.maxLevel
                                ? 'bg-white/5 text-slate-500 cursor-default'
                                : lv > 0
                                ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                            }`}
                          >
                            {lv >= prop.maxLevel
                              ? 'Maxed'
                              : lv === 0
                              ? `Buy $${cost.toLocaleString()}`
                              : `Up $${cost.toLocaleString()}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {commandTab === 'factions' && (
                <>
                  <div>
                    <h2 className="font-display text-base font-semibold text-white">
                      Rival Factions & District Control
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Pledge allegiance for faction convoy perks and contest city sector dominance.
                    </p>
                  </div>

                  {/* Dominance Split Bar */}
                  <div className="bg-[#131B2E] border border-white/10 rounded-lg p-3.5 space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>City Sector Dominance</span>
                      <span className="font-mono tabular-nums">
                        {Math.round((factionScores[playerFaction] / totalFactionScore) * 100)}% Yours
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded overflow-hidden flex bg-[#090D16]">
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
                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                      {FACTIONS.map((f) => (
                        <span key={f.id} className="tabular-nums">
                          {f.shortName}: {factionScores[f.id]}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {FACTIONS.map((f) => {
                      const active = playerFaction === f.id;
                      return (
                        <div
                          key={f.id}
                          className={`rounded-lg p-3.5 border transition-colors space-y-2 ${
                            active
                              ? 'bg-[#172138] border-white/30'
                              : 'bg-[#131B2E] border-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: f.color }}
                              />
                              <span className="text-sm font-semibold text-white">{f.name}</span>
                            </div>
                            <button
                              onClick={() => {
                                setPlayerFaction(f.id);
                                setEventNotice(`Allegiance switched to ${f.name}`);
                              }}
                              className={`px-3 py-1 rounded text-xs font-semibold whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'bg-white/10 text-slate-300'
                                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              }`}
                            >
                              {active ? 'Active' : 'Join'}
                            </button>
                          </div>
                          <p className="text-xs text-slate-400">{f.description}</p>
                          <div className="text-xs font-medium" style={{ color: f.color }}>
                            {f.bonusLabel}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {commandTab === 'shop' && (
                <>
                  <div>
                    <h2 className="font-display text-base font-semibold text-white">
                      Robux Storefront Sandbox
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Test every GamePass and Developer Product directly against the live city economy.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-400">GamePasses</div>
                    {GAME_PASSES.map((gp) => {
                      const active = Boolean(ownedPasses[gp.id]);
                      return (
                        <div
                          key={gp.id}
                          className="bg-[#131B2E] border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">
                              {gp.name}
                            </div>
                            <div className="text-xs text-slate-400 line-clamp-2">
                              {gp.benefitSummary}
                            </div>
                          </div>
                          <button
                            onClick={() => handleTogglePass(gp.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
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

                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="text-xs font-medium text-slate-400">Developer Products</div>
                    {DEV_PRODUCTS.map((dp) => (
                      <div
                        key={dp.id}
                        className="bg-[#131B2E] border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">
                            {dp.name}
                          </div>
                          <div className="text-xs text-slate-400 line-clamp-2">
                            {dp.benefitSummary}
                          </div>
                        </div>
                        <button
                          onClick={() => handleTriggerProduct(dp.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                        >
                          {dp.robuxPrice} R$
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </aside>

          {/* Main 3D City Viewport */}
          <section className="relative flex-1 min-h-[540px] lg:h-full bg-[#090D16]">
            <div className="absolute inset-0">
              <CityViewport3D
                playerFaction={playerFaction}
                ownedProperties={ownedProperties}
                selectedPropertyId={selectedPropertyId}
                onSelectProperty={(prop) => {
                  setSelectedPropertyId(prop.id);
                  setCommandTab('properties');
                }}
                convoys={convoys}
                followConvoy={followConvoy}
                shieldLevel={shieldLevel}
                firepowerLevel={firepowerLevel}
              />
            </div>

            {/* Top Floating Metric HUD */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
              <div className="pointer-events-auto bg-black/65 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 flex flex-wrap items-center gap-6">
                <div>
                  <div className="text-[11px] text-slate-400">Treasury Cash</div>
                  <div className="font-display text-lg font-bold text-amber-400 tabular-nums">
                    ${cash.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Convoy Power</div>
                  <div className="font-display text-lg font-bold text-white tabular-nums">
                    {convoyPower.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Faction Influence</div>
                  <div className="font-display text-lg font-bold text-cyan-400 tabular-nums">
                    {influence.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Property Income</div>
                  <div className="font-display text-lg font-bold text-emerald-400 tabular-nums">
                    +${passivePerTick.toLocaleString()}/tick
                  </div>
                </div>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                {serverRushSeconds > 0 && (
                  <div className="bg-amber-500 text-slate-950 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 tabular-nums">
                    <Zap className="w-3.5 h-3.5" />
                    2x Server Rush · {Math.floor(serverRushSeconds / 60)}m {serverRushSeconds % 60}s
                  </div>
                )}
                <button
                  onClick={() => setFollowConvoy((f) => !f)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    followConvoy
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                      : 'bg-black/65 backdrop-blur-md text-slate-200 border-white/10 hover:bg-black/80'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  {followConvoy ? 'Chase Cam On' : 'Follow Convoy'}
                </button>
              </div>
            </div>

            {/* Bottom Event Feed & Selected 3D Property Action */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="pointer-events-auto bg-black/65 backdrop-blur-md border border-white/10 rounded-lg px-3.5 py-2 text-xs text-slate-200 flex items-center gap-2 max-w-md">
                <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{eventNotice}</span>
              </div>

              {selectedProperty && (
                <div className="pointer-events-auto bg-black/75 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 flex items-center gap-4">
                  <div>
                    <div className="text-xs text-slate-400">
                      {selectedProperty.districtName} · {selectedProperty.type}
                    </div>
                    <div className="font-display text-sm font-semibold text-white">
                      {selectedProperty.name} (Lv {ownedProperties[selectedProperty.id] || 0}/
                      {selectedProperty.maxLevel})
                    </div>
                  </div>
                  <button
                    onClick={() => handleBuyOrUpgradeProperty(selectedProperty)}
                    disabled={
                      (ownedProperties[selectedProperty.id] || 0) >= selectedProperty.maxLevel
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-white/10 disabled:text-slate-500 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                  >
                    {(ownedProperties[selectedProperty.id] || 0) >= selectedProperty.maxLevel ? (
                      'Max Level'
                    ) : (
                      <>
                        {(ownedProperties[selectedProperty.id] || 0) === 0 ? 'Buy' : 'Upgrade'} $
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
            </div>
          </section>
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
