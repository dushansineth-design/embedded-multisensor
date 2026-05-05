"use client";

import { BadgeCheck, Cpu } from "lucide-react";

interface NavbarProps {
  isLive: boolean;
  simulationMode: boolean;
  onToggleSimulation: () => void;
  lastUpdatedLabel: string;
}

export default function Navbar({
  isLive,
  simulationMode,
  onToggleSimulation,
  lastUpdatedLabel,
}: NavbarProps) {
  return (
    <header className="card-surface card-hover-glow sticky top-0 z-30 mb-5 flex flex-col gap-4 rounded-xl px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-[#0f172a] p-2 text-[#00d4aa]">
          <Cpu className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-orbitron text-xl font-semibold">SensorNet Dashboard</h1>
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${isLive ? "bg-green-500" : "bg-red-500"}`} />
          <span>{isLive ? "Live" : "Offline"}</span>
        </div>

        <button
          type="button"
          className={`relative h-6 w-11 rounded-full transition ${simulationMode ? "bg-orange-500" : "bg-slate-600"}`}
          onClick={onToggleSimulation}
          aria-label="Toggle simulation mode"
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
              simulationMode ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </button>

        {simulationMode && (
          <div className="flex items-center gap-1 rounded-full bg-orange-600/20 px-3 py-1 text-xs font-semibold text-orange-300">
            <BadgeCheck className="h-3.5 w-3.5" />
            SIMULATION
          </div>
        )}

        <span className="text-slate-300">Last updated: {lastUpdatedLabel}</span>
      </div>
    </header>
  );
}

