"use client";

import { useState } from "react";
import { Fan, Lightbulb, Loader2 } from "lucide-react";

interface DeviceState {
  bulb1: boolean;
  bulb2: boolean;
  fan1: boolean;
  fan2: boolean;
}

interface ControlPanelProps {
  state: DeviceState;
  simulationMode: boolean;
  onLocalUpdate: (next: Partial<DeviceState>) => void;
  onApiError: (message: string) => void;
}

const cards = [
  { key: "bulb1", label: "Living Room Light", type: "bulb" },
  { key: "bulb2", label: "Bedroom Light", type: "bulb" },
  { key: "fan1", label: "Living Room Fan", type: "fan" },
  { key: "fan2", label: "Bedroom Fan", type: "fan" },
] as const;

export default function ControlPanel({ state, simulationMode, onLocalUpdate, onApiError }: ControlPanelProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [flashKey, setFlashKey] = useState<string | null>(null);

  const toggleDevice = async (device: keyof DeviceState, nextState: boolean) => {
    if (simulationMode) {
      onLocalUpdate({ [device]: nextState });
      setFlashKey(device);
      setTimeout(() => setFlashKey(null), 500);
      return;
    }

    try {
      setLoading(device);
      const res = await fetch("/api/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device, state: nextState }),
      });
      if (!res.ok) throw new Error("Control update failed");
      onLocalUpdate({ [device]: nextState });
      setFlashKey(device);
      setTimeout(() => setFlashKey(null), 500);
    } catch {
      onApiError("Failed to update device state.");
    } finally {
      setLoading(null);
    }
  };

  const bulkAction = async (nextState: boolean) => {
    setLoading(nextState ? "all-on" : "all-off");
    for (const key of ["bulb1", "bulb2", "fan1", "fan2"] as (keyof DeviceState)[]) {
      await toggleDevice(key, nextState);
    }
    setLoading(null);
  };

  return (
    <section className="card-surface card-hover-glow rounded-xl p-4">
      <h3 className="font-orbitron mb-4 text-lg">Manual Device Control Panel</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {cards.map((card) => {
          const isOn = state[card.key];
          return (
            <article
              key={card.key}
              className={`card-surface rounded-xl p-4 transition ${
                flashKey === card.key ? "border-green-500 shadow-[0_0_18px_rgba(34,197,94,0.45)]" : "border-slate-700"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-semibold">{card.label}</h4>
                <span className={`rounded-full px-2 py-1 text-xs ${isOn ? "bg-green-500/20 text-green-300" : "bg-slate-600 text-slate-300"}`}>
                  {isOn ? "ON" : "OFF"}
                </span>
              </div>

              <div className="mb-4 flex justify-center">
                {card.type === "bulb" ? (
                  <Lightbulb className={`h-16 w-16 ${isOn ? "animate-pulse-glow text-yellow-300" : "text-slate-500"}`} />
                ) : (
                  <Fan className={`h-16 w-16 ${isOn ? "animate-fan-spin text-cyan-300" : "text-slate-500"}`} />
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleDevice(card.key, !isOn)}
                className={`relative h-7 w-14 rounded-full transition ${isOn ? "bg-[#00d4aa]" : "bg-slate-600"}`}
                disabled={loading === card.key}
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-transform duration-300 ${
                    isOn ? "translate-x-7" : "translate-x-0.5"
                  }`}
                />
              </button>
            </article>
          );
        })}
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => bulkAction(true)}
          className="inline-flex items-center gap-2 rounded bg-green-600 px-3 py-2 font-semibold"
          disabled={loading !== null}
        >
          {loading === "all-on" && <Loader2 className="h-4 w-4 animate-spin" />} Turn All ON
        </button>
        <button
          type="button"
          onClick={() => bulkAction(false)}
          className="inline-flex items-center gap-2 rounded bg-red-600 px-3 py-2 font-semibold"
          disabled={loading !== null}
        >
          {loading === "all-off" && <Loader2 className="h-4 w-4 animate-spin" />} Turn All OFF
        </button>
      </div>
    </section>
  );
}

