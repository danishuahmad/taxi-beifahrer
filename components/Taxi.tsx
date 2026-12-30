import { View } from 'react-native';

import { CheckerStrip } from './CheckerStrip';

function Wheel() {
  return (
    <View className="h-7 w-7 items-center justify-center rounded-full bg-secondary">
      <View className="h-3 w-3 rounded-full bg-surface/80" />
    </View>
  );
}

// A yellow cab, seen from the side and facing right. Decoration only.
export function Taxi() {
  return (
    <View aria-hidden className="w-36 items-center">
      <View className="h-2 w-6 rounded-t bg-surface" />
      <View className="h-7 w-20 flex-row gap-1 rounded-t-2xl bg-primary px-2 pt-2">
        <View className="flex-1 rounded-tl-lg bg-night/80" />
        <View className="flex-1 rounded-tr-lg bg-night/80" />
      </View>
      <View className="h-9 w-full flex-row items-center justify-between rounded-l-xl rounded-r-2xl bg-primary">
        <View className="h-3 w-1.5 rounded-r bg-error" />
        <CheckerStrip />
        <View className="h-3 w-2 rounded-l bg-surface" />
      </View>
      <View className="-mt-4 w-full flex-row justify-between px-4">
        <Wheel />
        <Wheel />
      </View>
    </View>
  );
}
