import { connectToDatabase } from "@/lib/mongodb";
import SensorReading from "@/lib/models/SensorReading";

export async function GET() {
  try {
    await connectToDatabase();
    const readings = await SensorReading.find().sort({ createdAt: -1 }).lean();

    const csvHeader = "Timestamp,Temperature(C),Distance(cm),Light";
    const rows = readings.map((item) => {
      const createdAt = new Date(item.createdAt).toISOString();
      return `${createdAt},${item.temp},${item.dist},${item.light}`;
    });

    const csv = [csvHeader, ...rows].join("\n");

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=\"sensor_data.csv\"",
      },
    });
  } catch {
    return new Response("Failed to export CSV", { status: 500 });
  }
}

