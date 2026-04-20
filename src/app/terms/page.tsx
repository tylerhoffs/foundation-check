import Link from "next/link";
import s from "../privacy/legal.module.scss";

export const metadata = { title: "Terms of Service — Foundation Check" };

export default function Terms() {
  return (
    <main className={s.wrap}>
      <Link href="/" className={s.home}>← Foundation Check</Link>
      <article className={s.article}>
        <p className={s.eyebrow}>Terms</p>
        <h1>Terms of Service</h1>
        <p className={s.lede}>
          By booking an inspection, you agree to these terms. They&rsquo;re short
          and written in plain English.
        </p>

        <h2>Inspections, not repairs</h2>
        <p>
          We provide independent foundation evaluations and written reports. We
          don&rsquo;t perform foundation repairs and don&rsquo;t earn any
          commission from companies that do.
        </p>

        <h2>Scheduling and access</h2>
        <p>
          You agree to provide accurate property information and reasonable site
          access. Inspections may take up to 90 minutes. If we cannot access the
          property at the scheduled time, the inspection may be billed in full.
        </p>

        <h2>Cancellations</h2>
        <p>
          You can reschedule or cancel up to 24 hours before your slot at no
          charge. Closer to the appointment, please call us; same-day cancellations
          may be billed at 50% of the inspection fee.
        </p>

        <h2>Payment</h2>
        <p>
          We invoice via Stripe after the inspection report is delivered. Payment
          is due within 7 days. Past-due invoices may be referred to collections.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          Our reports describe visible and measurable conditions at the time of
          inspection. They are not warranties and don&rsquo;t guarantee future
          performance. Our liability is limited to the inspection fee paid.
        </p>

        <p className={s.foot}>Last updated: April 2026</p>
      </article>
    </main>
  );
}
