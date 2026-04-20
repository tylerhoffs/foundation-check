import { describe, it, expect } from "vitest";
import { assignInspector } from "./assignInspector";
import { ctSlotToUtc, type Slot } from "./slots";

const MONDAY = "2026-04-20";

const slot = (hour: number): Slot => ({
  slotStart: ctSlotToUtc(MONDAY, hour),
  dateCt: MONDAY,
  hourCt: hour,
});

describe("assignInspector", () => {
  it("picks the inspector with fewest total bookings", () => {
    const picked = assignInspector(slot(10), {
      now: new Date("2026-04-10T00:00:00Z"),
      blackoutDates: new Set(),
      inspectorIds: [1, 2, 3],
      unavailable: new Set(),
      bookings: [],
      loads: new Map([
        [1, { inspectorId: 1, totalConfirmed: 5, futureConfirmed: 2 }],
        [2, { inspectorId: 2, totalConfirmed: 2, futureConfirmed: 1 }],
        [3, { inspectorId: 3, totalConfirmed: 8, futureConfirmed: 4 }],
      ]),
      rng: () => 0,
    });
    expect(picked).toBe(2);
  });

  it("excludes inspector booked adjacent to the slot", () => {
    const picked = assignInspector(slot(10), {
      now: new Date("2026-04-10T00:00:00Z"),
      blackoutDates: new Set(),
      inspectorIds: [1, 2],
      unavailable: new Set(),
      bookings: [
        { inspectorId: 1, slotStart: ctSlotToUtc(MONDAY, 11) },
      ],
      loads: new Map([
        [1, { inspectorId: 1, totalConfirmed: 0, futureConfirmed: 0 }],
        [2, { inspectorId: 2, totalConfirmed: 10, futureConfirmed: 5 }],
      ]),
      rng: () => 0,
    });
    expect(picked).toBe(2);
  });

  it("returns null when no one is eligible", () => {
    const picked = assignInspector(slot(10), {
      now: new Date("2026-04-10T00:00:00Z"),
      blackoutDates: new Set(),
      inspectorIds: [1],
      unavailable: new Set(["1|2026-04-20|10"]),
      bookings: [],
      loads: new Map(),
      rng: () => 0,
    });
    expect(picked).toBeNull();
  });

  it("breaks ties with the injected rng", () => {
    const picked = assignInspector(slot(10), {
      now: new Date("2026-04-10T00:00:00Z"),
      blackoutDates: new Set(),
      inspectorIds: [1, 2, 3],
      unavailable: new Set(),
      bookings: [],
      loads: new Map([
        [1, { inspectorId: 1, totalConfirmed: 3, futureConfirmed: 1 }],
        [2, { inspectorId: 2, totalConfirmed: 3, futureConfirmed: 1 }],
        [3, { inspectorId: 3, totalConfirmed: 3, futureConfirmed: 1 }],
      ]),
      rng: () => 0.5,
    });
    expect(picked).toBe(2);
  });
});
