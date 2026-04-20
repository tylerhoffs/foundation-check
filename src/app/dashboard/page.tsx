import Link from "next/link";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { and, eq, gte } from "drizzle-orm";
import { requireInspector } from "@/lib/auth";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { BUSINESS_TIMEZONE } from "@/lib/booking/constants";
import { formatSlotCt } from "@/lib/booking/slots";
import s from "./dashboard.module.scss";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const { inspector } = await requireInspector();
  const upcoming = await db
    .select()
    .from(bookings)
    .where(
      and(eq(bookings.inspectorId, inspector.id), gte(bookings.slotStart, new Date())),
    )
    .orderBy(bookings.slotStart);

  return (
    <>
      <h1 className={s.h1}>Upcoming inspections</h1>
      <p className={s.subtitle}>{inspector.name} — {upcoming.length} on the calendar</p>

      {upcoming.length === 0 ? (
        <div className={s.empty}>No upcoming inspections.</div>
      ) : (
        <div className={s.list}>
          {upcoming.map((b) => {
            const ct = toZonedTime(b.slotStart, BUSINESS_TIMEZONE);
            return (
              <Link key={b.id} className={s.row} href={`/dashboard/bookings/${b.id}`}>
                <div className={s.rowDate}>
                  <div className="day">{format(ct, "d")}</div>
                  <div className="month">{format(ct, "MMM")}</div>
                </div>
                <div className={s.rowMeta}>
                  <div className="when">{formatSlotCt(b.slotStart)} · {format(ct, "EEEE")}</div>
                  <div className="where">
                    {b.customerName.split(" ")[0]} &middot; {b.city}, {b.zip}
                    <span style={{ marginLeft: 12 }} className={`${s.statusPill} ${s[b.status] ?? ""}`}>
                      {b.status}
                    </span>
                  </div>
                </div>
                <div className={s.rowChevron}>›</div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
