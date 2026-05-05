"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { format } from "date-fns";

interface UartEntry {
  _id?: string;
  raw: string;
  type: "TEMP" | "DIST" | "LIGHT";
  value: number;
  createdAt: string;
}

interface UartLogProps {
  logs: UartEntry[];
}

export default function UartLog({ logs }: UartLogProps) {
  const [clearedAt, setClearedAt] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const visibleLogs = useMemo(
    () => (clearedAt ? logs.filter((log) => new Date(log.createdAt).getTime() > new Date(clearedAt).getTime()) : logs),
    [clearedAt, logs]
  );

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [visibleLogs]);

  const colorClass = (type: UartEntry["type"]) => {
    if (type === "TEMP") return "text-rose-300";
    if (type === "DIST") return "text-teal-300";
    return "text-amber-300";
  };

  return (
    <section className="card-surface card-hover-glow rounded-xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-orbitron text-lg">UART Message Log</h3>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-700 px-2 py-1 text-xs">{visibleLogs.length} msgs</span>
          <button
            type="button"
            onClick={() => setClearedAt(new Date().toISOString())}
            className="inline-flex items-center gap-1 rounded bg-slate-700 px-2 py-1 text-xs"
          >
            <Eraser className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="scrollbar-thin max-h-[220px] overflow-y-auto rounded-md bg-slate-950 p-3 font-mono text-sm"
      >
        {visibleLogs.map((log, idx) => (
          <p key={log._id ?? `${log.createdAt}-${idx}`} className={`${colorClass(log.type)} mb-1`}>
            [{format(new Date(log.createdAt), "HH:mm:ss")}] {log.type}:{log.value}
          </p>
        ))}
      </div>
    </section>
  );
}

