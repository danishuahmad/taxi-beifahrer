import { Pressable, View } from 'react-native';

import { colors } from '../theme/theme';
import { hourText } from './slots';
import { Text } from './Text';

type Props = {
  /** The hours to choose from. The first one is the current hour. */
  hours: readonly number[];
  selected: number;
  onSelect: (index: number) => void;
};

export function HourPicker({ hours, selected, onSelect }: Readonly<Props>) {
  return (
    <View className="w-full flex-row gap-1.5">
      {hours.map((hour, index) => {
        const active = index === selected;
        const label = index === 0 ? 'Now' : hourText(hour);
        return (
          <Pressable
            key={hour}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(index)}
            className={`min-h-12 flex-1 items-center justify-center rounded-2xl active:opacity-80 ${active ? 'bg-asphalt' : 'bg-surface'}`}
          >
            <Text
              variant="label"
              numberOfLines={1}
              style={{ color: active ? colors.primary : colors.text }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
