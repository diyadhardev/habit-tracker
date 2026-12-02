import { NextResponse } from "next/server";
import { connectToDatabase, isMongoConfigured } from "../../../lib/mongodb";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        message: "MONGODB_URI not configured. Using local browser storage.",
      },
      { status: 200 }
    );
  }

  try {
    const conn = await connectToDatabase();
    return NextResponse.json({
      configured: true,
      connected: conn.connection.readyState === 1,
      database: conn.connection.name,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Database connection failed";
    return NextResponse.json(
      { configured: true, connected: false, error: message },
      { status: 503 }
    );
  }
}
