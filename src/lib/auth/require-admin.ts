import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";

export async function requireAdmin() {
  const session = await getServerSession();
  if (!session.isAuthenticated) {
    return { ok: false as const, response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  }
  if (session.role !== "admin") {
    return { ok: false as const, response: NextResponse.json({ error: "Forbidden: administrator privileges required." }, { status: 403 }) };
  }
  return { ok: true as const, session };
}
