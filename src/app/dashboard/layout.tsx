import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import s from "./dashboard.module.scss";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={s.shell}>
      <header className={s.topbar}>
        <Link href="/dashboard" className={s.brand}>Foundation Check &middot; Inspector</Link>
        <nav className={s.nav}>
          <Link href="/dashboard">Bookings</Link>
          <Link href="/dashboard/availability">Availability</Link>
        </nav>
        <UserButton />
      </header>
      <main className={s.main}>{children}</main>
    </div>
  );
}
