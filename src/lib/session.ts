import { cookies } from "next/headers";
import { SESSION_COOKIE, readSession } from "./auth";

export async function getAdmin() {
  const jar = await cookies();
  return readSession(jar.get(SESSION_COOKIE)?.value);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  };
}
