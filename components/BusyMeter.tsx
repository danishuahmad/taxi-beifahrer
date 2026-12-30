import { View } from 'react-native';

import type { Busyness } from '../services/dummyApi';
import { busynessLabel, busynessLevels, busynessRank } from './busyness';
import { Text } from './Text';

// How busy an area is, as one to three lit windows with the level's name.
export function BusyMeter({ level }: Readonly<{ level: Busyness }>) {
  return (
    <View className="w-20 items-start gap-1">
      <View
        aria-hidden
        className="flex-row gap-1 rounded-lg bg-asphalt px-2 py-1.5"
      >
        {busynessLevels.map((step) => (
          <View
            key={step}
            className={`h-2.5 w-2 rounded-sm ${busynessRank[step] <= busynessRank[level] ? 'bg-primary' : 'bg-surface/20'}`}
          />
        ))}
      </View>
      <Text variant="label">{busynessLabel[level]}</Text>
    </View>
  );
}
