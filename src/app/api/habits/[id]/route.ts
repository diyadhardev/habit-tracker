import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "../../../../lib/auth";
import { connectToDatabase, isMongoConfigured } from "../../../../lib/mongodb";
import { normalizeHabit } from "../../../../lib/storage";
import { HabitModel, toHabitDto } from "../../../../models/Habit";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    await connectToDatabase();
    const doc = await HabitModel.findOne({
      id,
      userId: auth.session.userId,
    }).lean();
    if (!doc) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }
    return NextResponse.json({
      habit: toHabitDto(doc as Record<string, unknown>),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch habit";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const normalized = normalizeHabit({ ...body, id });

    await connectToDatabase();
    const updated = await HabitModel.findOneAndUpdate(
      { id, userId: auth.session.userId },
      { $set: { ...normalized, userId: auth.session.userId } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return NextResponse.json({
      habit: toHabitDto(updated as Record<string, unknown>),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update habit";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const auth = await requireSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    await connectToDatabase();
    const result = await HabitModel.deleteOne({
      id,
      userId: auth.session.userId,
    });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete habit";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
