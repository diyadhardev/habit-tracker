import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "diya_session";
export const SESSION_DAYS = 7;

export type SessionPayload = {
  userId: string;
  email: string;
  expiresAt: string;
};

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET is missing or too short. Add a 16+ character secret to .env.local."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function encryptSession(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    expiresAt: payload.expiresAt,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecretKey());
}

export async function decryptSession(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    const userId = typeof payload.userId === "string" ? payload.userId : null;
    const email = typeof payload.email === "string" ? payload.email : null;
    const expiresAt =
      typeof payload.expiresAt === "string" ? payload.expiresAt : null;
    if (!userId || !email || !expiresAt) return null;
    if (new Date(expiresAt).getTime() < Date.now()) return null;
    return { userId, email, expiresAt };
  } catch {
    return null;
  }
}
