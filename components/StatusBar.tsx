"use client";

import { RotateCcw } from "lucide-react";

interface StatusBarProps {
  wifi: string;
  ip: string;
  uptime: number;
  dbOk: boolean;
  pollInterval: number;
  onPollIntervalChange: (ms: number) => void;
  onRefreshNow: () => void;
}

function formatUptime(seconds: number) {
  const h = Math.floor(seconds / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function StatusBar({
  wifi,
  ip,
  uptime,
  dbOk,
  pollInterval,
  onPollIntervalChange,
  onRefreshNow,
}: StatusBarProps) {
  return (
    <section className="card-surface card-hover-glow mb-5 flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm">
      <span className="rounded-full bg-slate-700 px-3 py-1">Wi-Fi: {wifi}</span>
      <span className="rounded-full bg-slate-700 px-3 py-1">IP: {ip}</span>
      <span className="rounded-full bg-slate-700 px-3 py-1">Uptime: {formatUptime(uptime)}</span>
      <span className={`rounded-full px-3 py-1 ${dbOk ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}`}>
        DB: MongoDB Atlas {dbOk ? "?" : "?"}
      </span>

      <select
        className="rounded-md border border-slate-600 bg-slate-900 px-2 py-1"
        value={pollInterval}
        onChange={(e) => onPollIntervalChange(Number(e.target.value))}
      >
        {[1000, 2000, 3000, 5000, 10000].map((ms) => (
          <option key={ms} value={ms}>
            {ms / 1000}s
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onRefreshNow}
        className="ml-auto inline-flex items-center gap-2 rounded-md bg-[#00d4aa] px-3 py-1.5 font-semibold text-slate-900"
      >
        <RotateCcw className="h-4 w-4" />
        Refresh Now
      </button>
    </section>
  );
}

