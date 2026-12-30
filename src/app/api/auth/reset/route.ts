import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const resetSchema = z.object({ email: z.string().email().max(180) });

export async function POST(req: Request) {
  const rl = checkRateLimit(`reset:${getClientIp(req)}`, 8, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  // Generic success response prevents user enumeration
  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a password recovery link has been queued. (In Demo Mode, no outbound email is sent; connect Supabase Auth for live recovery emails.)",
  });
}
