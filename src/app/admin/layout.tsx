import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import s from "../dashboard/dashboard.module.scss";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={s.shell}>
      <header className={s.topbar}>
        <Link href="/admin" className={s.brand}>Foundation Check &middot; Admin</Link>
        <nav className={s.nav}>
          <Link href="/admin">Inspectors</Link>
          <Link href="/admin/blackouts">Blackout dates</Link>
          <Link href="/dashboard">Inspector view</Link>
        </nav>
        <UserButton />
      </header>
      <main className={s.main}>{children}</main>
    </div>
  );
}
