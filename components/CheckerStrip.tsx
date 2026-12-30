import { View } from 'react-native';

const COLUMNS = Array.from({ length: 8 }, (_, column) => column);

// The black and yellow checker band of a taxi. Decoration only.
export function CheckerStrip() {
  return (
    <View aria-hidden className="flex-row self-start">
      {COLUMNS.map((column) => (
        <View
          key={column}
          className={column % 2 ? 'flex-col-reverse' : 'flex-col'}
        >
          <View className="h-2 w-2 bg-primary" />
          <View className="h-2 w-2 bg-night" />
        </View>
      ))}
    </View>
  );
}
