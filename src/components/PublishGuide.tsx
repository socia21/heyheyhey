import React from 'react';
import { Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { downloadRbxlxPlace } from '../utils/rbxlxExporter';

export const PublishGuide: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Download and Open the .rbxlx Place File',
      detail:
        'Click Export .rbxlx Place to save IroncrownMetro.rbxlx. Double-click the file (or open via File → Open from File in Roblox Studio). Every folder, RemoteEvent, ServerScript, ModuleScript, LocalScript, and Lighting preset is already wired inside Explorer.',
    },
    {
      num: '02',
      title: 'Enable Studio API Services for DataStore Persistence',
      detail:
        'In Roblox Studio, go to Home → Game Settings → Security and toggle ON "Enable Studio Access to API Services". This allows DataManager.server.luau and MonetizationService.server.luau to save player cash, properties, convoy upgrades, and receipt logs.',
    },
    {
      num: '03',
      title: 'Publish Experience & Bind Real GamePass / Product IDs',
      detail:
        'Choose File → Publish to Roblox to register your Experience ID. Then open Creator Dashboard → Monetization → Passes & Developer Products to create your 5 GamePasses and 6 Developer Products, and paste their numeric IDs into ReplicatedStorage.Modules.SharedConfig.',
    },
    {
      num: '04',
      title: 'Playtest Driveable Convoys, Guns, Bases & Living City',
      detail:
        'Press F5 (Play) to spawn inside your Personal Command Base courtyard inside the 2200x2200 stud metropolis with Future Lighting, Atmosphere, Bloom, SunRays, and DepthOfField. Upgrade your Personal Base Lv 1–5, switch spawns between your Personal Base and 3 Fortified Faction HQs, drive 11 hyper-detailed vehicles across 5 categories along expressways and roundabouts, walk inside all 12 buildings Lv 1–5, and equip 6 detailed firearms.',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-8 border-b border-white/10">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight text-balance">
              Publish Ironcrown Metro to Roblox Studio
            </h1>
            <p className="text-base text-slate-300 mt-3 max-w-2xl leading-relaxed">
              Your complete 2200x2200 Roblox metropolis featuring an upgradeable Personal Command Base (Lv 1–5), 3 fortified Faction Bases with dedicated spawns, elevated expressways, 3 grand roundabouts, animated pedestrians and traffic, 11 hyper-detailed vehicles across 5 categories, 6 multi-part firearms, 12 walk-in buildings, DataStore persistence, and Robux monetization in one .rbxlx file.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => downloadRbxlxPlace()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Download IroncrownMetro.rbxlx
            </button>
            <span className="text-xs text-slate-400">
              Native Roblox XML Place · Includes all 10 Luau scripts + 19 Remotes + Fortified Bases & Living City
            </span>
          </div>
        </div>

        {/* Storefront Asset Preview */}
        <div className="lg:col-span-5 grid grid-cols-12 gap-4 items-stretch">
          <div className="col-span-8 rounded-xl overflow-hidden border border-white/10 bg-[#111827] relative min-h-[190px]">
            <img
              src="/src/assets/images/ironcrown_game_thumbnail_1796560010473.jpg"
              alt="Ironcrown Metro 16:9 Roblox Game Thumbnail"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex items-end p-3">
              <div className="text-xs text-slate-200 font-medium">
                16:9 Experience Thumbnail · Ready for Creator Hub
              </div>
            </div>
          </div>
          <div className="col-span-4 rounded-xl overflow-hidden border border-white/10 bg-[#111827] relative min-h-[190px]">
            <img
              src="/src/assets/images/ironcrown_game_icon_1796560010069.jpg"
              alt="Ironcrown Metro 1:1 Roblox Game Icon"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex items-end p-3">
              <div className="text-xs text-slate-200 font-medium">
                1:1 Game Icon
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step-by-Step Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {steps.map((step) => (
          <div
            key={step.num}
            className="bg-[#111827] border border-white/10 rounded-xl p-6 space-y-2.5"
          >
            <div className="font-mono text-xs text-amber-400 font-semibold">
              Step {step.num}
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              {step.title}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">{step.detail}</p>
          </div>
        ))}
      </div>

      {/* Studio Viewport Troubleshooting */}
      <div className="bg-[#111827] border border-amber-500/25 rounded-xl p-6 space-y-2">
        <h3 className="font-display text-base font-semibold text-amber-400">
          If Roblox Studio Shows a Grey Viewport
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          First make sure you downloaded the latest IroncrownMetro.rbxlx file above. If Roblox Studio still shows all UI panels with a solid grey 3D area, open <span className="text-white font-medium">View → Reset Layout</span> (or press <span className="text-white font-medium">F11</span> twice), or open <span className="text-white font-medium">File → Studio Settings → Rendering → Graphics Mode</span> and switch from Automatic to <span className="text-white font-medium">Direct3D11</span> (or OpenGL) and restart Studio. In Explorer, double-click <span className="text-white font-medium">Workspace → MetroSpawn</span> and press <span className="text-white font-medium">F</span> to snap the camera directly onto the city.
        </p>
      </div>

      {/* Checklist Summary */}
      <div className="bg-[#111827] border border-white/10 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Production Security & Anti-Exploit Checklist
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              All currency deductions, property ownership, convoy cooldowns, and MarketplaceService receipts execute strictly server-side. Clients only send intent signals via RemoteEvents.
            </p>
          </div>
        </div>
        <a
          href="https://create.roblox.com/docs/production/monetization/developer-products"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 whitespace-nowrap shrink-0"
        >
          Roblox Monetization Docs
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
