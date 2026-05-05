"use client";

import { useMemo, useState } from "react";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { format } from "date-fns";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

interface Reading {
  _id: string;
  temp: number;
  dist: number;
  light: number;
  createdAt: string;
}

interface RealtimeChartProps {
  readings: Reading[];
}

const normalize = (arr: number[]) => {
  const max = Math.max(...arr, 1);
  return arr.map((v) => (v / max) * 100);
};

export default function RealtimeChart({ readings }: RealtimeChartProps) {
  const [show, setShow] = useState({ temp: true, dist: true, light: true });

  const last30 = useMemo(() => [...readings].slice(0, 30).reverse(), [readings]);
  const labels = last30.map((r) => format(new Date(r.createdAt), "HH:mm:ss"));

  const temps = normalize(last30.map((r) => r.temp));
  const dists = normalize(last30.map((r) => r.dist));
  const lights = normalize(last30.map((r) => r.light));
  const datasets = [];
  if (show.temp) {
    datasets.push({
      label: "Temperature",
      data: temps,
      borderColor: "rgb(239,68,68)",
      backgroundColor: "rgba(239,68,68,0.15)",
      tension: 0.35,
      pointRadius: 1.5,
    });
  }
  if (show.dist) {
    datasets.push({
      label: "Distance",
      data: dists,
      borderColor: "rgb(20,184,166)",
      backgroundColor: "rgba(20,184,166,0.15)",
      tension: 0.35,
      pointRadius: 1.5,
    });
  }
  if (show.light) {
    datasets.push({
      label: "Light",
      data: lights,
      borderColor: "rgb(245,158,11)",
      backgroundColor: "rgba(245,158,11,0.15)",
      tension: 0.35,
      pointRadius: 1.5,
    });
  }

  return (
    <section className="card-surface card-hover-glow rounded-xl p-4">
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setShow((p) => ({ ...p, temp: !p.temp }))} className="rounded bg-red-500/20 px-2 py-1 text-xs">
          Temperature
        </button>
        <button type="button" onClick={() => setShow((p) => ({ ...p, dist: !p.dist }))} className="rounded bg-teal-500/20 px-2 py-1 text-xs">
          Distance
        </button>
        <button type="button" onClick={() => setShow((p) => ({ ...p, light: !p.light }))} className="rounded bg-amber-500/20 px-2 py-1 text-xs">
          Light
        </button>
      </div>

      <div className="h-[320px]">
        <Line
          data={{
            labels,
            datasets,
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 300 },
            plugins: { legend: { labels: { color: "#cbd5e1" } } },
            scales: {
              x: { ticks: { color: "#64748b", maxTicksLimit: 8 } },
              y: {
                min: 0,
                max: 100,
                ticks: {
                  color: "#64748b",
                  callback: (value) => `${value}%`,
                },
              },
            },
          }}
        />
      </div>
    </section>
  );
}

