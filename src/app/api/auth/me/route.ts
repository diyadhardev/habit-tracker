import { NextResponse } from "next/server";
import { connectToDatabase, isMongoConfigured } from "../../../../lib/mongodb";
import { getSession } from "../../../../lib/session";
import { toPublicUser, UserModel } from "../../../../models/User";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    await connectToDatabase();
    const user = await UserModel.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json({
      user: toPublicUser(user as { _id: typeof user._id; email: string }),
    });
  } catch {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
