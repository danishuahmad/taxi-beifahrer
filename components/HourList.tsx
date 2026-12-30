import { View } from 'react-native';

import type { BerlinRow } from '../services/dummyApi';
import { BusyMeter } from './BusyMeter';
import { Card } from './Card';
import { eventsText, rangeText } from './slots';
import { Text } from './Text';

/** The next hours of a single area, in time order. */
export function HourList({ rows }: Readonly<{ rows: readonly BerlinRow[] }>) {
  return (
    <Card className="w-full">
      <Text variant="title" accessibilityRole="header" className="pb-2">
        Next 6 hours
      </Text>
      {rows.map((row, index) => (
        <View
          key={row.slot}
          className={`min-h-16 flex-row items-center gap-3 ${index > 0 ? 'border-t border-ivorySoft' : ''}`}
        >
          <Text className="flex-1 font-label">{rangeText(row.slot)}</Text>
          <Text variant="small">{eventsText(row.events)}</Text>
          <BusyMeter level={row.busyness} />
        </View>
      ))}
    </Card>
  );
}
