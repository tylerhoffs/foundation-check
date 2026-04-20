"use client";

import { useState } from "react";
import s from "@/app/dashboard/dashboard.module.scss";
import { format } from "date-fns";

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export function AvailabilityGrid({
  weeks,
  offSet: initialOff,
  bookedSet,
}: {
  weeks: Array<{ dateCt: string; weekday: number }[]>;
  offSet: string[];
  bookedSet: string[];
}) {
  const [off, setOff] = useState(() => new Set(initialOff));
  const booked = new Set(bookedSet);

  async function toggle(dateCt: string, hour: number) {
    const key = `${dateCt}|${hour}`;
    if (booked.has(key)) return;

    const willBeOff = !off.has(key);
    setOff((prev) => {
      const next = new Set(prev);
      if (willBeOff) next.add(key);
      else next.delete(key);
      return next;
    });

    const res = await fetch("/api/inspector/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: dateCt, hour, available: !willBeOff }),
    });
    if (!res.ok) {
      // revert
      setOff((prev) => {
        const next = new Set(prev);
        if (willBeOff) next.delete(key);
        else next.add(key);
        return next;
      });
    }
  }

  return (
    <div className={s.availGrid}>
      <table className={s.availTable}>
        <thead>
          <tr>
            <th></th>
            {HOURS.map((h) => (
              <th key={h}>{format(new Date(2024, 0, 1, h), "h a")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((wk, wi) => (
            <Week key={wi} wk={wk} off={off} booked={booked} onToggle={toggle} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Week({
  wk,
  off,
  booked,
  onToggle,
}: {
  wk: { dateCt: string; weekday: number }[];
  off: Set<string>;
  booked: Set<string>;
  onToggle: (date: string, hour: number) => void;
}) {
  return (
    <>
      {wk.map((d) => (
        <tr key={d.dateCt}>
          <th scope="row" style={{ textAlign: "left", paddingRight: 8, whiteSpace: "nowrap" }}>
            {DOW[d.weekday]} {format(new Date(d.dateCt + "T12:00:00"), "MMM d")}
          </th>
          {HOURS.map((h) => {
            const k = `${d.dateCt}|${h}`;
            const isBooked = booked.has(k);
            const isOff = off.has(k);
            const cls = [s.cell, isOff ? s.off : "", isBooked ? s.booked : ""].filter(Boolean).join(" ");
            return (
              <td key={h}>
                <button
                  type="button"
                  className={cls}
                  disabled={isBooked}
                  onClick={() => onToggle(d.dateCt, h)}
                  aria-label={`${d.dateCt} ${h}:00 — ${isBooked ? "booked" : isOff ? "off" : "available"}`}
                >
                  {isBooked ? "✓" : isOff ? "—" : ""}
                </button>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
