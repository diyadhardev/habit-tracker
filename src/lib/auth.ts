import { NextResponse } from "next/server";
import { getSession, type SessionPayload } from "./session";

export type AuthResult =
  | { ok: true; session: SessionPayload }
  | { ok: false; response: NextResponse };

/** Require a valid session for API route handlers. */
export async function requireSession(): Promise<AuthResult> {
  try {
    const session = await getSession();
    if (!session) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Authentication required", code: "UNAUTHORIZED" },
          { status: 401 }
        ),
      };
    }
    return { ok: true, session };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Session configuration error";
    return {
      ok: false,
      response: NextResponse.json(
        { error: message, code: "SESSION_MISCONFIGURED" },
        { status: 503 }
      ),
    };
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

export function validatePassword(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  if (raw.length < 8 || raw.length > 128) return null;
  return raw;
}
