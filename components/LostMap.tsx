import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { colors } from '../theme/theme';

// A folded street map with a pin that has a question mark. Decoration only.
// It gets smaller where there is little height.
export function LostMap() {
  return (
    <View aria-hidden className="h-48 min-h-0 w-60 shrink">
      <Svg width="100%" height="100%" viewBox="0 0 240 190" fill="none">
        <Circle cx={120} cy={95} r={94} fill={colors.ivoryLight} />
        <Ellipse cx={120} cy={168} rx={84} ry={7} fill={colors.ivory} />
        {/* The three panels of the map. */}
        <Path d="M22 78L87 64V150L22 164Z" fill={colors.mapLand} />
        <Path d="M87 64L153 78V164L87 150Z" fill={colors.ivory} />
        <Path d="M153 78L218 64V150L153 164Z" fill={colors.mapLand} />
        <Path d="M22 78L50 72L44 104L22 110Z" fill={colors.mapPark} />
        <Path d="M184 116L218 106V136L190 143Z" fill={colors.mapPark} />
        <Path
          d="M22 142L58 128L87 132L122 146L153 144L186 156"
          stroke={colors.mapWater}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <G stroke={colors.surface} strokeWidth={4} strokeLinejoin="round">
          <Path d="M22 116L87 100L153 116L218 100" />
          <Path d="M64 69V155M176 73V159M104 68V154" />
        </G>
        <Path
          d="M38 150C52 118 84 142 116 128"
          stroke={colors.asphalt}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="1 8"
        />
        <Circle
          cx={38}
          cy={150}
          r={5}
          fill={colors.surface}
          stroke={colors.asphalt}
          strokeWidth={3}
        />
        <Ellipse
          cx={122}
          cy={128}
          rx={13}
          ry={4}
          fill={colors.asphalt}
          fillOpacity={0.25}
        />
        <Path
          d="M122 127C104 102 88 84 88 60A34 34 0 1 1 156 60C156 84 140 102 122 127Z"
          fill={colors.asphalt}
          stroke={colors.surface}
          strokeWidth={4}
        />
        <Circle cx={122} cy={60} r={24} fill={colors.primary} />
        <Path
          d="M114 54A8 8 0 1 1 124 61.5C122.5 62.5 122 63.5 122 66"
          stroke={colors.asphalt}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Circle cx={122} cy={74} r={3} fill={colors.asphalt} />
      </Svg>
    </View>
  );
}
