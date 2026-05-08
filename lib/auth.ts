import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { query } from "./db";
import type { AdminSession, AdminUser } from "./types";

export const ADMIN_COOKIE = "om_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function getAdminByEmail(email: string): Promise<AdminUser | null> {
  const result = await query<AdminUser>(
    "SELECT * FROM admin_users WHERE email = $1",
    [email.toLowerCase()]
  );
  return result.rows[0] ?? null;
}

export async function createAdminUser(input: {
  email: string;
  name: string;
  passwordHash: string;
}): Promise<number> {
  const result = await query<{ id: number }>(
    "INSERT INTO admin_users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id",
    [input.email.toLowerCase(), input.name, input.passwordHash]
  );
  return result.rows[0].id;
}

export async function startSession(adminId: number): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  await query(
    "INSERT INTO admin_sessions (token, admin_id, expires_at) VALUES ($1, $2, $3)",
    [token, adminId, expiresAt]
  );
  return token;
}

export async function endSession(token: string): Promise<void> {
  await query("DELETE FROM admin_sessions WHERE token = $1", [token]);
}

export async function lookupSession(
  token: string
): Promise<{ admin: AdminUser; session: AdminSession } | null> {
  const sessionResult = await query<AdminSession>(
    "SELECT * FROM admin_sessions WHERE token = $1",
    [token]
  );
  const session = sessionResult.rows[0];
  if (!session) return null;
  if (session.expires_at < Date.now()) {
    await query("DELETE FROM admin_sessions WHERE token = $1", [token]);
    return null;
  }
  const adminResult = await query<AdminUser>("SELECT * FROM admin_users WHERE id = $1", [
    session.admin_id,
  ]);
  const admin = adminResult.rows[0];
  if (!admin) return null;
  return { admin, session };
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const store = cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const result = await lookupSession(token);
  return result?.admin ?? null;
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = cookies();
  store.delete(ADMIN_COOKIE);
}
