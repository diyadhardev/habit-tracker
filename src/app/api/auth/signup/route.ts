import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { normalizeEmail, validatePassword } from "../../../../lib/auth";
import { connectToDatabase, isMongoConfigured } from "../../../../lib/mongodb";
import { createSession } from "../../../../lib/session";
import { toPublicUser, UserModel } from "../../../../models/User";

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI not configured", code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const email = normalizeEmail(body?.email);
    const password = validatePassword(body?.password);

    if (!email) {
      return NextResponse.json(
        { error: "A valid email is required" },
        { status: 400 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { error: "Password must be 8–128 characters" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await UserModel.create({ email, passwordHash });
    await createSession(String(user._id), email);

    return NextResponse.json(
      { user: toPublicUser(user) },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create account";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
