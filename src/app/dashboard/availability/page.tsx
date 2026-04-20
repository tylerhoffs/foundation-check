import { db } from "@/lib/db";
import { availability, bookings } from "@/lib/db/schema";
import { and, eq, gte, lte } from "drizzle-orm";
import { requireInspector } from "@/lib/auth";
import { addDays, format, startOfWeek } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import {
  BUSINESS_HOUR_END,
  BUSINESS_HOUR_START,
  BUSINESS_TIMEZONE,
} from "@/lib/booking/constants";
import { ctSlotToUtc } from "@/lib/booking/slots";
import { AvailabilityGrid } from "@/components/dashboard/AvailabilityGrid";
import s from "../dashboard.module.scss";

export const dynamic = "force-dynamic";

export default async function AvailabilityPage() {
  const { inspector } = await requireInspector();

  // Show next 4 weeks
  const today = new Date();
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const end = addDays(start, 28);

  const startStr = format(start, "yyyy-MM-dd");
  const endStr = format(end, "yyyy-MM-dd");

  const [opts, bks] = await Promise.all([
    db
      .select()
      .from(availability)
      .where(
        and(
          eq(availability.inspectorId, inspector.id),
          gte(availability.date, startStr),
          lte(availability.date, endStr),
        ),
      ),
    db
      .select({ slotStart: bookings.slotStart })
      .from(bookings)
      .where(
        and(
          eq(bookings.inspectorId, inspector.id),
          eq(bookings.status, "confirmed"),
          gte(bookings.slotStart, ctSlotToUtc(startStr, 0)),
          lte(bookings.slotStart, ctSlotToUtc(endStr, 23)),
        ),
      ),
  ]);

  const offSet = new Set(opts.filter((o) => !o.available).map((o) => `${o.date}|${o.hour}`));
  const bookedSet = new Set(
    bks.map((b) => {
      const z = toZonedTime(b.slotStart, BUSINESS_TIMEZONE);
      return `${format(z, "yyyy-MM-dd")}|${z.getHours()}`;
    }),
  );

  // Build 4 weeks of weekday cells
  const weeks: Array<{ dateCt: string; weekday: number; }[]> = [];
  for (let w = 0; w < 4; w++) {
    const wk: { dateCt: string; weekday: number }[] = [];
    for (let d = 0; d < 5; d++) {
      const day = addDays(start, w * 7 + d);
      wk.push({ dateCt: format(day, "yyyy-MM-dd"), weekday: d });
    }
    weeks.push(wk);
  }

  return (
    <>
      <h1 className={s.h1}>Availability</h1>
      <p className={s.subtitle}>
        Defaults to available, weekdays {BUSINESS_HOUR_START}am–{BUSINESS_HOUR_END > 12 ? BUSINESS_HOUR_END - 12 : BUSINESS_HOUR_END}pm CT. Click a slot to toggle off.
      </p>
      <AvailabilityGrid
        weeks={weeks}
        offSet={[...offSet]}
        bookedSet={[...bookedSet]}
      />
      <div className={s.legend}>
        <span><span className={s.swatch} style={{ background: "#e8f2ea" }} /> Available</span>
        <span><span className={s.swatch} style={{ background: "#fdfbf7" }} /> Off</span>
        <span><span className={s.swatch} style={{ background: "#b8431f" }} /> Booked</span>
      </div>
    </>
  );
}
