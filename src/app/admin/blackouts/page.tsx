import { db } from "@/lib/db";
import { blackoutDates } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { BlackoutAdmin } from "@/components/admin/BlackoutAdmin";
import s from "../../dashboard/dashboard.module.scss";

export const dynamic = "force-dynamic";

export default async function BlackoutsPage() {
  await requireAdmin();
  const list = await db.select().from(blackoutDates).orderBy(blackoutDates.date);

  return (
    <>
      <h1 className={s.h1}>Blackout dates</h1>
      <p className={s.subtitle}>Globally unavailable days (holidays, outages, etc.)</p>
      <BlackoutAdmin
        items={list.map((b) => ({ id: b.id, date: b.date, reason: b.reason ?? "" }))}
      />
    </>
  );
}
