"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import s from "./admin.module.scss";

type Item = { id: number; date: string; reason: string };

export function BlackoutAdmin({ items }: { items: Item[] }) {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await fetch("/api/admin/blackouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, reason: reason || undefined }),
    });
    setDate(""); setReason(""); setBusy(false);
    router.refresh();
  }

  async function remove(id: number) {
    if (!confirm("Remove this blackout date?")) return;
    await fetch(`/api/admin/blackouts?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <>
      <form onSubmit={add} className={s.blackoutForm}>
        <div className={s.field}>
          <label htmlFor="bd-date">Date</label>
          <input id="bd-date" type="date" className={s.input} value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className={s.field}>
          <label htmlFor="bd-reason">Reason (optional)</label>
          <input id="bd-reason" className={s.input} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Christmas Day" />
        </div>
        <button type="submit" className={s.btn} disabled={busy || !date}>Add</button>
      </form>

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Reason</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id}>
                <td>{b.date}</td>
                <td>{b.reason}</td>
                <td>
                  <button className={s.removeBtn} onClick={() => remove(b.id)}>Remove</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={3} style={{ textAlign: "center", padding: 24, color: "var(--ink-muted)" }}>No blackout dates</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
