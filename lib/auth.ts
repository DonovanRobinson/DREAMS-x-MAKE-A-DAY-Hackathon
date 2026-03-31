import jwt from "jsonwebtoken";

const SECRET = process.env.NEXTAUTH_SECRET || "fallback-secret-change-me";

export function signToken(payload: { adminId: string; email: string; role: string }): string {
  return jwt.sign(payload, SECRET, { expiresIn: "24h" });
}

export function verifyToken(token: string): { adminId: string; email: string; role: string } | null {
  try {
    return jwt.verify(token, SECRET) as { adminId: string; email: string; role: string };
  } catch {
    return null;
  }
}
