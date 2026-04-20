import { db } from "@/lib/db";
import { availability, blackoutDates, bookings, inspectors } from "@/lib/db/schema";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { ctDateKey, ctHour, type AvailabilityInputs } from "./slots";

/** Build the AvailabilityInputs needed for slot/assignment computation in a date window. */
export async function loadAvailabilityInputs(
  fromUtc: Date,
  toUtc: Date,
  now: Date,
): Promise<AvailabilityInputs> {
  const [activeInspectors, blackouts, futureBookings, opts] = await Promise.all([
    db.select({ id: inspectors.id }).from(inspectors).where(eq(inspectors.active, true)),
    db.select({ date: blackoutDates.date }).from(blackoutDates),
    db
      .select({ inspectorId: bookings.inspectorId, slotStart: bookings.slotStart })
      .from(bookings)
      .where(
        and(
          eq(bookings.status, "confirmed"),
          gte(bookings.slotStart, fromUtc),
          lte(bookings.slotStart, toUtc),
        ),
      ),
    db.select().from(availability).where(eq(availability.available, false)),
  ]);

  return {
    now,
    blackoutDates: new Set(blackouts.map((b) => b.date)),
    inspectorIds: activeInspectors.map((i) => i.id),
    unavailable: new Set(opts.map((o) => `${o.inspectorId}|${o.date}|${o.hour}`)),
    bookings: futureBookings,
  };
}

/** Per-inspector booking counts (total + future). */
export async function loadInspectorLoads(now: Date) {
  const rows = await db
    .select({
      inspectorId: bookings.inspectorId,
      total: sql<number>`count(*)::int`,
      future: sql<number>`count(*) filter (where ${bookings.slotStart} > ${now})::int`,
    })
    .from(bookings)
    .where(eq(bookings.status, "confirmed"))
    .groupBy(bookings.inspectorId);

  return new Map(
    rows.map((r) => [
      r.inspectorId,
      { inspectorId: r.inspectorId, totalConfirmed: r.total, futureConfirmed: r.future },
    ]),
  );
}

export { ctDateKey, ctHour };
