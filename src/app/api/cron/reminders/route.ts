import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bookings, inspectors } from "@/lib/db/schema";
import { and, eq, gte, isNull, lte, sql } from "drizzle-orm";
import { addHours, format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { BUSINESS_TIMEZONE } from "@/lib/booking/constants";
import { formatSlotCt } from "@/lib/booking/slots";
import { sendEmail } from "@/lib/email/send";
import BookingReminder from "@/lib/email/templates/BookingReminder";
import { getAppUrl } from "@/lib/env";

export async function GET(req: NextRequest) {
  // Vercel Cron sends Authorization: Bearer <CRON_SECRET>
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const windowStart = addHours(now, 23);
  const windowEnd = addHours(now, 25);

  const due = await db
    .select({
      id: bookings.id,
      publicToken: bookings.publicToken,
      slotStart: bookings.slotStart,
      customerName: bookings.customerName,
      customerEmail: bookings.customerEmail,
      addressLine1: bookings.addressLine1,
      city: bookings.city,
      state: bookings.state,
      zip: bookings.zip,
      inspectorName: inspectors.name,
    })
    .from(bookings)
    .leftJoin(inspectors, eq(inspectors.id, bookings.inspectorId))
    .where(
      and(
        eq(bookings.status, "confirmed"),
        gte(bookings.slotStart, windowStart),
        lte(bookings.slotStart, windowEnd),
        isNull(bookings.reminderSentAt),
      ),
    );

  let sent = 0;
  const appUrl = getAppUrl();
  for (const b of due) {
    const slotLabel = `${format(toZonedTime(b.slotStart, BUSINESS_TIMEZONE), "EEEE, MMMM d 'at'")} ${formatSlotCt(b.slotStart)}`;
    try {
      await sendEmail({
        to: b.customerEmail,
        subject: `Reminder: foundation inspection tomorrow`,
        template: BookingReminder({
          customerName: b.customerName,
          slotLabel,
          address: `${b.addressLine1}, ${b.city}, ${b.state} ${b.zip}`,
          inspectorName: b.inspectorName ?? "Your inspector",
          manageUrl: `${appUrl}/manage/${b.publicToken}`,
        }),
      });
      await db
        .update(bookings)
        .set({ reminderSentAt: sql`now()` })
        .where(eq(bookings.id, b.id));
      sent++;
    } catch {
      // continue with other reminders
    }
  }

  return NextResponse.json({ ok: true, sent, considered: due.length });
}
