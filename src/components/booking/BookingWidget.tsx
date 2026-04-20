"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import s from "./BookingWidget.module.scss";
import { formatSlotCt } from "@/lib/booking/slots";
import { BUSINESS_TIMEZONE } from "@/lib/booking/constants";
import { loadPlaces, parsePlace, type ParsedAddress } from "@/lib/maps/places";
import { toZonedTime } from "date-fns-tz";
import { addMonths, format, isSameDay, startOfMonth } from "date-fns";

type SlotPayload = { slotStart: string; dateCt: string; hourCt: number; available: boolean };

type Step = "calendar" | "contact" | "success";

export function BookingWidget() {
  const [step, setStep] = useState<Step>("calendar");
  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(new Date()));
  const [slots, setSlots] = useState<SlotPayload[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<SlotPayload | null>(null);

  // Load slots for the visible month
  useEffect(() => {
    const from = format(monthCursor, "yyyy-MM-dd");
    const to = format(addMonths(monthCursor, 1), "yyyy-MM-dd");
    setLoadingSlots(true);
    fetch(`/api/slots?from=${from}&to=${to}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .finally(() => setLoadingSlots(false));
  }, [monthCursor]);

  const availableDates = useMemo(() => {
    const set = new Set<string>();
    for (const s of slots) if (s.available) set.add(s.dateCt);
    return set;
  }, [slots]);

  const slotsForSelected = useMemo(() => {
    if (!selectedDate) return [];
    return slots.filter((s) => s.dateCt === selectedDate).sort((a, b) => a.hourCt - b.hourCt);
  }, [slots, selectedDate]);

  return (
    <div className={s.card} aria-label="Book a foundation inspection">
      <header className={s.head}>
        <div>
          <p className={s.eyebrow}>Book an inspection</p>
          <h2 className={s.title}>
            {step === "success" ? "You're all set" : "Select a time"}
          </h2>
        </div>
        {step !== "success" && (
          <span className={s.step}>Step {step === "calendar" ? "1" : "2"} of 2</span>
        )}
      </header>

      <div className={s.body}>
        {step === "calendar" && (
          <CalendarStep
            monthCursor={monthCursor}
            setMonthCursor={setMonthCursor}
            loading={loadingSlots}
            availableDates={availableDates}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            slotsForSelected={slotsForSelected}
            onPickSlot={(slot) => {
              setSelectedSlot(slot);
              setStep("contact");
            }}
          />
        )}
        {step === "contact" && selectedSlot && (
          <ContactStep
            slot={selectedSlot}
            onBack={() => setStep("calendar")}
            onSuccess={() => {
              track("booking_complete", { hour: selectedSlot.hourCt });
              setStep("success");
            }}
          />
        )}
        {step === "success" && selectedSlot && (
          <SuccessPanel slot={selectedSlot} />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Calendar step
// ---------------------------------------------------------------------------
function CalendarStep({
  monthCursor,
  setMonthCursor,
  loading,
  availableDates,
  selectedDate,
  setSelectedDate,
  slotsForSelected,
  onPickSlot,
}: {
  monthCursor: Date;
  setMonthCursor: (d: Date) => void;
  loading: boolean;
  availableDates: Set<string>;
  selectedDate: string | null;
  setSelectedDate: (d: string) => void;
  slotsForSelected: SlotPayload[];
  onPickSlot: (slot: SlotPayload) => void;
}) {
  const days = useMemo(() => buildMonthGrid(monthCursor), [monthCursor]);
  const today = new Date();
  const now = startOfMonth(new Date());

  return (
    <>
      <div className={s.monthNav}>
        <button
          type="button"
          className={s.navBtn}
          aria-label="Previous month"
          onClick={() => setMonthCursor(addMonths(monthCursor, -1))}
          disabled={monthCursor <= now}
        >
          ‹
        </button>
        <div className={s.monthLabel}>{format(monthCursor, "MMMM yyyy")}</div>
        <button
          type="button"
          className={s.navBtn}
          aria-label="Next month"
          onClick={() => setMonthCursor(addMonths(monthCursor, 1))}
        >
          ›
        </button>
      </div>

      <div className={s.grid} role="grid" aria-label={format(monthCursor, "MMMM yyyy")}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className={s.dow}>{d}</div>
        ))}
        {days.map((d) => {
          const key = format(d.date, "yyyy-MM-dd");
          const available = availableDates.has(key);
          const isSelected = selectedDate === key;
          const classes = [
            s.day,
            isSameDay(d.date, today) ? s.isToday : "",
            isSelected ? s.isSelected : "",
            !d.isCurrentMonth ? s.isOtherMonth : "",
          ].filter(Boolean).join(" ");
          return (
            <button
              key={key + d.isCurrentMonth}
              type="button"
              className={classes}
              onClick={() => setSelectedDate(key)}
              disabled={!available}
              aria-pressed={isSelected}
              aria-label={format(d.date, "EEEE, MMMM d")}
            >
              {format(d.date, "d")}
              {available && <span className={s.dayDot} />}
            </button>
          );
        })}
      </div>

      {selectedDate ? (
        <>
          <div className={s.slotsHead}>
            <div className={s.slotsDate}>
              {format(new Date(selectedDate + "T12:00:00"), "EEEE, MMMM d")}
            </div>
            <div className={s.slotsTz}>Central Time</div>
          </div>
          <div className={s.slotGrid}>
            {slotsForSelected.map((slot) => (
              <button
                key={slot.slotStart}
                type="button"
                className={s.slot}
                disabled={!slot.available}
                onClick={() => slot.available && onPickSlot(slot)}
              >
                {formatSlotCt(new Date(slot.slotStart)).replace(" CT", "")}
              </button>
            ))}
            {slotsForSelected.length === 0 && (
              <div className={s.empty} style={{ gridColumn: "1 / -1" }}>
                No open times on this day
              </div>
            )}
          </div>
        </>
      ) : (
        <div className={s.empty}>
          {loading ? "Loading availability…" : "Select an available date to see times"}
        </div>
      )}
    </>
  );
}

type MonthDay = { date: Date; isCurrentMonth: boolean };
function buildMonthGrid(month: Date): MonthDay[] {
  const first = startOfMonth(month);
  const startDow = first.getDay();
  const grid: MonthDay[] = [];
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - startDow);
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    grid.push({ date: d, isCurrentMonth: d.getMonth() === month.getMonth() });
  }
  return grid;
}

// ---------------------------------------------------------------------------
// Contact step
// ---------------------------------------------------------------------------
function ContactStep({
  slot,
  onBack,
  onSuccess,
}: {
  slot: SlotPayload;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [addr, setAddr] = useState<ParsedAddress | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const addrContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!addrContainer.current) return;
    let element: google.maps.places.PlaceAutocompleteElement | null = null;
    const handler = async (e: Event) => {
      const event = e as unknown as { placePrediction: google.maps.places.PlacePrediction };
      const place = event.placePrediction.toPlace();
      await place.fetchFields({
        fields: ["addressComponents", "location", "id", "formattedAddress"],
      });
      const parsed = parsePlace(place);
      if (!parsed) {
        setFieldError("Please select a complete address from the suggestions.");
        setAddr(null);
        return;
      }
      if (parsed.state !== "TX") {
        setFieldError("We only serve Texas at the moment.");
        setAddr(null);
        return;
      }
      setFieldError(null);
      setAddr(parsed);
    };
    loadPlaces().then(() => {
      if (!addrContainer.current) return;
      const el = new google.maps.places.PlaceAutocompleteElement({
        includedRegionCodes: ["us"],
        locationRestriction: {
          west: -106.6456,
          south: 25.8371,
          east: -93.5083,
          north: 36.5007,
        },
      });
      el.className = s.placeAutocomplete;
      el.id = "cw-addr";
      addrContainer.current.replaceChildren(el);
      el.addEventListener("gmp-select", handler);
      element = el;
    }).catch(() => { /* non-fatal */ });
    return () => {
      if (element) element.removeEventListener("gmp-select", handler);
      element = null;
    };
  }, []);

  const slotLabel = useMemo(() => {
    const d = new Date(slot.slotStart);
    return `${format(toZonedTime(d, BUSINESS_TIMEZONE), "EEEE, MMMM d 'at'")} ${formatSlotCt(d)}`;
  }, [slot]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!addr) { setError("Please enter a valid Texas address."); return; }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotStart: slot.slotStart,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          addressLine1: addr.line1,
          city: addr.city,
          state: addr.state,
          zip: addr.zip,
          lat: addr.lat,
          lng: addr.lng,
          placeId: addr.placeId,
          notes: notes || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(prettyError(json.error));
        setSubmitting(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <>
      <button type="button" className={s.backBtn} onClick={onBack}>← Back to calendar</button>
      <div className={s.summary}>
        <strong>{slotLabel}</strong>
        60-minute foundation inspection
      </div>
      {error && <div className={s.formError}>{error}</div>}

      <form onSubmit={submit} noValidate>
        <div className={s.fieldGrid}>
          <div className={`${s.field} ${s.full}`}>
            <label className={s.label} htmlFor="cw-name">Full name</label>
            <input
              id="cw-name" className={s.input} required
              value={name} onChange={(e) => setName(e.target.value)} autoComplete="name"
              placeholder="Jane Lopez"
            />
          </div>
          <div className={s.field}>
            <label className={s.label} htmlFor="cw-email">Email</label>
            <input
              id="cw-email" type="email" className={s.input} required
              value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
          <div className={s.field}>
            <label className={s.label} htmlFor="cw-phone">Phone</label>
            <input
              id="cw-phone" type="tel" className={s.input} required
              value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel"
              placeholder="(512) 555‑0199"
            />
          </div>
          <div className={`${s.field} ${s.full}`}>
            <label className={s.label} htmlFor="cw-addr">Property address</label>
            <div ref={addrContainer} aria-invalid={!!fieldError} />
            {fieldError && <span className={s.error}>{fieldError}</span>}
          </div>
          <div className={`${s.field} ${s.full}`}>
            <label className={s.label} htmlFor="cw-notes">Notes (optional)</label>
            <input
              id="cw-notes" className={s.input}
              value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Gate code, specific concerns, etc."
            />
          </div>
        </div>

        <button type="submit" className={s.submit} disabled={submitting}>
          {submitting ? <><span className={s.loader} />Booking…</> : "Confirm booking"}
        </button>
      </form>
    </>
  );
}

function prettyError(code?: string): string {
  switch (code) {
    case "no_availability":
    case "slot_taken":
      return "That slot was just taken. Please pick another time.";
    case "lead_time_violation":
      return "Bookings require at least 24 hours notice. Try a later slot.";
    case "invalid_body":
      return "Please check your details and try again.";
    case "bot_detected":
      return "We couldn't verify your submission. Please refresh and retry.";
    default:
      return "Something went wrong. Please try again.";
  }
}

// ---------------------------------------------------------------------------
// Success
// ---------------------------------------------------------------------------
function SuccessPanel({ slot }: { slot: SlotPayload }) {
  const d = new Date(slot.slotStart);
  const label = `${format(toZonedTime(d, BUSINESS_TIMEZONE), "EEEE, MMMM d 'at'")} ${formatSlotCt(d)}`;
  return (
    <div className={s.success}>
      <div className={s.successIcon} aria-hidden>✓</div>
      <div className={s.successTitle}>Inspection booked</div>
      <p className={s.successMeta}>{label}</p>
      <p className={s.successMeta} style={{ marginTop: 12 }}>
        We&rsquo;ve emailed a confirmation with a private link to reschedule or cancel.
      </p>
    </div>
  );
}
