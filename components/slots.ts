import type { BerlinRow } from '../services/dummyApi';
import { busynessLabel, busynessRank } from './busyness';

export const SLOT_COUNT = 6;

export type Slot = { hour: number; rows: BerlinRow[] };

export function hourText(hour: number): string {
  return `${String(hour % 24).padStart(2, '0')}:00`;
}

export function rangeText(hour: number): string {
  return `${hourText(hour)} to ${hourText(hour + 1)}`;
}

export function eventsText(events: number): string {
  if (events === 0) return 'No events';
  return events === 1 ? '1 event' : `${events} events`;
}

const byBusiest = (a: BerlinRow, b: BerlinRow) =>
  busynessRank[b.busyness] - busynessRank[a.busyness] || b.events - a.events;

/** The next SLOT_COUNT hours from startHour, busiest row first in each. */
export function nextSlots(
  rows: readonly BerlinRow[],
  startHour: number,
): Slot[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const hour = (startHour + i) % 24;
    return {
      hour,
      rows: rows.filter((row) => row.slot === hour).sort(byBusiest),
    };
  });
}

/** One area's row in each slot, in time order. */
export function areaRows(slots: readonly Slot[], zip: string): BerlinRow[] {
  return slots.flatMap((slot) => slot.rows.filter((row) => row.zip === zip));
}

/** The busiest of the rows. The earliest one wins a tie. */
export function busiest(rows: readonly BerlinRow[]): BerlinRow {
  return [...rows].sort(byBusiest)[0];
}

/** One line about an area's next hours, such as "Quiet now, busy at 20:00." */
export function outlookText(rows: readonly BerlinRow[]): string {
  const [now] = rows;
  const top = busiest(rows).busyness;
  const label = busynessLabel[now.busyness];
  if (now.busyness === top) return `${label} now.`;
  const peak = rows.find((row) => row.busyness === top) ?? now;
  return `${label} now, ${busynessLabel[top].toLowerCase()} at ${hourText(peak.slot)}.`;
}
