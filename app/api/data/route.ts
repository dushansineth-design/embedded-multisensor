import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import SensorReading from "@/lib/models/SensorReading";
import DeviceState from "@/lib/models/DeviceState";
import UartLog from "@/lib/models/UartLog";

function parseRaw(raw: string) {
  return raw
    .split("|")
    .map((item) => item.trim())
    .map((entry) => {
      const [type, value] = entry.split(":");
      const num = Number(value);
      if (!["TEMP", "DIST", "LIGHT"].includes(type) || Number.isNaN(num)) return null;
      return { raw: entry, type, value: num };
    })
    .filter(Boolean);
}

export async function GET() {
  try {
    await connectToDatabase();

    const latest = await SensorReading.findOne().sort({ createdAt: -1 }).lean();
    const device = await DeviceState.findOne().sort({ updatedAt: -1 }).lean();

    if (!latest) {
      return NextResponse.json(
        {
          temp: 0,
          dist: 0,
          light: 0,
          bulb1: false,
          bulb2: false,
          fan1: false,
          fan2: false,
          uptime: 0,
          ip: "192.168.1.105",
          wifi: "HomeNetwork",
          updatedAt: null,
        },
        { status: 200 }
      );
    }

    const first = await SensorReading.findOne().sort({ createdAt: 1 }).lean();
    const uptime = first ? Math.floor((Date.now() - new Date(first.createdAt).getTime()) / 1000) : 0;

    return NextResponse.json({
      temp: latest.temp,
      dist: latest.dist,
      light: latest.light,
      bulb1: device?.bulb1 ?? false,
      bulb2: device?.bulb2 ?? false,
      fan1: device?.fan1 ?? false,
      fan2: device?.fan2 ?? false,
      uptime,
      ip: "192.168.1.105",
      wifi: "HomeNetwork",
      updatedAt: latest.createdAt,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch latest data", details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { temp, dist, light, raw } = body;

    if ([temp, dist, light].some((value) => typeof value !== "number")) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    await connectToDatabase();

    await SensorReading.create({ temp, dist, light });

    if (typeof raw === "string" && raw.length > 0) {
      const parsed = parseRaw(raw);
      if (parsed.length > 0) {
        await UartLog.insertMany(parsed);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("--- POST /api/data ERROR ---");
    console.error(error);
    return NextResponse.json({ error: "Failed to save reading", details: String(error) }, { status: 500 });
  }
}

