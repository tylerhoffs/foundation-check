"use client";

import { useState } from "react";
import s from "./ManageActions.module.scss";

export function ManageActions({ token }: { token: string; slotStartIso: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onCancel() {
    if (!confirm("Cancel this inspection? You'll receive a confirmation email.")) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/bookings/${token}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setErr(j.error === "lockout"
          ? "Too close to the appointment — call us to change it."
          : "Couldn't cancel right now. Try again.");
        setBusy(false);
        return;
      }
      location.reload();
    } catch {
      setErr("Network error. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className={s.actions}>
      <a href="/#book" className={s.secondary}>
        Pick a new time on the calendar
      </a>
      <button onClick={onCancel} disabled={busy} className={s.danger}>
        {busy ? "Cancelling…" : "Cancel inspection"}
      </button>
      {err && <p className={s.err}>{err}</p>}
    </div>
  );
}
