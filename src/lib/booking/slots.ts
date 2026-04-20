import { fromZonedTime, toZonedTime } from "date-fns-tz";
import {
  addDays,
  addHours,
  format,
  isBefore,
  startOfDay,
} from "date-fns";
import {
  BUSINESS_HOUR_END,
  BUSINESS_HOUR_START,
  BUSINESS_TIMEZONE,
  MIN_LEAD_HOURS,
} from "./constants";

export type Slot = {
  slotStart: Date; // UTC instant
  dateCt: string; // YYYY-MM-DD in CT
  hourCt: number; // 9..16
};

export type SlotAvailability = {
  slotStart: string; // ISO
  dateCt: string;
  hourCt: number;
  available: boolean;
};

export type AvailabilityInputs = {
  now: Date;
  blackoutDates: Set<string>; // YYYY-MM-DD CT
  /** Active inspector IDs */
  inspectorIds: number[];
  /** Override rows: inspectors who opted OUT of a given slot */
  unavailable: Set<string>; // key = `${inspectorId}|${date}|${hour}`
  /** Confirmed bookings */
  bookings: Array<{ inspectorId: number; slotStart: Date }>;
};

export function isWeekdayCt(d: Date): boolean {
  const zoned = toZonedTime(d, BUSINESS_TIMEZONE);
  const dow = zoned.getDay();
  return dow >= 1 && dow <= 5;
}

export function ctDateKey(d: Date): string {
  return format(toZonedTime(d, BUSINESS_TIMEZONE), "yyyy-MM-dd");
}

export function ctHour(d: Date): number {
  return toZonedTime(d, BUSINESS_TIMEZONE).getHours();
}

/** Build the UTC Date for a CT date (YYYY-MM-DD) + hour (0..23). */
export function ctSlotToUtc(dateCt: string, hourCt: number): Date {
  return fromZonedTime(
    `${dateCt} ${String(hourCt).padStart(2, "0")}:00:00`,
    BUSINESS_TIMEZONE,
  );
}

/** Generate all candidate weekday slots (before availability filtering) in a CT date range. */
export function generateCandidateSlots(fromCt: string, toCt: string): Slot[] {
  const out: Slot[] = [];
  const [fy, fm, fd] = fromCt.split("-").map(Number);
  const [ty, tm, td] = toCt.split("-").map(Number);
  const startUtc = new Date(Date.UTC(fy, fm - 1, fd));
  const endUtc = new Date(Date.UTC(ty, tm - 1, td));
  for (let cursor = startUtc; cursor <= endUtc; cursor = addDays(cursor, 1)) {
    const dateCt = format(cursor, "yyyy-MM-dd");
    // Weekday check via CT representation of noon that date (avoids DST edge).
    const noonUtc = ctSlotToUtc(dateCt, 12);
    if (!isWeekdayCt(noonUtc)) continue;
    for (let h = BUSINESS_HOUR_START; h < BUSINESS_HOUR_END; h++) {
      out.push({ slotStart: ctSlotToUtc(dateCt, h), dateCt, hourCt: h });
    }
  }
  return out;
}

/** Inspector is considered unavailable for a slot if: blackout, past lead time, opted-out, or booked adjacent/same hour. */
export function inspectorCanTakeSlot(
  inspectorId: number,
  slot: Slot,
  inputs: AvailabilityInputs,
): boolean {
  if (inputs.blackoutDates.has(slot.dateCt)) return false;
  const key = `${inspectorId}|${slot.dateCt}|${slot.hourCt}`;
  if (inputs.unavailable.has(key)) return false;
  // Adjacent-hour conflict: check this hour and +/-1 hour
  const sameOrAdj = inputs.bookings.filter((b) => b.inspectorId === inspectorId);
  for (const b of sameOrAdj) {
    const diffMs = b.slotStart.getTime() - slot.slotStart.getTime();
    const hours = Math.round(diffMs / (60 * 60 * 1000));
    if (hours === -1 || hours === 0 || hours === 1) return false;
  }
  return true;
}

/** Compute per-slot availability across all inspectors. */
export function computeAvailability(
  slots: Slot[],
  inputs: AvailabilityInputs,
): SlotAvailability[] {
  const cutoff = addHours(inputs.now, MIN_LEAD_HOURS);
  return slots.map((s) => {
    if (!isBefore(cutoff, s.slotStart)) {
      return { slotStart: s.slotStart.toISOString(), dateCt: s.dateCt, hourCt: s.hourCt, available: false };
    }
    if (inputs.blackoutDates.has(s.dateCt)) {
      return { slotStart: s.slotStart.toISOString(), dateCt: s.dateCt, hourCt: s.hourCt, available: false };
    }
    const anyFree = inputs.inspectorIds.some((id) => inspectorCanTakeSlot(id, s, inputs));
    return {
      slotStart: s.slotStart.toISOString(),
      dateCt: s.dateCt,
      hourCt: s.hourCt,
      available: anyFree,
    };
  });
}

/** Human-readable CT time label, e.g. "9:00 AM CT". */
export function formatSlotCt(slotStart: Date): string {
  const zoned = toZonedTime(slotStart, BUSINESS_TIMEZONE);
  return `${format(zoned, "h:mm a")} CT`;
}

export function startOfDayCt(d: Date): Date {
  return startOfDay(toZonedTime(d, BUSINESS_TIMEZONE));
}
