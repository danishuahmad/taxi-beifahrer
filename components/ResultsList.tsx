import { View } from 'react-native';

import type { BerlinRow } from '../services/dummyApi';
import { busynessColor, busynessLabel, busynessRank } from './busyness';
import { Card } from './Card';
import { Text } from './Text';

export const SLOT_COUNT = 6;

function hourText(hour: number): string {
  return `${String(hour % 24).padStart(2, '0')}:00`;
}

/** The next SLOT_COUNT slots from startHour, busiest row first in each. */
export function nextSlots(
  rows: readonly BerlinRow[],
  startHour: number,
): { slot: number; rows: BerlinRow[] }[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const slot = (startHour + i) % 24;
    const slotRows = rows
      .filter((row) => row.slot === slot)
      .sort(
        (a, b) =>
          busynessRank[b.busyness] - busynessRank[a.busyness] ||
          b.events - a.events,
      );
    return { slot, rows: slotRows };
  }).filter((entry) => entry.rows.length > 0);
}

type Props = { rows: readonly BerlinRow[]; startHour: number };

export function ResultsList({ rows, startHour }: Readonly<Props>) {
  return (
    <View className="w-full gap-3">
      {nextSlots(rows, startHour).flatMap(({ slot, rows: slotRows }) =>
        slotRows.map((row) => (
          <Card
            key={`${slot}-${row.zip}`}
            className="flex-row flex-wrap items-center gap-x-3 gap-y-1"
          >
            <Text variant="title">{`${hourText(slot)} - ${hourText(slot + 1)}`}</Text>
            <Text variant="caption">{row.zip}</Text>
            <Text>{row.area}</Text>
            <Text variant="caption">{`${row.events} Events Nearby`}</Text>
            <Text
              className="font-label"
              style={{ color: busynessColor[row.busyness] }}
            >
              {busynessLabel[row.busyness]}
            </Text>
          </Card>
        )),
      )}
    </View>
  );
}
