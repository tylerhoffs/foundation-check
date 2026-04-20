import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { nanoid } from "nanoid";
import { checkBotId } from "botid/server";
import { db } from "@/lib/db";
import { bookings, inspectors } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  ctDateKey,
  ctHour,
  formatSlotCt,
  type Slot,
} from "@/lib/booking/slots";
import { assignInspector } from "@/lib/booking/assignInspector";
import { loadAvailabilityInputs, loadInspectorLoads } from "@/lib/booking/queries";
import { sendEmail } from "@/lib/email/send";
import BookingConfirmation from "@/lib/email/templates/BookingConfirmation";
import InspectorNotify from "@/lib/email/templates/InspectorNotify";
import { getAppUrl } from "@/lib/env";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { BUSINESS_TIMEZONE, MIN_LEAD_HOURS } from "@/lib/booking/constants";
import { addHours } from "date-fns";

const bodySchema = z.object({
  slotStart: z.string().datetime(),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(40),
  addressLine1: z.string().min(3).max(200),
  city: z.string().min(2).max(100),
  state: z.literal("TX"),
  zip: z.string().regex(/^7\d{4}(-\d{4})?$/), // Texas ZIPs start with 7
  lat: z.number().optional(),
  lng: z.number().optional(),
  placeId: z.string().optional(),
  notes: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest) {
  const verification = await checkBotId();
  if (verification.isBot) {
    return NextResponse.json({ error: "bot_detected" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body", issues: parsed.error.issues }, { status: 400 });
  }
  const data = parsed.data;
  const slotStart = new Date(data.slotStart);
  const now = new Date();

  // Lead-time guard
  if (slotStart.getTime() - now.getTime() < MIN_LEAD_HOURS * 3600 * 1000) {
    return NextResponse.json({ error: "lead_time_violation" }, { status: 409 });
  }

  const slot: Slot = {
    slotStart,
    dateCt: ctDateKey(slotStart),
    hourCt: ctHour(slotStart),
  };

  // Load eligibility data
  const windowFrom = addHours(slotStart, -2);
  const windowTo = addHours(slotStart, 2);
  const [inputs, loads] = await Promise.all([
    loadAvailabilityInputs(windowFrom, windowTo, now),
    loadInspectorLoads(now),
  ]);

  const inspectorId = assignInspector(slot, { ...inputs, loads });
  if (inspectorId === null) {
    return NextResponse.json({ error: "no_availability" }, { status: 409 });
  }

  const publicToken = nanoid(28);

  try {
    await db.insert(bookings).values({
      publicToken,
      slotStart,
      inspectorId,
      status: "confirmed",
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      addressLine1: data.addressLine1,
      city: data.city,
      state: data.state,
      zip: data.zip,
      lat: data.lat?.toString(),
      lng: data.lng?.toString(),
      placeId: data.placeId,
      notes: data.notes,
    });
  } catch (err) {
    // unique-index race: someone else just took this inspector+slot
    return NextResponse.json({ error: "slot_taken" }, { status: 409 });
  }

  const [inspector] = await db
    .select()
    .from(inspectors)
    .where(eq(inspectors.id, inspectorId))
    .limit(1);

  const appUrl = getAppUrl();
  const manageUrl = `${appUrl}/manage/${publicToken}`;
  const fullAddress = `${data.addressLine1}, ${data.city}, ${data.state} ${data.zip}`;
  const slotLabel = `${format(toZonedTime(slotStart, BUSINESS_TIMEZONE), "EEEE, MMMM d 'at'")} ${formatSlotCt(slotStart)}`;

  await Promise.allSettled([
    sendEmail({
      to: data.customerEmail,
      subject: `Inspection confirmed — ${slotLabel}`,
      template: BookingConfirmation({
        customerName: data.customerName,
        slotLabel,
        address: fullAddress,
        inspectorName: inspector?.name ?? "Your inspector",
        manageUrl,
      }),
    }),
    inspector
      ? sendEmail({
          to: inspector.email,
          subject: `New inspection — ${slotLabel}`,
          template: InspectorNotify({
            inspectorName: inspector.name,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            slotLabel,
            address: fullAddress,
            bookingUrl: `${appUrl}/dashboard/bookings`,
          }),
        })
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true, manageToken: publicToken });
}
