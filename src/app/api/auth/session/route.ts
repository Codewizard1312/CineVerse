import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const activeProfile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const profiles = session.isAuthenticated
    ? store.profiles.filter((p) => p.accountId === session.userId)
    : store.profiles.filter((p) => p.accountId === "acc-demo-user");

  return NextResponse.json({
    session: { ...session, activeProfileId: activeProfile.id },
    activeProfile,
    profiles,
    mode: session.mode,
  });
}
