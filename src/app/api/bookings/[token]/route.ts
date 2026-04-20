import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { bookings, inspectors } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { CHANGE_LOCKOUT_HOURS, BUSINESS_TIMEZONE } from "@/lib/booking/constants";
import { addHours, format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import {
  ctDateKey,
  ctHour,
  formatSlotCt,
  type Slot,
} from "@/lib/booking/slots";
import { assignInspector } from "@/lib/booking/assignInspector";
import { loadAvailabilityInputs, loadInspectorLoads } from "@/lib/booking/queries";
import { sendEmail } from "@/lib/email/send";
import BookingCancelled from "@/lib/email/templates/BookingCancelled";
import BookingRescheduled from "@/lib/email/templates/BookingRescheduled";
import { getAppUrl } from "@/lib/env";

const patchSchema = z.object({ newSlotStart: z.string().datetime() });

type Ctx = { params: Promise<{ token: string }> };

function withinLockout(slotStart: Date): boolean {
  return slotStart.getTime() - Date.now() < CHANGE_LOCKOUT_HOURS * 3600 * 1000;
}

function labelFor(slotStart: Date) {
  return `${format(toZonedTime(slotStart, BUSINESS_TIMEZONE), "EEEE, MMMM d 'at'")} ${formatSlotCt(slotStart)}`;
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const [existing] = await db.select().from(bookings).where(eq(bookings.publicToken, token)).limit(1);
  if (!existing || existing.status !== "confirmed") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (withinLockout(existing.slotStart)) {
    return NextResponse.json({ error: "lockout" }, { status: 409 });
  }

  const newSlotStart = new Date(parsed.data.newSlotStart);
  if (withinLockout(newSlotStart)) {
    return NextResponse.json({ error: "lead_time_violation" }, { status: 409 });
  }

  const slot: Slot = {
    slotStart: newSlotStart,
    dateCt: ctDateKey(newSlotStart),
    hourCt: ctHour(newSlotStart),
  };
  const windowFrom = addHours(newSlotStart, -2);
  const windowTo = addHours(newSlotStart, 2);
  const [inputs, loads] = await Promise.all([
    loadAvailabilityInputs(windowFrom, windowTo, new Date()),
    loadInspectorLoads(new Date()),
  ]);

  // Exclude this booking from availability check so we don't self-conflict
  const filteredBookings = inputs.bookings.filter(
    (b) => !(b.inspectorId === existing.inspectorId && b.slotStart.getTime() === existing.slotStart.getTime()),
  );

  const inspectorId = assignInspector(slot, { ...inputs, bookings: filteredBookings, loads });
  if (inspectorId === null) return NextResponse.json({ error: "no_availability" }, { status: 409 });

  try {
    await db
      .update(bookings)
      .set({ slotStart: newSlotStart, inspectorId })
      .where(eq(bookings.id, existing.id));
  } catch {
    return NextResponse.json({ error: "slot_taken" }, { status: 409 });
  }

  const [inspector] = await db.select().from(inspectors).where(eq(inspectors.id, inspectorId)).limit(1);
  const appUrl = getAppUrl();
  await sendEmail({
    to: existing.customerEmail,
    subject: `Your inspection was moved`,
    template: BookingRescheduled({
      customerName: existing.customerName,
      oldSlotLabel: labelFor(existing.slotStart),
      newSlotLabel: labelFor(newSlotStart),
      inspectorName: inspector?.name ?? "Your inspector",
      manageUrl: `${appUrl}/manage/${token}`,
    }),
  }).catch(() => null);

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  const [existing] = await db.select().from(bookings).where(eq(bookings.publicToken, token)).limit(1);
  if (!existing || existing.status !== "confirmed") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (withinLockout(existing.slotStart)) {
    return NextResponse.json({ error: "lockout" }, { status: 409 });
  }

  await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.id, existing.id));

  const appUrl = getAppUrl();
  await sendEmail({
    to: existing.customerEmail,
    subject: "Your inspection was cancelled",
    template: BookingCancelled({
      customerName: existing.customerName,
      slotLabel: labelFor(existing.slotStart),
      rebookUrl: appUrl,
    }),
  }).catch(() => null);

  return NextResponse.json({ ok: true });
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  const [existing] = await db.select().from(bookings).where(eq(bookings.publicToken, token)).limit(1);
  if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const [inspector] = await db.select().from(inspectors).where(eq(inspectors.id, existing.inspectorId)).limit(1);
  return NextResponse.json({
    booking: {
      slotStart: existing.slotStart.toISOString(),
      status: existing.status,
      customerName: existing.customerName,
      customerEmail: existing.customerEmail,
      customerPhone: existing.customerPhone,
      address: `${existing.addressLine1}, ${existing.city}, ${existing.state} ${existing.zip}`,
      inspectorName: inspector?.name ?? null,
      canChange: !withinLockout(existing.slotStart) && existing.status === "confirmed",
    },
  });
}
