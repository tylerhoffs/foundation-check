import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { bookings, inspectors } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { formatSlotCt } from "@/lib/booking/slots";
import { BUSINESS_TIMEZONE, CHANGE_LOCKOUT_HOURS } from "@/lib/booking/constants";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import Link from "next/link";
import { ManageActions } from "@/components/manage/ManageActions";
import s from "./manage.module.scss";

export const dynamic = "force-dynamic";

export default async function ManagePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [row] = await db.select().from(bookings).where(eq(bookings.publicToken, token)).limit(1);
  if (!row) notFound();

  const [insp] = row.inspectorId
    ? await db.select().from(inspectors).where(eq(inspectors.id, row.inspectorId)).limit(1)
    : [null];

  const slotLabel = `${format(toZonedTime(row.slotStart, BUSINESS_TIMEZONE), "EEEE, MMMM d 'at'")} ${formatSlotCt(row.slotStart)}`;
  const canChange =
    row.status === "confirmed" &&
    row.slotStart.getTime() - Date.now() >= CHANGE_LOCKOUT_HOURS * 3600 * 1000;

  return (
    <main className={s.wrap}>
      <div className={s.card}>
        <Link href="/" className={s.home}>← Foundation Check</Link>
        <p className={s.eyebrow}>Manage booking</p>
        <h1 className={s.title}>{titleForStatus(row.status)}</h1>

        <dl className={s.meta}>
          <Row label="When" value={slotLabel} />
          <Row label="Address" value={`${row.addressLine1}, ${row.city}, ${row.state} ${row.zip}`} />
          <Row label="Inspector" value={insp?.name ?? "To be assigned"} />
          <Row label="Confirmation" value={row.publicToken.slice(0, 8).toUpperCase()} />
        </dl>

        {row.status === "confirmed" ? (
          canChange ? (
            <ManageActions token={token} slotStartIso={row.slotStart.toISOString()} />
          ) : (
            <div className={s.lockout}>
              Online changes are closed within {CHANGE_LOCKOUT_HOURS} hours of the
              appointment. Please call us if you need to make a change.
            </div>
          )
        ) : (
          <p className={s.statusNote}>
            This booking is {row.status}. <Link href="/">Book another time →</Link>
          </p>
        )}
      </div>
    </main>
  );
}

function titleForStatus(status: string) {
  if (status === "cancelled") return "This booking was cancelled";
  if (status === "completed") return "Inspection complete";
  return "Your inspection";
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.row}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
