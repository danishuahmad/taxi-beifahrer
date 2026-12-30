import { useWindowDimensions, View } from 'react-native';

import type { BerlinRow, Busyness } from '../services/dummyApi';
import { BusyMeter } from './BusyMeter';
import { Card } from './Card';
import { areaRows, eventsText, type Slot } from './slots';
import { Text } from './Text';

const barHeight: Record<Busyness, string> = {
  quiet: 'h-2',
  busy: 'h-3.5',
  veryBusy: 'h-6',
};

// How busy one area gets over the listed hours. The chosen hour is dark.
function Forecast({
  rows,
  hour,
}: Readonly<{ rows: readonly BerlinRow[]; hour: number }>) {
  return (
    <View aria-hidden className="h-6 flex-row items-end gap-1">
      {rows.map((row) => (
        <View
          key={row.slot}
          className={`w-1.5 rounded-sm ${barHeight[row.busyness]} ${row.slot === hour ? 'bg-asphalt' : 'bg-sand'}`}
        />
      ))}
    </View>
  );
}

// Below this window width the bars would squeeze the area names.
const BARS_MIN_WIDTH = 360;

type Props = { slots: readonly Slot[]; selected: number };

/** The areas of the chosen hour, busiest first. */
export function AreaList({ slots, selected }: Readonly<Props>) {
  const slot = slots[selected];
  const showBars = useWindowDimensions().width >= BARS_MIN_WIDTH;
  return (
    <Card className="w-full">
      <View className="flex-row flex-wrap items-baseline justify-between gap-x-3 pb-2">
        <Text variant="title" accessibilityRole="header">
          Busiest first
        </Text>
        {showBars ? (
          <Text variant="small">Bars show the next 6 hours</Text>
        ) : null}
      </View>
      {slot.rows.map((row, index) => (
        <View
          key={row.zip}
          testID={`area-${row.zip}`}
          className={`min-h-[72px] flex-row items-center gap-3 ${index > 0 ? 'border-t border-ivorySoft' : ''}`}
        >
          <View className="flex-1">
            <Text className="font-label">{row.area}</Text>
            <Text variant="small">{`${eventsText(row.events)}, ${row.zip}`}</Text>
          </View>
          {showBars ? (
            <Forecast rows={areaRows(slots, row.zip)} hour={slot.hour} />
          ) : null}
          <BusyMeter level={row.busyness} />
        </View>
      ))}
    </Card>
  );
}
