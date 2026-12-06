import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen, Search } from 'lucide-react';
import { ROBLOX_SCRIPTS, RobloxScriptFile } from '../data/robloxScripts';
import { downloadRbxlxPlace, downloadSingleLuau } from '../utils/rbxlxExporter';

export const LuauExplorer: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ROBLOX_SCRIPTS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredScripts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ROBLOX_SCRIPTS;
    return ROBLOX_SCRIPTS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.servicePath.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeScript: RobloxScriptFile =
    ROBLOX_SCRIPTS.find((s) => s.id === selectedId) ?? ROBLOX_SCRIPTS[0];

  const categories: Array<RobloxScriptFile['category']> = [
    'ReplicatedStorage',
    'ServerScriptService',
    'StarterPlayerScripts',
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeScript.source);
      setCopiedId(activeScript.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const lines = useMemo(() => activeScript.source.split('\n'), [activeScript.source]);

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">
            Roblox Studio Luau Codebase
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Complete server-authoritative architecture across ReplicatedStorage, ServerScriptService, and StarterPlayerScripts. Export as a single .rbxlx place file or copy individual scripts.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => downloadRbxlxPlace()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Full .rbxlx Place
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Explorer Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-[#111827] border border-white/10 rounded-xl p-4 flex flex-col gap-4 h-fit">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter scripts or services..."
              className="w-full bg-[#090D16] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          <div className="space-y-5">
            {categories.map((cat) => {
              const items = filteredScripts.filter((s) => s.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2 px-1">
                    <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span>{cat}</span>
                  </div>
                  <div className="space-y-1">
                    {items.map((script) => {
                      const isActive = script.id === activeScript.id;
                      return (
                        <button
                          key={script.id}
                          onClick={() => setSelectedId(script.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-start gap-2.5 cursor-pointer ${
                            isActive
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'text-slate-300 hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <FileCode2 className="w-4 h-4 mt-0.5 shrink-0 text-cyan-400" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{script.name}</div>
                            <div className="text-xs text-slate-500 truncate">
                              {script.robloxClass} · {script.source.split('\n').length} lines
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {filteredScripts.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-500">
                No scripts match &ldquo;{searchQuery}&rdquo;.
                <button
                  onClick={() => setSearchQuery('')}
                  className="block mx-auto mt-2 text-amber-400 hover:underline cursor-pointer"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Code Viewer */}
        <section className="lg:col-span-8 xl:col-span-9 bg-[#0D1320] border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 bg-[#111827] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>{activeScript.servicePath}</span>
                <span aria-hidden="true">·</span>
                <span>{activeScript.robloxClass}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{lines.length} lines</span>
              </div>
              <p className="text-sm text-slate-200 mt-1">{activeScript.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === activeScript.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Script
                  </>
                )}
              </button>
              <button
                onClick={() => downloadSingleLuau(activeScript)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-medium text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save .luau
              </button>
            </div>
          </div>

          <div className="overflow-auto max-h-[680px] p-4 font-mono text-[13px] leading-6">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-white/[0.03]">
                    <td className="select-none pr-4 text-right text-slate-600 tabular-nums w-10 align-top">
                      {i + 1}
                    </td>
                    <td className="text-slate-200 whitespace-pre">{line}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
