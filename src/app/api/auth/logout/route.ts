import { NextResponse } from "next/server";
import { deleteSession } from "../../../../lib/session";

export async function POST() {
  try {
    await deleteSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to log out";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
