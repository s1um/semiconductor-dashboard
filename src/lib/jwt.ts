import { SignJWT, jwtVerify } from "jose";

// 6회차 · 출입증(JWT) 만들기와 확인하기

export type Role = "ADMIN" | "OPERATOR";
export type Session = { userId: number; email: string; role: Role };

export const SESSION_COOKIE = "session";
export const SESSION_SECONDS = 60 * 60 * 8; // 8시간

function getKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET이 없거나 너무 짧아요. .env에 32자 이상으로 넣어 주세요.");
  }
  return new TextEncoder().encode(secret);
}

export function signSession({ userId, email, role }: Session) {
  return new SignJWT({ email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(getKey());
}

/** 위조되었거나 만료된 출입증이면 null */
export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  const key = getKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return {
      userId: Number(payload.sub),
      email: String(payload.email),
      role: payload.role === "ADMIN" ? "ADMIN" : "OPERATOR",
    };
  } catch {
    return null;
  }
}
