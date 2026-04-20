"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CompleteButton({ bookingId }: { bookingId: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [amount, setAmount] = useState("450");

  async function complete() {
    if (!confirm(`Mark inspection complete and send a $${amount} invoice to the customer?`)) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/inspector/bookings/${bookingId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountUsd: Number(amount) }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setErr(j.error ?? "Couldn't complete. Try again.");
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setErr("Network error.");
      setBusy(false);
    }
  }

  return (
    <div>
      <label style={{ display: "block", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ink-muted)", fontWeight: 600, marginBottom: 4 }}>
        Invoice amount (USD)
      </label>
      <input
        type="number"
        min="0"
        step="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={{
          width: "100%", padding: "12px 14px", marginBottom: 12,
          border: "1px solid #d4cab9", borderRadius: 8, fontSize: 16,
          fontVariantNumeric: "tabular-nums",
        }}
      />
      <button
        onClick={complete}
        disabled={busy || !amount}
        style={{
          display: "block", width: "100%", padding: "14px 20px",
          background: "#1a1410", color: "#f8f5f0", border: 0, borderRadius: 8,
          fontWeight: 600, fontSize: 14, cursor: "pointer",
          opacity: busy ? 0.6 : 1,
        }}
      >
        {busy ? "Completing…" : "Mark done & send invoice"}
      </button>
      {err && <p style={{ fontSize: 13, color: "#a83232", marginTop: 8 }}>{err}</p>}
    </div>
  );
}
