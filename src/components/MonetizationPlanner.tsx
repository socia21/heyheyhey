import React, { useMemo, useState } from 'react';
import { DEV_PRODUCTS, GAME_PASSES } from '../data/gameConfig';

interface MonetizationPlannerProps {
  ownedPasses: Record<string, boolean>;
  onTogglePassTest: (passId: string) => void;
  onTriggerProductTest: (productId: string) => void;
}

export const MonetizationPlanner: React.FC<MonetizationPlannerProps> = ({
  ownedPasses,
  onTogglePassTest,
  onTriggerProductTest,
}) => {
  const [dau, setDau] = useState(5000);
  const [conversionPct, setConversionPct] = useState(4.2);
  const [avgMonthlySpendRobux, setAvgMonthlySpendRobux] = useState(420);

  const [passPrices, setPassPrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(GAME_PASSES.map((g) => [g.id, g.robuxPrice]))
  );
  const [productPrices, setProductPrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(DEV_PRODUCTS.map((p) => [p.id, p.robuxPrice]))
  );

  const projection = useMemo(() => {
    const payersPerDay = Math.round(dau * (conversionPct / 100));
    const grossDailyRobux = Math.round(payersPerDay * (avgMonthlySpendRobux / 10));
    const netAfterMarketplaceFee = Math.round(grossDailyRobux * 0.7);
    const monthlyNetRobux = netAfterMarketplaceFee * 30;
    // Roblox DevEx rate: $0.0035 per Robux ($350 per 100,000 Robux)
    const monthlyDevExUsd = Math.round(monthlyNetRobux * 0.0035);
    return {
      payersPerDay,
      grossDailyRobux,
      netAfterMarketplaceFee,
      monthlyNetRobux,
      monthlyDevExUsd,
    };
  }, [dau, conversionPct, avgMonthlySpendRobux]);

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8 space-y-10">
      <div className="pb-6 border-b border-white/10">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">
          Monetization Architecture & Robux Economy
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Engineered for high ARPPU via permanent GamePasses, impulse combat Developer Products, and social server-wide 2x Rush events wired into MarketplaceService.ProcessReceipt.
        </p>
      </div>

      {/* Revenue Simulator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-[#111827] border border-white/10 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">
            Revenue Projection Inputs
          </h2>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="dau-slider" className="text-slate-300">Daily Active Users (DAU)</label>
                <span className="font-mono tabular-nums text-amber-400">{dau.toLocaleString()}</span>
              </div>
              <input
                id="dau-slider"
                type="range"
                min={500}
                max={50000}
                step={500}
                value={dau}
                onChange={(e) => setDau(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="conv-slider" className="text-slate-300">Payer Conversion Rate</label>
                <span className="font-mono tabular-nums text-cyan-400">{conversionPct.toFixed(1)}%</span>
              </div>
              <input
                id="conv-slider"
                type="range"
                min={1}
                max={12}
                step={0.2}
                value={conversionPct}
                onChange={(e) => setConversionPct(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="arppu-slider" className="text-slate-300">Average Basket per Payer (R$)</label>
                <span className="font-mono tabular-nums text-emerald-400">{avgMonthlySpendRobux} R$</span>
              </div>
              <input
                id="arppu-slider"
                type="range"
                min={100}
                max={1500}
                step={20}
                value={avgMonthlySpendRobux}
                onChange={(e) => setAvgMonthlySpendRobux(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#111827] border border-white/10 rounded-xl p-5 flex flex-col justify-between">
            <span className="text-xs text-slate-400">Daily Payers</span>
            <div className="font-display text-2xl font-bold text-white tabular-nums mt-3">
              {projection.payersPerDay.toLocaleString()}
            </div>
            <span className="text-xs text-slate-500 mt-2">Active buyers/day</span>
          </div>
          <div className="bg-[#111827] border border-white/10 rounded-xl p-5 flex flex-col justify-between">
            <span className="text-xs text-slate-400">Net Daily Robux</span>
            <div className="font-display text-2xl font-bold text-amber-400 tabular-nums mt-3">
              {projection.netAfterMarketplaceFee.toLocaleString()} R$
            </div>
            <span className="text-xs text-slate-500 mt-2">After 30% platform fee</span>
          </div>
          <div className="bg-[#111827] border border-white/10 rounded-xl p-5 flex flex-col justify-between">
            <span className="text-xs text-slate-400">Monthly Net Robux</span>
            <div className="font-display text-2xl font-bold text-cyan-400 tabular-nums mt-3">
              {projection.monthlyNetRobux.toLocaleString()} R$
            </div>
            <span className="text-xs text-slate-500 mt-2">30-day run rate</span>
          </div>
          <div className="bg-[#111827] border border-white/10 rounded-xl p-5 flex flex-col justify-between">
            <span className="text-xs text-slate-400">Est. DevEx Payout</span>
            <div className="font-display text-2xl font-bold text-emerald-400 tabular-nums mt-3">
              ${projection.monthlyDevExUsd.toLocaleString()}
            </div>
            <span className="text-xs text-slate-500 mt-2">$0.0035 / Robux rate</span>
          </div>
        </div>
      </section>

      {/* GamePasses Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Permanent GamePasses (5 Tiers)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified via MarketplaceService:UserOwnsGamePassAsync and unlocked live via PromptGamePassPurchaseFinished.
            </p>
          </div>
        </div>

        <div className="bg-[#111827] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-3 px-4 font-medium">GamePass Name</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Gameplay Benefit</th>
                <th className="py-3 px-4 font-medium text-right">Robux Price</th>
                <th className="py-3 px-4 font-medium text-right">Test in Live City</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {GAME_PASSES.map((gp) => {
                const active = Boolean(ownedPasses[gp.id]);
                return (
                  <tr key={gp.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-4 font-medium text-white whitespace-nowrap">
                      {gp.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      {gp.category}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-md">
                      {gp.benefitSummary}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <input
                        type="number"
                        min={25}
                        max={10000}
                        value={passPrices[gp.id]}
                        onChange={(e) =>
                          setPassPrices((prev) => ({
                            ...prev,
                            [gp.id]: Number(e.target.value) || gp.robuxPrice,
                          }))
                        }
                        className="w-24 text-right bg-[#090D16] border border-white/10 rounded px-2 py-1 font-mono text-amber-400 tabular-nums focus:outline-none focus:border-amber-500"
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => onTogglePassTest(gp.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                        }`}
                      >
                        {active ? 'Active in Sim' : 'Enable Pass'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Developer Products Table */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Repeatable Developer Products (6 Hooks)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Processed idempotently through DataStore receipt logging to prevent duplicate grants or lost Robux transactions.
          </p>
        </div>

        <div className="bg-[#111827] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-3 px-4 font-medium">Product Name</th>
                <th className="py-3 px-4 font-medium">Repeat Rate</th>
                <th className="py-3 px-4 font-medium">Effect</th>
                <th className="py-3 px-4 font-medium text-right">Robux Price</th>
                <th className="py-3 px-4 font-medium text-right">Trigger Effect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {DEV_PRODUCTS.map((dp) => (
                <tr key={dp.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-medium text-white whitespace-nowrap">
                    {dp.name}
                  </td>
                  <td className="py-3.5 px-4 text-cyan-300 text-xs tabular-nums whitespace-nowrap">
                    {Math.round(dp.repeatRatePerPlayer * 100)}% / payer
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 max-w-md">
                    {dp.benefitSummary}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <input
                      type="number"
                      min={15}
                      max={10000}
                      value={productPrices[dp.id]}
                      onChange={(e) =>
                        setProductPrices((prev) => ({
                          ...prev,
                          [dp.id]: Number(e.target.value) || dp.robuxPrice,
                        }))
                      }
                      className="w-24 text-right bg-[#090D16] border border-white/10 rounded px-2 py-1 font-mono text-emerald-400 tabular-nums focus:outline-none focus:border-emerald-500"
                    />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => onTriggerProductTest(dp.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Test Purchase
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
