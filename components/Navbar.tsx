"use client";

import { BadgeCheck, Cpu } from "lucide-react";

interface NavbarProps {
  isLive: boolean;
  lastUpdatedLabel: string;
}

export default function Navbar({
  isLive,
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



        <span className="text-slate-300">Last updated: {lastUpdatedLabel}</span>
      </div>
    </header>
  );
}

