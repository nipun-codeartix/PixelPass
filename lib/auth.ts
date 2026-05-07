import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { db } from "./db";
import type { AdminSession, AdminUser } from "./types";

export const ADMIN_COOKIE = "om_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function getAdminByEmail(email: string): AdminUser | null {
  return (db.prepare("SELECT * FROM admin_users WHERE email = ?").get(email.toLowerCase()) as AdminUser) ?? null;
}

export function createAdminUser(input: { email: string; name: string; passwordHash: string }): number {
  const result = db
    .prepare("INSERT INTO admin_users (email, name, password_hash) VALUES (?, ?, ?)")
    .run(input.email.toLowerCase(), input.name, input.passwordHash);
  return Number(result.lastInsertRowid);
}

export function startSession(adminId: number): string {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare("INSERT INTO admin_sessions (token, admin_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    adminId,
    expiresAt
  );
  return token;
}

export function endSession(token: string): void {
  db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(token);
}

export function lookupSession(token: string): { admin: AdminUser; session: AdminSession } | null {
  const session = db.prepare("SELECT * FROM admin_sessions WHERE token = ?").get(token) as AdminSession | undefined;
  if (!session) return null;
  if (session.expires_at < Date.now()) {
    db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(token);
    return null;
  }
  const admin = db.prepare("SELECT * FROM admin_users WHERE id = ?").get(session.admin_id) as AdminUser | undefined;
  if (!admin) return null;
  return { admin, session };
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const store = cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const result = lookupSession(token);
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
