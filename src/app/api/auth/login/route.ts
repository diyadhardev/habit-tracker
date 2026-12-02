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

    if (!email || !password) {
      return NextResponse.json(
        { error: "Valid email and password are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await UserModel.findOne({ email })
      .select("+passwordHash")
      .exec();

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    await createSession(String(user._id), email);
    return NextResponse.json({ user: toPublicUser(user) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to log in";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
