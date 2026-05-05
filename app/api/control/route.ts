import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import DeviceState from "@/lib/models/DeviceState";

const allowedDevices = ["bulb1", "bulb2", "fan1", "fan2"] as const;
type DeviceKey = (typeof allowedDevices)[number];

async function getOrCreateState() {
  let state = await DeviceState.findOne().sort({ updatedAt: -1 });
  if (!state) {
    state = await DeviceState.create({});
  }
  return state;
}

export async function GET() {
  try {
    await connectToDatabase();
    const state = await getOrCreateState();

    return NextResponse.json({
      bulb1: state.bulb1,
      bulb2: state.bulb2,
      fan1: state.fan1,
      fan2: state.fan2,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch control state", details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { device, state } = body as { device: DeviceKey; state: boolean };

    if (!allowedDevices.includes(device) || typeof state !== "boolean") {
      return NextResponse.json({ error: "Invalid control payload" }, { status: 400 });
    }

    await connectToDatabase();
    const latest = await getOrCreateState();
    latest[device] = state;
    await latest.save();

    return NextResponse.json({ success: true, device, state });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update control state", details: String(error) }, { status: 500 });
  }
}

