import Link from "next/link";
import s from "./legal.module.scss";

export const metadata = { title: "Privacy Policy — Foundation Check" };

export default function Privacy() {
  return (
    <main className={s.wrap}>
      <Link href="/" className={s.home}>← Foundation Check</Link>
      <article className={s.article}>
        <p className={s.eyebrow}>Privacy</p>
        <h1>Privacy Policy</h1>
        <p className={s.lede}>
          We collect only what we need to schedule and complete your foundation
          inspection. We never sell your data.
        </p>

        <h2>What we collect</h2>
        <p>
          When you book, we store your name, email, phone number, and property
          address. After your inspection, we also store the resulting invoice
          identifier from our payment processor. We use cookies and local storage
          for session security only.
        </p>

        <h2>Why we collect it</h2>
        <p>
          To assign an inspector, send confirmation and reminder emails, route
          our team to your property, and bill you after the inspection completes.
        </p>

        <h2>Who sees it</h2>
        <p>
          The inspector assigned to your booking, and our admin team. We share
          data with three vetted processors: Resend (transactional email), Stripe
          (payments), and Google Maps (address validation and routing).
        </p>

        <h2>How long we keep it</h2>
        <p>
          Booking records are retained for seven years for tax purposes. You can
          request earlier deletion by emailing{" "}
          <a href="mailto:hello@foundationcheck.example">hello@foundationcheck.example</a>.
        </p>

        <h2>Your rights</h2>
        <p>
          You can request a copy of your data, correction of inaccuracies, or
          deletion. Email us and we&rsquo;ll respond within 30 days.
        </p>

        <p className={s.foot}>Last updated: April 2026</p>
      </article>
    </main>
  );
}
