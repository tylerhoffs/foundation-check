import Link from "next/link";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { getRole } from "@/lib/auth";
import s from "./page.module.scss";

export default async function Home() {
  const role = await getRole();
  return (
    <>
      <Nav role={role} />
      <main>
        <section className={s.hero} id="book">
          <div className={s.heroInner}>
            <div className={s.heroContent}>
              <p className={s.heroEyebrow}>Texas foundation inspections</p>
              <h1 className={s.heroTitle}>
                Know what&rsquo;s under <em>your house</em> before it becomes a problem.
              </h1>
              <p className={s.heroLede}>
                Certified inspectors, 60-minute visits, a clear written report, and
                transparent pricing. Book below &mdash; we confirm instantly.
              </p>

              <ul className={s.heroPoints}>
                <li>
                  <span className={s.heroPointNum}>01</span>
                  <div>
                    <strong>Written reports, not sales pitches.</strong>
                    Our inspectors don&rsquo;t repair foundations, so their findings
                    aren&rsquo;t a quote in disguise.
                  </div>
                </li>
                <li>
                  <span className={s.heroPointNum}>02</span>
                  <div>
                    <strong>Next-day availability across Texas.</strong>
                    Slots open every weekday in Austin, Houston, DFW, and San Antonio.
                  </div>
                </li>
                <li>
                  <span className={s.heroPointNum}>03</span>
                  <div>
                    <strong>Pay after the inspection.</strong>
                    No deposits. You only pay once the report is in your inbox.
                  </div>
                </li>
              </ul>
            </div>

            <aside className={s.heroAside}>
              <BookingWidget />
            </aside>
          </div>
        </section>

        <section className={s.stats} aria-label="Texas foundation facts">
          <div className={s.statsInner}>
            <div className={s.stat}>
              <div className={s.statValue}>60<em>%</em></div>
              <div className={s.statLabel}>of Texas soil is expansive clay prone to seasonal movement</div>
            </div>
            <div className={s.stat}>
              <div className={s.statValue}>$4k<em>–14k</em></div>
              <div className={s.statLabel}>average repair cost once structural damage shows</div>
            </div>
            <div className={s.stat}>
              <div className={s.statValue}>24<em>hr</em></div>
              <div className={s.statLabel}>from booking to inspector on-site, most weekdays</div>
            </div>
            <div className={s.stat}>
              <div className={s.statValue}>1<em>/3</em></div>
              <div className={s.statLabel}>Texas homes will need foundation work within 25 years</div>
            </div>
          </div>
        </section>

        <section className={s.editorial}>
          <div className={s.editorialInner}>
            <div className={s.editorialMeta}>
              <h2 className={s.editorialTitle}>
                Why Texas homes move<br /> more than most.
              </h2>
              <p className={s.editorialTag}>
                A dispatch on clay soils, drought cycles, and the slab-on-grade homes
                they quietly reshape.
              </p>
            </div>
            <div className={s.editorialBody}>
              <p>
                Texas sits atop a belt of expansive clay &mdash; montmorillonite-rich soil
                that drinks water in spring and releases it through long, dry summers.
                Every cycle, the ground under your house lifts, twists, and settles
                again. Over years, those millimetres become cracks, sticking doors,
                and uneven floors.
              </p>
              <p>
                Most Texas homes sit on slab-on-grade foundations that were never
                engineered for this much movement. An inspection catches the early
                signals &mdash; hairline diagonal cracks, soft drywall seams, gaps at
                baseboards &mdash; while repairs are still measured in hundreds, not
                tens of thousands.
              </p>
              <p>
                The best time to inspect is before you need to. Annual checks during
                dry seasons (late summer, early fall) give the clearest read on how
                your slab is responding to drought conditions. Buying a home? Get it
                inspected before closing &mdash; it&rsquo;s the single biggest hidden
                cost in the Texas market.
              </p>
            </div>
          </div>
        </section>

        <section className={s.process}>
          <div className={s.processInner}>
            <div className={s.processHead}>
              <span className={s.processLabel}>How it works</span>
              <h2 className={s.processTitle}>Three steps. One honest report.</h2>
            </div>
            <div className={s.processGrid}>
              <div className={s.processStep}>
                <div className={s.processNum}>i.</div>
                <h3>Pick a time</h3>
                <p>Browse live availability above and claim a 60-minute slot. Minimum 24 hours out. No deposit needed.</p>
              </div>
              <div className={s.processStep}>
                <div className={s.processNum}>ii.</div>
                <h3>Meet your inspector</h3>
                <p>A certified foundation inspector walks your property, measures elevation, and documents movement.</p>
              </div>
              <div className={s.processStep}>
                <div className={s.processNum}>iii.</div>
                <h3>Get the report</h3>
                <p>Written findings in your inbox within 24 hours, with photos and a plain-English summary. Pay only then.</p>
              </div>
            </div>
          </div>
        </section>

        <section className={s.faq}>
          <div className={s.faqInner}>
            <div className={s.faqHead}>
              <h2>Common questions</h2>
              <p>
                If you don&rsquo;t find what you&rsquo;re looking for, email
                hello@foundationcheck.example or give us a call.
              </p>
            </div>
            <div className={s.faqList}>
              <Faq q="What does the inspection cover?">
                Our inspectors evaluate slab elevation across the footprint, exterior
                grading, drainage, visible cracks, interior stress indicators (drywall,
                tile, door/window alignment), and plumbing leak signs that commonly
                cause foundation issues in Texas soil.
              </Faq>
              <Faq q="How long does it take?">
                Plan for a 60-minute window. Larger properties (&gt; 3,500 sq ft)
                sometimes run to 90 minutes &mdash; we&rsquo;ll let you know on arrival if
                so.
              </Faq>
              <Faq q="Do you repair foundations?">
                No. We only inspect. That&rsquo;s intentional: repair companies have an
                incentive to find expensive work. Our report is independent, and
                you&rsquo;re free to use it to shop repair quotes.
              </Faq>
              <Faq q="What if I need to reschedule?">
                You can reschedule or cancel up to 24 hours before your slot from the
                confirmation email link. Closer to the appointment, call us and
                we&rsquo;ll do our best.
              </Faq>
              <Faq q="How do payments work?">
                We send an invoice after the inspection is complete and the report is
                delivered. Pay by card online. No deposit at booking.
              </Faq>
            </div>
          </div>
        </section>

        <section className={s.cta}>
          <div className={s.ctaInner}>
            <div className={s.ctaTitle}>
              Ready to know what your slab is doing?
            </div>
            <a href="#book" className={s.ctaButton}>Book an inspection →</a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Nav({ role }: { role: "admin" | "inspector" | null }) {
  const dashboardHref = role === "admin" ? "/admin" : role === "inspector" ? "/dashboard" : null;
  return (
    <header className={s.nav}>
      <div className={s.navInner}>
        <Link href="/" className={s.logo}>Foundation Check</Link>
        <nav className={s.navLinks}>
          <a href="#book">Book</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        {dashboardHref ? (
          <Link href={dashboardHref} className={s.navCta}>Dashboard</Link>
        ) : (
          <a href="#book" className={s.navCta}>Book</a>
        )}
      </div>
    </header>
  );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className={s.faqItem}>
      <summary>{q}</summary>
      <div className={s.faqAnswer}>{children}</div>
    </details>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={s.footer}>
      <div className={s.footerInner}>
        <div>
          <div className={s.footerBrand}>Foundation Check</div>
          <p style={{ maxWidth: "38ch" }}>
            Independent foundation inspections for Texas homeowners. Certified, neutral,
            and on your schedule.
          </p>
        </div>
        <div className={s.footerCol}>
          <h4>Company</h4>
          <ul>
            <li><a href="#how">How it works</a></li>
            <li><a href="#faq">FAQ</a></li>
            <li><a href="mailto:hello@foundationcheck.example">Contact</a></li>
          </ul>
        </div>
        <div className={s.footerCol}>
          <h4>Legal</h4>
          <ul>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
      <div className={s.footerBottom}>
        <span>&copy; {year} Foundation Check. Texas Licensed.</span>
        <span>Certified by the Texas Association of Professional Inspectors</span>
      </div>
    </footer>
  );
}
