"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import s from "./admin.module.scss";

type InspectorRow = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  active: boolean;
  totalConfirmed: number;
  futureConfirmed: number;
};

export function InspectorAdmin({ inspectors }: { inspectors: InspectorRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/admin/inspectors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone: phone || undefined }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error ?? "Failed to invite");
      setBusy(false);
      return;
    }
    setName(""); setEmail(""); setPhone("");
    setBusy(false);
    router.refresh();
  }

  async function toggleActive(id: number, active: boolean) {
    await fetch(`/api/admin/inspectors`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active }),
    });
    router.refresh();
  }

  return (
    <>
      <form onSubmit={invite} className={s.invite}>
        <div className={s.row3}>
          <input className={s.input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className={s.input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className={s.input} type="tel" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button type="submit" className={s.btn} disabled={busy}>
          {busy ? "Sending invite…" : "Invite inspector"}
        </button>
        {err && <p className={s.err}>{err}</p>}
      </form>

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Total</th>
              <th>Upcoming</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {inspectors.map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td><a href={`mailto:${i.email}`}>{i.email}</a></td>
                <td className={s.num}>{i.totalConfirmed}</td>
                <td className={s.num}>{i.futureConfirmed}</td>
                <td>
                  <button
                    type="button"
                    className={`${s.pill} ${i.active ? s.on : s.off}`}
                    onClick={() => toggleActive(i.id, !i.active)}
                  >
                    {i.active ? "Active" : "Paused"}
                  </button>
                </td>
              </tr>
            ))}
            {inspectors.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: 24, color: "var(--ink-muted)" }}>No inspectors yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
