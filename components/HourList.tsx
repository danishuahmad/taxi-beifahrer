import { View } from 'react-native';

import type { BerlinRow } from '../services/dummyApi';
import { BusyMeter } from './BusyMeter';
import { ListCard } from './ListCard';
import { eventsText, rangeText } from './slots';
import { Text } from './Text';

type Props = {
  rows: readonly BerlinRow[];
  wide?: boolean;
};

/** The next hours of a single area, in time order. */
export function HourList({ rows, wide }: Readonly<Props>) {
  return (
    <ListCard title="Next 6 hours" wide={wide}>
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
    </ListCard>
  );
}
