import { inspectorCanTakeSlot, type AvailabilityInputs, type Slot } from "./slots";

export type InspectorLoad = {
  inspectorId: number;
  totalConfirmed: number; // all-time confirmed bookings
  futureConfirmed: number; // confirmed bookings in the future
};

export type AssignmentInputs = AvailabilityInputs & {
  loads: Map<number, InspectorLoad>;
  rng?: () => number; // injectable for deterministic tests
};

/**
 * Returns the inspector id to assign, or null if no one is eligible.
 * Tiebreakers: fewest total confirmed, fewest future confirmed, random.
 */
export function assignInspector(slot: Slot, inputs: AssignmentInputs): number | null {
  const eligible = inputs.inspectorIds.filter((id) =>
    inspectorCanTakeSlot(id, slot, inputs),
  );
  if (eligible.length === 0) return null;

  const rng = inputs.rng ?? Math.random;
  const scored = eligible.map((id) => {
    const load = inputs.loads.get(id) ?? {
      inspectorId: id,
      totalConfirmed: 0,
      futureConfirmed: 0,
    };
    return { id, total: load.totalConfirmed, future: load.futureConfirmed };
  });

  scored.sort((a, b) => {
    if (a.total !== b.total) return a.total - b.total;
    if (a.future !== b.future) return a.future - b.future;
    return 0;
  });

  const best = scored[0];
  const tied = scored.filter((s) => s.total === best.total && s.future === best.future);
  if (tied.length === 1) return tied[0].id;
  return tied[Math.floor(rng() * tied.length)].id;
}
