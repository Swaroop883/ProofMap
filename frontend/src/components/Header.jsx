import React from "react";

const TABS = [
  { id: "background", label: "1. Background" },
  { id: "people", label: "2. People" },
  { id: "review", label: "3. Review Email" },
  { id: "outreach", label: "4. Outreach" },
];

export default function Header({
  activeTab,
  onChangeTab,
  matchCount,
  trackerCount,
  isOffline,
}) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onChangeTab("background")}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="w-7 h-7 rounded-lg bg-stone-900 text-[#FAF9F6] flex items-center justify-center text-sm font-semibold">
            P
          </span>
          <span className="font-semibold tracking-tight text-stone-900 text-base">
            ProofMap
          </span>
        </button>

        <nav className="flex flex-wrap items-center gap-1 bg-stone-200/60 p-1 rounded-xl">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const badge =
              tab.id === "people" && matchCount > 0
                ? matchCount
                : tab.id === "outreach" && trackerCount > 0
                ? trackerCount
                : null;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  active
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <span>{tab.label}</span>
                {badge !== null && (
                  <span className="px-1.5 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px]">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isOffline ? (
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-medium">
              Offline Preview Mode
            </span>
          ) : (
            <span className="hidden md:inline-block text-[11px] text-stone-500">
              Self-test safe mode
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
