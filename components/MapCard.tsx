import { View } from 'react-native';

import type { BerlinRow } from '../services/dummyApi';
import { BerlinMap } from './BerlinMap';
import { eventsText } from './slots';
import { Taxi } from './Taxi';
import { Text } from './Text';

type Props = {
  /** What the card is about, beside the taxi. */
  title: string;
  /** The advice on top of the map, if there is any. */
  pick?: { label?: string; name: string; events?: number };
  pins: readonly BerlinRow[];
  wide: boolean;
};

/** The height of the headings above wide cards, so the cards line up. */
export const headingHeight = 'h-[72px]';

// The map with the best choice on top. A taxi drives along the card's edge.
export function MapCard({ title, pick, pins, wide }: Readonly<Props>) {
  return (
    <View className={wide ? 'min-h-0 w-full flex-1' : 'w-full'}>
      <View
        className={`flex-row items-end justify-between pl-1 pr-6 ${wide ? headingHeight : ''}`.trim()}
      >
        <Text
          variant={wide ? 'subheading' : 'title'}
          accessibilityRole="header"
          className="pb-3"
        >
          {title}
        </Text>
        <View
          className={wide ? '-mx-6 -my-3 scale-75' : '-mx-12 -my-6 scale-50'}
        >
          <Taxi />
        </View>
      </View>
      <View
        className={`rounded-3xl bg-surface shadow-2xl ${wide ? 'min-h-0 flex-1' : ''}`.trim()}
      >
        <View
          className={`overflow-hidden rounded-3xl ${wide ? 'min-h-0 flex-1' : ''}`.trim()}
        >
          {pick ? (
            <View className="flex-row items-end justify-between gap-3 px-4 py-3.5">
              <View className="flex-1">
                {pick.label ? <Text variant="label">{pick.label}</Text> : null}
                <Text variant="subheading">{pick.name}</Text>
              </View>
              {pick.events === undefined ? null : (
                <Text variant="small">{eventsText(pick.events)}</Text>
              )}
            </View>
          ) : null}
          <BerlinMap pins={pins} fill={wide} />
        </View>
      </View>
    </View>
  );
}
