"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { formatDistanceToNowStrict } from "date-fns";
import Navbar from "@/components/Navbar";
import SensorCard from "@/components/SensorCard";
import ControlPanel from "@/components/ControlPanel";
import UartLog from "@/components/UartLog";
import StatusBar from "@/components/StatusBar";
import HistoryTable from "@/components/HistoryTable";

const RealtimeChart = dynamic(() => import("@/components/RealtimeChart"), { ssr: false });

type DeviceState = { bulb1: boolean; bulb2: boolean; fan1: boolean; fan2: boolean };
type Reading = { _id: string; temp: number; dist: number; light: number; createdAt: string };
type UartEntry = { _id?: string; raw: string; type: "TEMP" | "DIST" | "LIGHT"; value: number; createdAt: string };

const initialDevices: DeviceState = { bulb1: false, bulb2: false, fan1: false, fan2: false };

export default function HomePage() {
  const [simulationMode, setSimulationMode] = useState(process.env.NEXT_PUBLIC_SIMULATION_MODE === "true");
  const [pollInterval, setPollInterval] = useState(Number(process.env.NEXT_PUBLIC_POLL_INTERVAL ?? 3000));

  const [reading, setReading] = useState({ temp: 0, dist: 0, light: 0, updatedAt: null as string | null });
  const [devices, setDevices] = useState<DeviceState>(initialDevices);
  const [history, setHistory] = useState<Reading[]>([]);
  const [uartLogs, setUartLogs] = useState<UartEntry[]>([]);
  const [wifi, setWifi] = useState("HomeNetwork");
  const [ip, setIp] = useState("192.168.1.105");
  const [uptime, setUptime] = useState(0);
  const [dbOk, setDbOk] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [clockNow, setClockNow] = useState(() => Date.now());

  const showError = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const generateFake = useCallback(() => {
    setReading((prev) => {
      const temp = Number(Math.max(20, Math.min(38, (prev.temp || 27) + (Math.random() - 0.5))).toFixed(1));
      const dist = Math.floor(15 + Math.random() * 75);
      const light = Math.max(50, Math.min(900, Math.floor((prev.light || 400) + (Math.random() * 40 - 20))));
      const now = new Date().toISOString();

      const entry = { _id: now, temp, dist, light, createdAt: now };
      setHistory((h) => [entry, ...h].slice(0, 50));
      const fakeLogs: UartEntry[] = [
        { raw: `TEMP:${temp}`, type: "TEMP", value: temp, createdAt: now },
        { raw: `DIST:${dist}`, type: "DIST", value: dist, createdAt: now },
        { raw: `LIGHT:${light}`, type: "LIGHT", value: light, createdAt: now },
      ];
      setUartLogs((l) => [...l, ...fakeLogs].slice(-120));
      return { temp, dist, light, updatedAt: now };
    });
  }, []);

  const fetchData = useCallback(async () => {
    if (simulationMode) {
      generateFake();
      return;
    }

    try {
      const [latestRes, historyRes, controlRes] = await Promise.all([
        fetch("/api/data", { cache: "no-store" }),
        fetch(`/api/history?limit=50`, { cache: "no-store" }),
        fetch("/api/control", { cache: "no-store" }),
      ]);

      if (!latestRes.ok || !historyRes.ok || !controlRes.ok) throw new Error("API fetch failed");

      const latest = await latestRes.json();
      const historyData = await historyRes.json();
      const controlData = await controlRes.json();

      setReading({
        temp: latest.temp ?? 0,
        dist: latest.dist ?? 0,
        light: latest.light ?? 0,
        updatedAt: latest.updatedAt,
      });
      setDevices({
        bulb1: controlData.bulb1 ?? latest.bulb1 ?? false,
        bulb2: controlData.bulb2 ?? latest.bulb2 ?? false,
        fan1: controlData.fan1 ?? latest.fan1 ?? false,
        fan2: controlData.fan2 ?? latest.fan2 ?? false,
      });

      setHistory(historyData.readings ?? []);
      setUartLogs((historyData.uartLogs ?? []).reverse());
      setUptime(latest.uptime ?? 0);
      setWifi(latest.wifi ?? "HomeNetwork");
      setIp(latest.ip ?? "192.168.1.105");
      setDbOk(true);
    } catch {
      setDbOk(false);
      showError("Failed to fetch live data. Check API connectivity.");
    }
  }, [generateFake, simulationMode]);

  useEffect(() => {
    const immediate = setTimeout(() => {
      fetchData();
    }, 0);
    const timer = setInterval(fetchData, pollInterval);
    return () => {
      clearTimeout(immediate);
      clearInterval(timer);
    };
  }, [fetchData, pollInterval]);

  useEffect(() => {
    const timer = setInterval(() => {
      setUptime((u) => u + 1);
      setClockNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const lastUpdatedLabel = useMemo(() => {
    if (!reading.updatedAt) return "--";
    return `${formatDistanceToNowStrict(new Date(reading.updatedAt))} ago`;
  }, [reading.updatedAt]);

  const isLive = reading.updatedAt ? clockNow - new Date(reading.updatedAt).getTime() < 10000 : false;

  const tempHistory = history.slice(0, 10).map((r) => r.temp).reverse();
  const distHistory = history.slice(0, 10).map((r) => r.dist).reverse();
  const lightHistory = history.slice(0, 10).map((r) => r.light).reverse();

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-3 py-4 lg:px-5">
      <Navbar
        isLive={isLive}
        simulationMode={simulationMode}
        onToggleSimulation={() => setSimulationMode((prev) => !prev)}
        lastUpdatedLabel={lastUpdatedLabel}
      />

      <StatusBar
        wifi={wifi}
        ip={ip}
        uptime={uptime}
        dbOk={dbOk}
        pollInterval={pollInterval}
        onPollIntervalChange={setPollInterval}
        onRefreshNow={fetchData}
      />

      <section className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SensorCard title="Temperature" sensor="temp" value={reading.temp} unit="°C" history={tempHistory} label="DHT11 / LM35" />
        <SensorCard title="Distance" sensor="dist" value={reading.dist} unit="cm" history={distHistory} label="HC-SR04 Ultrasonic" />
        <SensorCard title="Light" sensor="light" value={reading.light} unit="" history={lightHistory} label="LDR Sensor" />
      </section>

      <section className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RealtimeChart readings={history} />
        </div>
        <UartLog logs={uartLogs} />
      </section>

      <section className="mb-5">
        <ControlPanel
          state={devices}
          simulationMode={simulationMode}
          onLocalUpdate={(next) => setDevices((prev) => ({ ...prev, ...next }))}
          onApiError={showError}
        />
      </section>

      <HistoryTable readings={history} />

      {toast && (
        <div className="fixed bottom-4 right-4 rounded-md bg-red-600 px-4 py-3 text-sm text-white shadow-lg">{toast}</div>
      )}
    </main>
  );
}

