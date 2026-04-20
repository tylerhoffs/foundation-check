import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { requireInspector } from "@/lib/auth";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { BUSINESS_TIMEZONE } from "@/lib/booking/constants";
import { formatSlotCt } from "@/lib/booking/slots";
import { CompleteButton } from "@/components/dashboard/CompleteButton";
import s from "../../dashboard.module.scss";

export const dynamic = "force-dynamic";

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { inspector } = await requireInspector();
  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isFinite(bookingId)) notFound();

  const [b] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.inspectorId, inspector.id)))
    .limit(1);
  if (!b) notFound();

  const ct = toZonedTime(b.slotStart, BUSINESS_TIMEZONE);
  const fullAddress = `${b.addressLine1}, ${b.city}, ${b.state} ${b.zip}`;
  const mapsUrl =
    b.lat && b.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`;

  return (
    <>
      <Link href="/dashboard" style={{ fontSize: 13, color: "var(--ink-muted)" }}>
        ← Back to inspections
      </Link>
      <h1 className={s.h1} style={{ marginTop: 12 }}>
        {format(ct, "EEEE, MMMM d")} · {formatSlotCt(b.slotStart)}
      </h1>
      <p className={s.subtitle}>
        <span className={`${s.statusPill} ${s[b.status] ?? ""}`}>{b.status}</span>
      </p>

      <div className={s.detailGrid}>
        <section className={s.detailCard}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 22, marginBottom: 24 }}>
            Customer & property
          </h2>
          <dl className={s.kv}>
            <div className="pair">
              <dt>Name</dt>
              <dd>{b.customerName}</dd>
            </div>
            <div className="pair">
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${b.customerPhone.replace(/\s/g, "")}`}>{b.customerPhone}</a>
              </dd>
            </div>
            <div className="pair">
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${b.customerEmail}`}>{b.customerEmail}</a>
              </dd>
            </div>
            <div className="pair">
              <dt>Address</dt>
              <dd>{fullAddress}</dd>
            </div>
            {b.notes && (
              <div className="pair">
                <dt>Notes</dt>
                <dd>{b.notes}</dd>
              </div>
            )}
          </dl>
        </section>

        <aside className={s.detailCard}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 22, marginBottom: 24 }}>
            Actions
          </h2>
          <div className={s.stack}>
            <a className={s.bigBtn} href={mapsUrl} target="_blank" rel="noopener noreferrer">
              Open directions in Google Maps
            </a>
            {b.status === "confirmed" && <CompleteButton bookingId={b.id} />}
            {b.status === "completed" && (
              <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>
                Marked complete {b.completedAt ? format(b.completedAt, "MMM d, yyyy") : ""}. Invoice sent.
              </p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
