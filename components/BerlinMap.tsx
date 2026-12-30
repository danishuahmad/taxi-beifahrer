import { Component, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import type { Busyness } from '../services/dummyApi';
import { colors } from '../theme/theme';
import { busynessColor, busynessLabel, busynessLevels } from './busyness';
import { Text } from './Text';

// Rough Berlin outline and zip code shapes in a 100 x 100 box.
const OUTLINE =
  '20,30 35,10 55,8 75,15 92,30 95,55 85,75 65,92 40,90 22,75 8,55';

const ZIPS: Record<string, string> = {
  '10585': '22,40 36,38 38,52 24,56',
  '10557': '40,28 50,26 52,38 42,40',
  '10117': '52,36 62,34 64,46 54,48',
  '10405': '54,18 66,16 68,28 56,30',
  '10243': '66,38 78,36 80,50 68,52',
  '10827': '30,60 42,58 44,70 32,72',
  '10961': '48,56 60,54 62,66 50,68',
  '12043': '56,72 70,70 72,84 58,86',
};

type Props = {
  /** Busyness per zip code. Zips not listed stay unfilled. */
  levels: Record<string, Busyness>;
};

class MapBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <Text variant="caption" accessibilityRole="alert">
          The map could not be shown.
        </Text>
      );
    }
    return this.props.children;
  }
}

export function BerlinMap({ levels }: Readonly<Props>) {
  return (
    <View testID="berlin-map" className="w-full gap-3">
      <MapBoundary>
        <View
          className="aspect-square w-full"
          accessibilityLabel="Map of Berlin"
          accessibilityRole="image"
        >
          <Svg viewBox="0 0 100 100" width="100%" height="100%">
            <Polygon
              points={OUTLINE}
              fill={colors.surface}
              stroke={colors.secondary}
              strokeWidth={1}
            />
            {Object.entries(ZIPS).map(([zip, points]) => {
              const level = levels[zip];
              return (
                <Polygon
                  key={zip}
                  testID={`zip-${zip}`}
                  points={points}
                  fill={level ? busynessColor[level] : 'none'}
                  stroke={colors.muted}
                  strokeWidth={0.5}
                />
              );
            })}
          </Svg>
        </View>
        <View className="flex-row flex-wrap gap-4">
          {busynessLevels.map((level) => (
            <View key={level} className="flex-row items-center gap-2">
              <View
                className="size-3 rounded-full"
                style={{ backgroundColor: busynessColor[level] }}
              />
              <Text variant="caption">{busynessLabel[level]}</Text>
            </View>
          ))}
        </View>
      </MapBoundary>
    </View>
  );
}
