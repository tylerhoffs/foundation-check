import { db } from "@/lib/db";
import { bookings, inspectors } from "@/lib/db/schema";
import { eq, sql, and, gte } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { InspectorAdmin } from "@/components/admin/InspectorAdmin";
import s from "../dashboard/dashboard.module.scss";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  await requireAdmin();
  const list = await db.select().from(inspectors).orderBy(inspectors.name);
  const loads = await db
    .select({
      inspectorId: bookings.inspectorId,
      total: sql<number>`count(*)::int`,
      future: sql<number>`count(*) filter (where ${bookings.slotStart} > now())::int`,
    })
    .from(bookings)
    .where(eq(bookings.status, "confirmed"))
    .groupBy(bookings.inspectorId);

  const upcoming = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.status, "confirmed"), gte(bookings.slotStart, new Date())))
    .orderBy(bookings.slotStart)
    .limit(20);

  const loadsMap = new Map(loads.map((l) => [l.inspectorId, l]));

  return (
    <>
      <h1 className={s.h1}>Inspectors</h1>
      <p className={s.subtitle}>{list.length} on the team</p>
      <InspectorAdmin
        inspectors={list.map((i) => ({
          id: i.id,
          name: i.name,
          email: i.email,
          phone: i.phone,
          active: i.active,
          totalConfirmed: loadsMap.get(i.id)?.total ?? 0,
          futureConfirmed: loadsMap.get(i.id)?.future ?? 0,
        }))}
      />

      <h2 className={s.h1} style={{ fontSize: 24, marginTop: 48 }}>Upcoming bookings</h2>
      <div className={s.list} style={{ marginTop: 16 }}>
        {upcoming.map((b) => (
          <div key={b.id} className={s.row}>
            <div className={s.rowMeta}>
              <div className="when">{b.slotStart.toLocaleString("en-US", { timeZone: "America/Chicago" })}</div>
              <div className="where">{b.customerName} · {b.city}, {b.zip} · Inspector #{b.inspectorId}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
