import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import SensorReading from "@/lib/models/SensorReading";
import UartLog from "@/lib/models/UartLog";

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Number(searchParams.get("limit") ?? 50), 200);

    const readings = await SensorReading.find()
      .sort({ createdAt: -1 })
      .limit(Number.isNaN(limit) ? 50 : limit)
      .lean();

    const uartLogs = await UartLog.find().sort({ createdAt: -1 }).limit(120).lean();

    return NextResponse.json({ readings, uartLogs });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch history", details: String(error) }, { status: 500 });
  }
}

