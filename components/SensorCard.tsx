"use client";

import { Line } from "react-chartjs-2";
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

type SensorType = "temp" | "dist" | "light";

interface SensorCardProps {
  title: string;
  sensor: SensorType;
  value: number;
  unit: string;
  history: number[];
  label: string;
}

const colors = {
  temp: { card: "temp-glow", line: "rgb(239, 68, 68)", fill: "rgba(239,68,68,0.15)" },
  dist: { card: "dist-glow", line: "rgb(0, 212, 170)", fill: "rgba(0,212,170,0.15)" },
  light: { card: "light-glow", line: "rgb(245, 158, 11)", fill: "rgba(245,158,11,0.15)" },
};

function getStatus(sensor: SensorType, value: number) {
  if (sensor === "temp") {
    if (value < 20) return { text: "Cool", cls: "bg-blue-500/20 text-blue-300" };
    if (value <= 35) return { text: "Normal", cls: "bg-green-500/20 text-green-300" };
    return { text: "High", cls: "bg-red-500/20 text-red-300" };
  }
  if (sensor === "dist") {
    if (value < 10) return { text: "Too Close", cls: "bg-red-500/20 text-red-300" };
    if (value <= 100) return { text: "Normal", cls: "bg-green-500/20 text-green-300" };
    return { text: "Far", cls: "bg-blue-500/20 text-blue-300" };
  }
  if (value < 100) return { text: "Dark", cls: "bg-slate-500/30 text-slate-200" };
  if (value <= 700) return { text: "Moderate", cls: "bg-yellow-500/20 text-yellow-300" };
  return { text: "Bright", cls: "bg-white/30 text-white" };
}

export default function SensorCard({ title, sensor, value, unit, history, label }: SensorCardProps) {
  const status = getStatus(sensor, value);
  const color = colors[sensor];

  return (
    <article className={`card-surface card-hover-glow fade-slide-up rounded-xl p-4 ${color.card}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-orbitron text-sm text-slate-300">{title}</h3>
        <span className={`rounded-full px-2 py-1 text-xs ${status.cls}`}>{status.text}</span>
      </div>
      <div className="font-orbitron text-4xl font-semibold">
        {value}
        <span className="ml-1 text-xl text-slate-300">{unit}</span>
      </div>
      <div className="mt-3 h-16">
        <Line
          data={{
            labels: history.map((_, i) => i + 1),
            datasets: [
              {
                data: history,
                borderColor: color.line,
                backgroundColor: color.fill,
                fill: true,
                tension: 0.3,
                pointRadius: 0,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 300 },
            plugins: { legend: { display: false }, tooltip: { enabled: false } },
            scales: { x: { display: false }, y: { display: false } },
          }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-400">{label}</p>
    </article>
  );
}

