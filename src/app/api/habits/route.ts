import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "../../../lib/auth";
import { connectToDatabase, isMongoConfigured } from "../../../lib/mongodb";
import { normalizeHabit } from "../../../lib/storage";
import { HabitModel, toHabitDto } from "../../../models/Habit";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    await connectToDatabase();
    const docs = await HabitModel.find({ userId: auth.session.userId })
      .sort({ dbCreatedAt: -1 })
      .lean();
    return NextResponse.json({
      habits: docs.map((d) => toHabitDto(d as Record<string, unknown>)),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load habits";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    if (!body || typeof body.id !== "string" || typeof body.name !== "string") {
      return NextResponse.json(
        { error: "Valid habit id and name are required" },
        { status: 400 }
      );
    }

    const normalized = normalizeHabit(body);
    await connectToDatabase();
    const created = await new HabitModel({
      ...normalized,
      userId: auth.session.userId,
    }).save();
    return NextResponse.json(
      { habit: toHabitDto(created.toObject() as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create habit";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

/** Bulk replace habits (used by JSON import & sample data loader) */
export async function PUT(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const incoming = Array.isArray(body?.habits) ? body.habits : [];
    const normalized = incoming
      .filter(
        (h: unknown) =>
          Boolean(h) &&
          typeof h === "object" &&
          typeof (h as { id?: unknown }).id === "string" &&
          typeof (h as { name?: unknown }).name === "string"
      )
      .map((h: Parameters<typeof normalizeHabit>[0]) => normalizeHabit(h));

    await connectToDatabase();
    await HabitModel.deleteMany({ userId: auth.session.userId });
    if (normalized.length > 0) {
      await HabitModel.insertMany(
        normalized.map((h: (typeof normalized)[number]) => ({
          ...h,
          userId: auth.session.userId,
        })),
        { ordered: false }
      );
    }

    return NextResponse.json({ habits: normalized });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to replace habits";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    await connectToDatabase();
    await HabitModel.deleteMany({ userId: auth.session.userId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to clear habits";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
