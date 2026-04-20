import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeAvailability, ctSlotToUtc, generateCandidateSlots } from "@/lib/booking/slots";
import { loadAvailabilityInputs } from "@/lib/booking/queries";

const querySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET(req: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query" }, { status: 400 });
  }
  const { from, to } = parsed.data;

  const slots = generateCandidateSlots(from, to);
  if (slots.length === 0) return NextResponse.json({ slots: [] });

  const fromUtc = ctSlotToUtc(from, 0);
  const toUtc = ctSlotToUtc(to, 23);
  const inputs = await loadAvailabilityInputs(fromUtc, toUtc, new Date());
  const result = computeAvailability(slots, inputs);

  return NextResponse.json({ slots: result });
}
