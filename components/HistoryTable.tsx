"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { format } from "date-fns";

interface Reading {
  _id: string;
  temp: number;
  dist: number;
  light: number;
  createdAt: string;
}

interface HistoryTableProps {
  readings: Reading[];
}

type SortKey = "createdAt" | "temp" | "dist" | "light";

export default function HistoryTable({ readings }: HistoryTableProps) {
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");

  const sorted = useMemo(() => {
    const cloned = [...readings];
    cloned.sort((a, b) => {
      const av = sortKey === "createdAt" ? new Date(a.createdAt).getTime() : a[sortKey];
      const bv = sortKey === "createdAt" ? new Date(b.createdAt).getTime() : b[sortKey];
      return direction === "asc" ? Number(av) - Number(bv) : Number(bv) - Number(av);
    });
    return cloned;
  }, [direction, readings, sortKey]);

  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const data = sorted.slice((page - 1) * perPage, page * perPage);

  const onSort = (key: SortKey) => {
    if (sortKey === key) {
      setDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setDirection("desc");
  };

  return (
    <section className="card-surface card-hover-glow rounded-xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-orbitron text-lg">Historical Data</h3>
        <a href="/api/export" className="inline-flex items-center gap-2 rounded-md bg-slate-700 px-3 py-1.5 text-sm">
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="py-2">#</th>
              <th className="cursor-pointer py-2" onClick={() => onSort("createdAt")}>Timestamp</th>
              <th className="cursor-pointer py-2" onClick={() => onSort("temp")}>Temp (°C)</th>
              <th className="cursor-pointer py-2" onClick={() => onSort("dist")}>Distance (cm)</th>
              <th className="cursor-pointer py-2" onClick={() => onSort("light")}>Light</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={row._id} className={idx % 2 === 0 ? "bg-slate-900/70" : "bg-slate-800/45"}>
                <td className="px-2 py-2">{(page - 1) * perPage + idx + 1}</td>
                <td className="px-2 py-2">{format(new Date(row.createdAt), "yyyy-MM-dd HH:mm:ss")}</td>
                <td className="px-2 py-2">{row.temp}</td>
                <td className="px-2 py-2">{row.dist}</td>
                <td className="px-2 py-2">{row.light}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          className="rounded bg-slate-700 px-3 py-1 disabled:opacity-40"
          disabled={page === 1}
        >
          Prev
        </button>
        <span className="text-xs text-slate-400">
          Page {page}/{totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          className="rounded bg-slate-700 px-3 py-1 disabled:opacity-40"
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    </section>
  );
}

