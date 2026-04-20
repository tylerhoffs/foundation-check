import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { availability } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { requireInspector } from "@/lib/auth";

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hour: z.number().int().min(0).max(23),
  available: z.boolean(),
});

export async function POST(req: NextRequest) {
  let inspector;
  try {
    ({ inspector } = await requireInspector());
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  const { date, hour, available: avail } = parsed.data;

  // For default-available hours (9..16), only insert if user opts OUT (avail=false).
  // If they're toggling back ON, just delete the override row.
  const isDefault = hour >= 9 && hour < 17;

  if (isDefault && avail) {
    await db
      .delete(availability)
      .where(
        and(
          eq(availability.inspectorId, inspector.id),
          eq(availability.date, date),
          eq(availability.hour, hour),
        ),
      );
    return NextResponse.json({ ok: true });
  }

  // Upsert override
  const [existing] = await db
    .select()
    .from(availability)
    .where(
      and(
        eq(availability.inspectorId, inspector.id),
        eq(availability.date, date),
        eq(availability.hour, hour),
      ),
    )
    .limit(1);

  if (existing) {
    await db.update(availability).set({ available: avail }).where(eq(availability.id, existing.id));
  } else {
    await db.insert(availability).values({
      inspectorId: inspector.id,
      date,
      hour,
      available: avail,
    });
  }

  return NextResponse.json({ ok: true });
}
