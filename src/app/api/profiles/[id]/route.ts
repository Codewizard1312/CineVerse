import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { profileUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getServerSession();
  const ownerId = session.isAuthenticated ? session.userId : "acc-demo-user";
  const store = getStore();
  const idx = store.profiles.findIndex((p) => p.id === id);
  if (idx === -1) return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  if (store.profiles[idx].accountId !== ownerId && session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: you do not own this profile." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });

  const next = {
    ...store.profiles[idx],
    ...parsed.data,
    avatarInitial: parsed.data.displayName ? parsed.data.displayName[0].toUpperCase() : store.profiles[idx].avatarInitial,
    maturityLimit: parsed.data.isKids ? "G" as const : (parsed.data.maturityLimit ?? store.profiles[idx].maturityLimit),
  };
  store.profiles[idx] = next;
  return NextResponse.json({ profile: next });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = await getServerSession();
  const ownerId = session.isAuthenticated ? session.userId : "acc-demo-user";
  const store = getStore();
  const target = store.profiles.find((p) => p.id === id);
  if (!target) return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  if (target.accountId !== ownerId && session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const owned = store.profiles.filter((p) => p.accountId === ownerId);
  if (owned.length <= 1) {
    return NextResponse.json({ error: "At least one profile must remain on your account." }, { status: 400 });
  }
  store.profiles = store.profiles.filter((p) => p.id !== id);
  return NextResponse.json({ ok: true });
}
