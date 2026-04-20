import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { db } from "@/lib/db";
import { bookings, inspectors } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { requireInspector } from "@/lib/auth";
import { sendEmail } from "@/lib/email/send";
import InvoiceSent from "@/lib/email/templates/InvoiceSent";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { BUSINESS_TIMEZONE } from "@/lib/booking/constants";
import { formatSlotCt } from "@/lib/booking/slots";

const schema = z.object({ amountUsd: z.number().int().positive().max(10000) });

let _stripe: Stripe | null = null;
function stripe(): Stripe {
  if (!_stripe) _stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
  return _stripe;
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  let inspector;
  try {
    ({ inspector } = await requireInspector());
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const bookingId = Number(id);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const [b] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.inspectorId, inspector.id)))
    .limit(1);
  if (!b) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (b.status !== "confirmed")
    return NextResponse.json({ error: "wrong_status" }, { status: 409 });

  const ct = toZonedTime(b.slotStart, BUSINESS_TIMEZONE);
  const slotLabel = `on ${format(ct, "MMMM d 'at'")} ${formatSlotCt(b.slotStart)}`;
  const amountCents = parsed.data.amountUsd * 100;
  const businessName = process.env.BUSINESS_NAME ?? "Foundation Check";

  let invoiceUrl = "";
  let stripeInvoiceId: string | undefined;
  try {
    const customer = await stripe().customers.create({
      name: b.customerName,
      email: b.customerEmail,
      phone: b.customerPhone,
      address: {
        line1: b.addressLine1,
        city: b.city,
        state: b.state,
        postal_code: b.zip,
        country: "US",
      },
      metadata: { bookingId: String(b.id) },
    });

    const invoice = await stripe().invoices.create({
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: 7,
      description: `Foundation inspection ${slotLabel}`,
      metadata: { bookingId: String(b.id) },
    });

    await stripe().invoiceItems.create({
      customer: customer.id,
      invoice: invoice.id,
      amount: amountCents,
      currency: "usd",
      description: `${businessName} — Foundation inspection`,
    });

    const finalized = await stripe().invoices.finalizeInvoice(invoice.id!);
    await stripe().invoices.sendInvoice(finalized.id!);

    invoiceUrl = finalized.hosted_invoice_url ?? "";
    stripeInvoiceId = finalized.id;
  } catch (err) {
    return NextResponse.json(
      { error: "stripe_failed", message: err instanceof Error ? err.message : "unknown" },
      { status: 502 },
    );
  }

  await db
    .update(bookings)
    .set({ status: "completed", completedAt: new Date(), stripeInvoiceId })
    .where(eq(bookings.id, b.id));

  const [insp] = await db.select().from(inspectors).where(eq(inspectors.id, b.inspectorId)).limit(1);

  await sendEmail({
    to: b.customerEmail,
    subject: "Inspection complete — your invoice is ready",
    template: InvoiceSent({
      customerName: b.customerName,
      slotLabel,
      invoiceUrl,
      inspectorName: insp?.name ?? "Your inspector",
    }),
  }).catch(() => null);

  return NextResponse.json({ ok: true, invoiceUrl });
}
