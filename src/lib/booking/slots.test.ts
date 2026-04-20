import { describe, it, expect } from "vitest";
import {
  computeAvailability,
  ctSlotToUtc,
  generateCandidateSlots,
  type AvailabilityInputs,
} from "./slots";

const MONDAY = "2026-04-20";
const TUESDAY = "2026-04-21";
const SATURDAY = "2026-04-25";

describe("generateCandidateSlots", () => {
  it("returns 8 hourly weekday slots per day", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    expect(slots).toHaveLength(8); // 9..16
    expect(slots[0].hourCt).toBe(9);
    expect(slots.at(-1)!.hourCt).toBe(16);
  });

  it("skips weekends", () => {
    const slots = generateCandidateSlots(SATURDAY, SATURDAY);
    expect(slots).toHaveLength(0);
  });

  it("spans multiple weekdays", () => {
    const slots = generateCandidateSlots(MONDAY, TUESDAY);
    expect(slots).toHaveLength(16);
  });
});

describe("computeAvailability", () => {
  const makeInputs = (overrides: Partial<AvailabilityInputs> = {}): AvailabilityInputs => ({
    now: new Date("2026-04-10T00:00:00Z"),
    blackoutDates: new Set(),
    inspectorIds: [1, 2],
    unavailable: new Set(),
    bookings: [],
    ...overrides,
  });

  it("marks all slots available when no one is booked", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    const out = computeAvailability(slots, makeInputs());
    expect(out.every((s) => s.available)).toBe(true);
  });

  it("marks slots within 24hr lead time unavailable", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    // now = Monday 9am CT - means the 9am Monday slot should be too close
    const now = ctSlotToUtc(MONDAY, 9);
    const out = computeAvailability(slots, makeInputs({ now }));
    expect(out[0].available).toBe(false);
  });

  it("marks slots on blackout dates unavailable", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    const out = computeAvailability(slots, makeInputs({ blackoutDates: new Set([MONDAY]) }));
    expect(out.every((s) => !s.available)).toBe(true);
  });

  it("hides a slot only when ALL inspectors are blocked by adjacent bookings", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    // Both inspectors booked at 10am → 11am slot conflicts for both (adjacent)
    const bookings = [
      { inspectorId: 1, slotStart: ctSlotToUtc(MONDAY, 10) },
      { inspectorId: 2, slotStart: ctSlotToUtc(MONDAY, 10) },
    ];
    const out = computeAvailability(slots, makeInputs({ bookings }));
    const h11 = out.find((s) => s.hourCt === 11)!;
    expect(h11.available).toBe(false);
    const h12 = out.find((s) => s.hourCt === 12)!;
    expect(h12.available).toBe(true);
  });

  it("keeps slot available when at least one inspector is free", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    const bookings = [{ inspectorId: 1, slotStart: ctSlotToUtc(MONDAY, 10) }];
    const out = computeAvailability(slots, makeInputs({ bookings }));
    const h11 = out.find((s) => s.hourCt === 11)!;
    expect(h11.available).toBe(true);
  });

  it("respects inspector opt-out", () => {
    const slots = generateCandidateSlots(MONDAY, MONDAY);
    const unavailable = new Set([`1|${MONDAY}|9`, `2|${MONDAY}|9`]);
    const out = computeAvailability(slots, makeInputs({ unavailable }));
    expect(out.find((s) => s.hourCt === 9)!.available).toBe(false);
    expect(out.find((s) => s.hourCt === 10)!.available).toBe(true);
  });
});
