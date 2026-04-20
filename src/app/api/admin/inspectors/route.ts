import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { inspectors } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getAppUrl } from "@/lib/env";
import { clerkClient } from "@clerk/nextjs/server";

const createSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().optional(),
});

const patchSchema = z.object({
  id: z.number().int().positive(),
  active: z.boolean(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const { name, email, phone } = parsed.data;

  // Invite via Clerk; assign 'inspector' role in publicMetadata
  const client = await clerkClient();
  let clerkUserId: string;
  try {
    const invitation = await client.invitations.createInvitation({
      emailAddress: email,
      publicMetadata: { role: "inspector" },
      redirectUrl: `${getAppUrl()}/sign-up`,
    });
    clerkUserId = `pending:${invitation.id}`;
  } catch (err) {
    return NextResponse.json(
      { error: "clerk_failed", message: err instanceof Error ? err.message : "unknown" },
      { status: 502 },
    );
  }

  await db.insert(inspectors).values({ clerkUserId, name, email, phone });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  await db
    .update(inspectors)
    .set({ active: parsed.data.active })
    .where(eq(inspectors.id, parsed.data.id));
  return NextResponse.json({ ok: true });
}
